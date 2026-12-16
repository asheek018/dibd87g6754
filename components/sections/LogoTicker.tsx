import { Fragment } from "react";
import { CAPABILITIES } from "@/lib/constants";

/** Scrolling strip of capabilities under the hero (edited in Website content → Hero). */
export function Marquee({ items: list = CAPABILITIES }: { items?: string[] }) {
  if (list.length === 0) return null;
  // Rendered twice so the -50% translate loops seamlessly.
  const items = [...list, ...list];
  return (
    <div className="marquee relative overflow-hidden border-y border-line bg-ink-2/60 py-5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <p className="sr-only">What we do: {list.join(", ")}.</p>
      <div className="marquee-track flex w-max animate-marquee items-center" aria-hidden="true">
        {items.map((item, i) => (
          <Fragment key={i}>
            <span className="whitespace-nowrap px-6 text-lg font-medium tracking-tight text-muted sm:px-8 sm:text-xl">
              {item}
            </span>
            <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0 text-brand-400">
              <path d="M6 0 7.4 4.6 12 6 7.4 7.4 6 12 4.6 7.4 0 6 4.6 4.6Z" fill="currentColor" />
            </svg>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
