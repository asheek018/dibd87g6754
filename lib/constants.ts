export type NavItem = { label: string; href: string };

/** Main navigation. */
export const NAV_LINKS: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/case-studies" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Insights", href: "/blog" },
];

export const FOOTER_LINKS = {
  company: [
    { label: "About us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Case studies", href: "/case-studies" },
    { label: "Pricing", href: "/#pricing" },
    { label: "Contact", href: "/contact" },
  ],
  resources: [
    { label: "Blog", href: "/blog" },
    { label: "FAQ", href: "/#faq" },
    { label: "Log in", href: "/login" },
  ],
};

/** Shown in the scrolling strip under the hero. */
export const CAPABILITIES = [
  "Search Engine Optimization",
  "Paid Social",
  "Google Ads",
  "Content Strategy",
  "Brand Identity",
  "Conversion Rate Optimization",
  "Email Marketing",
  "Analytics & Reporting",
];
