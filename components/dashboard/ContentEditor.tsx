"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Loader2, RotateCcw } from "lucide-react";
import { FieldsForm, ItemList, type Obj } from "@/components/dashboard/fields";
import type { SectionDef } from "@/lib/content/sections";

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
