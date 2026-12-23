import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "../api";
import { usePanelUser, useSettings } from "../hooks";
import type { Settings } from "../types";
import { Card, ErrorNote, Field, PageHeader, Spinner, TextArea, TextInput } from "../components/ui";

const SettingsPage = () => {
  const user = usePanelUser();
  const q = useSettings();
  const qc = useQueryClient();
  const [s, setS] = useState<Settings | null>(null);
  const [tax, setTax] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (q.data && !s) {
      setS(q.data.settings);
      setTax(q.data.settings.defaults.taxRate ? String(q.data.settings.defaults.taxRate / 100) : "");
    }
  }, [q.data, s]);
  if (user.role !== "admin") return <Navigate to="/panel" replace />;
  if (q.isLoading || !s) return q.error ? <ErrorNote error={q.error} /> : <Spinner />;

  const set = (group: keyof Settings, key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setS((o) => (o ? { ...o, [group]: { ...o[group], [key]: e.target.type === "number" ? Number(e.target.value) : e.target.value } } : o));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const t = tax.trim() ? Number(tax) : 0;
    if (!Number.isFinite(t) || t < 0 || t > 100) return setErrors({ "defaults.taxRate": "0–100." });
    setBusy(true);
    setErrors({});
    setError(null);
    try {
      const r = await api<{ settings: Settings }>("PUT", "/settings", { settings: { ...s, defaults: { ...s.defaults, taxRate: Math.round(t * 100) } } });
      setS(r.settings);
      qc.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Settings saved");
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const F = ({ g, k, label, hint, area, type = "text", max }: { g: keyof Settings; k: string; label: string; hint?: string; area?: boolean; type?: string; max?: number }) => (
    <Field label={label} hint={hint} error={errors[`${g}.${k}`]}>
      {(p) =>
        area ? (
          <TextArea {...p} rows={3} value={(s[g] as Record<string, string | number>)[k]} onChange={set(g, k)} maxLength={max} />
        ) : (
          <TextInput {...p} type={type} value={(s[g] as Record<string, string | number>)[k]} onChange={set(g, k)} maxLength={max} />
        )
      }
    </Field>
  );

  return (
    <>
      <PageHeader title="Settings">
        <p className="mt-1 text-sm text-mist-400">Shown on every quotation and invoice.</p>
      </PageHeader>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Company</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {F({ g: "company", k: "name", label: "Company name *", max: 120 })}
            {F({ g: "company", k: "tagline", label: "Tagline", max: 160 })}
            {F({ g: "company", k: "email", label: "Email", type: "email", max: 254 })}
            {F({ g: "company", k: "phone", label: "Phone", max: 40 })}
            {F({ g: "company", k: "website", label: "Website", max: 120 })}
          </div>
          {F({ g: "company", k: "address", label: "Address", area: true, max: 300 })}
        </Card>
        <Card className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold">Payment details</h2>
            <p className="mt-1 text-sm text-mist-400">Printed under “How to pay”. Leave a box empty to hide it.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {F({ g: "payment", k: "bank", label: "Bank transfer", hint: "Bank, account name, account no., branch, routing no.", area: true, max: 600 })}
            {F({ g: "payment", k: "mobile", label: "Mobile banking", hint: "e.g. bKash / Nagad merchant number", area: true, max: 300 })}
            {F({ g: "payment", k: "other", label: "Other", hint: "Cash, cheque payable to…", area: true, max: 600 })}
          </div>
        </Card>
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Numbering &amp; defaults</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {F({ g: "numbering", k: "quotationPrefix", label: "Quotation prefix", hint: "e.g. ATH-Q → ATH-Q-2027-001", max: 12 })}
            {F({ g: "numbering", k: "invoicePrefix", label: "Invoice prefix", hint: "e.g. ATH-INV → ATH-INV-2027-001", max: 12 })}
            <Field label="Default VAT / tax %" error={errors["defaults.taxRate"]}>{(p) => <TextInput {...p} inputMode="decimal" value={tax} onChange={(e) => setTax(e.target.value)} placeholder="0" />}</Field>
            {F({ g: "defaults", k: "quotationValidDays", label: "Quotations valid for (days)", type: "number" })}
            {F({ g: "defaults", k: "invoiceDueDays", label: "Invoices due after (days)", type: "number" })}
          </div>
          {F({ g: "defaults", k: "quotationTerms", label: "Default quotation terms", area: true, max: 8000 })}
          {F({ g: "defaults", k: "invoiceNotes", label: "Default invoice note", area: true, max: 4000 })}
        </Card>
        <ErrorNote error={error && !(error instanceof ApiError && error.fields) ? error : error ? "Please fix the highlighted fields." : null} />
        <div className="flex justify-end">
          <Button type="submit" variant="accent" disabled={busy}>{busy ? "Saving…" : "Save settings"}</Button>
        </div>
      </form>
    </>
  );
};

export default SettingsPage;
