import { fmtDate, money, STATUS_LABEL, takaInWords } from "../format";
import type { DocFull, Settings } from "../types";

const Multi = ({ text, className }: { text: string; className?: string }) => (text ? <p className={className} style={{ whiteSpace: "pre-line" }}>{text}</p> : null);

/** The client-facing document: A4, white paper, prints as-is (browser “Save as PDF”). */
export const DocumentSheet = ({ doc, settings }: { doc: DocFull; settings: Settings }) => {
  const c = settings.company;
  const pay = settings.payment;
  const isInv = doc.type === "invoice";
  const title = isInv ? "Invoice" : "Quotation";
  const paid = doc.payments.reduce((a, p) => a + p.amount, 0);
  const stamp = isInv ? (doc.displayStatus === "paid" ? "Paid" : doc.status === "void" ? "Void" : doc.status === "draft" ? "Draft" : null) : doc.status === "draft" ? "Draft" : null;
  const payLines = [pay.bank && { k: "Bank transfer", v: pay.bank }, pay.mobile && { k: "Mobile banking", v: pay.mobile }, pay.other && { k: "Other", v: pay.other }].filter(Boolean) as { k: string; v: string }[];

  return (
    <article className="doc-sheet relative mx-auto w-full max-w-[210mm] overflow-hidden bg-white text-[13px] leading-relaxed text-[#17171F] shadow-2xl print:max-w-none print:shadow-none" aria-label={`${title} ${doc.number}`}>
      <div aria-hidden className="h-1.5 bg-gradient-to-r from-[#FF743D] via-[#FF4F9A] to-[#8F6BFF] print:[print-color-adjust:exact]" />
      {stamp && (
        <div aria-hidden className={`pointer-events-none absolute right-10 top-28 rotate-[-14deg] rounded-md border-[3px] px-4 py-1 font-display text-3xl font-bold uppercase tracking-[0.12em] opacity-80 ${stamp === "Paid" ? "border-emerald-600 text-emerald-600" : "border-[#B4B4BE] text-[#9A9AA6]"}`}>
          {stamp}
        </div>
      )}
      <div className="px-8 py-10 sm:px-12">
        {/* letterhead */}
        <header className="flex flex-col justify-between gap-6 sm:flex-row">
          <div>
            <p className="font-display text-[30px] font-semibold lowercase leading-none tracking-[-0.045em]">{c.name}</p>
            {c.tagline && <p className="mt-2 text-xs text-[#5A5A66]">{c.tagline}</p>}
            <div className="mt-3 space-y-0.5 text-xs text-[#4A4A55]">
              <Multi text={c.address} />
              <p>{[c.email, c.phone, c.website].filter(Boolean).join(" · ")}</p>
            </div>
          </div>
          <div className="sm:text-right">
            <h2 className="font-display text-[26px] font-semibold uppercase tracking-[0.08em]">{title}</h2>
            <dl className="mt-3 grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-xs sm:justify-end">
              <dt className="text-[#5A5A66]">Number</dt><dd className="font-mono font-medium">{doc.number}</dd>
              <dt className="text-[#5A5A66]">Issue date</dt><dd>{fmtDate(doc.issueDate)}</dd>
              {doc.dueDate && (<><dt className="text-[#5A5A66]">{isInv ? "Due date" : "Valid until"}</dt><dd>{fmtDate(doc.dueDate)}</dd></>)}
              {doc.source && (<><dt className="text-[#5A5A66]">Quotation ref.</dt><dd className="font-mono">{doc.source.number}</dd></>)}
            </dl>
          </div>
        </header>

        <section className="mt-8 grid gap-6 border-t border-[#E4E4EA] pt-6 sm:grid-cols-2">
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A5A66]">{isInv ? "Bill to" : "Prepared for"}</h3>
            <p className="mt-1.5 font-medium">{doc.client.name}</p>
            {doc.client.company && <p>{doc.client.company}</p>}
            <Multi text={doc.client.address} className="text-[#4A4A55]" />
            <p className="text-[#4A4A55]">{[doc.client.email, doc.client.phone].filter(Boolean).join(" · ")}</p>
          </div>
          {doc.subject && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A5A66]">Project</h3>
              <p className="mt-1.5 font-medium">{doc.subject}</p>
            </div>
          )}
        </section>

        <table className="mt-8 w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-[#17171F] text-left text-[11px] uppercase tracking-[0.1em]">
              <th scope="col" className="w-8 py-2 pr-2 font-semibold">#</th>
              <th scope="col" className="py-2 pr-3 font-semibold">Item</th>
              <th scope="col" className="w-14 py-2 pr-3 text-right font-semibold">Qty</th>
              <th scope="col" className="w-28 py-2 pr-3 text-right font-semibold">Unit price</th>
              <th scope="col" className="w-28 py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {doc.items.map((it, i) => (
              <tr key={it.id ?? i} className="border-b border-[#E4E4EA] align-top [break-inside:avoid]">
                <td className="py-3 pr-2 text-[#5A5A66]">{i + 1}</td>
                <td className="py-3 pr-3">
                  <p className="font-medium">{it.title}</p>
                  <Multi text={it.description} className="mt-0.5 text-xs text-[#4A4A55]" />
                </td>
                <td className="py-3 pr-3 text-right tabular-nums">{it.qty}</td>
                <td className="py-3 pr-3 text-right tabular-nums">{money(it.unitPrice)}</td>
                <td className="py-3 text-right tabular-nums">{money(it.amount ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex flex-col-reverse justify-between gap-6 sm:flex-row [break-inside:avoid]">
          <p className="max-w-xs text-xs italic text-[#4A4A55] sm:pt-1">
            <span className="not-italic font-semibold text-[#17171F]">Amount in words: </span>
            {takaInWords(isInv && paid ? doc.total - paid : doc.total)}
            {isInv && paid ? " (balance due)" : ""}
          </p>
          <dl className="w-full space-y-1.5 text-sm sm:w-72">
            <div className="flex justify-between"><dt className="text-[#4A4A55]">Subtotal</dt><dd className="tabular-nums">{money(doc.subtotal)}</dd></div>
            {doc.discountTotal > 0 && (
              <div className="flex justify-between"><dt className="text-[#4A4A55]">Discount{doc.discountType === "percent" ? ` (${doc.discountValue / 100}%)` : ""}</dt><dd className="tabular-nums">−{money(doc.discountTotal)}</dd></div>
            )}
            {doc.taxTotal > 0 && <div className="flex justify-between"><dt className="text-[#4A4A55]">VAT / tax ({doc.taxRate / 100}%)</dt><dd className="tabular-nums">{money(doc.taxTotal)}</dd></div>}
            <div className="flex justify-between border-t-2 border-[#17171F] pt-2 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{money(doc.total)}</dd></div>
            {isInv && paid > 0 && (
              <>
                <div className="flex justify-between text-[#4A4A55]"><dt>Paid</dt><dd className="tabular-nums">−{money(paid)}</dd></div>
                <div className="flex justify-between rounded bg-[#F3F3F6] px-2 py-1.5 font-semibold print:[print-color-adjust:exact]"><dt>Balance due</dt><dd className="tabular-nums">{money(Math.max(0, doc.total - paid))}</dd></div>
              </>
            )}
          </dl>
        </div>

        {isInv && doc.payments.length > 0 && (
          <section className="mt-8 [break-inside:avoid]">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A5A66]">Payments received</h3>
            <table className="mt-2 w-full text-xs">
              <tbody>
                {doc.payments.map((p) => (
                  <tr key={p.id} className="border-b border-[#E4E4EA]">
                    <td className="py-1.5 pr-3">{fmtDate(p.date)}</td>
                    <td className="py-1.5 pr-3">{p.method}{p.reference ? ` · ${p.reference}` : ""}</td>
                    <td className="py-1.5 text-right tabular-nums">{money(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {payLines.length > 0 && !(isInv && doc.displayStatus === "paid") && (
          <section className="mt-8 rounded-lg border border-[#E4E4EA] p-4 [break-inside:avoid]">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A5A66]">How to pay</h3>
            <div className="mt-2 grid gap-3 text-xs sm:grid-cols-2">
              {payLines.map((l) => (
                <div key={l.k}>
                  <p className="font-semibold">{l.k}</p>
                  <Multi text={l.v} className="text-[#4A4A55]" />
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#4A4A55]">Please use <span className="font-mono font-medium text-[#17171F]">{doc.number}</span> as the payment reference.</p>
          </section>
        )}

        {doc.notes && (
          <section className="mt-8 [break-inside:avoid]">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A5A66]">Notes</h3>
            <Multi text={doc.notes} className="mt-1.5 text-xs text-[#33333D]" />
          </section>
        )}
        {doc.terms && (
          <section className="mt-6 [break-inside:avoid]">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A5A66]">Terms &amp; conditions</h3>
            <Multi text={doc.terms} className="mt-1.5 text-xs text-[#33333D]" />
          </section>
        )}

        {!isInv && (
          <section className="mt-12 grid gap-10 sm:grid-cols-2 [break-inside:avoid]">
            {[`For ${c.name}`, "Accepted by the client"].map((l) => (
              <div key={l}>
                <div className="h-12 border-b border-[#17171F]" />
                <p className="mt-2 text-xs font-semibold">{l}</p>
                <p className="text-xs text-[#5A5A66]">Name, signature &amp; date</p>
              </div>
            ))}
          </section>
        )}

        <footer className="mt-12 border-t border-[#E4E4EA] pt-4 text-center text-[11px] text-[#5A5A66]">
          {isInv ? "Thank you for your business." : "Thank you for considering us."} Questions? {[c.email, c.phone].filter(Boolean).join(" · ")}
          <span className="sr-only"> Status: {STATUS_LABEL[doc.displayStatus] ?? doc.displayStatus}</span>
        </footer>
      </div>
    </article>
  );
};
