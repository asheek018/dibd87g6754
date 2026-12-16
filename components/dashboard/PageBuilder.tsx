"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Award,
  ChartNoAxesColumn,
  Check,
  ChevronDown,
  Columns2,
  Columns3,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Heading,
  Image as ImageIcon,
  LayoutGrid,
  LayoutTemplate,
  ListCollapse,
  Loader2,
  Mail,
  MapPin,
  Megaphone,
  Plus,
  RotateCcw,
  Rows3,
  SeparatorHorizontal,
  Trash2,
  Video,
  type LucideIcon,
} from "lucide-react";
import { FieldsForm, iconBtn, move, type Obj } from "@/components/dashboard/fields";
import { Modal } from "@/components/dashboard/Modal";
import {
  BLOCK_DEFS,
  type Block,
  type BlockType,
  blockFields,
  createBlock,
  CUSTOM_PAGE_FIELDS,
  type CustomPage,
  getBlockDef,
  SECTION_OPTIONS,
} from "@/lib/content/blocks";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  AlignLeft,
  Award,
  ChartNoAxesColumn,
  Columns2,
  Columns3,
  FileText,
  Heading,
  Image: ImageIcon,
  LayoutGrid,
  LayoutTemplate,
  ListCollapse,
  Mail,
  MapPin,
  Megaphone,
  Rows3,
  SeparatorHorizontal,
  Video,
};

/** One line describing a block in the list. */
function blockSummary(block: Block) {
  if (block.type === "main") return "The page's own heading and content";
  if (block.type === "section") return SECTION_OPTIONS.find((o) => o.value === block.section)?.label ?? "Section";
  for (const key of ["title", "alt", "caption", "eyebrow"]) {
    const v = block[key];
    if (typeof v === "string" && v.trim()) return v.replace(/\*/g, "");
  }
  if (typeof block.body === "string" && block.body.trim()) return block.body.replace(/[#*_>`[\]()!]/g, "").trim().slice(0, 80);
  const items = (block.items ?? block.images ?? block.logos) as unknown[] | undefined;
  if (Array.isArray(items)) return `${items.length} item${items.length === 1 ? "" : "s"}`;
  return "";
}

/* ---------------- add block ---------------- */

function AddBlockModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (type: BlockType) => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Add a block" size="lg">
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {BLOCK_DEFS.filter((d) => !d.internal).map((def) => {
          const Icon = ICONS[def.icon] ?? FileText;
          return (
            <li key={def.type}>
              <button
                type="button"
                onClick={() => {
                  onAdd(def.type);
                  onClose();
                }}
                className="flex h-full w-full items-start gap-3 rounded-xl border border-line bg-ink-2 p-3.5 text-left transition-colors hover:border-brand-400 hover:bg-white/[0.03]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600/60 text-sand">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-cream">{def.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">{def.description}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}

function InsertButton({ onClick, label = "Add block here" }: { onClick: () => void; label?: string }) {
  return (
    <div className="group relative flex h-7 items-center justify-center">
      <span className="absolute inset-x-0 top-1/2 h-px bg-transparent transition-colors group-hover:bg-brand-400/40" aria-hidden="true" />
      <button
        type="button"
        onClick={onClick}
        className="relative inline-flex items-center gap-1 rounded-full border border-line bg-ink px-2.5 py-0.5 text-[11px] font-medium text-subtle opacity-60 transition hover:border-brand-400 hover:text-cream hover:opacity-100 focus-visible:opacity-100"
      >
        <Plus className="h-3 w-3" aria-hidden="true" /> {label}
      </button>
    </div>
  );
}

/* ---------------- block list ---------------- */

/** Ordered list of blocks with add, move, duplicate, hide and remove. */
export function BlockList({ blocks, onChange }: { blocks: Block[]; onChange: (blocks: Block[]) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [insertAt, setInsertAt] = useState<number | null>(null);

  function add(type: BlockType) {
    const block = createBlock(type);
    const at = insertAt ?? blocks.length;
    const next = [...blocks];
    next.splice(at, 0, block);
    onChange(next);
    setOpenId(block.id);
  }

  return (
    <div>
      {blocks.length === 0 && (
        <p className="mb-3 rounded-xl border border-dashed border-line-strong px-4 py-8 text-center text-sm text-subtle">
          This page has no blocks yet. Add headings, text, images, videos, cards and more.
        </p>
      )}
      <ol>
        {blocks.map((block, i) => {
          const def = getBlockDef(block.type);
          if (!def) return null;
          const Icon = ICONS[def.icon] ?? FileText;
          const isOpen = openId === block.id;
          const isMain = block.type === "main";
          const fields = blockFields(def);
          const summary = blockSummary(block);
          return (
            <li key={block.id}>
              <InsertButton onClick={() => setInsertAt(i)} />
              <div
                className={cn(
                  "rounded-2xl border bg-surface transition-colors",
                  isMain ? "border-brand-400/40 bg-brand-600/10" : "border-line",
                  block.hidden && "opacity-55",
                )}
              >
                <div className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
                  <button
                    type="button"
                    disabled={fields.length === 0}
                    onClick={() => setOpenId(isOpen ? null : block.id)}
                    aria-expanded={fields.length ? isOpen : undefined}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left disabled:cursor-default"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-brand-200">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-sm font-semibold text-cream">
                        {def.label}
                        {block.hidden && <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-medium text-muted">Hidden</span>}
                      </span>
                      {summary && <span className="block truncate text-xs text-muted">{summary}</span>}
                    </span>
                    {fields.length > 0 && (
                      <ChevronDown className={cn("ml-auto h-4 w-4 shrink-0 text-subtle transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                    )}
                  </button>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button type="button" className={iconBtn} aria-label="Move up" disabled={i === 0} onClick={() => onChange(move(blocks, i, i - 1))}>
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={iconBtn}
                      aria-label="Move down"
                      disabled={i === blocks.length - 1}
                      onClick={() => onChange(move(blocks, i, i + 1))}
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {!isMain && (
                      <>
                        <button
                          type="button"
                          className={cn(iconBtn, "hidden sm:flex")}
                          aria-label={block.hidden ? "Show on the website" : "Hide from the website"}
                          title={block.hidden ? "Show" : "Hide"}
                          onClick={() => onChange(blocks.map((b, j) => (j === i ? { ...b, hidden: !b.hidden } : b)))}
                        >
                          {block.hidden ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                        </button>
                        <button
                          type="button"
                          className={cn(iconBtn, "hidden sm:flex")}
                          aria-label="Duplicate"
                          title="Duplicate"
                          onClick={() => {
                            const copy = { ...structuredClone(block), id: `${block.type}-${crypto.randomUUID().slice(0, 8)}` };
                            const next = [...blocks];
                            next.splice(i + 1, 0, copy);
                            onChange(next);
                          }}
                        >
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={cn(iconBtn, "hover:border-red-400/50 hover:text-red-300")}
                          aria-label="Remove"
                          onClick={() => {
                            if (!window.confirm(`Remove this ${def.label.toLowerCase()} block?`)) return;
                            onChange(blocks.filter((_, j) => j !== i));
                          }}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {isOpen && fields.length > 0 && (
                  <div className="border-t border-line p-4 sm:p-5">
                    <label className="mb-5 flex items-center gap-3 sm:hidden">
                      <input
                        type="checkbox"
                        checked={!block.hidden}
                        onChange={(e) => onChange(blocks.map((b, j) => (j === i ? { ...b, hidden: !e.target.checked } : b)))}
                        className="h-5 w-5 accent-[#93436c]"
                      />
                      <span className="text-sm text-cream/85">Show on the website</span>
                    </label>
                    <FieldsForm
                      fields={fields}
                      value={block as Obj}
                      onChange={(v) => onChange(blocks.map((b, j) => (j === i ? ({ ...b, ...v } as Block) : b)))}
                    />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={() => setInsertAt(blocks.length)}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 px-4 py-4 text-sm font-semibold text-cream/80 transition-colors hover:border-brand-400 hover:text-cream"
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> Add block
      </button>
      <AddBlockModal open={insertAt !== null} onClose={() => setInsertAt(null)} onAdd={add} />
    </div>
  );
}

/* ---------------- save bar ---------------- */

type Status = { type: "idle" } | { type: "saving" } | { type: "saved" } | { type: "error"; message: string };

function SaveBar({
  status,
  dirty,
  onSave,
  onDiscard,
  extra,
  viewHref,
}: {
  status: Status;
  dirty: boolean;
  onSave: () => void;
  onDiscard: () => void;
  extra?: React.ReactNode;
  viewHref?: string;
}) {
  return (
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
        <div className="flex flex-wrap items-center gap-2">
          {viewHref && (
            <a
              href={viewHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-muted hover:text-cream"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> View page
            </a>
          )}
          {extra}
          {dirty && (
            <button
              type="button"
              onClick={onDiscard}
              className="rounded-full border border-line-strong px-4 py-2.5 text-sm font-medium text-cream/85 hover:border-white/35"
            >
              Discard
            </button>
          )}
          <button
            type="button"
            onClick={onSave}
            disabled={!dirty || status.type === "saving"}
            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-brand-500 disabled:opacity-50"
          >
            {status.type === "saving" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
}

/* ---------------- built-in page layout ---------------- */

export function LayoutEditor({
  layoutKey,
  initialBlocks,
  customized,
  viewHref,
}: {
  layoutKey: string;
  initialBlocks: Block[];
  customized: boolean;
  viewHref: string;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(() => JSON.stringify(initialBlocks));
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [isCustomized, setIsCustomized] = useState(customized);
  const dirty = JSON.stringify(blocks) !== saved;
  useUnsavedWarning(dirty);

  async function request(method: "PUT" | "DELETE") {
    setStatus({ type: "saving" });
    const res = await fetch(`/api/admin/layouts/${layoutKey}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: method === "PUT" ? JSON.stringify({ blocks }) : undefined,
    }).catch(() => null);
    const json = (await res?.json().catch(() => null)) as { blocks?: Block[]; error?: string } | null;
    if (!res?.ok || !json?.blocks) {
      setStatus({ type: "error", message: json?.error ?? "Could not save. Please try again." });
      return;
    }
    setBlocks(json.blocks);
    setSaved(JSON.stringify(json.blocks));
    setIsCustomized(method === "PUT");
    setStatus({ type: "saved" });
    router.refresh();
  }

  return (
    <div className="pb-28">
      <BlockList
        blocks={blocks}
        onChange={(b) => {
          setBlocks(b);
          setStatus({ type: "idle" });
        }}
      />
      <SaveBar
        status={status}
        dirty={dirty}
        viewHref={viewHref}
        onSave={() => void request("PUT")}
        onDiscard={() => {
          setBlocks(JSON.parse(saved));
          setStatus({ type: "idle" });
        }}
        extra={
          isCustomized ? (
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Restore the default layout of this page? Your blocks on this page will be removed.")) void request("DELETE");
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-muted hover:text-cream"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Restore default
            </button>
          ) : undefined
        }
      />
    </div>
  );
}

/* ---------------- custom page ---------------- */

export function CustomPageEditor({ initialPage }: { initialPage: CustomPage }) {
  const router = useRouter();
  const [saved, setSaved] = useState(() => JSON.stringify(initialPage));
  const [page, setPage] = useState<CustomPage>(initialPage);
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [tab, setTab] = useState<"blocks" | "settings">("blocks");
  const dirty = JSON.stringify(page) !== saved;
  useUnsavedWarning(dirty);

  async function save() {
    setStatus({ type: "saving" });
    const res = await fetch(`/api/admin/pages/${page.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page }),
    }).catch(() => null);
    const json = (await res?.json().catch(() => null)) as { page?: CustomPage; error?: string } | null;
    if (!res?.ok || !json?.page) {
      setStatus({ type: "error", message: json?.error ?? "Could not save. Please try again." });
      if (json?.error && /address|title/i.test(json.error)) setTab("settings");
      return;
    }
    setPage(json.page);
    setSaved(JSON.stringify(json.page));
    setStatus({ type: "saved" });
    router.refresh();
  }

  async function remove() {
    if (!window.confirm(`Delete the page “${page.title}”? This can't be undone.`)) return;
    const res = await fetch(`/api/admin/pages/${page.id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) {
      setStatus({ type: "error", message: "Could not delete the page." });
      return;
    }
    setSaved(JSON.stringify(page)); // nothing left unsaved
    router.push("/dashboard/pages");
    router.refresh();
  }

  return (
    <div className="pb-28">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Page editor" className="flex rounded-xl border border-line bg-surface p-1">
          {(["blocks", "settings"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn("rounded-lg px-4 py-2 text-sm font-medium", tab === t ? "bg-brand-600 text-cream" : "text-muted hover:text-cream")}
            >
              {t === "blocks" ? "Content blocks" : "Page settings & SEO"}
            </button>
          ))}
        </div>
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", page.published ? "bg-emerald-400/15 text-emerald-300" : "bg-white/[0.06] text-muted")}>
          {page.published ? `Live at /${page.slug}` : "Draft — not visible on the website"}
        </span>
      </div>

      {tab === "blocks" ? (
        <BlockList
          blocks={page.blocks}
          onChange={(blocks) => {
            setPage({ ...page, blocks });
            setStatus({ type: "idle" });
          }}
        />
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <FieldsForm
            fields={CUSTOM_PAGE_FIELDS}
            value={page as unknown as Obj}
            onChange={(v) => {
              setPage({ ...page, ...(v as Partial<CustomPage>) });
              setStatus({ type: "idle" });
            }}
          />
          <div className="mt-8 border-t border-line pt-5">
            <button
              type="button"
              onClick={() => void remove()}
              className="inline-flex items-center gap-2 rounded-full border border-red-400/40 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-400/10"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete this page
            </button>
          </div>
        </div>
      )}

      <SaveBar
        status={status}
        dirty={dirty}
        viewHref={page.published ? `/${page.slug}` : undefined}
        onSave={() => void save()}
        onDiscard={() => {
          setPage(JSON.parse(saved));
          setStatus({ type: "idle" });
        }}
      />
    </div>
  );
}

/* ---------------- new page ---------------- */

export function NewPageButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toSlug = (v: string) => v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const page = {
      title,
      slug: slug || toSlug(title),
      published: false,
      navLabel: "",
      showInHeader: false,
      showInFooter: false,
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
      heroStyle: "simple",
      eyebrow: "",
      intro: "",
      heroImage: "",
      heroImageAlt: "",
      blocks: [createBlock("richText"), createBlock("cta")],
    };
    const res = await fetch("/api/admin/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page }),
    }).catch(() => null);
    const json = (await res?.json().catch(() => null)) as { page?: CustomPage; error?: string } | null;
    setBusy(false);
    if (!res?.ok || !json?.page) {
      setError(json?.error ?? "Could not create the page.");
      return;
    }
    router.push(`/dashboard/pages/custom/${json.page.id}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-cream hover:bg-brand-500"
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> New page
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create a new page">
        <form onSubmit={create} className="grid gap-4">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-cream/85">Page title</span>
            <input
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugEdited) setSlug(toSlug(e.target.value));
              }}
              placeholder="e.g. Real Estate Marketing in Dhaka"
              className="w-full rounded-xl border border-line bg-ink-2 px-3.5 py-2.5 text-sm text-cream outline-none focus:border-brand-400"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-cream/85">Page address</span>
            <span className="flex items-center rounded-xl border border-line bg-ink-2 pl-3.5 text-sm text-subtle focus-within:border-brand-400">
              /
              <input
                required
                value={slug}
                onChange={(e) => {
                  setSlug(toSlug(e.target.value));
                  setSlugEdited(true);
                }}
                spellCheck={false}
                className="w-full bg-transparent px-1 py-2.5 text-cream outline-none"
              />
            </span>
          </label>
          <p className="text-xs text-subtle">The page starts as a draft. Add your blocks, then tick “Published” in Page settings.</p>
          {error && <p className="text-sm text-red-300">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-line px-4 py-2 text-sm text-cream">
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || !title.trim()}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-cream hover:bg-brand-500 disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Create page
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
