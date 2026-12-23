import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Plus, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api, ApiError } from "../api";
import { addDays, computeTotals, docLabel, docPath, money, paisaToInput, parseTaka, takaInWords, todayDhaka } from "../format";
import { useSettings } from "../hooks";
import type { Client, DocFull, DocType } from "../types";
import { ClientForm } from "../components/ClientForm";
import { Card, ErrorNote, Field, MoneyInput, PageHeader, Select, Spinner, TextArea, TextInput, inputCls } from "../components/ui";
import { cn } from "@/lib/utils";

interface ItemDraft {
  key: number;
  title: string;
  description: string;
  qty: string;
  price: string;
}
let keySeq = 1;
const newItem = (): ItemDraft => ({ key: keySeq++, title: "", description: "", qty: "1", price: "" });

const pctToBp = (s: string) => {
  const t = s.trim();
  if (!t) return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const v = Math.round(Number(t) * 100);
  return v <= 10000 ? v : null;
};
const bpToPct = (bp: number) => (bp ? String(+(bp / 100).toFixed(2)) : "");
const parseQty = (s: string) => {
  const t = s.trim();
  if (!/^\d+(\.\d{1,3})?$/.test(t)) return null;
  const n = Number(t);
  return n > 0 && n <= 1e6 ? n : null;
};

const DocumentEditor = ({ type }: { type: DocType }) => {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const editing = !!id;
  const nav = useNavigate();
  const qc = useQueryClient();
  const settings = useSettings();
  const clients = useQuery({ queryKey: ["clients", "active"], queryFn: () => api<{ clients: Client[] }>("GET", "/clients").then((r) => r.clients) });
  const existing = useQuery({
    queryKey: ["document", id],
    queryFn: () => api<{ document: DocFull }>("GET", `/documents/${id}`).then((r) => r.document),
    enabled: editing,
  });

  const today = todayDhaka();
  const [clientId, setClientId] = useState<string>(sp.get("client") ?? "");
  const [subject, setSubject] = useState("");
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState("");
  const [items, setItems] = useState<ItemDraft[]>([newItem()]);
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discount, setDiscount] = useState("");
  const [tax, setTax] = useState("");
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [newClient, setNewClient] = useState(false);
  const [dirty, setDirty] = useState(false);
  const loaded = useRef(false);

  // initialise from the existing document or from settings defaults
  useEffect(() => {
    if (loaded.current) return;
    if (editing && existing.data) {
      const d = existing.data;
      setClientId(String(d.client.id));
      setSubject(d.subject);
      setIssueDate(d.issueDate);
      setDueDate(d.dueDate ?? "");
      setItems(d.items.map((i) => ({ key: keySeq++, title: i.title, description: i.description, qty: String(i.qty), price: paisaToInput(i.unitPrice) })));
      setDiscountType(d.discountType);
      setDiscount(d.discountType === "percent" ? bpToPct(d.discountValue) : paisaToInput(d.discountValue));
      setTax(bpToPct(d.taxRate));
      setNotes(d.notes);
      setTerms(d.terms);
      loaded.current = true;
    } else if (!editing && settings.data) {
      const s = settings.data.settings.defaults;
      setDueDate(addDays(today, type === "quotation" ? s.quotationValidDays : s.invoiceDueDays));
      setTax(bpToPct(s.taxRate));
      if (type === "quotation") setTerms(s.quotationTerms);
      else setNotes(s.invoiceNotes);
      loaded.current = true;
    }
  }, [editing, existing.data, settings.data, today, type]);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const touch = <T,>(fn: (v: T) => void) => (v: T) => {
    setDirty(true);
    fn(v);
  };

  const parsed = useMemo(() => {
    const its = items.map((i) => ({ qty: parseQty(i.qty), unitPrice: parseTaka(i.price || "0") }));
    const ok = its.every((i) => i.qty !== null && i.unitPrice !== null);
    const dv = discountType === "percent" ? pctToBp(discount) : parseTaka(discount || "0");
    const tr = pctToBp(tax);
    const totals = ok && dv !== null && tr !== null ? computeTotals({ items: its as { qty: number; unitPrice: number }[], discountType, discountValue: dv, taxRate: tr }) : null;
    return { its, dv, tr, totals };
  }, [items, discount, discountType, tax]);

  const updItem = (key: number, patch: Partial<ItemDraft>) => {
    setDirty(true);
    setItems((xs) => xs.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  };
  const move = (idx: number, dir: -1 | 1) => {
    setDirty(true);
    setItems((xs) => {
      const n = [...xs];
      const [x] = n.splice(idx, 1);
      n.splice(idx + dir, 0, x);
      return n;
    });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!clientId) errs.clientId = "Choose a client.";
    if (!issueDate) errs.issueDate = "Required.";
    if (dueDate && issueDate && dueDate < issueDate) errs.dueDate = "Must be on or after the issue date.";
    items.forEach((it, i) => {
      if (!it.title.trim()) errs[`items.${i}.title`] = "Required.";
      if (parsed.its[i].qty === null) errs[`items.${i}.qty`] = "Above 0, up to 3 decimals.";
      if (parsed.its[i].unitPrice === null) errs[`items.${i}.unitPrice`] = "Enter an amount like 15000 or 1250.50.";
    });
    if (parsed.dv === null) errs.discountValue = discountType === "percent" ? "0–100, up to 2 decimals." : "Enter an amount.";
    if (parsed.tr === null) errs.taxRate = "0–100, up to 2 decimals.";
    setErrors(errs);
    setError(null);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    setBusy(true);
    const body = {
      type,
      clientId: Number(clientId),
      subject,
      issueDate,
      dueDate: dueDate || null,
      discountType,
      discountValue: parsed.dv,
      taxRate: parsed.tr,
      notes,
      terms,
      items: items.map((it, i) => ({ title: it.title, description: it.description, qty: parsed.its[i].qty, unitPrice: parsed.its[i].unitPrice })),
    };
    try {
      const r = editing ? await api<{ document: DocFull }>("PUT", `/documents/${id}`, body) : await api<{ document: DocFull }>("POST", "/documents", body);
      setDirty(false);
      qc.invalidateQueries({ queryKey: ["documents"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["clients"] });
      qc.setQueryData(["document", String(r.document.id)], r.document);
      qc.invalidateQueries({ queryKey: ["document", String(r.document.id)] });
      toast.success(`${docLabel(type)} ${r.document.number} ${editing ? "saved" : "created"}`);
      nav(`/panel/${docPath(type)}/${r.document.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  if ((editing && existing.isLoading) || settings.isLoading) return <Spinner />;
  if (existing.error) return <ErrorNote error={existing.error} />;
  if (editing && existing.data && existing.data.editable === false)
    return (
      <Card>
        <p className="text-mist-100">{existing.data.number} can no longer be edited.</p>
        <p className="mt-1 text-sm text-mist-400">{type === "invoice" ? "Invoices with payments, or void invoices, are locked. Remove the payments first, or duplicate it." : "This quotation was converted to an invoice. Duplicate it to start a new one."}</p>
        <Button asChild variant="outline" size="sm" className="mt-4"><Link to={`/panel/${docPath(type)}/${id}`}>Back</Link></Button>
      </Card>
    );

  const label = docLabel(type);
  const t = parsed.totals;
  const clientList = (clients.data ?? []).filter((c) => !c.archived || String(c.id) === clientId);

  return (
    <>
      <PageHeader eyebrow={editing ? existing.data?.number : `New ${label.toLowerCase()}`} title={editing ? `Edit ${label.toLowerCase()}` : `New ${label.toLowerCase()}`} />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Client *" error={errors.clientId}>
              {(p) => (
                <div className="flex gap-2">
                  <Select {...p} value={clientId} onChange={(e) => touch(setClientId)(e.target.value)} className="flex-1">
                    <option value="">{clients.isLoading ? "Loading clients…" : "Choose a client"}</option>
                    {clientList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                        {c.company ? ` — ${c.company}` : ""}
                      </option>
                    ))}
                  </Select>
                  <Button type="button" variant="outline" size="icon" onClick={() => setNewClient(true)} aria-label="Add a new client" title="Add a new client">
                    <UserPlus />
                  </Button>
                </div>
              )}
            </Field>
            <Field label="Subject" hint="Shown under the document title, e.g. “Company website redesign”." error={errors.subject}>
              {(p) => <TextInput {...p} value={subject} onChange={(e) => touch(setSubject)(e.target.value)} maxLength={200} />}
            </Field>
            <Field label="Issue date *" error={errors.issueDate}>{(p) => <TextInput {...p} type="date" value={issueDate} onChange={(e) => touch(setIssueDate)(e.target.value)} />}</Field>
            <Field label={type === "quotation" ? "Valid until" : "Due date"} error={errors.dueDate}>
              {(p) => <TextInput {...p} type="date" value={dueDate} min={issueDate} onChange={(e) => touch(setDueDate)(e.target.value)} />}
            </Field>
          </div>
        </Card>

        <Card className="p-0 sm:p-0">
          <div className="flex items-center justify-between px-5 pt-5 sm:px-6">
            <h2 className="font-display text-lg font-semibold">Line items</h2>
            <span className="text-xs text-mist-400">Amounts in BDT</span>
          </div>
          <ol className="mt-4 divide-y divide-white/[0.06] border-y border-white/[0.06]">
            {items.map((it, i) => {
              const amt = t?.lines[i];
              return (
                <li key={it.key} className="grid gap-3 px-5 py-4 sm:px-6 md:grid-cols-[1.6rem_1fr_6rem_9rem_8rem_auto] md:items-start">
                  <span className="hidden pt-2 font-mono text-xs text-mist-400 md:block" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                  <div className="space-y-2">
                    <Field label={<span className="md:sr-only">Item {i + 1}</span>} error={errors[`items.${i}.title`]}>
                      {(p) => <TextInput {...p} value={it.title} onChange={(e) => updItem(it.key, { title: e.target.value })} placeholder="Item or service" maxLength={200} />}
                    </Field>
                    <TextArea
                      aria-label={`Item ${i + 1} description`}
                      value={it.description}
                      onChange={(e) => updItem(it.key, { description: e.target.value })}
                      placeholder="Description (optional)"
                      rows={1}
                      className="min-h-[40px] text-[13px]"
                      maxLength={2000}
                    />
                  </div>
                  <Field label={<span className="md:sr-only">Qty</span>} error={errors[`items.${i}.qty`]}>
                    {(p) => <TextInput {...p} inputMode="decimal" value={it.qty} onChange={(e) => updItem(it.key, { qty: e.target.value })} className="text-right tabular-nums" />}
                  </Field>
                  <Field label={<span className="md:sr-only">Unit price</span>} error={errors[`items.${i}.unitPrice`]}>
                    {(p) => <MoneyInput {...p} value={it.price} onChange={(e) => updItem(it.key, { price: e.target.value })} placeholder="0" />}
                  </Field>
                  <div className="flex items-center justify-between md:block md:pt-2 md:text-right">
                    <span className="text-xs text-mist-400 md:sr-only">Amount</span>
                    <span className="text-sm tabular-nums text-mist-100" aria-live="off">{amt !== undefined ? money(amt) : "—"}</span>
                  </div>
                  <div className="flex gap-1 md:pt-0.5">
                    <Button type="button" variant="ghost" size="icon" className="size-9" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move item ${i + 1} up`}><ArrowUp /></Button>
                    <Button type="button" variant="ghost" size="icon" className="size-9" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move item ${i + 1} down`}><ArrowDown /></Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-9 hover:text-red-300"
                      disabled={items.length === 1}
                      onClick={() => {
                        setDirty(true);
                        setItems((xs) => xs.filter((x) => x.key !== it.key));
                      }}
                      aria-label={`Remove item ${i + 1}`}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="px-5 py-4 sm:px-6">
            <Button type="button" variant="outline" size="sm" onClick={() => { setDirty(true); setItems((xs) => [...xs, newItem()]); }} disabled={items.length >= 200}>
              <Plus /> Add item
            </Button>
            <ErrorNote error={errors.items} className="mt-3" />
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
          <Card className="space-y-4">
            {type === "quotation" ? (
              <>
                <Field label="Terms & conditions" hint="Defaults come from Settings." error={errors.terms}>
                  {(p) => <TextArea {...p} rows={6} value={terms} onChange={(e) => touch(setTerms)(e.target.value)} maxLength={8000} />}
                </Field>
                <Field label="Notes" error={errors.notes}>{(p) => <TextArea {...p} rows={3} value={notes} onChange={(e) => touch(setNotes)(e.target.value)} maxLength={4000} />}</Field>
              </>
            ) : (
              <>
                <Field label="Notes to the client" hint="Defaults come from Settings." error={errors.notes}>
                  {(p) => <TextArea {...p} rows={3} value={notes} onChange={(e) => touch(setNotes)(e.target.value)} maxLength={4000} />}
                </Field>
                <Field label="Terms" error={errors.terms}>{(p) => <TextArea {...p} rows={4} value={terms} onChange={(e) => touch(setTerms)(e.target.value)} maxLength={8000} />}</Field>
              </>
            )}
          </Card>

          <Card className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <h2 className="font-display text-lg font-semibold">Totals</h2>
            <Field label="Discount" error={errors.discountValue}>
              {(p) => (
                <div className="flex gap-2">
                  <select
                    aria-label="Discount type"
                    value={discountType}
                    onChange={(e) => { setDirty(true); setDiscountType(e.target.value as "percent" | "fixed"); setDiscount(""); }}
                    className={cn(inputCls, "h-10 w-20")}
                  >
                    <option value="percent">%</option>
                    <option value="fixed">Tk</option>
                  </select>
                  <TextInput {...p} inputMode="decimal" value={discount} onChange={(e) => touch(setDiscount)(e.target.value)} placeholder="0" className="text-right tabular-nums" />
                </div>
              )}
            </Field>
            <Field label="VAT / tax %" error={errors.taxRate}>
              {(p) => <TextInput {...p} inputMode="decimal" value={tax} onChange={(e) => touch(setTax)(e.target.value)} placeholder="0" className="text-right tabular-nums" />}
            </Field>
            <dl className="space-y-2 border-t border-white/[0.08] pt-4 text-sm" aria-live="polite">
              <div className="flex justify-between text-mist-300"><dt>Subtotal</dt><dd className="tabular-nums">{t ? money(t.subtotal) : "—"}</dd></div>
              {!!t?.discount && <div className="flex justify-between text-mist-300"><dt>Discount</dt><dd className="tabular-nums">−{money(t.discount)}</dd></div>}
              {!!t?.tax && <div className="flex justify-between text-mist-300"><dt>VAT / tax</dt><dd className="tabular-nums">{money(t.tax)}</dd></div>}
              <div className="flex justify-between border-t border-white/[0.08] pt-2 text-base font-semibold text-mist-100"><dt>Total</dt><dd className="tabular-nums">{t ? money(t.total) : "—"}</dd></div>
            </dl>
            {t && <p className="-mt-2 text-xs leading-relaxed text-mist-400">{takaInWords(t.total)}</p>}
            <ErrorNote error={error && !(error instanceof ApiError && error.fields) ? error : error instanceof ApiError && error.fields ? "Please fix the highlighted fields." : null} />
            <div className="flex gap-2">
              <Button type="button" variant="ghost" className="flex-1" onClick={() => nav(-1)}>Cancel</Button>
              <Button type="submit" variant="accent" className="flex-1" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : `Create ${label.toLowerCase()}`}</Button>
            </div>
            {!editing && <p className="text-xs text-mist-400">It is saved as a draft. You can review, print and mark it sent next.</p>}
          </Card>
        </div>
      </form>

      <Dialog open={newClient} onOpenChange={setNewClient}>
        <DialogContent className="max-w-xl border-white/10 bg-night-800">
          <DialogHeader><DialogTitle>Add a client</DialogTitle></DialogHeader>
          <ClientForm
            onCancel={() => setNewClient(false)}
            onSaved={(c) => {
              qc.setQueryData<Client[]>(["clients", "active"], (xs) => [...(xs ?? []), c].sort((a, b) => a.name.localeCompare(b.name)));
              qc.invalidateQueries({ queryKey: ["clients"] });
              setClientId(String(c.id));
              setDirty(true);
              setNewClient(false);
              toast.success(`Client ${c.name} added`);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DocumentEditor;
