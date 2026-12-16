import type { SectionKey } from "./types";

/**
 * Field definitions drive both the dashboard editor UI and the server-side
 * validation of everything an admin saves.
 */
export type FieldType =
  | "text"
  | "textarea"
  | "markdown"
  | "url"
  | "image"
  | "media"
  | "select"
  | "date"
  | "number"
  | "boolean"
  | "stringList"
  | "list";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  /** For `list` fields: the fields of each item. */
  fields?: FieldDef[];
  /** For `list` fields: which field to show as the item heading. */
  itemTitleField?: string;
  maxLength?: number;
  /** Optional fields may be left empty (and may be missing in older saved data). */
  optional?: boolean;
  /** Normalise to a lowercase URL slug (letters, numbers and dashes). */
  slug?: boolean;
  /** For `select` fields: the allowed values. The first is the default. */
  options?: { value: string; label: string }[];
  /** Show this field only when another field of the same form has one of these values. */
  showIf?: { field: string; values: string[] };
};

export type SectionDef = {
  key: SectionKey;
  title: string;
  description: string;
  /** `object` = one form; `list` = repeatable items. */
  kind: "object" | "list";
  fields: FieldDef[];
  itemTitleField?: string;
  itemLabel?: string;
};

const ID: FieldDef = { name: "id", label: "ID (unique, no spaces)", type: "text", maxLength: 80 };
const SLUG: FieldDef = {
  name: "id",
  label: "URL slug (lowercase words joined by -)",
  type: "text",
  maxLength: 80,
  slug: true,
  help: "Becomes part of the page address. Changing it changes the URL.",
};
const SEO_TITLE: FieldDef = {
  name: "seoTitle",
  label: "SEO title (optional, ~50–60 characters)",
  type: "text",
  maxLength: 90,
  optional: true,
};
const SEO_DESCRIPTION: FieldDef = {
  name: "seoDescription",
  label: "Meta description (optional, ~150–160 characters)",
  type: "textarea",
  maxLength: 220,
  optional: true,
};
const BODY_HELP =
  "Markdown: ## Heading, ### Subheading, **bold**, *italic*, [link](/contact), - list item, ![alt text](image URL). Put a video on its own line as @[video](URL).";

function headingFields(prefix: string, label: string, withIntro = true): FieldDef[] {
  const fields: FieldDef[] = [
    { name: `${prefix}Eyebrow`, label: `${label} — small label`, type: "text", maxLength: 40 },
    { name: `${prefix}Title`, label: `${label} — heading`, type: "text", maxLength: 200 },
  ];
  if (withIntro) fields.push({ name: `${prefix}Intro`, label: `${label} — intro (optional)`, type: "textarea", maxLength: 300, optional: true });
  return fields;
}

function pageFields(prefix: string, label: string, withIntro = true): FieldDef[] {
  const fields: FieldDef[] = [
    { name: `${prefix}Title`, label: `${label} — SEO title`, type: "text", maxLength: 90 },
    { name: `${prefix}Description`, label: `${label} — meta description`, type: "textarea", maxLength: 220 },
  ];
  if (withIntro) {
    fields.push(
      { name: `${prefix}H1`, label: `${label} — main heading (H1)`, type: "text", maxLength: 120 },
      { name: `${prefix}Intro`, label: `${label} — intro paragraph`, type: "textarea", maxLength: 600 },
    );
  }
  return fields;
}

export const SECTIONS: SectionDef[] = [
  {
    key: "brand",
    title: "Company & contact",
    description: "Company name, tagline and contact details shown in the header, footer and page title.",
    kind: "object",
    fields: [
      { name: "name", label: "Company name", type: "text", maxLength: 80 },
      { name: "tagline", label: "Tagline", type: "text", maxLength: 160 },
      { name: "description", label: "Short description (SEO)", type: "textarea", maxLength: 300 },
      { name: "email", label: "Email", type: "text", maxLength: 120 },
      { name: "phone", label: "Phone (for the Call button)", type: "text", maxLength: 40 },
      { name: "whatsapp", label: "WhatsApp number", type: "text", maxLength: 40, optional: true, help: "Any format, e.g. 01957-159967 or +880 1957-159967." },
      {
        name: "whatsappMessage",
        label: "WhatsApp greeting (pre-filled message)",
        type: "text",
        maxLength: 200,
        optional: true,
      },
      { name: "floatingWhatsapp", label: "Show the floating WhatsApp button on every page", type: "boolean" },
      { name: "office", label: "Office location (as shown on the site)", type: "text", maxLength: 200 },
      { name: "facebook", label: "Facebook page URL", type: "url", maxLength: 300, optional: true },
      { name: "instagram", label: "Instagram URL", type: "url", maxLength: 300, optional: true },
      { name: "linkedin", label: "LinkedIn URL", type: "url", maxLength: 300, optional: true },
      { name: "youtube", label: "YouTube URL", type: "url", maxLength: 300, optional: true },
      { name: "copyright", label: "Copyright line", type: "text", maxLength: 200 },
    ],
  },
  {
    key: "navigation",
    title: "Menus",
    description: "Links in the header menu and footer. Custom pages can also add themselves to the menu.",
    kind: "object",
    fields: [
      {
        name: "header",
        label: "Header menu",
        type: "list",
        itemTitleField: "label",
        fields: [
          { name: "label", label: "Label", type: "text", maxLength: 40 },
          { name: "href", label: "Link (e.g. /services or /#pricing)", type: "url", maxLength: 300 },
        ],
      },
      { name: "headerCtaLabel", label: "Header button label (opens the contact popup)", type: "text", maxLength: 30 },
      {
        name: "footerCompany",
        label: "Footer — Company links",
        type: "list",
        itemTitleField: "label",
        fields: [
          { name: "label", label: "Label", type: "text", maxLength: 40 },
          { name: "href", label: "Link", type: "url", maxLength: 300 },
        ],
      },
      {
        name: "footerResources",
        label: "Footer — Resources links",
        type: "list",
        itemTitleField: "label",
        fields: [
          { name: "label", label: "Label", type: "text", maxLength: 40 },
          { name: "href", label: "Link", type: "url", maxLength: 300 },
        ],
      },
    ],
  },
  {
    key: "headings",
    title: "Section headings",
    description: "Small label, heading and intro of each homepage section. Wrap words in *asterisks* to highlight them.",
    kind: "object",
    fields: [
      ...headingFields("why", "Why choose us", false),
      ...headingFields("services", "Services"),
      ...headingFields("work", "Case studies"),
      ...headingFields("pricing", "Pricing"),
      ...headingFields("testimonials", "Testimonials"),
      ...headingFields("faq", "FAQ"),
      ...headingFields("blog", "Blog"),
    ],
  },
  {
    key: "why",
    title: "Why choose us",
    description: "The cards under “Why choose us”. Leave a card's image empty to keep its built-in illustration.",
    kind: "list",
    itemLabel: "card",
    itemTitleField: "title",
    fields: [
      ID,
      { name: "title", label: "Title", type: "text", maxLength: 100 },
      { name: "text", label: "Text", type: "textarea", maxLength: 300 },
      { name: "image", label: "Image (optional)", type: "image", maxLength: 500, optional: true },
      { name: "imageAlt", label: "Image description (alt text)", type: "text", maxLength: 160, optional: true },
    ],
  },
  {
    key: "seo",
    title: "SEO & business info",
    description: "Search, social sharing and Google business details. Leave anything you are unsure of empty — empty fields are left out of the structured data.",
    kind: "object",
    fields: [
      { name: "siteTitle", label: "Default site title", type: "text", maxLength: 90 },
      { name: "defaultDescription", label: "Default meta description", type: "textarea", maxLength: 220 },
      { name: "keywords", label: "Focus keywords (for reference; not shown to visitors)", type: "stringList", maxLength: 100, optional: true },
      { name: "ogImage", label: "Default social sharing image (1200×630)", type: "image", maxLength: 500, optional: true, help: "Leave empty to use the automatically generated image." },
      { name: "ogImageAlt", label: "Social image description", type: "text", maxLength: 160, optional: true },
      { name: "twitterHandle", label: "X / Twitter handle (e.g. @digitalinventorybd)", type: "text", maxLength: 40, optional: true },
      { name: "sameAs", label: "Official social profile URLs (Facebook, LinkedIn, Instagram…)", type: "stringList", maxLength: 300, optional: true },
      { name: "logo", label: "Logo URL for Google (square, at least 112×112)", type: "image", maxLength: 500, optional: true, help: "Leave empty to use /logo.png." },
      { name: "businessType", label: "Business type (schema.org)", type: "text", maxLength: 60, help: "ProfessionalService is a good fit for an agency with an office clients can visit." },
      { name: "legalName", label: "Registered legal name", type: "text", maxLength: 120, optional: true },
      { name: "foundingYear", label: "Founding year", type: "text", maxLength: 4, optional: true },
      { name: "streetAddress", label: "Street address (only if you have a real office)", type: "text", maxLength: 200, optional: true },
      { name: "locality", label: "City / area (e.g. Dhaka)", type: "text", maxLength: 80, optional: true },
      { name: "region", label: "Division (e.g. Dhaka Division)", type: "text", maxLength: 80, optional: true },
      { name: "postalCode", label: "Postal code", type: "text", maxLength: 12, optional: true },
      { name: "country", label: "Country code", type: "text", maxLength: 2 },
      { name: "latitude", label: "Latitude (from Google Maps)", type: "text", maxLength: 20, optional: true },
      { name: "longitude", label: "Longitude (from Google Maps)", type: "text", maxLength: 20, optional: true },
      { name: "mapsUrl", label: "Google Maps / Business Profile link", type: "url", maxLength: 500, optional: true },
      { name: "mapEmbedUrl", label: "Google Maps embed URL (https://www.google.com/maps/embed?…)", type: "url", maxLength: 1000, optional: true },
      { name: "openingHours", label: "Opening hours (e.g. Sa-Th 10:00-19:00)", type: "stringList", maxLength: 40, optional: true },
      { name: "areaServed", label: "Areas served", type: "stringList", maxLength: 80, optional: true },
      { name: "priceRange", label: "Price range (e.g. $$)", type: "text", maxLength: 10, optional: true },
    ],
  },
  {
    key: "pages",
    title: "Page titles & intros",
    description: "SEO titles, meta descriptions and opening copy for the homepage, About, Services, Case studies, Blog and Contact pages.",
    kind: "object",
    fields: [
      ...pageFields("home", "Homepage", false),
      ...pageFields("about", "About"),
      { name: "aboutBody", label: "About — page content", type: "markdown", maxLength: 12000, help: BODY_HELP },
      ...pageFields("services", "Services"),
      ...pageFields("caseStudies", "Case studies"),
      ...pageFields("blog", "Blog"),
      ...pageFields("contact", "Contact"),
    ],
  },
  {
    key: "hero",
    title: "Hero",
    description: "The first screen of the homepage.",
    kind: "object",
    fields: [
      { name: "badge", label: "Badge text", type: "text", maxLength: 60 },
      { name: "titleStart", label: "Title — start", type: "text", maxLength: 80 },
      { name: "titleHighlight", label: "Title — highlighted (italic)", type: "text", maxLength: 80 },
      { name: "titleEnd", label: "Title — end", type: "text", maxLength: 80 },
      { name: "subtitle", label: "Subtitle", type: "textarea", maxLength: 300 },
      { name: "primaryCtaLabel", label: "Primary button label", type: "text", maxLength: 40 },
      { name: "primaryCtaHref", label: "Primary button link (/contact opens the contact popup)", type: "url", maxLength: 300 },
      { name: "secondaryCtaLabel", label: "Secondary button label", type: "text", maxLength: 40 },
      { name: "secondaryCtaHref", label: "Secondary button link", type: "url", maxLength: 300 },
      { name: "backgroundImage", label: "Background image (optional)", type: "image", maxLength: 500, optional: true },
      { name: "capabilities", label: "Scrolling strip under the hero", type: "stringList", maxLength: 60, optional: true },
    ],
  },
  {
    key: "services",
    title: "Services",
    description: "The service cards in the “What you get” section.",
    kind: "list",
    itemLabel: "service",
    itemTitleField: "title",
    fields: [
      ID,
      { name: "title", label: "Title", type: "text", maxLength: 80 },
      { name: "details", label: "Details", type: "textarea", maxLength: 200 },
      { name: "badge", label: "Badge", type: "text", maxLength: 40 },
      { name: "icon", label: "Icon image (optional, leave empty for the built-in icon)", type: "image", maxLength: 500, optional: true },
      { name: "href", label: "Link (e.g. /services/seo-services)", type: "url", maxLength: 300, optional: true },
    ],
  },
  {
    key: "servicePages",
    title: "Service pages",
    description: "One page per service at /services/<slug>. Write for the client's question, not for keywords.",
    kind: "list",
    itemLabel: "service page",
    itemTitleField: "name",
    fields: [
      SLUG,
      { name: "name", label: "Service name (used in menus and breadcrumbs)", type: "text", maxLength: 80 },
      { name: "h1", label: "Main heading (H1)", type: "text", maxLength: 120 },
      SEO_TITLE,
      SEO_DESCRIPTION,
      { name: "excerpt", label: "Short summary (cards and intro)", type: "textarea", maxLength: 400 },
      { name: "body", label: "Page content", type: "markdown", maxLength: 20000, help: BODY_HELP },
      { name: "deliverables", label: "What's included", type: "stringList", maxLength: 160, optional: true },
      { name: "image", label: "Featured image (optional)", type: "image", maxLength: 500, optional: true },
      { name: "imageAlt", label: "Featured image description (alt text)", type: "text", maxLength: 160, optional: true },
    ],
  },
  {
    key: "caseStudies",
    title: "Case studies",
    description: "Results shown in the case study section.",
    kind: "list",
    itemLabel: "case study",
    itemTitleField: "title",
    fields: [
      SLUG,
      { name: "title", label: "Title", type: "text", maxLength: 120 },
      { name: "description", label: "Description", type: "textarea", maxLength: 600 },
      {
        name: "badges",
        label: "Result badges",
        type: "list",
        itemTitleField: "text",
        fields: [{ name: "text", label: "Badge text", type: "text", maxLength: 60 }],
      },
      { name: "thumbnail", label: "Image", type: "image", maxLength: 500 },
      { name: "imageAlt", label: "Image description (alt text)", type: "text", maxLength: 160, optional: true },
      { name: "client", label: "Client name (only with permission)", type: "text", maxLength: 80, optional: true },
      { name: "industry", label: "Industry", type: "text", maxLength: 80, optional: true },
      {
        name: "body",
        label: "Full case study (optional — adds a page at /case-studies/<id>)",
        type: "markdown",
        maxLength: 20000,
        optional: true,
        help: BODY_HELP,
      },
      SEO_TITLE,
      SEO_DESCRIPTION,
      { name: "href", label: "Custom link (optional, used when there is no full case study)", type: "url", maxLength: 300, optional: true },
    ],
  },
  {
    key: "plans",
    title: "Pricing plans",
    description: "Plans in the pricing section. Prices are in USD per month.",
    kind: "list",
    itemLabel: "plan",
    itemTitleField: "name",
    fields: [
      ID,
      { name: "name", label: "Plan name", type: "text", maxLength: 40 },
      { name: "monthly", label: "Monthly price", type: "number" },
      { name: "yearly", label: "Price per month when billed yearly", type: "number" },
      { name: "popular", label: "Highlight as most popular", type: "boolean" },
      { name: "features", label: "Features", type: "stringList", maxLength: 100 },
    ],
  },
  {
    key: "testimonials",
    title: "Testimonials",
    description: "Client quotes. Only publish real quotes you have permission to use.",
    kind: "list",
    itemLabel: "testimonial",
    itemTitleField: "author",
    fields: [
      ID,
      { name: "quote", label: "Quote", type: "textarea", maxLength: 600 },
      { name: "author", label: "Author", type: "text", maxLength: 80 },
      { name: "role", label: "Role / company", type: "text", maxLength: 120 },
      { name: "image", label: "Photo", type: "image", maxLength: 500, optional: true },
    ],
  },
  {
    key: "faqs",
    title: "FAQ",
    description: "Frequently asked questions.",
    kind: "list",
    itemLabel: "question",
    itemTitleField: "q",
    fields: [
      ID,
      { name: "q", label: "Question", type: "text", maxLength: 200 },
      { name: "a", label: "Answer", type: "textarea", maxLength: 1200 },
    ],
  },
  {
    key: "blogPosts",
    title: "Blog posts",
    description: "Articles at /blog/<slug>. A post is only published once it has content.",
    kind: "list",
    itemLabel: "post",
    itemTitleField: "title",
    fields: [
      SLUG,
      { name: "title", label: "Title (H1)", type: "text", maxLength: 160 },
      SEO_TITLE,
      SEO_DESCRIPTION,
      { name: "description", label: "Summary (cards)", type: "textarea", maxLength: 400 },
      { name: "body", label: "Article", type: "markdown", maxLength: 40000, optional: true, help: BODY_HELP },
      { name: "thumbnail", label: "Featured image", type: "image", maxLength: 500, optional: true },
      { name: "imageAlt", label: "Featured image description (alt text)", type: "text", maxLength: 160, optional: true },
      { name: "author", label: "Author", type: "text", maxLength: 80 },
      { name: "category", label: "Category", type: "text", maxLength: 60, optional: true },
      { name: "publishedAt", label: "Published on", type: "date" },
      { name: "updatedAt", label: "Last updated (optional)", type: "date", optional: true },
    ],
  },
  {
    key: "cta",
    title: "Call to action",
    description: "The closing banner above the footer.",
    kind: "object",
    fields: [
      { name: "titleStart", label: "Title — start", type: "text", maxLength: 80 },
      { name: "titleHighlight", label: "Title — highlight 1", type: "text", maxLength: 80 },
      { name: "titleMiddle", label: "Title — middle", type: "text", maxLength: 80 },
      { name: "titleHighlight2", label: "Title — highlight 2", type: "text", maxLength: 80 },
      { name: "subtitle", label: "Subtitle", type: "textarea", maxLength: 300 },
      { name: "buttonLabel", label: "Button label", type: "text", maxLength: 40 },
      { name: "buttonHref", label: "Button link (/contact opens the contact popup)", type: "url", maxLength: 300 },
    ],
  },
];

export const SECTION_KEYS = SECTIONS.map((s) => s.key);

export function getSectionDef(key: string): SectionDef | undefined {
  return SECTIONS.find((s) => s.key === key);
}

export function isSectionKey(key: string): key is SectionKey {
  return SECTION_KEYS.includes(key as SectionKey);
}
