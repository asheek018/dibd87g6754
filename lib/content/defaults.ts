import { CAPABILITIES } from "@/lib/constants";
import type { SiteContent } from "./types";
import { DEFAULT_BLOG_POSTS, DEFAULT_SERVICE_PAGES } from "./default-pages";

/**
 * Default website content. Used until an admin saves a section in the
 * dashboard, and as a fallback if the database is unreachable.
 *
 * Business details (address, phone, map) are intentionally empty: fill them in
 * from the dashboard with your real details. Nothing here is invented.
 */
export const DEFAULT_CONTENT: SiteContent = {
  brand: {
    name: "Digital Inventory BD",
    tagline: "we speak clear marketing, not buzzwords",
    description:
      "Digital Inventory BD is a digital marketing agency in Bangladesh for SEO, social media, Facebook and Google Ads, content, websites and branding.",
    email: "hello@example.com",
    phone: "+880 1957-159967",
    office: "Bangladesh",
    copyright: "© Digital Inventory BD. All rights reserved.",
    whatsapp: "+880 1957-159967",
    whatsappMessage: "Hi Digital Inventory BD, I'd like to know more about your services.",
    facebook: "https://www.facebook.com/Digital.Inventory.BD/",
    instagram: "https://www.instagram.com/digital_inventory",
    linkedin: "https://www.linkedin.com/company/digitalinventorybd/",
    youtube: "",
    floatingWhatsapp: true,
  },
  navigation: {
    header: [
      { label: "About", href: "/about" },
      { label: "Services", href: "/services" },
      { label: "Work", href: "/case-studies" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Insights", href: "/blog" },
    ],
    headerCtaLabel: "Book a call",
    footerCompany: [
      { label: "About us", href: "/about" },
      { label: "Services", href: "/services" },
      { label: "Case studies", href: "/case-studies" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Contact", href: "/contact" },
    ],
    footerResources: [
      { label: "Blog", href: "/blog" },
      { label: "FAQ", href: "/#faq" },
      { label: "Log in", href: "/login" },
    ],
  },
  headings: {
    whyEyebrow: "Why choose us",
    whyTitle: "We partner with ambitious teams *at home and abroad*, helping them *grow their brands* and their business *online.*",
    servicesEyebrow: "Services",
    servicesTitle: "What *you* get",
    servicesIntro: "Strategy and execution under one roof, shaped around your brand, tone and audience.",
    workEyebrow: "Case studies",
    workTitle: "Proven *results*",
    workIntro: "Real campaigns, measurable outcomes and marketing systems built to scale.",
    pricingEyebrow: "Pricing",
    pricingTitle: "Choose a *plan* that works for you",
    pricingIntro: "",
    testimonialsEyebrow: "Testimonials",
    testimonialsTitle: "What our *clients* say",
    testimonialsIntro: "Feedback from the teams we work with.",
    faqEyebrow: "FAQ",
    faqTitle: "Frequently *asked* questions",
    faqIntro: "",
    blogEyebrow: "Insights",
    blogTitle: "Insights that *drive* growth",
    blogIntro: "Data-backed marketing insights, brand-building strategies and growth tactics.",
  },
  why: [
    { id: "data", title: "We use real data, not guesswork", text: "Every campaign is tracked, tested and optimized against numbers that matter.", image: "", imageAlt: "" },
    { id: "reporting", title: "Transparent reporting", text: "Clear monthly reports and no hidden fees.", image: "", imageAlt: "" },
    { id: "industries", title: "Experience across industries", text: "Playbooks proven across the sectors our clients work in.", image: "", imageAlt: "" },
    { id: "client-first", title: "Client-first approach", text: "Your goals become our KPIs, from day one.", image: "", imageAlt: "" },
  ],
  seo: {
    siteTitle: "Digital Inventory BD",
    defaultDescription:
      "Digital Inventory BD is a digital marketing agency in Bangladesh offering SEO, social media marketing, Facebook & Google Ads, web development and branding.",
    keywords: [
      "digital marketing agency in Bangladesh",
      "SEO services in Bangladesh",
      "social media marketing agency in Bangladesh",
      "Facebook marketing agency in Bangladesh",
      "Google Ads agency in Bangladesh",
      "website development company in Bangladesh",
      "digital marketing company in Dhaka",
    ],
    ogImage: "",
    ogImageAlt: "",
    twitterHandle: "",
    sameAs: [
      "https://www.facebook.com/Digital.Inventory.BD/",
      "https://www.instagram.com/digital_inventory",
      "https://www.linkedin.com/company/digitalinventorybd/",
    ],
    logo: "",
    businessType: "ProfessionalService",
    legalName: "",
    foundingYear: "",
    streetAddress: "",
    locality: "",
    region: "",
    postalCode: "",
    country: "BD",
    latitude: "",
    longitude: "",
    mapsUrl: "",
    mapEmbedUrl: "",
    openingHours: [],
    areaServed: ["Bangladesh"],
    priceRange: "",
  },
  pages: {
    homeTitle: "Digital Marketing Agency in Bangladesh | Digital Inventory BD",
    homeDescription:
      "Digital Inventory BD is a digital marketing agency in Bangladesh for SEO, Facebook & Google Ads, social media, content, web development and branding.",
    aboutTitle: "About Our Digital Marketing Agency in Bangladesh",
    aboutDescription:
      "Meet Digital Inventory BD: a Bangladesh digital marketing team that plans, runs and reports on SEO, ads, social media and websites with clear, honest data.",
    aboutH1: "About Digital Inventory BD",
    aboutIntro:
      "We are a digital marketing agency in Bangladesh that helps local and export-focused businesses turn online attention into enquiries and sales — with clear plans, honest reporting and no buzzwords.",
    aboutBody: `## What we do

We plan and run the marketing work most growing businesses in Bangladesh need online: [search engine optimisation](/services/seo-services), [social media marketing](/services/social-media-marketing), [Facebook and Instagram ads](/services/facebook-instagram-ads), [Google Ads](/services/google-ads-management), [content](/services/content-marketing), [websites](/services/website-development) and [branding](/services/branding-creative-design). You can hire us for one channel or for the whole funnel.

## How we work

- **Start with the numbers.** Before we spend a taka on ads or write a word of content, we look at where your enquiries and sales come from today and set targets we can actually measure.
- **Plan for Bangladeshi buyers.** Most of your customers browse on a phone, many switch between Bangla and English, and many decide on Facebook before they ever reach Google. Our plans are built around that.
- **Report what matters.** Monthly reports show leads, sales, cost per result and what we are changing next — not vanity metrics.
- **No lock-in surprises.** Pricing is published on our [pricing section](/#pricing), and you own your ad accounts, pages, website and data.

## Who we work with

We work with startups, retailers, eCommerce stores, B2B companies and service businesses across Bangladesh, from Dhaka to Chattogram, Sylhet and beyond — and with international brands that want to reach Bangladeshi customers.

## Talk to us

Tell us about your business and goals on our [contact page](/contact). We will reply with honest advice on what to do first, even if that means starting small.`,
    servicesTitle: "Digital Marketing Services in Bangladesh",
    servicesDescription:
      "SEO, social media, Facebook & Instagram ads, Google Ads, content, website development and branding services for businesses in Bangladesh.",
    servicesH1: "Digital marketing services in Bangladesh",
    servicesIntro:
      "Pick one channel or combine them into a full-funnel plan. Every service is run by the same team, reported in one place and built for how people in Bangladesh search, scroll and buy.",
    caseStudiesTitle: "Case Studies & Digital Marketing Results",
    caseStudiesDescription:
      "See how Digital Inventory BD plans and runs SEO, paid ads and social media campaigns, and the results our clients measure.",
    caseStudiesH1: "Case studies",
    caseStudiesIntro: "Examples of how we approach growth problems — the challenge, what we changed and what we measured.",
    blogTitle: "Digital Marketing Blog for Bangladeshi Businesses",
    blogDescription:
      "Practical guides on SEO, Facebook and Google Ads, social media and websites for businesses in Bangladesh, from the Digital Inventory BD team.",
    blogH1: "Insights",
    blogIntro: "Practical marketing guides for businesses in Bangladesh — written by the people who run the campaigns.",
    contactTitle: "Contact Our Digital Marketing Agency in Bangladesh",
    contactDescription:
      "Contact Digital Inventory BD for SEO, social media, Facebook & Google Ads or a new website. Send us a message and we'll reply within one business day.",
    contactH1: "Contact Digital Inventory BD",
    contactIntro:
      "Tell us what you sell, who you sell to and what you want to improve. We'll reply with honest next steps — usually within one business day.",
  },
  hero: {
    badge: "Full-funnel growth agency",
    titleStart: "Marketing that",
    titleHighlight: "Drives Measurable",
    titleEnd: "Results",
    subtitle: "Full-funnel strategy & execution for B2B & eCommerce brands.",
    primaryCtaLabel: "Get My Growth Plan",
    primaryCtaHref: "/#pricing",
    secondaryCtaLabel: "Book a Call",
    secondaryCtaHref: "/contact",
    backgroundImage: "",
    capabilities: [...CAPABILITIES],
  },
  services: [
    {
      id: "content-marketing",
      title: "Content Marketing",
      details: "Rank higher, attract qualified leads",
      icon: "",
      badge: "Organic Growth",
      href: "/services/content-marketing",
    },
    {
      id: "advertise-management",
      title: "Advertise Management",
      details: "Maximize ROI with budget you control",
      icon: "",
      badge: "Paid Acquisition",
      href: "/services/google-ads-management",
    },
    {
      id: "social-media-strategy",
      title: "Social Media Strategy",
      details: "Build audience & engagement",
      icon: "",
      badge: "Viral Presence",
      href: "/services/social-media-marketing",
    },
    {
      id: "branding-creative",
      title: "Branding & Creative",
      details: "Because perception shapes performance",
      icon: "",
      badge: "Brand Identity",
      href: "/services/branding-creative-design",
    },
  ],
  servicePages: DEFAULT_SERVICE_PAGES,
  caseStudies: [
    {
      id: "real-estate",
      title: "Scaling Leads for Real Estate Agency",
      description: "By targeting niche audiences and redesigning ad visuals with a localized tone, HomeNest started generating predictable leads every week.",
      badges: [
        { text: "3x increased qualified leads" },
        { text: "45% lowered cost per lead" },
      ],
      thumbnail: "https://cdn.prod.website-files.com/68fdba175fc3005fa745ab74/6923ea6be862996d6e9a6dc7_Case%20Study%20Thumbnail-3.webp",
      imageAlt: "Marketing dashboard for a real estate lead generation campaign",
      client: "",
      industry: "",
      body: "",
      seoTitle: "",
      seoDescription: "",
      href: "",
    },
    {
      id: "saas-platform",
      title: "Boosting Ad ROI for SaaS Platform",
      description: "By targeting niche audiences and redesigning ad visuals with a localized tone, HomeNest started generating predictable leads every week.",
      badges: [
        { text: "2x faster campaign launch" },
        { text: "60% higher engagement rate" },
      ],
      thumbnail: "https://cdn.prod.website-files.com/68fdba175fc3005fa745ab74/6923eb062c79c514f0792810_Case%20Study%20Thumbnail-2.webp",
      imageAlt: "Ad performance dashboard for a SaaS platform",
      client: "",
      industry: "",
      body: "",
      seoTitle: "",
      seoDescription: "",
      href: "",
    },
    {
      id: "ecommerce-store",
      title: "Engagement for E-commerce Store",
      description: "By targeting niche audiences and redesigning ad visuals with a localized tone, HomeNest started generating predictable leads every week.",
      badges: [
        { text: "4x more return on ad spend" },
        { text: "30% increase in conversion" },
      ],
      thumbnail: "https://cdn.prod.website-files.com/68fdba175fc3005fa745ab74/6923eb224d92c9826cd42bf4_Case%20Study%20Thumbnail-1.webp",
      imageAlt: "Engagement report for an eCommerce store",
      client: "",
      industry: "",
      body: "",
      seoTitle: "",
      seoDescription: "",
      href: "",
    },
  ],
  plans: [
    {
      id: "starter",
      name: "Starter",
      monthly: 5,
      yearly: 3,
      popular: false,
      features: [
        "1 Social Media Account",
        "1 ad campaign setup",
        "48hr performance report",
        "Basic SEO audit",
        "landing page optimization",
      ],
    },
    {
      id: "basic",
      name: "Basic",
      monthly: 45,
      yearly: 40,
      popular: true,
      features: [
        "5 Social Media Account",
        "Up to 3 ad campaigns",
        "CRO-focused copywriting",
        "Advanced SEO optimization",
        "Priority support",
      ],
    },
    {
      id: "premium",
      name: "Premium",
      monthly: 475,
      yearly: 470,
      popular: false,
      features: [
        "Unlimited ad campaigns",
        "Full funnel strategy",
        "Video ad scripting",
        "Weekly growth reporting",
        "24/7 dedicated support",
      ],
    },
  ],
  testimonials: [
    {
      id: "sarah",
      quote: "“Fundory completely transformed how my brand shows up online. Their team understood my audience better than I did and created a strategy that doubled my leads within a month.”",
      author: "Sarah Mitchell",
      role: "Founder, BloomStudio",
      image: "https://cdn.prod.website-files.com/6832c62cfbf665a11d02a564/690c81972fc3e7da41a5d5b4_Testimonial%20Author%20Img-2.webp",
    },
    {
      id: "david",
      quote: "“Our ad performance skyrocketed after partnering with Fundory. They didn’t just manage campaigns — they built a complete funnel that keeps bringing in consistent, high-quality clients.”",
      author: "David Carter",
      role: "CEO, Nexify Technologies",
      image: "https://cdn.prod.website-files.com/6832c62cfbf665a11d02a564/690c81978619558948452f90_Testimonial%20Author%20Img.webp",
    },
    {
      id: "laura",
      quote: "“The level of creativity and attention to detail is unmatched. Fundory helped us rebrand and reconnect with our audience. Our engagement rate went up by 400%.”",
      author: "Laura Gomez",
      role: "Marketing Director, Trendify Store",
      image: "https://cdn.prod.website-files.com/6832c62cfbf665a11d02a564/690c8196ba0f112a1d1ee11c_Testimonial%20Author%20Img-1.webp",
    },
    {
      id: "mark",
      quote: "“We were spending thousands on ads with no real results. Fundory stepped in, rebuilt our strategy, and turned wasted ad spend into measurable conversions. Highly recommended.”",
      author: "Mark Thompson",
      role: "Co-Founder, GrowthLane",
      image: "https://cdn.prod.website-files.com/6832c62cfbf665a11d02a564/690c8196f052a927e5c1a3f3_Testimonial%20Author%20Img-3.webp",
    },
  ],
  faqs: [
    {
      id: "faq-1",
      q: "What support and service package are available?",
      a: "You can adapt them to your brand, tone, and target audience. We provide full-funnel execution across content marketing, paid acquisition, and brand identity.",
    },
    {
      id: "faq-2",
      q: "Is there a free trial available?",
      a: "We offer a comprehensive growth audit and strategy call before onboarding so you can experience our analytical framework first-hand.",
    },
    {
      id: "faq-3",
      q: "How is Digital Inventory BD different from other agencies?",
      a: "We use real performance data instead of guesswork. No vanity metrics, no hidden fees, and transparent real-time reporting.",
    },
    {
      id: "faq-4",
      q: "Do you work with all business sizes?",
      a: "Yes, from high-growth startups to enterprise eCommerce and B2B leaders, our tiered engagement models scale to match your goals.",
    },
    {
      id: "faq-5",
      q: "How long does it take to see results?",
      a: "Paid acquisition can show positive traction within the first 14 days, while organic content and brand authority scale exponentially over 3 to 6 months.",
    },
    {
      id: "faq-6",
      q: "Can I hire Digital Inventory BD for one-time projects?",
      a: "Yes, we handle standalone brand redesigns, ad creative sprints, and custom funnel architecture alongside our retainer partnerships.",
    },
  ],
  blogPosts: DEFAULT_BLOG_POSTS,
  cta: {
    titleStart: "Ready to",
    titleHighlight: "scale?",
    titleMiddle: "Get your Custom",
    titleHighlight2: "Marketing Roadmap",
    subtitle: "Receive monthly reports with real data, clear takeaways, no fluff.",
    buttonLabel: "Get Started",
    buttonHref: "/contact",
  },
};
