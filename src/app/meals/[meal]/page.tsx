import MealTimingClient from "./MealTimingClient";

export function generateStaticParams() {
  return [
    { meal: "breakfast" },
    { meal: "lunch" },
    { meal: "snacks" },
    { meal: "dinner" },
  ];
}

export default function MealTimingPage() {
  return <MealTimingClient />;
}
