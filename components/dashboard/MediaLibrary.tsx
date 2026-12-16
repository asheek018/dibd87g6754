"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Film, Loader2, Search, Trash2 } from "lucide-react";
import { MediaUploadButton } from "@/components/dashboard/MediaUploadButton";
import { Modal } from "@/components/dashboard/Modal";
import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";

type Kind = "image" | "video" | "all";

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function useMediaList(kind: Kind, search: string) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (kind !== "all") params.set("kind", kind);
    if (search) params.set("q", search);
    const res = await fetch(`/api/admin/media?${params}`).catch(() => null);
    const json = (await res?.json().catch(() => null)) as { items?: MediaItem[]; error?: string } | null;
    setLoading(false);
    if (!res?.ok) {
      setError(json?.error ?? "Could not load the media library.");
      return;
    }
    setError(null);
    setItems(json?.items ?? []);
  }, [kind, search]);

  useEffect(() => {
    const t = setTimeout(() => void load(), search ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  return { items, setItems, loading, error, reload: load };
}

function Thumb({ item }: { item: MediaItem }) {
  if (item.type.startsWith("video/")) {
    return (
      <div className="relative h-full w-full bg-black">
        <video src={item.url} preload="metadata" muted className="h-full w-full object-cover" />
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-cream">
          <Film className="h-3 w-3" aria-hidden="true" /> Video
        </span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={item.url} alt={item.alt ?? ""} loading="lazy" className="h-full w-full object-cover" />;
}

/**
 * Grid of uploaded files with search and upload. In `pick` mode clicking a
 * file returns it; otherwise each file can be copied, described or deleted.
 */
export function MediaGrid({ kind = "all", onPick }: { kind?: Kind; onPick?: (item: MediaItem) => void }) {
  const [filter, setFilter] = useState<Kind>(kind);
  const [search, setSearch] = useState("");
  const { items, setItems, loading, error, reload } = useMediaList(filter, search);
  const [copied, setCopied] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function remove(item: MediaItem) {
    if (!window.confirm(`Delete “${item.name}”? Pages that still use it will show a broken image.`)) return;
    setBusy(item.id);
    const res = await fetch(`/api/admin/media/${item.id}`, { method: "DELETE" }).catch(() => null);
    setBusy(null);
    if (res?.ok) setItems((prev) => prev.filter((i) => i.id !== item.id));
    else window.alert("Could not delete the file. Please try again.");
  }

  async function saveAlt(item: MediaItem, alt: string) {
    if ((item.alt ?? "") === alt) return;
    await fetch(`/api/admin/media/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alt }),
    }).catch(() => null);
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, alt } : i)));
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 sm:max-w-xs">
            <span className="sr-only">Search files</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by file name…"
              className="h-9 w-full rounded-lg border border-line bg-ink-2 pl-9 pr-3 text-sm text-cream placeholder:text-subtle outline-none focus:border-brand-400"
            />
          </label>
          {kind === "all" && (
            <div className="flex rounded-lg border border-line p-0.5 text-sm">
              {(["all", "image", "video"] as Kind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilter(k)}
                  className={cn("rounded-md px-3 py-1 capitalize", filter === k ? "bg-white/10 text-cream" : "text-muted hover:text-cream")}
                >
                  {k === "all" ? "All" : `${k}s`}
                </button>
              ))}
            </div>
          )}
        </div>
        <MediaUploadButton
          multiple
          allowVideo={kind !== "image"}
          variant="primary"
          label="Upload files"
          onUploaded={() => void reload()}
        />
      </div>

      {error && <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">{error}</p>}

      {loading && items.length === 0 ? (
        <div className="flex justify-center py-16 text-muted">
          <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" />
        </div>
      ) : items.length === 0 && !error ? (
        <p className="mt-4 rounded-xl border border-dashed border-line-strong px-4 py-10 text-center text-sm text-subtle">
          No files yet. Upload images or videos and they will appear here, ready to use anywhere on the site.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-xl border border-line bg-ink-2">
              {onPick ? (
                <button
                  type="button"
                  onClick={() => onPick(item)}
                  className="group block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                >
                  <div className="aspect-[4/3] overflow-hidden transition-opacity group-hover:opacity-80">
                    <Thumb item={item} />
                  </div>
                  <p className="truncate px-3 py-2 text-xs text-muted">{item.name}</p>
                </button>
              ) : (
                <>
                  <div className="aspect-[4/3] overflow-hidden">
                    <Thumb item={item} />
                  </div>
                  <div className="space-y-2 p-3">
                    <p className="truncate text-xs text-cream/85" title={item.name}>
                      {item.name}
                    </p>
                    <p className="text-[11px] text-subtle">{formatSize(item.size)}</p>
                    {!item.type.startsWith("video/") && (
                      <input
                        defaultValue={item.alt ?? ""}
                        onBlur={(e) => void saveAlt(item, e.target.value.trim())}
                        placeholder="Describe the image (alt text)"
                        aria-label={`Description of ${item.name}`}
                        className="h-8 w-full rounded-md border border-line bg-ink px-2 text-xs text-cream placeholder:text-subtle outline-none focus:border-brand-400"
                      />
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(item.url);
                          setCopied(item.id);
                          setTimeout(() => setCopied(null), 1500);
                        }}
                        className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-line text-xs text-muted hover:text-cream"
                      >
                        {copied === item.id ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                        {copied === item.id ? "Copied" : "Copy URL"}
                      </button>
                      <button
                        type="button"
                        disabled={busy === item.id}
                        onClick={() => void remove(item)}
                        aria-label={`Delete ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-muted hover:border-red-400/50 hover:text-red-300 disabled:opacity-50"
                      >
                        {busy === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Modal to choose a file from the media library (or upload a new one). */
export function MediaPickerModal({
  open,
  onClose,
  onPick,
  kind = "image",
}: {
  open: boolean;
  onClose: () => void;
  onPick: (item: MediaItem) => void;
  kind?: Kind;
}) {
  return (
    <Modal open={open} onClose={onClose} title={kind === "video" ? "Choose a video" : kind === "image" ? "Choose an image" : "Choose a file"} size="xl">
      <MediaGrid
        kind={kind}
        onPick={(item) => {
          onPick(item);
          onClose();
        }}
      />
    </Modal>
  );
}
