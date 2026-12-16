# Digital Inventory BD — website

Next.js 16 (App Router) · Tailwind CSS 4 · Drizzle ORM + Neon Postgres · Better Auth · UploadThing.

## Setup

```bash
npm install
cp .env.example .env.local     # fill in the values (see the comments in the file)
npm run db:push                # creates / updates the database tables
npm run dev
```

Run `npm run db:push` again after every update that changes `db/schema.ts`
(this version adds the `media` table for the media library).

To make yourself an admin, sign up on the site, then in Neon run:

```sql
UPDATE "user" SET role = 'admin' WHERE email = 'you@example.com';
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Sign-in |
| `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL` | Public address of the site (canonical URLs, sitemap) |
| `UPLOADTHING_TOKEN` | Image and video uploads (UploadThing dashboard → API Keys) |
| `GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, … | Optional SEO and analytics, see `.env.example` |

On Vercel, add the same variables under **Project → Settings → Environment
Variables**, then redeploy.

## Managing the website (Dashboard)

Sign in as an admin and open `/dashboard`.

- **Pages & layout**: every page is a stack of blocks.
  - Built-in pages (Homepage, About, Services, every service page, Case studies,
    Blog, every article, Contact) can be re-ordered, and blocks can be hidden or
    added anywhere.
  - Block types: heading, text (Markdown), image, image + text, gallery, video
    (upload or YouTube), cards, text columns, numbers, questions & answers, call
    to action, logos, contact form, Google map, spacer, and any ready-made website
    section (pricing, testimonials, FAQ…).
  - **New page** creates your own pages at `/your-address`, with SEO settings and
    options to show them in the header or footer menu.
- **Website content**: texts, lists and images of every section: company and
  contact details, social links, WhatsApp, menus, section headings, hero,
  services, service pages, case studies, pricing, testimonials, FAQ, blog posts,
  SEO and business info.
- **Media library**: upload images and videos (UploadThing), add alt text, copy
  URLs, delete. Every image field in the dashboard can upload directly or pick
  from the library.
- **Messages**: enquiries from the contact form and the contact popup.
- **Users**: change roles, ban or delete users.

### Contact popup, WhatsApp and calls

- These open the contact popup (form, WhatsApp chat, direct call):
  - "Get started" on pricing plans.
  - "Learn more" on service cards.
  - The header button.
  - Any button linked to `/contact`.
  - Block buttons set to "Open the contact popup".
- The WhatsApp number, greeting, phone number, social links and the floating
  WhatsApp button are edited in **Website content → Company & contact**.

## Scripts

`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` ·
`npm run db:generate` · `npm run db:push` · `npm run db:studio`
