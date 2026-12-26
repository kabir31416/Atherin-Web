import { Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { fmtDateTime } from "../format";
import { usePanelUser } from "../hooks";
import { Card, ErrorNote, PageHeader, Spinner } from "../components/ui";

interface Entry { id: number; at: number; user: string; action: string; entity: string; entityId: number | null; detail: string }

const ACTION: Record<string, string> = {
  login: "Signed in",
  "password.change": "Changed their password",
  "settings.update": "Updated settings",
  "client.create": "Added client",
  "client.update": "Edited client",
  "client.archive": "Archived client",
  "client.delete": "Deleted client",
  "quotation.create": "Created quotation",
  "quotation.update": "Edited quotation",
  "quotation.delete": "Deleted quotation",
  "quotation.status": "Changed quotation status",
  "quotation.convert": "Converted quotation to invoice",
  "quotation.duplicate": "Duplicated quotation",
  "invoice.create": "Created invoice",
  "invoice.update": "Edited invoice",
  "invoice.delete": "Deleted invoice",
  "invoice.status": "Changed invoice status",
  "invoice.duplicate": "Duplicated invoice",
  "payment.add": "Recorded payment",
  "payment.delete": "Removed payment",
  "user.create": "Created user",
  "user.update": "Updated user",
  "user.reset": "Reset password",
};

const fmtDetail = (e: Entry) => (e.action.startsWith("payment.") ? e.detail.replace(/: (\d+)$/, (_, p) => `: Tk ${(Number(p) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`) : e.detail);

const Activity = () => {
  const me = usePanelUser();
  const q = useQuery({ queryKey: ["audit"], queryFn: () => api<{ entries: Entry[] }>("GET", "/audit?limit=300").then((r) => r.entries), enabled: me.role === "admin" });
  if (me.role !== "admin") return <Navigate to="/panel" replace />;
  return (
    <>
      <PageHeader title="Activity log">
        <p className="mt-1 text-sm text-mist-400">The latest 300 actions taken in the panel.</p>
      </PageHeader>
      <ErrorNote error={q.error} />
      {q.isLoading ? (
        <Spinner />
      ) : (
        <Card className="p-0 sm:p-0">
          <ol className="divide-y divide-white/[0.06]">
            {q.data?.map((e) => (
              <li key={e.id} className="grid gap-1 px-5 py-3 text-sm sm:grid-cols-[11rem_9rem_1fr] sm:gap-4 sm:px-6">
                <time className="text-xs tabular-nums text-mist-400 sm:text-sm">{fmtDateTime(e.at)}</time>
                <span className="text-mist-300">{e.user}</span>
                <span className="text-mist-100">
                  {ACTION[e.action] ?? e.action}
                  {e.detail && <span className="text-mist-400"> — {fmtDetail(e)}</span>}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </>
  );
};

export default Activity;
