import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Ban, Check, Copy, FileOutput, Mail, MessageCircle, MoreHorizontal, Pencil, Printer, Send, Trash2, Undo2, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { api, ApiError } from "../api";
import { docLabel, docPath, fmtDate, fmtDateTime, money, paisaToInput, parseTaka, todayDhaka } from "../format";
import { useSettings } from "../hooks";
import type { DocFull, DocType } from "../types";
import { DocumentSheet } from "../components/DocumentSheet";
import { Card, Confirm, ErrorNote, Field, MoneyInput, Select, Spinner, StatusBadge, TextInput } from "../components/ui";

const DocumentView = ({ type }: { type: DocType }) => {
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const settings = useSettings();
  const q = useQuery({
    queryKey: ["document", id],
    queryFn: () => api<{ document: DocFull }>("GET", `/documents/${id}`).then((r) => r.document),
  });
  const [busy, setBusy] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  // the tab title becomes the suggested file name in “Save as PDF”
  const number = q.data?.number;
  useEffect(() => {
    if (!number) return;
    const prev = document.title;
    document.title = `${number} — ${settings.data?.settings.company.name ?? "Atherin"}`;
    return () => {
      document.title = prev;
    };
  }, [number, settings.data]);

  if (q.isLoading || settings.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const d = q.data!;
  if (d.type !== type) return <Navigate to={`/panel/${docPath(d.type)}/${d.id}`} replace />;
  const s = settings.data!.settings;
  const label = docLabel(type);

  const refresh = (doc?: DocFull) => {
    if (doc) qc.setQueryData(["document", String(doc.id)], doc);
    qc.invalidateQueries({ queryKey: ["document", id] });
    qc.invalidateQueries({ queryKey: ["documents"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["clients"] });
  };
  type Res = { document?: DocFull } | undefined;
  const run = async (fn: () => Promise<unknown>, ok: string, then?: (r: { document: DocFull }) => void) => {
    setBusy(true);
    try {
      const r = (await fn()) as Res;
      refresh(r?.document?.id === d.id ? r.document : undefined);
      toast.success(ok);
      then?.(r as { document: DocFull });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };
  const setStatus = (status: string, msg: string) => run(() => api("POST", `/documents/${d.id}/status`, { status }), msg);

  const share = `${label} ${d.number} from ${s.company.name}${d.subject ? ` — ${d.subject}` : ""}\nTotal: ${money(d.total)}${type === "invoice" && d.paid ? `\nBalance due: ${money(d.balance)}` : ""}${d.dueDate ? `\n${type === "invoice" ? "Due" : "Valid until"}: ${fmtDate(d.dueDate)}` : ""}\n\nThe ${label.toLowerCase()} is attached as a PDF.\n\n${s.company.name} · ${s.company.phone}`;
  const mailto = d.client.email ? `mailto:${encodeURIComponent(d.client.email)}?subject=${encodeURIComponent(`${label} ${d.number} — ${s.company.name}`)}&body=${encodeURIComponent(`Dear ${d.client.name},\n\n${share}`)}` : null;
  const phoneDigits = d.client.phone.replace(/\D/g, "").replace(/^0(?=1\d{9}$)/, "880");
  const whatsapp = phoneDigits.length >= 10 ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(`Assalamu alaikum ${d.client.name},\n\n${share}`)}` : null;

  const canPay = type === "invoice" && d.status === "sent" && d.balance > 0;

  return (
    <>
      <div className="panel-chrome mb-6">
        <Link to={`/panel/${docPath(type)}`} className="inline-flex items-center gap-1.5 text-sm text-mist-300 hover:text-mist-100">
          <ArrowLeft className="size-4" aria-hidden /> {label}s
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-mono text-2xl font-semibold tracking-tight text-mist-100 sm:text-3xl">{d.number}</h1>
              <StatusBadge status={d.displayStatus} />
            </div>
            <p className="mt-1 text-sm text-mist-400">
              <Link to={`/panel/clients/${d.client.id}`} className="text-mist-100 underline decoration-white/30 underline-offset-4 hover:decoration-white">{d.client.name}</Link>
              {d.subject ? ` · ${d.subject}` : ""} · {money(d.total)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* primary next step */}
            {d.status === "draft" && (
              <Button variant="accent" size="sm" disabled={busy} onClick={() => setStatus("sent", `Marked as sent`)}>
                <Send /> Mark as sent
              </Button>
            )}
            {type === "quotation" && d.status === "sent" && (
              <>
                <Button variant="accent" size="sm" disabled={busy} onClick={() => setStatus("accepted", "Marked accepted")}><Check /> Accepted</Button>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => setStatus("declined", "Marked declined")}><X /> Declined</Button>
              </>
            )}
            {type === "quotation" && d.status === "accepted" && (
              <Confirm
                trigger={<Button variant="accent" size="sm" disabled={busy}><FileOutput /> Convert to invoice</Button>}
                title="Convert to an invoice?"
                description={`Creates a new invoice with these items, dated today and due in ${s.defaults.invoiceDueDays} days. ${d.number} will be locked as “Invoiced”.`}
                confirmLabel="Create invoice"
                onConfirm={() => run(() => api("POST", `/documents/${d.id}/convert`), "Invoice created", (r) => nav(`/panel/invoices/${r.document.id}`))}
              />
            )}
            {canPay && (
              <Button variant="accent" size="sm" disabled={busy} onClick={() => setPayOpen(true)}><Wallet /> Record payment</Button>
            )}
            {d.derived && (
              <Button asChild variant="outline" size="sm"><Link to={`/panel/${docPath(d.derived.type)}/${d.derived.id}`}><FileOutput /> {d.derived.number}</Link></Button>
            )}
            <Button variant="outline" size="sm" onClick={() => window.print()}><Printer /> Print / PDF</Button>
            {d.editable && (
              <Button asChild variant="outline" size="sm"><Link to={`/panel/${docPath(type)}/${d.id}/edit`}><Pencil /> Edit</Link></Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="size-9" aria-label="More actions"><MoreHorizontal /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 border-white/10 bg-night-800">
                {mailto && <DropdownMenuItem asChild><a href={mailto}><Mail className="mr-2 size-4" /> Email client</a></DropdownMenuItem>}
                {whatsapp && <DropdownMenuItem asChild><a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle className="mr-2 size-4" /> Message on WhatsApp</a></DropdownMenuItem>}
                <DropdownMenuItem onSelect={() => { navigator.clipboard?.writeText(share).then(() => toast.success("Summary copied"), () => toast.error("Couldn't copy")); }}>
                  <Copy className="mr-2 size-4" /> Copy summary
                </DropdownMenuItem>
                <DropdownMenuItem disabled={busy} onSelect={() => run(() => api("POST", `/documents/${d.id}/duplicate`), "Duplicated as a new draft", (r) => nav(`/panel/${docPath(type)}/${r.document.id}`))}>
                  <Copy className="mr-2 size-4" /> Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {type === "quotation" && ["sent", "accepted", "declined"].includes(d.status) && (
                  <DropdownMenuItem onSelect={() => setStatus("draft", "Moved back to draft")}><Undo2 className="mr-2 size-4" /> Back to draft</DropdownMenuItem>
                )}
                {type === "quotation" && d.status === "declined" && (
                  <DropdownMenuItem onSelect={() => setStatus("sent", "Marked as sent")}><Send className="mr-2 size-4" /> Reopen as sent</DropdownMenuItem>
                )}
                {type === "invoice" && d.status === "sent" && d.paid === 0 && (
                  <>
                    <DropdownMenuItem onSelect={() => setStatus("draft", "Moved back to draft")}><Undo2 className="mr-2 size-4" /> Back to draft</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setStatus("void", "Invoice voided")} className="text-red-300 focus:text-red-200"><Ban className="mr-2 size-4" /> Void invoice</DropdownMenuItem>
                  </>
                )}
                {d.status === "draft" && (
                  <DropdownMenuItem
                    className="text-red-300 focus:text-red-200"
                    onSelect={() => setDelOpen(true)}
                  >
                    <Trash2 className="mr-2 size-4" /> Delete draft
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="doc-print-area -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="min-w-[640px]">
            <DocumentSheet doc={d} settings={s} />
          </div>
        </div>

        <aside className="panel-chrome space-y-4">
          {type === "invoice" && (
            <Card className="p-5">
              <h2 className="font-display text-base font-semibold">Payments</h2>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-mist-300"><dt>Total</dt><dd className="tabular-nums text-mist-100">{money(d.total)}</dd></div>
                <div className="flex justify-between text-mist-300"><dt>Paid</dt><dd className="tabular-nums text-emerald-300">{money(d.paid)}</dd></div>
                <div className="flex justify-between border-t border-white/[0.08] pt-1.5 font-medium"><dt>Balance</dt><dd className="tabular-nums">{money(d.balance)}</dd></div>
              </dl>
              {d.payments.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-white/[0.08] pt-4">
                  {d.payments.map((p) => (
                    <li key={p.id} className="flex items-start justify-between gap-2 text-sm">
                      <span className="min-w-0">
                        <span className="block tabular-nums text-mist-100">{money(p.amount)}</span>
                        <span className="block text-xs text-mist-400">{fmtDate(p.date)} · {p.method}{p.reference ? ` · ${p.reference}` : ""}</span>
                      </span>
                      <Confirm
                        trigger={<Button variant="ghost" size="icon" className="size-8 shrink-0 hover:text-red-300" aria-label={`Remove payment of ${money(p.amount)} on ${fmtDate(p.date)}`}><Trash2 /></Button>}
                        title="Remove this payment?"
                        description={`${money(p.amount)} received on ${fmtDate(p.date)} by ${p.method} will be removed and the balance updated.`}
                        confirmLabel="Remove payment"
                        destructive
                        onConfirm={() => run(() => api("DELETE", `/payments/${p.id}`), "Payment removed")}
                      />
                    </li>
                  ))}
                </ul>
              )}
              {d.status === "draft" && <p className="mt-3 text-xs text-mist-400">Mark the invoice as sent to record payments.</p>}
              {canPay && <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => setPayOpen(true)}><Wallet /> Record payment</Button>}
            </Card>
          )}
          <Card className="p-5 text-sm">
            <h2 className="font-display text-base font-semibold">Details</h2>
            <dl className="mt-3 space-y-2 text-mist-300">
              <div><dt className="text-xs text-mist-400">Client</dt><dd><Link className="text-mist-100 hover:underline" to={`/panel/clients/${d.client.id}`}>{d.client.name}</Link></dd></div>
              {d.source && <div><dt className="text-xs text-mist-400">From quotation</dt><dd><Link className="font-mono text-mist-100 hover:underline" to={`/panel/quotations/${d.source.id}`}>{d.source.number}</Link></dd></div>}
              {d.derived && <div><dt className="text-xs text-mist-400">Invoice</dt><dd><Link className="font-mono text-mist-100 hover:underline" to={`/panel/invoices/${d.derived.id}`}>{d.derived.number}</Link></dd></div>}
              <div><dt className="text-xs text-mist-400">Created</dt><dd>{fmtDateTime(d.createdAt)}{d.createdBy ? ` by ${d.createdBy}` : ""}</dd></div>
              <div><dt className="text-xs text-mist-400">Last updated</dt><dd>{fmtDateTime(d.updatedAt)}</dd></div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-mist-400">To send it, use Print / PDF → “Save as PDF”, then attach the file to an email or WhatsApp message.</p>
          </Card>
        </aside>
      </div>

      <Confirm
        open={delOpen}
        onOpenChange={setDelOpen}
        title={`Delete draft ${d.number}?`}
        description="The draft and its line items are removed permanently."
        confirmLabel="Delete draft"
        destructive
        onConfirm={() =>
          run(() => api("DELETE", `/documents/${d.id}`), "Draft deleted", () => {
            qc.removeQueries({ queryKey: ["document", id] });
            nav(`/panel/${docPath(type)}`);
          })
        }
      />
      {canPay && <PaymentDialog open={payOpen} onOpenChange={setPayOpen} doc={d} onSaved={(doc) => { refresh(doc); setPayOpen(false); toast.success("Payment recorded"); }} />}
    </>
  );
};

const PaymentDialog = ({ open, onOpenChange, doc, onSaved }: { open: boolean; onOpenChange: (o: boolean) => void; doc: DocFull; onSaved: (d: DocFull) => void }) => {
  const settings = useSettings();
  const methods = settings.data?.paymentMethods ?? ["Bank transfer", "bKash", "Nagad", "Cash"];
  const [amount, setAmount] = useState(paisaToInput(doc.balance));
  const [date, setDate] = useState(todayDhaka());
  const [method, setMethod] = useState("bKash");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const p = parseTaka(amount);
    const errs: Record<string, string> = {};
    if (!p) errs.amount = "Enter an amount above 0.";
    else if (p > doc.balance) errs.amount = `The balance is ${money(doc.balance)}.`;
    if (!date) errs.date = "Required.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ document: DocFull }>("POST", `/documents/${doc.id}/payments`, { amount: p, date, method, reference, note });
      onSaved(r.document);
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      else setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-white/10 bg-night-800">
        <DialogHeader>
          <DialogTitle>Record a payment</DialogTitle>
          <DialogDescription className="text-mist-300">{doc.number} · balance {money(doc.balance)}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount *" error={errors.amount}>{(p) => <MoneyInput {...p} value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />}</Field>
            <Field label="Date *" error={errors.date}>{(p) => <TextInput {...p} type="date" value={date} onChange={(e) => setDate(e.target.value)} />}</Field>
            <Field label="Method" error={errors.method}>
              {(p) => (
                <Select {...p} value={method} onChange={(e) => setMethod(e.target.value)}>
                  {methods.map((m) => <option key={m}>{m}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Reference / TrxID" error={errors.reference}>{(p) => <TextInput {...p} value={reference} onChange={(e) => setReference(e.target.value)} maxLength={120} />}</Field>
          </div>
          <Field label="Note" error={errors.note}>{(p) => <TextInput {...p} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />}</Field>
          <ErrorNote error={error} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="accent" size="sm" disabled={busy}>{busy ? "Saving…" : "Record payment"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentView;
