import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowRight, FilePlus2, Receipt, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "../api";
import { docPath, fmtDate, money } from "../format";
import { usePanelUser } from "../hooks";
import type { DocSummary } from "../types";
import { Card, ErrorNote, PageHeader, Spinner, StatusBadge } from "../components/ui";
import { MonthChart } from "../components/MonthChart";

interface Dash {
  today: string;
  receivables: { amount: number; count: number };
  overdue: { amount: number; count: number };
  collected: { month: number; year: number };
  quotations: { pendingCount: number; pendingValue: number; winRate: number | null; decided: number };
  months: { month: string; invoiced: number; collected: number }[];
  overdueList: DocSummary[];
  recent: DocSummary[];
  recentPayments: { id: number; date: string; amount: number; method: string; number: string; documentId: number; client: string }[];
  clients: number;
}

const Stat = ({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "warn" }) => (
  <Card className="p-5">
    <p className="text-xs font-medium uppercase tracking-[0.12em] text-mist-400">{label}</p>
    <p className={`mt-2 font-display text-2xl font-semibold tabular-nums tracking-[-0.02em] ${tone === "warn" ? "text-red-300" : "text-mist-100"}`}>{value}</p>
    {sub && <p className="mt-1 text-xs text-mist-400">{sub}</p>}
  </Card>
);

const Dashboard = () => {
  const user = usePanelUser();
  const q = useQuery({ queryKey: ["dashboard"], queryFn: () => api<Dash>("GET", "/dashboard") });
  if (q.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const d = q.data!;
  const first = user.name.split(" ")[0];
  return (
    <>
      <PageHeader
        eyebrow={fmtDate(d.today)}
        title={`Welcome back, ${first}`}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/panel/quotations/new"><FilePlus2 /> New quotation</Link>
            </Button>
            <Button asChild variant="accent" size="sm">
              <Link to="/panel/invoices/new"><Receipt /> New invoice</Link>
            </Button>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Outstanding" value={money(d.receivables.amount)} sub={`${d.receivables.count} open invoice${d.receivables.count === 1 ? "" : "s"}`} />
        <Stat label="Overdue" value={money(d.overdue.amount)} sub={`${d.overdue.count} invoice${d.overdue.count === 1 ? "" : "s"} past due`} tone={d.overdue.count ? "warn" : undefined} />
        <Stat label="Collected this month" value={money(d.collected.month)} sub={`${money(d.collected.year)} this year`} />
        <Stat
          label="Quotations awaiting reply"
          value={String(d.quotations.pendingCount)}
          sub={`${money(d.quotations.pendingValue)}${d.quotations.winRate !== null ? ` · ${Math.round(d.quotations.winRate * 100)}% won of ${d.quotations.decided} decided` : ""}`}
        />
      </div>

      <Card className="mt-4">
        <h2 className="mb-4 font-display text-lg font-semibold">Last 12 months</h2>
        <MonthChart rows={d.months} />
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold">
            <AlertTriangle className="size-4 text-red-300" aria-hidden /> Overdue invoices
          </h2>
          {d.overdueList.length ? (
            <ul className="divide-y divide-white/[0.06]">
              {d.overdueList.map((x) => (
                <li key={x.id}>
                  <Link to={`/panel/invoices/${x.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-mist-100">
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-mist-100">{x.client.name}</span>
                      <span className="block text-xs text-mist-400">{x.number} · due {fmtDate(x.dueDate)}</span>
                    </span>
                    <span className="text-sm tabular-nums text-red-300">{money(x.balance)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mist-400">Nothing overdue.</p>
          )}
        </Card>
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold">
            <Wallet className="size-4 text-emerald-300" aria-hidden /> Recent payments
          </h2>
          {d.recentPayments.length ? (
            <ul className="divide-y divide-white/[0.06]">
              {d.recentPayments.map((p) => (
                <li key={p.id}>
                  <Link to={`/panel/invoices/${p.documentId}`} className="flex items-center justify-between gap-3 py-3">
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-mist-100">{p.client}</span>
                      <span className="block text-xs text-mist-400">{p.number} · {p.method} · {fmtDate(p.date)}</span>
                    </span>
                    <span className="text-sm tabular-nums text-emerald-300">{money(p.amount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mist-400">No payments recorded yet.</p>
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <h2 className="mb-4 font-display text-lg font-semibold">Recently updated</h2>
        {d.recent.length ? (
          <ul className="divide-y divide-white/[0.06]">
            {d.recent.map((x) => (
              <li key={x.id}>
                <Link to={`/panel/${docPath(x.type)}/${x.id}`} className="grid grid-cols-[1fr_auto] items-center gap-3 py-3 sm:grid-cols-[9rem_1fr_auto_auto]">
                  <span className="font-mono text-xs text-mist-300">{x.number}</span>
                  <span className="hidden min-w-0 truncate text-sm text-mist-100 sm:block">{x.client.name}{x.subject ? <span className="text-mist-400"> — {x.subject}</span> : null}</span>
                  <StatusBadge status={x.displayStatus} />
                  <span className="hidden w-28 text-right text-sm tabular-nums sm:block">{money(x.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-sm text-mist-400">
            Nothing here yet. Start by <Link to="/panel/clients" className="text-mist-100 underline underline-offset-4">adding a client</Link>, then create a quotation.
            <ArrowRight className="ml-1 inline size-3.5" aria-hidden />
          </div>
        )}
      </Card>
    </>
  );
};

export default Dashboard;
