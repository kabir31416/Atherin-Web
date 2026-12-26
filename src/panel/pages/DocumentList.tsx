import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Download, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api, csvUrl } from "../api";
import { docLabel, docPath, fmtDate, money, STATUS_LABEL } from "../format";
import type { DocSummary, DocType } from "../types";
import { Empty, ErrorNote, PageHeader, Select, Spinner, StatusBadge, TextInput } from "../components/ui";

interface ListResp {
  documents: DocSummary[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<string, number>;
  sum: number;
  balance: number;
}

const FILTERS: Record<DocType, string[]> = {
  quotation: ["draft", "sent", "accepted", "converted", "declined", "expired"],
  invoice: ["draft", "sent", "partial", "overdue", "paid", "void"],
};

const DocumentList = ({ type }: { type: DocType }) => {
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const status = sp.get("status") ?? "";
  const sort = sp.get("sort") ?? "issue_desc";
  const page = Number(sp.get("page") ?? "1") || 1;
  const [q, setQ] = useState(sp.get("q") ?? "");

  // debounce search into the URL
  useEffect(() => {
    const t = setTimeout(() => {
      if ((sp.get("q") ?? "") === q) return;
      const n = new URLSearchParams(sp);
      if (q) n.set("q", q);
      else n.delete("q");
      n.delete("page");
      setSp(n, { replace: true });
    }, 250);
    return () => clearTimeout(t);
  }, [q, sp, setSp]);

  const params = new URLSearchParams({ type, sort, page: String(page), pageSize: "20" });
  if (status) params.set("status", status);
  if (sp.get("q")) params.set("q", sp.get("q")!);

  const list = useQuery({
    queryKey: ["documents", params.toString()],
    queryFn: () => api<ListResp>("GET", `/documents?${params}`),
    placeholderData: keepPreviousData,
  });

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    if (k !== "page") n.delete("page");
    setSp(n);
  };

  const label = docLabel(type);
  const d = list.data;
  const allCount = d ? Object.values(d.counts).reduce((a, b) => a + b, 0) : 0;
  const pages = d ? Math.max(1, Math.ceil(d.total / d.pageSize)) : 1;
  const csvParams = new URLSearchParams(params);
  csvParams.delete("page");
  csvParams.delete("pageSize");

  return (
    <>
      <PageHeader
        title={`${label}s`}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <a href={csvUrl(csvParams)} download>
                <Download /> Export CSV
              </a>
            </Button>
            <Button asChild variant="accent" size="sm">
              <Link to={`/panel/${docPath(type)}/new`}>
                <Plus /> New {label.toLowerCase()}
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {["", ...FILTERS[type]].map((s) => (
          <button
            key={s || "all"}
            onClick={() => set("status", s)}
            aria-pressed={status === s}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500",
              status === s ? "border-white/30 bg-white/[0.09] text-mist-100" : "border-white/10 text-mist-300 hover:border-white/20 hover:text-mist-100",
            )}
          >
            {s ? STATUS_LABEL[s] : "All"}
            <span className="ml-1.5 tabular-nums text-mist-400">{s ? (d?.counts[s] ?? 0) : allCount}</span>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mist-400" aria-hidden />
          <TextInput type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search number, client or subject" aria-label={`Search ${label.toLowerCase()}s`} className="pl-9" />
        </div>
        <Select value={sort} onChange={(e) => set("sort", e.target.value)} aria-label="Sort" className="sm:w-52">
          <option value="issue_desc">Newest first</option>
          <option value="issue_asc">Oldest first</option>
          <option value="due_asc">{type === "invoice" ? "Due date" : "Valid until"}</option>
          <option value="total_desc">Amount: high to low</option>
          <option value="total_asc">Amount: low to high</option>
          <option value="client_asc">Client A–Z</option>
        </Select>
      </div>

      <ErrorNote error={list.error} />
      {list.isLoading ? (
        <Spinner />
      ) : d && d.documents.length === 0 ? (
        allCount === 0 ? (
          <Empty title={`No ${label.toLowerCase()}s yet`} action={<Button asChild variant="accent" size="sm"><Link to={`/panel/${docPath(type)}/new`}><Plus /> Create the first one</Link></Button>}>
            {type === "quotation" ? "Create a quotation, send it, and convert it to an invoice once the client accepts." : "Create an invoice directly, or convert an accepted quotation."}
          </Empty>
        ) : (
          <Empty title="No matches">Try another search or status filter.</Empty>
        )
      ) : d ? (
        <div className={cn("overflow-x-auto rounded-2xl border border-white/[0.08] bg-night-800/50", list.isFetching && "opacity-70")}>
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-white/[0.08] text-left text-xs uppercase tracking-[0.1em] text-mist-400">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Number</th>
                <th scope="col" className="px-4 py-3 font-medium">Client</th>
                <th scope="col" className="px-4 py-3 font-medium">Issued</th>
                <th scope="col" className="px-4 py-3 font-medium">{type === "invoice" ? "Due" : "Valid until"}</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Total</th>
                {type === "invoice" && <th scope="col" className="px-4 py-3 text-right font-medium">Balance</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {d.documents.map((x) => (
                <tr key={x.id} onClick={() => nav(`/panel/${docPath(type)}/${x.id}`)} className="cursor-pointer transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <Link to={`/panel/${docPath(type)}/${x.id}`} onClick={(e) => e.stopPropagation()} className="font-mono text-xs text-mist-100 underline-offset-4 hover:underline">
                      {x.number}
                    </Link>
                  </td>
                  <td className="max-w-[16rem] px-4 py-3">
                    <span className="block truncate text-mist-100">{x.client.name}</span>
                    {x.subject && <span className="block truncate text-xs text-mist-400">{x.subject}</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-mist-300">{fmtDate(x.issueDate)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-mist-300">{fmtDate(x.dueDate)}</td>
                  <td className="px-4 py-3"><StatusBadge status={x.displayStatus} /></td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-mist-100">{money(x.total)}</td>
                  {type === "invoice" && <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-mist-300">{x.balance ? money(x.balance) : "—"}</td>}
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-white/[0.08] text-mist-300">
              <tr>
                <td colSpan={5} className="px-4 py-3 text-xs">{d.total} {label.toLowerCase()}{d.total === 1 ? "" : "s"}{status || sp.get("q") ? " match" : ""}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-mist-100">{money(d.sum)}</td>
                {type === "invoice" && <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{money(d.balance)}</td>}
              </tr>
            </tfoot>
          </table>
        </div>
      ) : null}

      {d && pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm text-mist-300">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => set("page", String(page - 1))}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => set("page", String(page + 1))}>Next</Button>
        </nav>
      )}
    </>
  );
};

export default DocumentList;
