import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArchiveRestore, ArrowLeft, FilePlus2, Pencil, Receipt, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "../api";
import { docLabel, docPath, fmtDate, money } from "../format";
import type { Client, DocSummary } from "../types";
import { ClientForm } from "../components/ClientForm";
import { Card, Confirm, ErrorNote, PageHeader, Spinner, StatusBadge } from "../components/ui";

const ClientDetail = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [edit, setEdit] = useState(false);
  const q = useQuery({ queryKey: ["client", id], queryFn: () => api<{ client: Client; documents: DocSummary[] }>("GET", `/clients/${id}`) });
  if (q.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const { client: c, documents } = q.data!;
  const inv = documents.filter((d) => d.type === "invoice" && !["draft", "void"].includes(d.status));
  const invoiced = inv.reduce((a, d) => a + d.total, 0);
  const paid = inv.reduce((a, d) => a + d.paid, 0);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["client", id] });
    qc.invalidateQueries({ queryKey: ["clients"] });
  };
  const toggleArchive = async () => {
    try {
      await api("PUT", `/clients/${c.id}`, { ...c, archived: !c.archived });
      refresh();
      toast.success(c.archived ? "Client restored" : "Client archived");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const remove = async () => {
    try {
      await api("DELETE", `/clients/${c.id}`);
      qc.invalidateQueries({ queryKey: ["clients"] });
      toast.success("Client deleted");
      nav("/panel/clients");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <>
      <Link to="/panel/clients" className="mb-3 inline-flex items-center gap-1.5 text-sm text-mist-300 hover:text-mist-100"><ArrowLeft className="size-4" aria-hidden /> Clients</Link>
      <PageHeader
        title={c.name}
        eyebrow={c.archived ? "Archived client" : c.company || "Client"}
        actions={
          <>
            <Button asChild variant="outline" size="sm"><Link to={`/panel/quotations/new?client=${c.id}`}><FilePlus2 /> Quotation</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to={`/panel/invoices/new?client=${c.id}`}><Receipt /> Invoice</Link></Button>
            <Button variant="outline" size="sm" onClick={() => setEdit(true)}><Pencil /> Edit</Button>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
        <div className="space-y-4">
          <Card className="space-y-3 text-sm">
            <h2 className="font-display text-base font-semibold">Contact</h2>
            {c.company && <p className="text-mist-100">{c.company}</p>}
            {c.email && <p><a className="text-mist-100 underline-offset-4 hover:underline" href={`mailto:${c.email}`}>{c.email}</a></p>}
            {c.phone && <p><a className="text-mist-100 underline-offset-4 hover:underline" href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</a></p>}
            {c.address && <p className="whitespace-pre-line text-mist-300">{c.address}</p>}
            {!c.email && !c.phone && !c.address && <p className="text-mist-400">No contact details yet.</p>}
            {c.notes && (
              <div className="border-t border-white/[0.08] pt-3">
                <p className="text-xs text-mist-400">Internal notes</p>
                <p className="mt-1 whitespace-pre-line text-mist-300">{c.notes}</p>
              </div>
            )}
          </Card>
          <Card className="text-sm">
            <dl className="space-y-1.5">
              <div className="flex justify-between text-mist-300"><dt>Invoiced</dt><dd className="tabular-nums text-mist-100">{money(invoiced)}</dd></div>
              <div className="flex justify-between text-mist-300"><dt>Paid</dt><dd className="tabular-nums text-emerald-300">{money(paid)}</dd></div>
              <div className="flex justify-between border-t border-white/[0.08] pt-1.5 font-medium"><dt>Outstanding</dt><dd className="tabular-nums">{money(invoiced - paid)}</dd></div>
            </dl>
          </Card>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={toggleArchive}>{c.archived ? <><ArchiveRestore /> Restore</> : <><Archive /> Archive</>}</Button>
            {documents.length === 0 && (
              <Confirm
                trigger={<Button variant="ghost" size="sm" className="hover:text-red-300"><Trash2 /> Delete</Button>}
                title={`Delete ${c.name}?`}
                description="The client is removed permanently. Clients with quotations or invoices can only be archived."
                confirmLabel="Delete client"
                destructive
                onConfirm={remove}
              />
            )}
          </div>
        </div>
        <Card className="p-0 sm:p-0">
          <h2 className="px-5 pt-5 font-display text-base font-semibold sm:px-6">Quotations &amp; invoices</h2>
          {documents.length ? (
            <ul className="mt-3 divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {documents.map((d) => (
                <li key={d.id}>
                  <Link to={`/panel/${docPath(d.type)}/${d.id}`} className="grid grid-cols-[1fr_auto] items-center gap-3 px-5 py-3 hover:bg-white/[0.03] sm:grid-cols-[6rem_9rem_1fr_auto_auto] sm:px-6">
                    <span className="hidden text-xs text-mist-400 sm:block">{docLabel(d.type)}</span>
                    <span className="font-mono text-xs text-mist-100">{d.number}</span>
                    <span className="hidden truncate text-sm text-mist-300 sm:block">{d.subject || fmtDate(d.issueDate)}</span>
                    <StatusBadge status={d.displayStatus} />
                    <span className="hidden w-28 text-right text-sm tabular-nums sm:block">{money(d.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 pb-6 pt-3 text-sm text-mist-400 sm:px-6">No quotations or invoices for this client yet.</p>
          )}
        </Card>
      </div>
      <Dialog open={edit} onOpenChange={setEdit}>
        <DialogContent className="max-w-xl border-white/10 bg-night-800">
          <DialogHeader><DialogTitle>Edit client</DialogTitle></DialogHeader>
          <ClientForm client={c} onCancel={() => setEdit(false)} onSaved={() => { refresh(); setEdit(false); toast.success("Client saved"); }} />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ClientDetail;
