import type { FieldDef } from "./sections";
import { ContentValidationError, validateObject } from "./validate";

/**
 * Page blocks: the building pieces an admin stacks to lay out a page. Each
 * block type declares its fields once; the dashboard builds its form from
 * them and the server validates saved blocks against the same definitions.
 */

export type BlockType =
  | "main"
  | "section"
  | "heading"
  | "richText"
  | "image"
  | "imageText"
  | "gallery"
  | "video"
  | "cards"
  | "columns"
  | "stats"
  | "accordion"
  | "cta"
  | "logos"
  | "contactForm"
  | "map"
  | "spacer";

export type Block = { id: string; type: BlockType; hidden: boolean } & Record<string, unknown>;

export type BlockDef = {
  type: BlockType;
  label: string;
  description: string;
  /** Name of a lucide icon used in the dashboard. */
  icon: string;
  fields: FieldDef[];
  /** Starting values when the block is added. */
  defaults?: Record<string, unknown>;
  /** Blocks without the shared style options (background, spacing, width). */
  noStyle?: boolean;
  /** Not offered in the "Add block" picker. */
  internal?: boolean;
};

/** Built-in website sections that can be placed on any page. */
export const SECTION_OPTIONS = [
  { value: "pricing", label: "Pricing plans" },
  { value: "services", label: "Services cards" },
  { value: "why", label: "Why choose us" },
  { value: "work", label: "Case studies showcase" },
  { value: "testimonials", label: "Testimonials" },
  { value: "faq", label: "FAQ" },
  { value: "blog", label: "Latest articles" },
  { value: "contactCta", label: "Contact call-to-action box" },
  { value: "homeCta", label: "Homepage call-to-action banner" },
  { value: "capabilities", label: "Capabilities ticker" },
  { value: "hero", label: "Homepage hero (contains the page's main H1 — use on the homepage only)" },
];

const BACKGROUNDS = [
  { value: "none", label: "None (page background)" },
  { value: "surface", label: "Card (slightly lighter)" },
  { value: "brand", label: "Brand plum" },
  { value: "glow", label: "Soft plum glow" },
];
const SPACING = [
  { value: "md", label: "Normal" },
  { value: "sm", label: "Small" },
  { value: "lg", label: "Large" },
  { value: "none", label: "None" },
];
const WIDTHS = [
  { value: "normal", label: "Normal" },
  { value: "narrow", label: "Narrow (text width)" },
  { value: "wide", label: "Wide" },
  { value: "full", label: "Full screen width" },
];
const ALIGN = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
];
const COLUMNS = [
  { value: "3", label: "3 columns" },
  { value: "2", label: "2 columns" },
  { value: "4", label: "4 columns" },
];
/** What a block button does. "contact" opens the contact popup (form, WhatsApp and call). */
export const BUTTON_ACTIONS = [
  { value: "contact", label: "Open the contact popup" },
  { value: "link", label: "Go to a link" },
  { value: "whatsapp", label: "Start a WhatsApp chat" },
  { value: "call", label: "Call the phone number" },
];

const MD_HELP =
  "Markdown: ## Heading, **bold**, *italic*, [link](/contact), - list item, ![alt](image URL), @[video](URL).";
const TITLE_HELP = "Wrap words in *asterisks* to highlight them.";

/** Style options every visible block has. */
export const STYLE_FIELDS: FieldDef[] = [
  { name: "background", label: "Background", type: "select", options: BACKGROUNDS },
  { name: "spacing", label: "Space above and below", type: "select", options: SPACING },
  { name: "width", label: "Content width", type: "select", options: WIDTHS },
  {
    name: "anchor",
    label: "Anchor ID (optional, for links like /page#pricing)",
    type: "text",
    maxLength: 40,
    optional: true,
    slug: true,
  },
];

function button(prefix: string, label: string): FieldDef[] {
  return [
    { name: `${prefix}Label`, label: `${label} — text (leave empty to hide)`, type: "text", maxLength: 40, optional: true },
    { name: `${prefix}Action`, label: `${label} — action`, type: "select", options: BUTTON_ACTIONS },
    {
      name: `${prefix}Href`,
      label: `${label} — link`,
      type: "url",
      maxLength: 300,
      optional: true,
      showIf: { field: `${prefix}Action`, values: ["link"] },
    },
  ];
}

export const BLOCK_DEFS: BlockDef[] = [
  {
    type: "main",
    label: "Page content",
    description: "The page's own content (heading, text, lists). It can be moved but not removed.",
    icon: "FileText",
    fields: [],
    noStyle: true,
    internal: true,
  },
  {
    type: "section",
    label: "Website section",
    description: "Reuse a ready-made section such as Pricing, Testimonials or FAQ. Its content is edited in Website content.",
    icon: "LayoutTemplate",
    fields: [{ name: "section", label: "Section", type: "select", options: SECTION_OPTIONS }],
    noStyle: true,
  },
  {
    type: "heading",
    label: "Heading",
    description: "A section title with a small label and an intro line.",
    icon: "Heading",
    fields: [
      { name: "eyebrow", label: "Small label above (optional)", type: "text", maxLength: 40, optional: true },
      { name: "title", label: "Heading", type: "text", maxLength: 200, help: TITLE_HELP },
      { name: "intro", label: "Intro (optional)", type: "textarea", maxLength: 500, optional: true },
      { name: "align", label: "Alignment", type: "select", options: ALIGN },
    ],
    defaults: { title: "A new *heading*", width: "normal" },
  },
  {
    type: "richText",
    label: "Text",
    description: "Paragraphs, lists, links, images and videos written in Markdown.",
    icon: "AlignLeft",
    fields: [{ name: "body", label: "Text", type: "markdown", maxLength: 30000, help: MD_HELP }],
    defaults: { body: "## Heading\n\nWrite your text here.", width: "narrow" },
  },
  {
    type: "image",
    label: "Image",
    description: "A single image with an optional caption and link.",
    icon: "Image",
    fields: [
      { name: "image", label: "Image", type: "image", maxLength: 500 },
      { name: "alt", label: "Image description (alt text, important for SEO)", type: "text", maxLength: 200 },
      { name: "caption", label: "Caption (optional)", type: "text", maxLength: 200, optional: true },
      { name: "href", label: "Link when clicked (optional)", type: "url", maxLength: 300, optional: true },
      {
        name: "ratio",
        label: "Shape",
        type: "select",
        options: [
          { value: "auto", label: "Original shape" },
          { value: "16/9", label: "Wide (16:9)" },
          { value: "21/9", label: "Banner (21:9)" },
          { value: "4/3", label: "Classic (4:3)" },
          { value: "1/1", label: "Square" },
        ],
      },
    ],
  },
  {
    type: "imageText",
    label: "Image + text",
    description: "An image beside a heading, text and a button.",
    icon: "Columns2",
    fields: [
      { name: "image", label: "Image", type: "image", maxLength: 500 },
      { name: "alt", label: "Image description (alt text)", type: "text", maxLength: 200 },
      {
        name: "imageSide",
        label: "Image position",
        type: "select",
        options: [
          { value: "left", label: "Image on the left" },
          { value: "right", label: "Image on the right" },
        ],
      },
      { name: "eyebrow", label: "Small label (optional)", type: "text", maxLength: 40, optional: true },
      { name: "title", label: "Heading", type: "text", maxLength: 200, help: TITLE_HELP },
      { name: "body", label: "Text", type: "markdown", maxLength: 8000, help: MD_HELP },
      ...button("button", "Button"),
    ],
    defaults: { title: "Tell your *story*", body: "Describe what makes you different.", buttonLabel: "Get started" },
  },
  {
    type: "gallery",
    label: "Gallery",
    description: "A grid of images.",
    icon: "LayoutGrid",
    fields: [
      { name: "title", label: "Heading (optional)", type: "text", maxLength: 200, optional: true, help: TITLE_HELP },
      { name: "columns", label: "Columns", type: "select", options: COLUMNS },
      {
        name: "images",
        label: "Images",
        type: "list",
        itemTitleField: "alt",
        fields: [
          { name: "image", label: "Image", type: "image", maxLength: 500 },
          { name: "alt", label: "Description (alt text)", type: "text", maxLength: 200 },
          { name: "caption", label: "Caption (optional)", type: "text", maxLength: 200, optional: true },
        ],
      },
    ],
  },
  {
    type: "video",
    label: "Video",
    description: "An uploaded video or a YouTube link.",
    icon: "Video",
    fields: [
      { name: "video", label: "Video (upload, library or YouTube link)", type: "media", maxLength: 500 },
      { name: "title", label: "Video title (for accessibility)", type: "text", maxLength: 160 },
      { name: "poster", label: "Cover image before playing (optional, uploaded videos only)", type: "image", maxLength: 500, optional: true },
      { name: "caption", label: "Caption (optional)", type: "text", maxLength: 200, optional: true },
    ],
  },
  {
    type: "cards",
    label: "Cards",
    description: "A grid of cards with an icon or image, a title, text and a link.",
    icon: "Rows3",
    fields: [
      { name: "eyebrow", label: "Small label (optional)", type: "text", maxLength: 40, optional: true },
      { name: "title", label: "Heading (optional)", type: "text", maxLength: 200, optional: true, help: TITLE_HELP },
      { name: "intro", label: "Intro (optional)", type: "textarea", maxLength: 400, optional: true },
      { name: "columns", label: "Columns", type: "select", options: COLUMNS },
      {
        name: "items",
        label: "Cards",
        type: "list",
        itemTitleField: "title",
        fields: [
          { name: "image", label: "Image or icon (optional)", type: "image", maxLength: 500, optional: true },
          { name: "title", label: "Title", type: "text", maxLength: 120 },
          { name: "text", label: "Text", type: "textarea", maxLength: 500 },
          { name: "linkLabel", label: "Link text (optional)", type: "text", maxLength: 40, optional: true },
          { name: "href", label: "Link (optional)", type: "url", maxLength: 300, optional: true },
        ],
      },
    ],
    defaults: {
      items: [
        { image: "", title: "First card", text: "Short description.", linkLabel: "", href: "" },
        { image: "", title: "Second card", text: "Short description.", linkLabel: "", href: "" },
        { image: "", title: "Third card", text: "Short description.", linkLabel: "", href: "" },
      ],
    },
  },
  {
    type: "columns",
    label: "Text columns",
    description: "Two to four columns of text, each with an optional image.",
    icon: "Columns3",
    fields: [
      { name: "title", label: "Heading (optional)", type: "text", maxLength: 200, optional: true, help: TITLE_HELP },
      {
        name: "items",
        label: "Columns",
        type: "list",
        itemTitleField: "title",
        fields: [
          { name: "image", label: "Image (optional)", type: "image", maxLength: 500, optional: true },
          { name: "alt", label: "Image description", type: "text", maxLength: 200, optional: true },
          { name: "title", label: "Title", type: "text", maxLength: 120 },
          { name: "body", label: "Text", type: "markdown", maxLength: 4000, help: MD_HELP },
        ],
      },
    ],
    defaults: {
      items: [
        { image: "", alt: "", title: "Column one", body: "Text for the first column." },
        { image: "", alt: "", title: "Column two", body: "Text for the second column." },
      ],
    },
  },
  {
    type: "stats",
    label: "Numbers",
    description: "Key figures in large type. Only use numbers you can back up.",
    icon: "ChartNoAxesColumn",
    fields: [
      { name: "title", label: "Heading (optional)", type: "text", maxLength: 200, optional: true, help: TITLE_HELP },
      {
        name: "items",
        label: "Numbers",
        type: "list",
        itemTitleField: "label",
        fields: [
          { name: "value", label: "Number (e.g. 120+)", type: "text", maxLength: 20 },
          { name: "label", label: "Label", type: "text", maxLength: 80 },
        ],
      },
    ],
  },
  {
    type: "accordion",
    label: "Questions & answers",
    description: "Expandable questions, e.g. FAQs for this page.",
    icon: "ListCollapse",
    fields: [
      { name: "title", label: "Heading (optional)", type: "text", maxLength: 200, optional: true, help: TITLE_HELP },
      {
        name: "items",
        label: "Questions",
        type: "list",
        itemTitleField: "q",
        fields: [
          { name: "q", label: "Question", type: "text", maxLength: 200 },
          { name: "a", label: "Answer", type: "markdown", maxLength: 3000 },
        ],
      },
    ],
  },
  {
    type: "cta",
    label: "Call to action",
    description: "A banner with a heading, text and up to two buttons.",
    icon: "Megaphone",
    fields: [
      { name: "title", label: "Heading", type: "text", maxLength: 200, help: TITLE_HELP },
      { name: "text", label: "Text (optional)", type: "textarea", maxLength: 400, optional: true },
      ...button("primary", "Main button"),
      ...button("secondary", "Second button"),
    ],
    defaults: {
      title: "Ready to *grow*?",
      text: "Tell us about your goals and we'll reply with honest next steps.",
      primaryLabel: "Get started",
      primaryAction: "contact",
      secondaryLabel: "Chat on WhatsApp",
      secondaryAction: "whatsapp",
      background: "brand",
    },
  },
  {
    type: "logos",
    label: "Logos",
    description: "A row of client or partner logos (only with their permission).",
    icon: "Award",
    fields: [
      { name: "title", label: "Heading (optional)", type: "text", maxLength: 200, optional: true, help: TITLE_HELP },
      {
        name: "logos",
        label: "Logos",
        type: "list",
        itemTitleField: "alt",
        fields: [
          { name: "image", label: "Logo", type: "image", maxLength: 500 },
          { name: "alt", label: "Company name", type: "text", maxLength: 120 },
          { name: "href", label: "Link (optional)", type: "url", maxLength: 300, optional: true },
        ],
      },
    ],
  },
  {
    type: "contactForm",
    label: "Contact form",
    description: "The contact form with WhatsApp and call buttons.",
    icon: "Mail",
    fields: [
      { name: "title", label: "Heading", type: "text", maxLength: 200, help: TITLE_HELP },
      { name: "intro", label: "Intro (optional)", type: "textarea", maxLength: 400, optional: true },
    ],
    defaults: { title: "Let's *talk*", intro: "Send us a message, chat on WhatsApp or call us directly." },
  },
  {
    type: "map",
    label: "Map",
    description: "A Google Maps embed (Share → Embed a map → copy the src URL).",
    icon: "MapPin",
    fields: [
      { name: "title", label: "Heading (optional)", type: "text", maxLength: 200, optional: true },
      { name: "embedUrl", label: "Google Maps embed URL (https://www.google.com/maps/embed?…)", type: "url", maxLength: 1500 },
    ],
  },
  {
    type: "spacer",
    label: "Spacer / divider",
    description: "Empty space, optionally with a line.",
    icon: "SeparatorHorizontal",
    fields: [
      {
        name: "size",
        label: "Height",
        type: "select",
        options: [
          { value: "md", label: "Medium" },
          { value: "sm", label: "Small" },
          { value: "lg", label: "Large" },
        ],
      },
      { name: "divider", label: "Show a line", type: "boolean" },
    ],
    noStyle: true,
  },
];

export function getBlockDef(type: string) {
  return BLOCK_DEFS.find((d) => d.type === type);
}

/** All fields of a block type, including the shared style options. */
export function blockFields(def: BlockDef): FieldDef[] {
  return def.noStyle ? def.fields : [...def.fields, ...STYLE_FIELDS];
}

/** A new block of a type with its starting values. */
export function createBlock(type: BlockType): Block {
  const def = getBlockDef(type);
  if (!def) throw new Error(`Unknown block type: ${type}`);
  const raw: Record<string, unknown> = { ...(def.defaults ?? {}) };
  const clean = validateObject(blockFields(def), raw, type);
  return { id: `${type}-${crypto.randomUUID().slice(0, 8)}`, type, hidden: false, ...clean };
}

const MAX_BLOCKS = 80;

/** Validates a saved list of blocks. With `requireMain`, exactly one "main" block is kept (added if missing). */
export function validateBlocks(input: unknown, opts: { requireMain: boolean; path?: string }): Block[] {
  const path = opts.path ?? "blocks";
  if (!Array.isArray(input)) throw new ContentValidationError("Blocks must be a list", path);
  if (input.length > MAX_BLOCKS) throw new ContentValidationError(`A page can have at most ${MAX_BLOCKS} blocks`, path);
  const seen = new Set<string>();
  let hasMain = false;
  const out: Block[] = [];
  input.forEach((raw, i) => {
    if (!raw || typeof raw !== "object") throw new ContentValidationError(`Block #${i + 1} is invalid`, `${path}[${i}]`);
    const r = raw as Record<string, unknown>;
    const def = getBlockDef(String(r.type));
    if (!def) throw new ContentValidationError(`Block #${i + 1} has an unknown type`, `${path}[${i}].type`);
    if (def.type === "main") {
      if (!opts.requireMain || hasMain) return; // only pages with their own content keep one
      hasMain = true;
    }
    let id = typeof r.id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(r.id) ? r.id : `${def.type}-${i}`;
    while (seen.has(id)) id = `${id}-${i}`;
    seen.add(id);
    const clean = validateObject(blockFields(def), r, `${path}[${i}]`);
    out.push({ id, type: def.type, hidden: r.hidden === true, ...clean });
  });
  if (opts.requireMain && !hasMain) out.unshift({ id: "main", type: "main", hidden: false });
  return out;
}

/* ------------------------------------------------------------------ */
/* Layouts of the built-in pages                                        */
/* ------------------------------------------------------------------ */

export type LayoutKey = "home" | "about" | "services" | "service" | "caseStudies" | "caseStudy" | "blog" | "post" | "contact";

export const LAYOUT_PAGES: { key: LayoutKey; title: string; description: string; path: string; hasMain: boolean }[] = [
  { key: "home", title: "Homepage", description: "Order, hide or add sections on the homepage.", path: "/", hasMain: false },
  { key: "about", title: "About", description: "Blocks around the About page content.", path: "/about", hasMain: true },
  { key: "services", title: "Services", description: "The services overview page.", path: "/services", hasMain: true },
  { key: "service", title: "Every service page", description: "Blocks added here appear on every service page.", path: "/services/seo-services", hasMain: true },
  { key: "caseStudies", title: "Case studies", description: "The case studies overview page.", path: "/case-studies", hasMain: true },
  { key: "caseStudy", title: "Every case study page", description: "Blocks added here appear on every case study page.", path: "/case-studies", hasMain: true },
  { key: "blog", title: "Blog", description: "The blog overview page.", path: "/blog", hasMain: true },
  { key: "post", title: "Every blog article", description: "Blocks added here appear on every article.", path: "/blog", hasMain: true },
  { key: "contact", title: "Contact", description: "The contact page.", path: "/contact", hasMain: true },
];

export function isLayoutKey(key: string): key is LayoutKey {
  return LAYOUT_PAGES.some((p) => p.key === key);
}

const section = (id: string, name: string): Block => ({ id: `section-${id}`, type: "section", hidden: false, section: name });
const main: Block = { id: "main", type: "main", hidden: false };

export const DEFAULT_LAYOUTS: Record<LayoutKey, Block[]> = {
  home: [
    section("hero", "hero"),
    section("why", "why"),
    section("services", "services"),
    section("work", "work"),
    section("pricing", "pricing"),
    section("testimonials", "testimonials"),
    section("faq", "faq"),
    section("blog", "blog"),
    section("cta", "homeCta"),
  ],
  about: [main, section("why", "why"), section("cta", "contactCta")],
  services: [main, section("pricing", "pricing"), section("cta", "contactCta")],
  service: [main, section("cta", "contactCta")],
  caseStudies: [main, section("cta", "contactCta")],
  caseStudy: [main, section("cta", "contactCta")],
  blog: [main, section("cta", "contactCta")],
  post: [main, section("cta", "contactCta")],
  contact: [main],
};

/* ------------------------------------------------------------------ */
/* Custom pages                                                         */
/* ------------------------------------------------------------------ */

export type CustomPage = {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  navLabel: string;
  showInHeader: boolean;
  showInFooter: boolean;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  heroStyle: string;
  eyebrow: string;
  intro: string;
  heroImage: string;
  heroImageAlt: string;
  blocks: Block[];
  updatedAt: string;
};

/** Paths already used by the site, so a custom page can't take them. */
export const RESERVED_SLUGS = new Set([
  "about", "services", "case-studies", "blog", "contact", "login", "register", "dashboard", "api", "og",
  "sitemap.xml", "robots.txt", "manifest.webmanifest", "icon", "icon.svg", "apple-icon", "apple-icon.png", "favicon.ico",
  "opengraph-image", "_next", "home", "index",
]);

export const CUSTOM_PAGE_FIELDS: FieldDef[] = [
  { name: "title", label: "Page title (main heading, H1)", type: "text", maxLength: 120 },
  {
    name: "slug",
    label: "Page address",
    type: "text",
    maxLength: 80,
    slug: true,
    help: "Lowercase words joined by -. The page will be at /your-address.",
  },
  { name: "published", label: "Published (visible on the website)", type: "boolean" },
  { name: "seoTitle", label: "SEO title (optional, ~50–60 characters)", type: "text", maxLength: 90, optional: true },
  { name: "seoDescription", label: "Meta description (~150–160 characters)", type: "textarea", maxLength: 220, optional: true },
  { name: "ogImage", label: "Social sharing image (optional, 1200×630)", type: "image", maxLength: 500, optional: true },
  {
    name: "heroStyle",
    label: "Page header",
    type: "select",
    options: [
      { value: "simple", label: "Heading with intro" },
      { value: "image", label: "Heading with intro and image" },
      { value: "none", label: "None — start with my blocks" },
    ],
  },
  { name: "eyebrow", label: "Small label above the heading (optional)", type: "text", maxLength: 40, optional: true },
  { name: "intro", label: "Intro under the heading (optional)", type: "textarea", maxLength: 600, optional: true },
  { name: "heroImage", label: "Header image", type: "image", maxLength: 500, optional: true, showIf: { field: "heroStyle", values: ["image"] } },
  { name: "heroImageAlt", label: "Header image description", type: "text", maxLength: 200, optional: true, showIf: { field: "heroStyle", values: ["image"] } },
  { name: "navLabel", label: "Menu label (optional, defaults to the title)", type: "text", maxLength: 40, optional: true },
  { name: "showInHeader", label: "Show in the header menu", type: "boolean" },
  { name: "showInFooter", label: "Show in the footer", type: "boolean" },
];

/** Validates a custom page (meta fields + blocks). */
export function validateCustomPage(input: unknown, id: string, opts: { touch?: boolean } = {}): CustomPage {
  const meta = validateObject(CUSTOM_PAGE_FIELDS, input, "page") as Record<string, unknown>;
  const slug = String(meta.slug ?? "");
  if (!slug) throw new ContentValidationError("Give the page an address", "page.slug");
  if (RESERVED_SLUGS.has(slug)) throw new ContentValidationError(`“/${slug}” is already used by the website. Choose another address.`, "page.slug");
  if (!String(meta.title ?? "").trim()) throw new ContentValidationError("Give the page a title", "page.title");
  const blocks = validateBlocks((input as Record<string, unknown>).blocks ?? [], { requireMain: false, path: "page.blocks" });
  const stored = (input as Record<string, unknown>).updatedAt;
  const updatedAt =
    !opts.touch && typeof stored === "string" && !Number.isNaN(Date.parse(stored)) ? stored : new Date().toISOString();
  return { ...(meta as Omit<CustomPage, "id" | "blocks" | "updatedAt">), id, blocks, updatedAt };
}
