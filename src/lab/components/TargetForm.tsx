import { useState, type FormEvent, type ReactNode } from "react";
import { AuthorizationCheck, RunButton, TextField } from "./controls";
import { normalizeDomain, normalizeHttpUrl } from "../lib/validate";

interface Props {
  kind: "domain" | "url";
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onSubmit: (normalized: string) => void;
  loading?: boolean;
  /** Require the ownership/authorisation acknowledgement (checks that contact the target) */
  requireAuth?: boolean;
  button: string;
  hint?: ReactNode;
  children?: ReactNode;
}

/** Validated target input for server-side checks. */
const TargetForm = ({ kind, label, placeholder, value, onChange, onSubmit, loading, requireAuth, button, hint, children }: Props) => {
  const [error, setError] = useState<string | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const r = kind === "domain" ? normalizeDomain(value) : normalizeHttpUrl(value);
    if (r.ok === false) return setError(r.error);
    if (requireAuth && !authorized) return setError("Confirm that you own or are authorised to test this target.");
    setError(null);
    onSubmit(r.value);
  };
  return (
    <form onSubmit={submit} className="lab-panel space-y-4 p-4" noValidate>
      <div className="flex flex-col gap-3 md:flex-row md:items-start">
        <TextField label={label} value={value} onChange={(v) => { onChange(v); setError(null); }} placeholder={placeholder} className="flex-1" inputClassName="h-11 text-[14px]" error={error} hint={hint} inputMode="url" />
        <RunButton type="submit" loading={loading} className="h-11 md:mt-[26px]">
          {button}
        </RunButton>
      </div>
      {children}
      {requireAuth && <AuthorizationCheck checked={authorized} onChange={(v) => { setAuthorized(v); setError(null); }} />}
    </form>
  );
};

export default TargetForm;
