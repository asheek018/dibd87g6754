"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { MediaUploadButton } from "@/components/dashboard/MediaUploadButton";
import type { FieldDef, SectionDef } from "@/lib/content/sections";
import { cn } from "@/lib/utils";

type Obj = Record<string, unknown>;

const inputClass =
  "w-full rounded-xl border border-line bg-ink-2 px-3.5 py-2.5 text-base text-cream placeholder:text-subtle outline-none transition-colors focus:border-brand-400 focus-visible:ring-2 focus-visible:ring-brand-400/30 sm:text-sm";

const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-white/25 hover:text-cream disabled:opacity-30 disabled:pointer-events-none";

function emptyValue(field: FieldDef): unknown {
  switch (field.type) {
    case "number":
      return 0;
    case "boolean":
      return false;
    case "stringList":
    case "list":
      return [];
    default:
      return "";
  }
}

function newItem(fields: FieldDef[], label = "item"): Obj {
  const item: Obj = {};
  for (const f of fields) item[f.name] = emptyValue(f);
  if ("id" in item) item.id = `${label.replace(/\s+/g, "-")}-${crypto.randomUUID().slice(0, 8)}`;
  return item;
}

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/* ---------------- field renderers ---------------- */

function FieldInput({ field, value, onChange }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();

  if (field.type === "boolean") {
    return (
      <label htmlFor={id} className="flex cursor-pointer items-center gap-3 py-1">
        <input
          id={id}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
          className="h-5 w-5 rounded accent-[#93436c]"
        />
        <span className="text-sm text-cream/85">{field.label}</span>
      </label>
    );
  }

  if (field.type === "stringList") {
    const items = Array.isArray(value) ? (value as string[]) : [];
    return (
      <fieldset className="space-y-2">
        <legend className="mb-1.5 text-sm font-medium text-cream/85">{field.label}</legend>
        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <input
              aria-label={`${field.label} ${i + 1}`}
              value={item}
              maxLength={field.maxLength}
              onChange={(e) => onChange(items.map((v, j) => (j === i ? e.target.value : v)))}
              className={inputClass}
            />
            <button type="button" className={iconBtn} aria-label="Move up" disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))}>
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" className={iconBtn} aria-label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-brand-300 hover:text-brand-200"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add
        </button>
      </fieldset>
    );
  }

  if (field.type === "list") {
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-cream/85">{field.label}</legend>
        <ItemList
          fields={field.fields ?? []}
          items={Array.isArray(value) ? (value as Obj[]) : []}
          onChange={onChange}
          titleField={field.itemTitleField}
          itemLabel={field.label.toLowerCase()}
          nested
        />
      </fieldset>
    );
  }

  if (field.type === "markdown") {
    return <MarkdownField id={id} field={field} value={String(value ?? "")} onChange={onChange} />;
  }

  const common = {
    id,
    maxLength: field.maxLength,
    className: inputClass,
  };
  const text = String(value ?? "");
  const target = SEO_LENGTH[field.name];

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-cream/85">
          {field.label}
        </label>
        {target && (
          <span className={cn("shrink-0 text-xs tabular-nums", lengthTone(text.length, target))}>
            {text.length}/{target[1]}
          </span>
        )}
      </div>
      {field.type === "textarea" ? (
        <textarea
          {...common}
          rows={3}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputClass, "min-h-24 resize-y")}
        />
      ) : field.type === "number" ? (
        <input
          {...common}
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          value={typeof value === "number" ? value : 0}
          onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        />
      ) : field.type === "date" ? (
        <input {...common} type="date" value={text} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, "[color-scheme:dark] sm:max-w-xs")} />
      ) : (
        <div className={field.type === "image" ? "flex flex-col gap-2 sm:flex-row sm:items-start" : undefined}>
          <input
            {...common}
            type="text"
            inputMode={field.type === "url" || field.type === "image" ? "url" : undefined}
            spellCheck={field.type === "url" || field.type === "image" || field.name === "id" ? false : undefined}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              field.type === "url" ? "https://… or /page or #section" : field.type === "image" ? "Upload, or paste an image URL" : undefined
            }
          />
          {field.type === "image" && <MediaUploadButton className="shrink-0" onUploaded={(m) => onChange(m.url)} />}
        </div>
      )}
      {field.help && <p className="text-xs text-subtle">{field.help}</p>}
      {(field.type === "image" || field.type === "url") && /^(https?:\/\/|\/)/.test(text) && (field.type === "image" || IMAGE_EXT.test(text)) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={text} alt="" className="mt-2 h-20 w-auto max-w-[240px] rounded-lg border border-line bg-black/30 object-contain" />
      )}
    </div>
  );
}

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i;

/** Recommended [min, max] lengths, shown as a counter next to SEO fields. */
const SEO_LENGTH: Record<string, [number, number]> = {
  seoTitle: [30, 60],
  seoDescription: [120, 160],
  siteTitle: [10, 60],
  defaultDescription: [120, 160],
  homeTitle: [30, 60],
  homeDescription: [120, 160],
  aboutTitle: [30, 60],
  aboutDescription: [120, 160],
  servicesTitle: [30, 60],
  servicesDescription: [120, 160],
  caseStudiesTitle: [30, 60],
  caseStudiesDescription: [120, 160],
  blogTitle: [30, 60],
  blogDescription: [120, 160],
  contactTitle: [30, 60],
  contactDescription: [120, 160],
};

function lengthTone(length: number, [min, max]: [number, number]) {
  if (length === 0) return "text-subtle";
  if (length > max + 10) return "text-red-300";
  if (length < min || length > max) return "text-amber-300";
  return "text-emerald-300";
}

/** Markdown textarea with an upload button that inserts images and videos at the cursor. */
function MarkdownField({
  id,
  field,
  value,
  onChange,
}: {
  id: string;
  field: FieldDef;
  value: string;
  onChange: (v: unknown) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  function insert(snippet: string) {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const pre = before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "";
    const post = after && !after.startsWith("\n") ? "\n\n" : "";
    onChange(`${before}${pre}${snippet}${post}${after}`);
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-cream/85">
          {field.label}
        </label>
        <MediaUploadButton
          allowVideo
          label="Insert image or video"
          onUploaded={(m) => {
            const alt = m.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").replace(/[[\]]/g, "").trim();
            insert(m.isVideo ? `@[${alt || "Video"}](${m.url})` : `![${alt || "Describe this image"}](${m.url})`);
          }}
        />
      </div>
      <textarea
        ref={ref}
        id={id}
        maxLength={field.maxLength}
        rows={16}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputClass, "min-h-64 resize-y font-mono text-[13px] leading-relaxed")}
      />
      <p className="flex flex-wrap justify-between gap-2 text-xs text-subtle">
        <span>{field.help}</span>
        <span className="tabular-nums">{words} words</span>
      </p>
    </div>
  );
}

function FieldsForm({ fields, value, onChange }: { fields: FieldDef[]; value: Obj; onChange: (v: Obj) => void }) {
  return (
    <div className="grid gap-5">
      {fields.map((field) => (
        <FieldInput
          key={field.name}
          field={field}
          value={value[field.name]}
          onChange={(v) => onChange({ ...value, [field.name]: v })}
        />
      ))}
    </div>
  );
}

function ItemList({
  fields,
  items,
  onChange,
  titleField,
  itemLabel = "item",
  nested = false,
}: {
  fields: FieldDef[];
  items: Obj[];
  onChange: (v: Obj[]) => void;
  titleField?: string;
  itemLabel?: string;
  nested?: boolean;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(nested ? null : 0);

  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed border-line-strong px-4 py-6 text-center text-sm text-subtle">
          Nothing here yet. This part of the page is hidden until you add one.
        </p>
      )}
      {items.map((item, i) => {
        const heading = (titleField && String(item[titleField] ?? "").trim()) || `Untitled ${itemLabel}`;
        const isOpen = nested || openIndex === i;
        return (
          <div key={i} className={cn("rounded-2xl border border-line", nested ? "bg-ink-2 p-4" : "bg-surface")}>
            <div className={cn("flex items-center gap-2", !nested && "px-4 py-3")}>
              {nested ? (
                <span className="flex-1 truncate text-sm text-muted">#{i + 1}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-xs tabular-nums text-muted">
                    {i + 1}
                  </span>
                  <span className="truncate font-medium text-cream">{heading}</span>
                </button>
              )}
              <button type="button" className={iconBtn} aria-label={`Move ${heading} up`} disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))}>
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={iconBtn}
                aria-label={`Move ${heading} down`}
                disabled={i === items.length - 1}
                onClick={() => onChange(move(items, i, i + 1))}
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={cn(iconBtn, "hover:border-red-400/50 hover:text-red-300")}
                aria-label={`Remove ${heading}`}
                onClick={() => {
                  if (!nested && !window.confirm(`Remove “${heading}”? You can still discard this before saving.`)) return;
                  onChange(items.filter((_, j) => j !== i));
                }}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {isOpen && (
              <div className={cn(!nested && "border-t border-line p-4 sm:p-5", nested && "mt-3")}>
                <FieldsForm fields={fields} value={item} onChange={(v) => onChange(items.map((it, j) => (j === i ? v : it)))} />
              </div>
            )}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => {
          onChange([...items, newItem(fields, itemLabel)]);
          if (!nested) setOpenIndex(items.length);
        }}
        className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-white/20 px-4 py-2.5 text-sm font-medium text-cream/80 hover:border-brand-400 hover:text-cream"
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> Add {itemLabel}
      </button>
    </div>
  );
}

/* ---------------- editor ---------------- */

type Status = { type: "idle" } | { type: "saving" } | { type: "saved" } | { type: "error"; message: string };

export function ContentEditor({
  def,
  initialData,
  customized,
}: {
  def: SectionDef;
  initialData: unknown;
  customized: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(() => JSON.stringify(initialData));
  const [data, setData] = useState<unknown>(initialData);
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [isCustomized, setIsCustomized] = useState(customized);
  const dirty = JSON.stringify(data) !== saved;

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  async function save() {
    setStatus({ type: "saving" });
    const res = await fetch(`/api/content/${def.key}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data }),
    });
    const json = (await res.json().catch(() => ({}))) as { data?: unknown; error?: string };
    if (!res.ok) {
      setStatus({ type: "error", message: json.error ?? "Could not save." });
      return;
    }
    setData(json.data);
    setSaved(JSON.stringify(json.data));
    setIsCustomized(true);
    setStatus({ type: "saved" });
    router.refresh();
  }

  async function resetToDefault() {
    if (!window.confirm(`Restore the default ${def.title.toLowerCase()} content? Your saved changes to this section will be lost.`)) return;
    setStatus({ type: "saving" });
    const res = await fetch(`/api/content/${def.key}`, { method: "DELETE" });
    const json = (await res.json().catch(() => ({}))) as { data?: unknown; error?: string };
    if (!res.ok) {
      setStatus({ type: "error", message: json.error ?? "Could not reset." });
      return;
    }
    setData(json.data);
    setSaved(JSON.stringify(json.data));
    setIsCustomized(false);
    setStatus({ type: "saved" });
    router.refresh();
  }

  return (
    <div className="pb-28">
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        {def.kind === "object" ? (
          <FieldsForm fields={def.fields} value={(data ?? {}) as Obj} onChange={(v) => { setData(v); setStatus({ type: "idle" }); }} />
        ) : (
          <ItemList
            fields={def.fields}
            items={Array.isArray(data) ? (data as Obj[]) : []}
            onChange={(v) => { setData(v); setStatus({ type: "idle" }); }}
            titleField={def.itemTitleField}
            itemLabel={def.itemLabel}
          />
        )}
      </div>

      {/* Sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink-2/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:px-10">
          <p aria-live="polite" className="text-sm">
            {status.type === "error" && <span className="text-red-300">{status.message}</span>}
            {status.type === "saved" && !dirty && (
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <Check className="h-4 w-4" aria-hidden="true" /> Saved — live on the website
              </span>
            )}
            {status.type !== "error" && dirty && <span className="text-muted">You have unsaved changes</span>}
          </p>
          <div className="flex items-center gap-2">
            {isCustomized && (
              <button
                type="button"
                onClick={resetToDefault}
                disabled={status.type === "saving"}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-muted hover:text-cream"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Restore default
              </button>
            )}
            {dirty && (
              <button
                type="button"
                onClick={() => {
                  setData(JSON.parse(saved));
                  setStatus({ type: "idle" });
                }}
                className="rounded-full border border-line-strong px-4 py-2.5 text-sm font-medium text-cream/85 hover:border-white/35"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={save}
              disabled={!dirty || status.type === "saving"}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-brand-500 disabled:opacity-50"
            >
              {status.type === "saving" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Save changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
