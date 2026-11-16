import type { Metadata } from "next";
import { MessagesList, type MessageView } from "@/components/dashboard/MessagesList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { requireAdminPage } from "@/lib/auth-guards";
import { listMessages } from "@/lib/messages";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireAdminPage("/dashboard/messages");
  let messages: MessageView[] = [];
  let loadError = false;
  try {
    messages = (await listMessages()).map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }));
  } catch (error) {
    console.error("[dashboard/messages] could not load messages", error);
    loadError = true;
  }

  return (
    <>
      <PageHeader title="Messages" description="Enquiries sent from the contact page, newest first." />
      {loadError ? (
        <p className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-5 text-sm text-amber-100">
          Could not load messages. If you just updated the site, run <code>npm run db:push</code> to create the new table.
        </p>
      ) : (
        <MessagesList messages={messages} />
      )}
    </>
  );
}
