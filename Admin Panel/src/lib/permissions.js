export const ADMIN_PAGE_DEFINITIONS = [
  { key: "dashboard", label: "Dashboard", href: "/" },
  { key: "menu", label: "Menu", href: "/menu" },
  { key: "categories", label: "Categories", href: "/categories" },
  { key: "special-items", label: "Special Items", href: "/special-items" },
  { key: "analytics", label: "Analytics", href: "/analytics" },
  { key: "orders", label: "Orders", href: "/orders" },
  { key: "banners", label: "Banners", href: "/banners" },
  { key: "profile", label: "Profile", href: "/profile" },
  { key: "settings", label: "Settings", href: "/settings" },
];

export function isMasterAdmin(admin) {
  if (!admin) return false;
  return (
    admin.isMaster === true ||
    admin.role === "master" ||
    admin.role === "super_admin"
  );
}

export function canAccessPage(admin, pageKey) {
  if (!admin) return false;
  if (isMasterAdmin(admin)) return true;
  if (!Array.isArray(admin.allowedPages) || admin.allowedPages.length === 0) {
    return pageKey === "dashboard";
  }
  return admin.allowedPages.includes(pageKey);
}

export function getPageKeyForPath(pathname) {
  if (!pathname || pathname === "/") return "dashboard";
  if (pathname.startsWith("/menu") || pathname.startsWith("/add-dish")) {
    return "menu";
  }
  if (pathname.startsWith("/categories")) return "categories";
  if (pathname.startsWith("/special-items")) return "special-items";
  if (pathname.startsWith("/analytics")) return "analytics";
  if (pathname.startsWith("/orders")) return "orders";
  if (pathname.startsWith("/banners")) return "banners";
  if (pathname.startsWith("/profile")) return "profile";
  if (pathname.startsWith("/settings")) return "settings";
  return "dashboard";
}

export function getFirstAllowedHref(admin) {
  if (!admin || isMasterAdmin(admin)) return "/";
  const first = ADMIN_PAGE_DEFINITIONS.find((page) =>
    canAccessPage(admin, page.key)
  );
  return first ? first.href : "/";
}
