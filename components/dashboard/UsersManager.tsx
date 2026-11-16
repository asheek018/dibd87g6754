"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, ChevronLeft, ChevronRight, Loader2, Pencil, Search, ShieldCheck, Trash2, Undo2 } from "lucide-react";
import { Modal } from "@/components/dashboard/Modal";
import type { AdminUserRow, UserFilter } from "@/lib/users";
import { cn } from "@/lib/utils";

type ListResponse = {
  users: AdminUserRow[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

type Dialog =
  | { type: "edit"; user: AdminUserRow }
  | { type: "ban"; user: AdminUserRow }
  | { type: "delete"; user: AdminUserRow }
  | null;

const FILTERS: { value: UserFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "admin", label: "Admins" },
  { value: "user", label: "Users" },
  { value: "banned", label: "Banned" },
];

const dateFmt = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

const inputClass =
  "w-full rounded-xl border border-line bg-ink-2 px-3.5 py-2.5 text-base text-cream placeholder:text-subtle outline-none focus:border-brand-400 focus-visible:ring-2 focus-visible:ring-brand-400/30 sm:text-sm";

async function api(path: string, init?: RequestInit) {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(json.error ?? "Request failed");
  return json;
}

export function UsersManager({ currentUserId, initialFilter }: { currentUserId: string; initialFilter: string }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<UserFilter>(
    FILTERS.some((f) => f.value === initialFilter) ? (initialFilter as UserFilter) : "all",
  );
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Debounce typing into the search box.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    const params = new URLSearchParams({ filter, page: String(page), pageSize: "20" });
    if (query) params.set("search", query);
    try {
      const json = (await api(`/api/admin/users?${params}`)) as ListResponse;
      setData(json);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Could not load users");
    } finally {
      setLoading(false);
    }
    // Keep the URL in sync so the view can be shared or reloaded.
    const url = new URL(window.location.href);
    url.searchParams.set("filter", filter);
    if (query) url.searchParams.set("search", query);
    else url.searchParams.delete("search");
    window.history.replaceState(null, "", url);
  }, [filter, page, query]);

  useEffect(() => {
    // Fetching on mount/filter change is the intended side effect here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  function done(message: string) {
    setDialog(null);
    setNotice(message);
    void load();
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email…"
            aria-label="Search users"
            spellCheck={false}
            className={cn(inputClass, "pl-10")}
          />
        </div>
        <div role="tablist" aria-label="Filter users" className="flex gap-1 rounded-xl border border-line bg-surface p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              role="tab"
              aria-selected={filter === f.value}
              onClick={() => {
                setFilter(f.value);
                setPage(1);
              }}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
                filter === f.value ? "bg-brand-600 text-cream" : "text-muted hover:text-cream",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="mb-3 min-h-5 text-sm text-emerald-300">
        {notice}
      </p>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-subtle">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">User</th>
                <th scope="col" className="px-5 py-3 font-medium">Role</th>
                <th scope="col" className="px-5 py-3 font-medium">Status</th>
                <th scope="col" className="px-5 py-3 font-medium">Joined</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading && !data && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-muted">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" aria-label="Loading users" />
                  </td>
                </tr>
              )}
              {loadError && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-red-300">
                    {loadError}{" "}
                    <button type="button" onClick={() => void load()} className="underline underline-offset-4">
                      Try again
                    </button>
                  </td>
                </tr>
              )}
              {data && data.users.length === 0 && !loadError && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-muted">
                    No users match {query ? `“${query}”` : "this filter"}.
                  </td>
                </tr>
              )}
              {data?.users.map((u) => {
                const isSelf = u.id === currentUserId;
                return (
                  <tr key={u.id} className={cn(loading && "opacity-60")}>
                    <td className="max-w-[280px] px-5 py-3.5">
                      <p className="truncate font-medium text-cream">
                        {u.name} {isSelf && <span className="text-xs font-normal text-subtle">(you)</span>}
                      </p>
                      <p className="truncate text-muted">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                          u.role === "admin" ? "bg-brand-600 text-brand-100" : "bg-white/[0.06] text-muted",
                        )}
                      >
                        {u.role === "admin" && <ShieldCheck className="h-3 w-3" aria-hidden="true" />}
                        {u.role === "admin" ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {u.banned ? (
                        <span title={u.banReason ?? undefined} className="inline-flex flex-col">
                          <span className="font-medium text-red-300">Banned</span>
                          <span className="text-xs text-subtle">
                            {u.banExpires ? `until ${dateFmt.format(new Date(u.banExpires))}` : "permanently"}
                          </span>
                        </span>
                      ) : (
                        <span className="text-emerald-300">Active</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-muted">{dateFmt.format(new Date(u.createdAt))}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <RowButton label={`Edit ${u.name}`} onClick={() => setDialog({ type: "edit", user: u })}>
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </RowButton>
                        {u.banned ? (
                          <UnbanButton user={u} onDone={done} />
                        ) : (
                          <RowButton
                            label={`Ban ${u.name}`}
                            disabled={isSelf}
                            onClick={() => setDialog({ type: "ban", user: u })}
                          >
                            <Ban className="h-4 w-4" aria-hidden="true" />
                          </RowButton>
                        )}
                        <RowButton
                          label={`Delete ${u.name}`}
                          danger
                          disabled={isSelf}
                          onClick={() => setDialog({ type: "delete", user: u })}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </RowButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {data && data.total > 0 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-muted">
            <span className="tabular-nums">
              {(data.page - 1) * data.pageSize + 1}–{Math.min(data.page * data.pageSize, data.total)} of {data.total}
            </span>
            <div className="flex gap-1.5">
              <RowButton label="Previous page" disabled={data.page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </RowButton>
              <RowButton label="Next page" disabled={data.page >= data.pageCount} onClick={() => setPage((p) => p + 1)}>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </RowButton>
            </div>
          </div>
        )}
      </div>

      <EditUserDialog
        user={dialog?.type === "edit" ? dialog.user : null}
        isSelf={dialog?.user.id === currentUserId}
        onClose={() => setDialog(null)}
        onDone={done}
      />
      <BanUserDialog user={dialog?.type === "ban" ? dialog.user : null} onClose={() => setDialog(null)} onDone={done} />
      <DeleteUserDialog user={dialog?.type === "delete" ? dialog.user : null} onClose={() => setDialog(null)} onDone={done} />
    </div>
  );
}

function RowButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-white/30 hover:text-cream disabled:pointer-events-none disabled:opacity-30",
        danger && "hover:border-red-400/50 hover:text-red-300",
      )}
    >
      {children}
    </button>
  );
}

function UnbanButton({ user, onDone }: { user: AdminUserRow; onDone: (m: string) => void }) {
  const [pending, setPending] = useState(false);
  return (
    <RowButton
      label={`Unban ${user.name}`}
      disabled={pending}
      onClick={async () => {
        setPending(true);
        try {
          await api(`/api/admin/users/${user.id}`, { method: "PATCH", body: JSON.stringify({ action: "unban" }) });
          onDone(`${user.name} can log in again.`);
        } catch (e) {
          window.alert(e instanceof Error ? e.message : "Could not unban user");
        } finally {
          setPending(false);
        }
      }}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Undo2 className="h-4 w-4" aria-hidden="true" />}
    </RowButton>
  );
}

function DialogActions({ pending, submitLabel, danger, onCancel }: { pending: boolean; submitLabel: string; danger?: boolean; onCancel: () => void }) {
  return (
    <div className="mt-6 flex justify-end gap-2">
      <button type="button" onClick={onCancel} className="rounded-full border border-line-strong px-4 py-2.5 text-sm font-medium text-cream/85 hover:border-white/35">
        Cancel
      </button>
      <button
        type="submit"
        disabled={pending}
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-60",
          danger ? "bg-red-600 hover:bg-red-500" : "bg-brand-600 hover:bg-brand-500",
        )}
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {submitLabel}
      </button>
    </div>
  );
}

function useDialogSubmit(onDone: (m: string) => void) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run(fn: () => Promise<string>) {
    setPending(true);
    setError(null);
    try {
      onDone(await fn());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }
  return { pending, error, setError, run };
}

function EditUserDialog({
  user,
  isSelf,
  onClose,
  onDone,
}: {
  user: AdminUserRow | null;
  isSelf: boolean;
  onClose: () => void;
  onDone: (m: string) => void;
}) {
  const { pending, error, run } = useDialogSubmit(onDone);
  return (
    <Modal open={Boolean(user)} onClose={onClose} title="Edit user">
      {user && (
        <form
          key={user.id}
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void run(async () => {
              await api(`/api/admin/users/${user.id}`, {
                method: "PATCH",
                body: JSON.stringify({
                  action: "update",
                  name: String(f.get("name") ?? ""),
                  email: String(f.get("email") ?? ""),
                  role: isSelf ? undefined : String(f.get("role") ?? user.role),
                }),
              });
              return `Saved changes to ${String(f.get("name") ?? user.name)}.`;
            });
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label htmlFor="edit-name" className="text-sm font-medium text-cream/85">Name</label>
            <input id="edit-name" name="name" defaultValue={user.name} required maxLength={100} autoComplete="off" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="edit-email" className="text-sm font-medium text-cream/85">Email</label>
            <input id="edit-email" name="email" type="email" defaultValue={user.email} required spellCheck={false} autoComplete="off" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="edit-role" className="text-sm font-medium text-cream/85">Role</label>
            <select
              id="edit-role"
              name="role"
              defaultValue={user.role}
              disabled={isSelf}
              className={cn(inputClass, "bg-ink-2 text-cream")}
            >
              <option value="user">User — can log in and out</option>
              <option value="admin">Admin — full dashboard access</option>
            </select>
            {isSelf && <p className="text-xs text-subtle">You can’t change your own role.</p>}
          </div>
          <p aria-live="polite" className="min-h-5 text-sm text-red-300">{error}</p>
          <DialogActions pending={pending} submitLabel="Save" onCancel={onClose} />
        </form>
      )}
    </Modal>
  );
}

function BanUserDialog({ user, onClose, onDone }: { user: AdminUserRow | null; onClose: () => void; onDone: (m: string) => void }) {
  const { pending, error, run } = useDialogSubmit(onDone);
  return (
    <Modal open={Boolean(user)} onClose={onClose} title={user ? `Ban ${user.name}` : "Ban user"}>
      {user && (
        <form
          key={user.id}
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const days = Number(f.get("days"));
            void run(async () => {
              await api(`/api/admin/users/${user.id}`, {
                method: "PATCH",
                body: JSON.stringify({ action: "ban", reason: String(f.get("reason") ?? ""), days: days > 0 ? days : null }),
              });
              return `${user.name} has been banned and signed out.`;
            });
          }}
          className="space-y-4"
        >
          <p className="text-sm text-muted">
            They will be signed out everywhere and won’t be able to log in until the ban ends or you unban them.
          </p>
          <div className="space-y-1.5">
            <label htmlFor="ban-reason" className="text-sm font-medium text-cream/85">Reason (optional)</label>
            <input id="ban-reason" name="reason" maxLength={300} placeholder="e.g. Spam…" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ban-days" className="text-sm font-medium text-cream/85">Duration</label>
            <select id="ban-days" name="days" defaultValue="0" className={cn(inputClass, "bg-ink-2 text-cream")}>
              <option value="0">Permanent</option>
              <option value="1">1 day</option>
              <option value="7">7 days</option>
              <option value="30">30 days</option>
              <option value="90">90 days</option>
            </select>
          </div>
          <p aria-live="polite" className="min-h-5 text-sm text-red-300">{error}</p>
          <DialogActions pending={pending} submitLabel="Ban user" danger onCancel={onClose} />
        </form>
      )}
    </Modal>
  );
}

function DeleteUserDialog({ user, onClose, onDone }: { user: AdminUserRow | null; onClose: () => void; onDone: (m: string) => void }) {
  const { pending, error, run } = useDialogSubmit(onDone);
  const [confirmText, setConfirmText] = useState("");
  return (
    <Modal
      open={Boolean(user)}
      onClose={() => {
        setConfirmText("");
        onClose();
      }}
      title="Delete user permanently"
    >
      {user && (
        <form
          key={user.id}
          onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              await api(`/api/admin/users/${user.id}`, { method: "DELETE" });
              setConfirmText("");
              return `${user.email} was deleted.`;
            });
          }}
          className="space-y-4"
        >
          <p className="text-sm text-muted">
            This deletes <strong className="text-cream">{user.email}</strong> and all their sessions. It can’t be undone. To keep
            the account but block access, ban the user instead.
          </p>
          <div className="space-y-1.5">
            <label htmlFor="delete-confirm" className="text-sm font-medium text-cream/85">
              Type <span className="font-mono text-cream">{user.email}</span> to confirm
            </label>
            <input
              id="delete-confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              spellCheck={false}
              autoComplete="off"
              className={inputClass}
            />
          </div>
          <p aria-live="polite" className="min-h-5 text-sm text-red-300">{error}</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-full border border-line-strong px-4 py-2.5 text-sm font-medium text-cream/85 hover:border-white/35">
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending || confirmText.trim().toLowerCase() !== user.email.toLowerCase()}
              className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-cream hover:bg-red-500 disabled:opacity-40"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Delete forever
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
