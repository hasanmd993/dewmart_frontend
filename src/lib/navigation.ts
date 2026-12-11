export type NavLink = {
  href: string;
  label: string;
  /** Always styled teal + underlined (sale/campaign links) */
  highlight?: boolean;
};

export const navLinks: NavLink[] = [
  { href: "/", label: "HOME" },
  { href: "/best-deals", label: "Best Deals", highlight: true },
  { href: "/new-in", label: "New Arrivals" },
  { href: "/brands", label: "Brands" },
  { href: "/blogs", label: "Beauty Journal" },
];
