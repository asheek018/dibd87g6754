import { Fragment } from "react";

/**
 * Renders text where words wrapped in *asterisks* get the highlighted
 * italic "accent" style, e.g. "What *you* get".
 */
export function AccentText({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
          <span key={i} className="accent">
            {part.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** The same text without the asterisks (for titles, alt text and metadata). */
export function plainAccent(text: string) {
  return text.replace(/\*([^*]+)\*/g, "$1");
}
