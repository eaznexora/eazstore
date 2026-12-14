import { StoreDish } from "@/context/StoreDataContext";

export interface SmartSearchResult {
  dishes: StoreDish[];
  scores: Map<string, number>;
  detectedMaxPrice: number | null;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > 3) return Math.abs(m - n);

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);

  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }

  return prev[n];
}

function isSubsequence(needle: string, haystack: string): boolean {
  if (!needle) return true;
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j++) {
    if (needle[i] === haystack[j]) i++;
  }
  return i === needle.length;
}

function extractPriceIntent(rawQuery: string): {
  maxPrice: number | null;
  cleanedQuery: string;
} {
  const priceMatch = rawQuery.match(
    /(?:under|below|less\s+than|max|<=?)\s*(\d+(?:\.\d+)?)\s*(?:aed)?/i
  );
  if (!priceMatch) {
    return { maxPrice: null, cleanedQuery: rawQuery };
  }
  const parsed = parseFloat(priceMatch[1]);
  const cleaned = rawQuery.replace(priceMatch[0], " ").trim();
  return {
    maxPrice: Number.isFinite(parsed) && parsed > 0 ? parsed : null,
    cleanedQuery: cleaned,
  };
}

function fuzzyTokenMatch(queryToken: string, targetWords: string[]): number {
  if (!queryToken) return 0;

  let bestScore = 0;
  for (const word of targetWords) {
    if (!word) continue;
    if (word === queryToken) {
      bestScore = Math.max(bestScore, 35);
      continue;
    }
    if (word.startsWith(queryToken)) {
      bestScore = Math.max(bestScore, 28);
      continue;
    }
    if (word.includes(queryToken)) {
      bestScore = Math.max(bestScore, 22);
      continue;
    }

    const maxAllowedDist =
      queryToken.length >= 6 ? 2 : queryToken.length >= 4 ? 1 : 0;

    if (maxAllowedDist > 0) {
      const dist = levenshteinDistance(queryToken, word);
      if (dist <= maxAllowedDist) {
        bestScore = Math.max(bestScore, dist === 1 ? 20 : 14);
        continue;
      }
      // Also handle phonetic extra-vowel typos like "biriyani" vs "biryani" (length diff <= 2 + subsequence)
      if (
        queryToken.length >= 5 &&
        word.length >= 5 &&
        (isSubsequence(word, queryToken) || isSubsequence(queryToken, word)) &&
        Math.abs(word.length - queryToken.length) <= 2
      ) {
        bestScore = Math.max(bestScore, 18);
      }
    }
  }
  return bestScore;
}

export function smartSearchDishes(
  dishes: StoreDish[],
  categoryNameById: Map<string, string>,
  rawQuery: string
): SmartSearchResult {
  const trimmed = rawQuery.trim();
  const scores = new Map<string, number>();

  if (!trimmed) {
    return { dishes, scores, detectedMaxPrice: null };
  }

  const { maxPrice, cleanedQuery } = extractPriceIntent(trimmed);
  const normalizedQuery = normalizeText(cleanedQuery);
  const queryTokens = normalizedQuery ? normalizedQuery.split(" ") : [];

  const scoredItems: { dish: StoreDish; score: number }[] = [];

  for (const dish of dishes) {
    if (maxPrice !== null && Number(dish.price || 0) > maxPrice) {
      continue;
    }

    // Pure price intent query (e.g. "under 20 aed")
    if (queryTokens.length === 0) {
      const priceScore = 50 - Number(dish.price || 0) * 0.1;
      scores.set(dish._id, priceScore);
      scoredItems.push({ dish, score: priceScore });
      continue;
    }

    const normTitle = normalizeText(dish.title || "");
    const titleWords = normTitle.split(" ").filter(Boolean);

    const catObj =
      typeof dish.categoryId === "object" && dish.categoryId !== null
        ? dish.categoryId
        : null;
    const catName =
      catObj?.name ||
      categoryNameById.get(String(dish.categoryId || "")) ||
      "";
    const normCategory = normalizeText(catName);
    const categoryWords = normCategory.split(" ").filter(Boolean);

    const normDesc = normalizeText(dish.description || "");
    const normSpice = normalizeText(dish.spiceLevel || "");
    const normSlots = normalizeText((dish.timeSlots || []).join(" "));
    const normAddons = normalizeText(
      (dish.addons || []).map((a) => a.title).join(" ")
    );
    const normIncluded = normalizeText(
      (dish.whatsIncluded || []).map((w) => w.label).join(" ")
    );

    const secondaryWords = [
      ...categoryWords,
      ...normSpice.split(" "),
      ...normSlots.split(" "),
      ...normAddons.split(" "),
      ...normIncluded.split(" "),
      ...normDesc.split(" "),
    ].filter(Boolean);

    let score = 0;

    // Exact / prefix full query bonuses
    if (normTitle === normalizedQuery) {
      score += 140;
    } else if (normTitle.startsWith(normalizedQuery)) {
      score += 100;
    } else if (normTitle.includes(normalizedQuery)) {
      score += 75;
    }

    if (normCategory.includes(normalizedQuery)) {
      score += 45;
    }
    if (normSpice.includes(normalizedQuery)) {
      score += 42;
    }
    if (normSlots.includes(normalizedQuery)) {
      score += 40;
    }
    if (normAddons.includes(normalizedQuery)) {
      score += 36;
    }
    if (normIncluded.includes(normalizedQuery)) {
      score += 32;
    }
    if (normDesc.includes(normalizedQuery)) {
      score += 22;
    }

    // Per-token fuzzy evaluation (ensures multi-word queries match reliably)
    let matchedTokens = 0;
    for (const token of queryTokens) {
      const titleHit = fuzzyTokenMatch(token, titleWords);
      const secHit = fuzzyTokenMatch(token, secondaryWords);
      const tokenBest = Math.max(titleHit * 1.4, secHit * 0.9);
      if (tokenBest > 0) {
        matchedTokens++;
        score += tokenBest;
      }
    }

    // Require all tokens to match unless there's at least a strong direct substring match
    const thresholdMet =
      matchedTokens === queryTokens.length ||
      normTitle.includes(normalizedQuery) ||
      normCategory.includes(normalizedQuery);

    if (thresholdMet && score > 0) {
      scores.set(dish._id, score);
      scoredItems.push({ dish, score });
    }
  }

  scoredItems.sort((a, b) => b.score - a.score);

  return {
    dishes: scoredItems.map((entry) => entry.dish),
    scores,
    detectedMaxPrice: maxPrice,
  };
}
