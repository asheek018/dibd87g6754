export type BrandContent = {
  name: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  office: string;
  copyright: string;
  /** WhatsApp number in any format, e.g. "+880 1957-159967". */
  whatsapp: string;
  /** Pre-filled text when a visitor opens WhatsApp chat. */
  whatsappMessage: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  youtube: string;
  /** Shows the floating WhatsApp button on every public page. */
  floatingWhatsapp: boolean;
};

export type NavLink = { label: string; href: string };

/** Header and footer links. */
export type NavigationContent = {
  header: NavLink[];
  headerCtaLabel: string;
  footerCompany: NavLink[];
  footerResources: NavLink[];
};

/**
 * Headings of the homepage sections. Wrap words in *asterisks* to show them
 * in the highlighted italic style, e.g. "What *you* get".
 */
export type HeadingsContent = {
  whyEyebrow: string;
  whyTitle: string;
  servicesEyebrow: string;
  servicesTitle: string;
  servicesIntro: string;
  workEyebrow: string;
  workTitle: string;
  workIntro: string;
  pricingEyebrow: string;
  pricingTitle: string;
  pricingIntro: string;
  testimonialsEyebrow: string;
  testimonialsTitle: string;
  testimonialsIntro: string;
  faqEyebrow: string;
  faqTitle: string;
  faqIntro: string;
  blogEyebrow: string;
  blogTitle: string;
  blogIntro: string;
};

/** A "Why choose us" card. Leave the image empty to use the built-in illustration. */
export type WhyItem = {
  id: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
};

/**
 * Site-wide SEO and business details. Everything here feeds metadata and
 * structured data, so leave a field empty rather than guessing: empty fields
 * are simply left out of the markup.
 */
export type SeoContent = {
  siteTitle: string;
  defaultDescription: string;
  keywords: string[];
  ogImage: string;
  ogImageAlt: string;
  twitterHandle: string;
  sameAs: string[];
  logo: string;
  businessType: string;
  legalName: string;
  foundingYear: string;
  streetAddress: string;
  locality: string;
  region: string;
  postalCode: string;
  country: string;
  latitude: string;
  longitude: string;
  mapsUrl: string;
  mapEmbedUrl: string;
  openingHours: string[];
  areaServed: string[];
  priceRange: string;
};

/** Titles, descriptions and intro copy for the standalone public pages. */
export type PagesContent = {
  homeTitle: string;
  homeDescription: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutH1: string;
  aboutIntro: string;
  aboutBody: string;
  servicesTitle: string;
  servicesDescription: string;
  servicesH1: string;
  servicesIntro: string;
  caseStudiesTitle: string;
  caseStudiesDescription: string;
  caseStudiesH1: string;
  caseStudiesIntro: string;
  blogTitle: string;
  blogDescription: string;
  blogH1: string;
  blogIntro: string;
  contactTitle: string;
  contactDescription: string;
  contactH1: string;
  contactIntro: string;
};

export type HeroContent = {
  badge: string;
  titleStart: string;
  titleHighlight: string;
  titleEnd: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  /** Optional background image behind the hero. */
  backgroundImage: string;
  /** Words in the scrolling strip under the hero. */
  capabilities: string[];
};

export type CtaContent = {
  titleStart: string;
  titleHighlight: string;
  titleMiddle: string;
  titleHighlight2: string;
  subtitle: string;
  buttonLabel: string;
  buttonHref: string;
};

export type ServiceItem = {
  id: string;
  title: string;
  details: string;
  icon: string;
  badge: string;
  href: string;
};

/** A dedicated service page at /services/[id]. */
export type ServicePageItem = {
  id: string;
  name: string;
  h1: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  body: string;
  deliverables: string[];
  image: string;
  imageAlt: string;
};

export type CaseStudyItem = {
  id: string;
  title: string;
  description: string;
  badges: { text: string }[];
  thumbnail: string;
  imageAlt: string;
  client: string;
  industry: string;
  body: string;
  seoTitle: string;
  seoDescription: string;
  href: string;
};

export type PlanItem = {
  id: string;
  name: string;
  monthly: number;
  yearly: number;
  popular: boolean;
  features: string[];
};

export type TestimonialItem = {
  id: string;
  quote: string;
  author: string;
  role: string;
  image: string;
};

export type FaqItem = {
  id: string;
  q: string;
  a: string;
};

/** A blog article at /blog/[id]. Posts without a body are not published. */
export type BlogPostItem = {
  id: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  description: string;
  body: string;
  thumbnail: string;
  imageAlt: string;
  author: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
};

export type SiteContent = {
  brand: BrandContent;
  navigation: NavigationContent;
  headings: HeadingsContent;
  why: WhyItem[];
  seo: SeoContent;
  pages: PagesContent;
  hero: HeroContent;
  services: ServiceItem[];
  servicePages: ServicePageItem[];
  caseStudies: CaseStudyItem[];
  plans: PlanItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  blogPosts: BlogPostItem[];
  cta: CtaContent;
};

export type SectionKey = keyof SiteContent;
