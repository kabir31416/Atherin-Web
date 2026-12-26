import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api, ApiError } from "../api";
import { fmtDateTime } from "../format";
import { usePanelUser } from "../hooks";
import type { Role, User } from "../types";
import { Card, ErrorNote, Field, PageHeader, Select, Spinner, TextInput } from "../components/ui";

const UserDialog = ({ user, onClose }: { user: User | "new"; onClose: () => void }) => {
  const qc = useQueryClient();
  const isNew = user === "new";
  const [name, setName] = useState(isNew ? "" : user.name);
  const [email, setEmail] = useState(isNew ? "" : user.email);
  const [role, setRole] = useState<Role>(isNew ? "staff" : user.role);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError(null);
    try {
      if (isNew) await api("POST", "/users", { name, email, role, password });
      else await api("PUT", `/users/${user.id}`, { name, role, ...(password ? { password } : {}) });
      qc.invalidateQueries({ queryKey: ["users"] });
      toast.success(isNew ? "User created" : "User saved");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      else setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md border-white/10 bg-night-800">
        <DialogHeader>
          <DialogTitle>{isNew ? "Add a user" : `Edit ${user.name}`}</DialogTitle>
          <DialogDescription className="text-mist-300">
            {isNew ? "Share the password with them privately; they can change it under Account." : "Leave the password empty to keep it. Setting one signs them out everywhere."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field label="Name *" error={errors.name}>{(p) => <TextInput {...p} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoFocus />}</Field>
          <Field label="Email *" error={errors.email} hint={isNew ? undefined : "Email can't be changed."}>
            {(p) => <TextInput {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!isNew} autoComplete="off" />}
          </Field>
          <Field label="Role" error={errors.role} hint="Staff manage clients, quotations, invoices and payments. Administrators also manage settings and users.">
            {(p) => (
              <Select {...p} value={role} onChange={(e) => setRole(e.target.value as Role)}>
                <option value="staff">Staff</option>
                <option value="admin">Administrator</option>
              </Select>
            )}
          </Field>
          <Field label={isNew ? "Password *" : "New password"} error={errors.password} hint="At least 10 characters, letters plus numbers or symbols.">
            {(p) => <TextInput {...p} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />}
          </Field>
          <ErrorNote error={error} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="accent" size="sm" disabled={busy}>{busy ? "Saving…" : isNew ? "Create user" : "Save"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const Users = () => {
  const me = usePanelUser();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<User | "new" | null>(null);
  const q = useQuery({ queryKey: ["users"], queryFn: () => api<{ users: User[] }>("GET", "/users").then((r) => r.users), enabled: me.role === "admin" });
  if (me.role !== "admin") return <Navigate to="/panel" replace />;

  const toggle = async (u: User) => {
    try {
      await api("PUT", `/users/${u.id}`, { active: !u.active });
      qc.invalidateQueries({ queryKey: ["users"] });
      toast.success(u.active ? `${u.name} deactivated and signed out` : `${u.name} reactivated`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <>
      <PageHeader title="Users" actions={<Button variant="accent" size="sm" onClick={() => setEditing("new")}><Plus /> Add user</Button>} />
      <ErrorNote error={q.error} />
      {q.isLoading ? (
        <Spinner />
      ) : (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-white/[0.06]">
            {q.data?.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <div className="min-w-0">
                  <p className="text-sm text-mist-100">
                    {u.name} {u.id === me.id && <span className="text-xs text-mist-400">(you)</span>}
                    {!u.active && <span className="ml-2 rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-mist-400">Inactive</span>}
                  </p>
                  <p className="text-xs text-mist-400">{u.email} · {u.role === "admin" ? "Administrator" : "Staff"} · last sign-in {fmtDateTime(u.lastLoginAt)}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditing(u)}><KeyRound /> Edit</Button>
                  {u.id !== me.id && <Button variant="ghost" size="sm" onClick={() => toggle(u)}>{u.active ? "Deactivate" : "Reactivate"}</Button>}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {editing && <UserDialog user={editing} onClose={() => setEditing(null)} />}
    </>
  );
};

export default Users;
