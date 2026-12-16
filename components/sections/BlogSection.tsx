import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AccentText } from "@/components/ui/AccentText";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { formatDate } from "@/lib/content/queries";
import type { BlogPostItem, HeadingsContent } from "@/lib/content/types";
import { ROUTES } from "@/lib/site";

export function BlogSection({
  posts,
  heading = true,
  headingLevel = "h3",
  headings,
}: {
  posts: BlogPostItem[];
  heading?: boolean;
  headingLevel?: "h2" | "h3";
  headings?: HeadingsContent;
}) {
  if (posts.length === 0) return null;
  const Title = headingLevel;
  return (
    <section id="blog" aria-labelledby={heading ? "blog-title" : undefined} className={heading ? "section-y relative" : "relative"}>
      <div className={heading ? "container-x" : undefined}>
        {heading && (
          <SectionHeading
            id="blog-title"
            eyebrow={headings?.blogEyebrow ?? "Insights"}
            title={<AccentText text={headings?.blogTitle ?? "Insights that *drive* growth"} />}
            intro={headings ? headings.blogIntro || undefined : undefined}
          />
        )}

        <div className={`${heading ? "mt-14 " : ""}grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3`}>
          {posts.map((post, idx) => (
            <Reveal key={post.id} delay={0.06 * idx} className="h-full">
              <article className="gradient-border group relative flex h-full flex-col overflow-hidden p-2">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem]">
                  {post.thumbnail ? (
                    <SmartImage
                      src={post.thumbnail}
                      alt={post.imageAlt || post.title}
                      fill
                      sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div aria-hidden="true" className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(147,67,108,0.7),rgba(26,20,23,1)_70%)]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-900/60 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-medium text-cream backdrop-blur-md">
                    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4 pt-5 sm:p-5">
                  <Title className="text-xl font-semibold leading-snug tracking-tight text-cream">
                    <Link href={ROUTES.post(post.id)} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {post.title}
                    </Link>
                  </Title>
                  <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-muted">{post.description}</p>
                  <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-brand-200 transition-colors group-hover:text-sand">
                    Read article
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        {heading && (
          <p className="mt-10 text-center">
            <Link href={ROUTES.blog} className="inline-flex items-center gap-1.5 font-semibold text-brand-200 transition-colors hover:text-sand">
              Read all marketing articles
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
