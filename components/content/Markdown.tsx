import Link from "next/link";
import type { ReactNode } from "react";
import { SmartImage } from "@/components/ui/SmartImage";

/**
 * A small, safe Markdown renderer for dashboard-written content. It builds
 * React elements directly (no raw HTML), so stored content can't inject
 * scripts. Supported: ## / ### / #### headings, paragraphs, - and 1. lists,
 * > quotes, **bold**, *italic*, `code`, [links](/path), ![images](url) and
 * @[video](url) on their own line.
 *
 * A single "# " heading is rendered as H2 so each page keeps one H1.
 */

type Block =
  | { type: "heading"; level: 2 | 3 | 4; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "image"; alt: string; src: string }
  | { type: "video"; src: string; title: string };

const IMAGE_LINE = /^!\[([^\]]*)\]\((\S+?)\)$/;
const VIDEO_LINE = /^@\[([^\]]*)\]\((\S+?)\)$/;

export function isSafeHref(href: string) {
  if (href.startsWith("#") || (href.startsWith("/") && !href.startsWith("//"))) return true;
  try {
    const url = new URL(href);
    return ["https:", "http:", "mailto:", "tel:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function isSafeSrc(src: string) {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/[*_`[\]()]/g, "")
    .replace(/[^a-z0-9ঀ-৿]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let quote: string[] = [];

  const flush = () => {
    if (paragraph.length) blocks.push({ type: "paragraph", text: paragraph.join(" ") });
    if (list) blocks.push({ type: "list", ...list });
    if (quote.length) blocks.push({ type: "quote", text: quote.join(" ") });
    paragraph = [];
    list = null;
    quote = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      const level = Math.min(Math.max(heading[1].length, 2), 4) as 2 | 3 | 4;
      blocks.push({ type: "heading", level, text: heading[2] });
      continue;
    }
    const image = IMAGE_LINE.exec(line);
    if (image) {
      flush();
      if (isSafeSrc(image[2])) blocks.push({ type: "image", alt: image[1], src: image[2] });
      continue;
    }
    const video = VIDEO_LINE.exec(line);
    if (video) {
      flush();
      if (isSafeSrc(video[2])) blocks.push({ type: "video", title: video[1] || "Video", src: video[2] });
      continue;
    }
    const bullet = /^[-*]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || numbered) {
      const ordered = Boolean(numbered);
      if (paragraph.length || quote.length || (list && list.ordered !== ordered)) flush();
      if (!list) list = { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
      continue;
    }
    const q = /^>\s?(.*)$/.exec(line);
    if (q) {
      if (paragraph.length || list) flush();
      quote.push(q[1]);
      continue;
    }
    if (list || quote.length) flush();
    paragraph.push(line);
  }
  flush();
  return blocks;
}

/** Inline formatting: links, bold, italic and code. */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${i++}`;
    if (match[1] !== undefined) {
      const href = match[2];
      if (!isSafeHref(href)) {
        out.push(match[1]);
      } else if (href.startsWith("/") || href.startsWith("#")) {
        out.push(
          <Link key={key} href={href}>
            {renderInline(match[1], key)}
          </Link>,
        );
      } else {
        out.push(
          <a key={key} href={href} rel="noopener noreferrer" target={href.startsWith("http") ? "_blank" : undefined}>
            {renderInline(match[1], key)}
          </a>,
        );
      }
    } else if (match[3] !== undefined) {
      out.push(<strong key={key}>{renderInline(match[3], key)}</strong>);
    } else if (match[4] !== undefined) {
      out.push(<em key={key}>{match[4]}</em>);
    } else if (match[5] !== undefined) {
      out.push(<code key={key}>{match[5]}</code>);
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function youTubeId(src: string) {
  try {
    const url = new URL(src);
    if (url.hostname === "youtu.be") return url.pathname.slice(1);
    if (url.hostname.endsWith("youtube.com")) {
      if (url.pathname.startsWith("/embed/") || url.pathname.startsWith("/shorts/")) return url.pathname.split("/")[2];
      return url.searchParams.get("v");
    }
  } catch {}
  return null;
}

/** Plain text of a heading (for anchors and tables of contents). */
export function plainText(text: string) {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "");
}

export function Markdown({ source, className }: { source: string; className?: string }) {
  const blocks = parseMarkdown(source);
  return (
    <div className={className ?? "prose-content"}>
      {blocks.map((block, i) => {
        const key = `b${i}`;
        switch (block.type) {
          case "heading": {
            const Tag = `h${block.level}` as "h2" | "h3" | "h4";
            return (
              <Tag key={key} id={slugifyHeading(plainText(block.text))}>
                {renderInline(block.text, key)}
              </Tag>
            );
          }
          case "paragraph":
            return <p key={key}>{renderInline(block.text, key)}</p>;
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag key={key}>
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `${key}-${j}`)}</li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return <blockquote key={key}>{renderInline(block.text, key)}</blockquote>;
          case "image":
            return (
              <figure key={key}>
                <SmartImage
                  src={block.src}
                  alt={block.alt}
                  width={1200}
                  height={675}
                  sizes="(min-width: 768px) 720px, 100vw"
                  className="h-auto w-full rounded-2xl"
                />
                {block.alt && <figcaption>{block.alt}</figcaption>}
              </figure>
            );
          case "video": {
            const yt = youTubeId(block.src);
            return (
              <figure key={key} className="video">
                {yt ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}`}
                    title={block.title}
                    loading="lazy"
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="aspect-video w-full rounded-2xl"
                  />
                ) : (
                  <video controls preload="metadata" playsInline className="aspect-video w-full rounded-2xl bg-black" aria-label={block.title}>
                    <source src={block.src} />
                  </video>
                )}
              </figure>
            );
          }
        }
      })}
    </div>
  );
}

/** Approximate reading time in minutes. */
export function readingTime(source: string) {
  const words = source.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
