"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import { Modal } from "@/components/dashboard/Modal";
import { cn } from "@/lib/utils";

export type MessageView = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string | null;
  message: string;
  read: boolean;
  createdAt: string;
};

const dateFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });

export function MessagesList({ messages }: { messages: MessageView[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<MessageView | null>(null);

  async function call(id: string, init: RequestInit) {
    setBusy(id);
    setError(null);
    const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
      ...init,
      headers: { "Content-Type": "application/json" },
    }).catch(() => null);
    setBusy(null);
    if (!res || !res.ok) {
      const json = (await res?.json().catch(() => null)) as { error?: string } | null;
      setError(json?.error ?? "Something went wrong. Please try again.");
      return false;
    }
    router.refresh();
    return true;
  }

  if (messages.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">
        No messages yet. Messages sent from the contact page will appear here.
      </div>
    );
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}
      <ul className="grid gap-3">
        {messages.map((m) => (
          <li
            key={m.id}
            className={cn("rounded-2xl border bg-surface p-5", m.read ? "border-line" : "border-brand-400/50")}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-cream">
                  {!m.read && <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-semibold text-sand">New</span>}
                  {m.name}
                  {m.company && <span className="font-normal text-muted">· {m.company}</span>}
                </p>
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                  {m.email && (
                    <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 hover:text-cream">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      {m.email}
                    </a>
                  )}
                  {m.phone && (
                    <a href={`tel:${m.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-cream">
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {m.phone}
                    </a>
                  )}
                  <time dateTime={m.createdAt}>{dateFmt.format(new Date(m.createdAt))}</time>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={busy === m.id}
                  onClick={() => call(m.id, { method: "PATCH", body: JSON.stringify({ read: !m.read }) })}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-sm text-muted transition-colors hover:text-cream disabled:opacity-60"
                >
                  {busy === m.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <MailOpen className="h-4 w-4" aria-hidden="true" />}
                  {m.read ? "Mark unread" : "Mark read"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(m)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-red-400/50 hover:text-red-300"
                  aria-label={`Delete message from ${m.name}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            {m.service && <p className="mt-3 text-sm text-brand-200">Interested in: {m.service}</p>}
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-cream/90">{m.message}</p>
          </li>
        ))}
      </ul>

      <Modal open={confirmDelete !== null} onClose={() => setConfirmDelete(null)} title="Delete message?">
        <p className="text-muted">
          The message from <strong className="text-cream">{confirmDelete?.name}</strong> will be permanently deleted. This can&apos;t be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => setConfirmDelete(null)} className="h-10 rounded-full border border-line px-5 text-sm text-cream">
            Cancel
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={async () => {
              if (!confirmDelete) return;
              const ok = await call(confirmDelete.id, { method: "DELETE" });
              if (ok) setConfirmDelete(null);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-red-500 px-5 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-60"
          >
            {busy !== null && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Delete
          </button>
        </div>
      </Modal>
    </>
  );
}
