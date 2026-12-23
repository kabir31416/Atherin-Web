import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "../api";
import { usePanelUser } from "../hooks";
import { Card, ErrorNote, Field, PageHeader, TextInput } from "../components/ui";

const Account = () => {
  const me = usePanelUser();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (next !== again) return setErrors({ again: "Passwords don't match." });
    setErrors({});
    setBusy(true);
    try {
      await api("POST", "/me/password", { current, next });
      setCurrent("");
      setNext("");
      setAgain("");
      toast.success("Password changed. Other sessions were signed out.");
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      else setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Account" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="text-sm">
          <h2 className="font-display text-lg font-semibold">Profile</h2>
          <dl className="mt-4 space-y-3">
            <div><dt className="text-xs text-mist-400">Name</dt><dd className="text-mist-100">{me.name}</dd></div>
            <div><dt className="text-xs text-mist-400">Email</dt><dd className="text-mist-100">{me.email}</dd></div>
            <div><dt className="text-xs text-mist-400">Role</dt><dd className="text-mist-100">{me.role === "admin" ? "Administrator" : "Staff"}</dd></div>
          </dl>
        </Card>
        <Card>
          <h2 className="font-display text-lg font-semibold">Change password</h2>
          <form onSubmit={submit} noValidate className="mt-4 space-y-4">
            <input type="text" name="username" autoComplete="username" value={me.email} readOnly hidden />
            <Field label="Current password" error={errors.current}>{(p) => <TextInput {...p} type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />}</Field>
            <Field label="New password" error={errors.next} hint="At least 10 characters, letters plus numbers or symbols.">{(p) => <TextInput {...p} type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />}</Field>
            <Field label="Repeat new password" error={errors.again}>{(p) => <TextInput {...p} type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} />}</Field>
            <ErrorNote error={error} />
            <Button type="submit" variant="accent" size="sm" disabled={busy || !current || !next}>{busy ? "Saving…" : "Change password"}</Button>
          </form>
        </Card>
      </div>
    </>
  );
};

export default Account;
