import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePageMeta } from "@/hooks/use-page-meta";
import { api, ApiError } from "../api";
import { useMe } from "../hooks";
import type { User } from "../types";
import { ErrorNote, Field, TextInput } from "../components/ui";

const safeNext = (n: string | null) => (n && n.startsWith("/panel") && !n.startsWith("//") ? n : "/panel");

const Login = () => {
  usePageMeta({ title: "Sign in", description: "Sign in to the Atherin panel.", path: "/panel/login", noindex: true });
  const [params] = useSearchParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const me = useMe();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>("");

  if (me.data) return <Navigate to={safeNext(params.get("next"))} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      const r = await api<{ user: User }>("POST", "/login", { email: email.trim(), password });
      qc.setQueryData(["me"], r.user);
      nav(safeNext(params.get("next")), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed.");
      setPassword("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-night-900 px-4 py-12 text-mist-100">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(143,107,255,0.22),rgba(255,79,154,0.12),transparent)] blur-2xl" />
      <div className="relative w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link to="/" className="font-display text-3xl font-semibold lowercase tracking-[-0.04em] text-mist-100">atherin</Link>
          <p className="mt-2 text-sm text-mist-400">Quotations, invoices &amp; clients</p>
        </div>
        <form onSubmit={submit} noValidate className="rounded-2xl border border-white/[0.08] bg-night-800/80 p-6 shadow-2xl backdrop-blur sm:p-8">
          <h1 className="flex items-center gap-2 font-display text-xl font-semibold">
            <Lock className="size-4 text-flare-500" aria-hidden /> Sign in to the panel
          </h1>
          <div className="mt-6 space-y-4">
            <Field label="Email">{(p) => <TextInput {...p} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />}</Field>
            <Field label="Password">{(p) => <TextInput {...p} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />}</Field>
          </div>
          <ErrorNote error={error} className="mt-4" />
          <Button type="submit" variant="accent" className="mt-6 w-full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
          <p className="mt-5 text-center text-xs text-mist-400">Accounts are created by an administrator. Forgot your password? Ask an administrator to reset it.</p>
        </form>
        <p className="mt-6 text-center text-xs text-mist-400">
          <Link to="/" className="underline-offset-4 hover:underline">← Back to atherin.cc</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
