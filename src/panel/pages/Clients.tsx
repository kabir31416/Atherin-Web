import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { api } from "../api";
import { money } from "../format";
import type { Client } from "../types";
import { ClientForm } from "../components/ClientForm";
import { Empty, ErrorNote, PageHeader, Spinner, TextInput } from "../components/ui";

const Clients = () => {
  const [archived, setArchived] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["clients", archived ? "archived" : "active"],
    queryFn: () => api<{ clients: Client[] }>("GET", `/clients${archived ? "?archived=1" : ""}`).then((r) => r.clients),
  });
  const needle = q.trim().toLowerCase();
  const rows = (list.data ?? []).filter((c) => !needle || [c.name, c.company, c.email, c.phone].some((v) => v.toLowerCase().includes(needle)));

  return (
    <>
      <PageHeader title="Clients" actions={<Button variant="accent" size="sm" onClick={() => setOpen(true)}><Plus /> Add client</Button>} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mist-400" aria-hidden />
          <TextInput type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, company, email or phone" aria-label="Search clients" className="pl-9" />
        </div>
        <div className="flex gap-2" role="group" aria-label="Show">
          {[false, true].map((a) => (
            <button
              key={String(a)}
              aria-pressed={archived === a}
              onClick={() => setArchived(a)}
              className={cn("rounded-full border px-3 py-1.5 text-xs", archived === a ? "border-white/30 bg-white/[0.09] text-mist-100" : "border-white/10 text-mist-300 hover:text-mist-100")}
            >
              {a ? "Archived" : "Active"}
            </button>
          ))}
        </div>
      </div>
      <ErrorNote error={list.error} />
      {list.isLoading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <Empty
          title={list.data?.length ? "No matches" : archived ? "No archived clients" : "No clients yet"}
          action={!list.data?.length && !archived ? <Button variant="accent" size="sm" onClick={() => setOpen(true)}><Plus /> Add your first client</Button> : undefined}
        >
          {!list.data?.length && !archived ? "Clients hold the contact details that appear on quotations and invoices." : undefined}
        </Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-night-800/50">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="border-b border-white/[0.08] text-left text-xs uppercase tracking-[0.1em] text-mist-400">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Client</th>
                <th scope="col" className="px-4 py-3 font-medium">Contact</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Documents</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Invoiced</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {rows.map((c) => (
                <tr key={c.id} onClick={() => nav(`/panel/clients/${c.id}`)} className="cursor-pointer hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <Link to={`/panel/clients/${c.id}`} onClick={(e) => e.stopPropagation()} className="text-mist-100 underline-offset-4 hover:underline">{c.name}</Link>
                    {c.company && <span className="block text-xs text-mist-400">{c.company}</span>}
                  </td>
                  <td className="px-4 py-3 text-mist-300">
                    <span className="block">{c.email || "—"}</span>
                    {c.phone && <span className="block text-xs text-mist-400">{c.phone}</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-mist-300">{c.documents}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-mist-300">{money(c.invoiced ?? 0)}</td>
                  <td className={cn("whitespace-nowrap px-4 py-3 text-right tabular-nums", c.balance ? "text-amber-300" : "text-mist-400")}>{c.balance ? money(c.balance) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl border-white/10 bg-night-800">
          <DialogHeader><DialogTitle>Add a client</DialogTitle></DialogHeader>
          <ClientForm
            onCancel={() => setOpen(false)}
            onSaved={(c) => {
              qc.invalidateQueries({ queryKey: ["clients"] });
              setOpen(false);
              toast.success(`Client ${c.name} added`);
              nav(`/panel/clients/${c.id}`);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Clients;
