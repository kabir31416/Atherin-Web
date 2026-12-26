import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "../api";
import type { Client } from "../types";
import { ErrorNote, Field, TextArea, TextInput } from "./ui";

type Draft = Pick<Client, "name" | "company" | "email" | "phone" | "address" | "notes">;
const blank: Draft = { name: "", company: "", email: "", phone: "", address: "", notes: "" };

/** Create or edit a client. Calls onSaved with the stored client. */
export const ClientForm = ({ client, onSaved, onCancel }: { client?: Client; onSaved: (c: Client) => void; onCancel?: () => void }) => {
  const [v, setV] = useState<Draft>(client ? { name: client.name, company: client.company, email: client.email, phone: client.phone, address: client.address, notes: client.notes } : blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((o) => ({ ...o, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setErrors({});
    setError(null);
    if (!v.name.trim()) return setErrors({ name: "Required." });
    setBusy(true);
    try {
      const r = client
        ? await api<{ client: Client }>("PUT", `/clients/${client.id}`, { ...v, archived: client.archived })
        : await api<{ client: Client }>("POST", "/clients", v);
      onSaved(r.client);
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      else setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact name *" error={errors.name}>{(p) => <TextInput {...p} value={v.name} onChange={set("name")} autoFocus maxLength={120} />}</Field>
        <Field label="Company" error={errors.company}>{(p) => <TextInput {...p} value={v.company} onChange={set("company")} maxLength={160} />}</Field>
        <Field label="Email" error={errors.email}>{(p) => <TextInput {...p} type="email" value={v.email} onChange={set("email")} maxLength={254} />}</Field>
        <Field label="Phone / WhatsApp" error={errors.phone}>{(p) => <TextInput {...p} type="tel" value={v.phone} onChange={set("phone")} maxLength={40} />}</Field>
      </div>
      <Field label="Address" error={errors.address}>{(p) => <TextArea {...p} rows={2} className="min-h-[64px]" value={v.address} onChange={set("address")} maxLength={400} />}</Field>
      <Field label="Internal notes" hint="Only visible in the panel." error={errors.notes}>{(p) => <TextArea {...p} rows={2} className="min-h-[64px]" value={v.notes} onChange={set("notes")} maxLength={2000} />}</Field>
      <ErrorNote error={error} />
      <div className="flex justify-end gap-2">
        {onCancel && <Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="default" size="sm" disabled={busy}>{busy ? "Saving…" : client ? "Save client" : "Add client"}</Button>
      </div>
    </form>
  );
};
