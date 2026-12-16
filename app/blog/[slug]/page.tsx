import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CalendarDays, Clock, UserRound } from "lucide-react";
import { Markdown, readingTime } from "@/components/content/Markdown";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { PageHero } from "@/components/layout/PageHero";
import { BlogSection } from "@/components/sections/BlogSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { SmartImage } from "@/components/ui/SmartImage";
import { findPost, formatDate, relatedPosts } from "@/lib/content/queries";
import { getSiteContent, getSiteData } from "@/lib/content/store";
import { blogPostingSchema, breadcrumbSchema, webPageSchema, type Crumb } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const content = await getSiteContent();
  const post = findPost(content, slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  return buildMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.description,
    path: ROUTES.post(post.id),
    seo: content.seo,
    brandName: content.brand.name,
    image: post.thumbnail || undefined,
    imageAlt: post.imageAlt,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt || post.publishedAt,
    authors: post.author ? [post.author] : undefined,
    section: post.category || "Blog",
  });
}

export default async function BlogPostPage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { content, layouts } = await getSiteData();
  const post = findPost(content, slug);
  if (!post) notFound();

  const path = ROUTES.post(post.id);
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Blog", path: ROUTES.blog },
    { name: post.title, path },
  ];
  const description = post.seoDescription || post.description;
  const related = relatedPosts(content, post);

  const main = (
    <>
      <JsonLd
        data={[
          webPageSchema({ path, name: post.seoTitle || post.title, description, crumbs, image: post.thumbnail || undefined }),
          breadcrumbSchema(crumbs),
          blogPostingSchema(post, path, description),
        ]}
      />
      <PageHero crumbs={crumbs} eyebrow={post.category || "Article"} title={post.title} intro={post.description}>
        <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
          {post.author && (
            <li className="inline-flex items-center gap-2">
              <UserRound className="h-4 w-4 text-brand-300" aria-hidden="true" />
              <span>
                By <Link href={ROUTES.about} className="text-cream hover:text-sand">{post.author}</Link>
              </span>
            </li>
          )}
          <li className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-300" aria-hidden="true" />
            <span>
              Published <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              {post.updatedAt && post.updatedAt !== post.publishedAt && (
                <>
                  {" "}· Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
                </>
              )}
            </span>
          </li>
          <li className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 text-brand-300" aria-hidden="true" />
            {readingTime(post.body)} min read
          </li>
        </ul>
      </PageHero>

      <article className="relative">
        <div className="container-x">
          {post.thumbnail && (
            <div className="relative mx-auto aspect-[16/9] max-w-4xl overflow-hidden rounded-3xl border border-line">
              <SmartImage
                src={post.thumbnail}
                alt={post.imageAlt || post.title}
                fill
                priority
                sizes="(min-width: 960px) 896px, 100vw"
                className="object-cover"
              />
            </div>
          )}
          <div className="mx-auto mt-12 max-w-3xl">
            <Markdown source={post.body} />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="section-y relative">
          <div className="container-x">
            <h2 id="related-title" className="mb-10 text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-[-0.03em] text-cream">
              Related <span className="accent">articles</span>
            </h2>
            <BlogSection posts={related} heading={false} headingLevel="h3" />
          </div>
        </section>
      )}
    </>
  );

  return <BlockRenderer blocks={layouts.post} content={content} main={main} />;
}
