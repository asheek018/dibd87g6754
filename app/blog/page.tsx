import type { Metadata } from "next";
import { connection } from "next/server";
import { PageHero } from "@/components/layout/PageHero";
import { ContactCta } from "@/components/pages/ContactCta";
import { BlogSection } from "@/components/sections/BlogSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { publishedPosts } from "@/lib/content/queries";
import { getSiteContent } from "@/lib/content/store";
import { breadcrumbSchema, itemListSchema, webPageSchema, type Crumb } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

const PATH = ROUTES.blog;

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { pages, seo, brand } = await getSiteContent();
  return buildMetadata({ title: pages.blogTitle, description: pages.blogDescription, path: PATH, seo, brandName: brand.name });
}

export default async function BlogIndexPage() {
  await connection();
  const content = await getSiteContent();
  const { pages } = content;
  const posts = publishedPosts(content);
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Blog", path: PATH },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: PATH, name: pages.blogTitle, description: pages.blogDescription, type: "CollectionPage", crumbs }),
          breadcrumbSchema(crumbs),
          itemListSchema("Articles", posts.map((p) => ({ name: p.title, path: ROUTES.post(p.id) }))),
        ]}
      />
      <PageHero crumbs={crumbs} eyebrow="Blog" title={pages.blogH1} intro={pages.blogIntro} />
      <section aria-label="Articles" className="relative">
        <div className="container-x">
          {posts.length > 0 ? (
            <BlogSection posts={posts} heading={false} headingLevel="h2" />
          ) : (
            <p className="text-muted">New articles are on the way. Check back soon.</p>
          )}
        </div>
      </section>
      <ContactCta />
    </>
  );
}
