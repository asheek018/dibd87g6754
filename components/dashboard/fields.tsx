"use client";

import { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Copy, FolderOpen, Plus, Trash2, X } from "lucide-react";
import { MediaPickerModal } from "@/components/dashboard/MediaLibrary";
import { MediaUploadButton } from "@/components/dashboard/MediaUploadButton";
import type { FieldDef } from "@/lib/content/sections";
import { cn } from "@/lib/utils";

/* Shared form controls for every dashboard editor (sections, page blocks, custom pages). */

export type Obj = Record<string, unknown>;

export const inputClass =
  "w-full rounded-xl border border-line bg-ink-2 px-3.5 py-2.5 text-base text-cream placeholder:text-subtle outline-none transition-colors focus:border-brand-400 focus-visible:ring-2 focus-visible:ring-brand-400/30 sm:text-sm";

export const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-white/25 hover:text-cream disabled:opacity-30 disabled:pointer-events-none";

export function emptyValue(field: FieldDef): unknown {
  switch (field.type) {
    case "select":
      return field.options?.[0]?.value ?? "";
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

export function newItem(fields: FieldDef[], label = "item"): Obj {
  const item: Obj = {};
  for (const f of fields) item[f.name] = emptyValue(f);
  if ("id" in item) item.id = `${label.replace(/\s+/g, "-")}-${crypto.randomUUID().slice(0, 8)}`;
  return item;
}

export function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/* ---------------- field renderers ---------------- */

export function FieldInput({ field, value, onChange }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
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

  if (field.type === "image" || field.type === "media") {
    return <MediaField id={id} field={field} value={String(value ?? "")} onChange={onChange} />;
  }

  if (field.type === "select") {
    const options = field.options ?? [];
    return (
      <div className="space-y-1.5">
        <label htmlFor={id} className="text-sm font-medium text-cream/85">
          {field.label}
        </label>
        <select
          id={id}
          value={String(value ?? options[0]?.value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputClass, "[color-scheme:dark]")}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {field.help && <p className="text-xs text-subtle">{field.help}</p>}
      </div>
    );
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
        <input
          {...common}
          type="text"
          inputMode={field.type === "url" ? "url" : undefined}
          spellCheck={field.type === "url" || field.name === "id" ? false : undefined}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.type === "url" ? "https://… or /page or #section" : undefined}
        />
      )}
      {field.help && <p className="text-xs text-subtle">{field.help}</p>}
    </div>
  );
}

const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i;

/** Image (or video, for `media` fields): upload, pick from the library or paste a URL, with a preview. */
function MediaField({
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
  const [pickerOpen, setPickerOpen] = useState(false);
  const allowVideo = field.type === "media";
  const isVideo = VIDEO_EXT.test(value) || /youtu\.?be/.test(value);
  const showPreview = /^(https?:\/\/|\/)/.test(value);

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-cream/85">
        {field.label}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-line-strong bg-ink-2 sm:w-36">
          {showPreview ? (
            isVideo ? (
              <span className="px-2 text-center text-xs text-muted">Video selected</span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="" className="h-full w-full object-cover" />
            )
          ) : (
            <span className="px-2 text-center text-xs text-subtle">No {allowVideo ? "file" : "image"}</span>
          )}
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Remove"
              className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-cream hover:bg-black"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <MediaUploadButton allowVideo={allowVideo} label={allowVideo ? "Upload" : "Upload image"} onUploaded={(m) => onChange(m.url)} />
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium text-cream/85 transition-colors hover:border-brand-400 hover:text-cream"
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" /> Media library
            </button>
          </div>
          <input
            id={id}
            type="text"
            inputMode="url"
            spellCheck={false}
            maxLength={field.maxLength}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={allowVideo ? "…or paste an image, video or YouTube URL" : "…or paste an image URL"}
            className={inputClass}
          />
          {field.help && <p className="text-xs text-subtle">{field.help}</p>}
        </div>
      </div>
      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        kind={allowVideo ? "all" : "image"}
        onPick={(item) => onChange(item.url)}
      />
    </div>
  );
}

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

function mediaSnippet(name: string, url: string, isVideo: boolean) {
  const alt = name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").replace(/[[\]]/g, "").trim();
  return isVideo ? `@[${alt || "Video"}](${url})` : `![${alt || "Describe this image"}](${url})`;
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
  const [pickerOpen, setPickerOpen] = useState(false);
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
        <div className="flex flex-wrap gap-2">
          <MediaUploadButton
            allowVideo
            label="Insert image or video"
            onUploaded={(m) => insert(mediaSnippet(m.name, m.url, m.isVideo))}
          />
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium text-cream/85 transition-colors hover:border-brand-400 hover:text-cream"
          >
            <FolderOpen className="h-4 w-4" aria-hidden="true" /> From library
          </button>
        </div>
      </div>
      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        kind="all"
        onPick={(item) => insert(mediaSnippet(item.alt || item.name, item.url, item.type.startsWith("video/")))}
      />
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

export function FieldsForm({ fields, value, onChange }: { fields: FieldDef[]; value: Obj; onChange: (v: Obj) => void }) {
  return (
    <div className="grid gap-5">
      {fields.filter((field) => !field.showIf || field.showIf.values.includes(String(value[field.showIf.field] ?? ""))).map((field) => (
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

export function ItemList({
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
                <span className="flex-1 truncate text-sm text-muted">
                  #{i + 1}
                  {titleField && String(item[titleField] ?? "").trim() ? ` · ${String(item[titleField])}` : ""}
                </span>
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
                className={iconBtn}
                aria-label={`Duplicate ${heading}`}
                onClick={() => {
                  const copy: Obj = { ...item };
                  if ("id" in copy) copy.id = `${String(copy.id).slice(0, 60)}-copy-${crypto.randomUUID().slice(0, 4)}`;
                  const next = [...items];
                  next.splice(i + 1, 0, copy);
                  onChange(next);
                  if (!nested) setOpenIndex(i + 1);
                }}
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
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

