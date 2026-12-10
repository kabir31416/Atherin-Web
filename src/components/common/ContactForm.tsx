import { useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { services } from "@/data/services";
import { site, whatsappLink } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * Optional form backend (Formspree, Web3Forms, Basin or an Atherin API).
 * Set VITE_CONTACT_ENDPOINT at build time. It must accept a JSON POST and
 * return a 2xx status on success. Without it, the form hands the message to
 * the visitor's email app or WhatsApp — it never pretends a message was sent.
 */
const CONTACT_ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim() || "";

const serviceOptions = [...services.map((s) => s.title), "Hosting plan", "Something else"];

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "handoff"; channel: "email" | "whatsapp" }
  | { kind: "error"; message: string };

interface FormValues {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

const fieldClass =
  "w-full rounded-xl border border-white/15 bg-night-700 px-4 py-3 text-[15px] text-mist-100 placeholder:text-mist-500 transition-[border-color,box-shadow] focus:border-flare-500 focus:outline-none focus:ring-4 focus:ring-flare-500/15";

const composeText = (v: FormValues) =>
  [
    `Name: ${v.name}`,
    `Email: ${v.email}`,
    v.phone && `Phone: ${v.phone}`,
    v.service && `Service: ${v.service}`,
    "",
    v.message,
  ]
    .filter((l): l is string => typeof l === "string")
    .join("\n");

const ContactForm = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const [params] = useSearchParams();
  const presetService = params.get("service") ?? "";
  const presetPlan = params.get("plan");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const readValues = (form: HTMLFormElement): FormValues => {
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    return { name: get("name"), email: get("email"), phone: get("phone"), service: get("service"), message: get("message") };
  };

  const handoffEmail = (v: FormValues) => {
    const subject = `Project inquiry${v.service ? ` — ${v.service}` : ""} from ${v.name}`;
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composeText(v))}`;
    setStatus({ kind: "handoff", channel: "email" });
  };

  const handoffWhatsApp = () => {
    const form = formRef.current;
    if (!form || !form.reportValidity()) return;
    window.open(whatsappLink(composeText(readValues(form))), "_blank", "noopener,noreferrer");
    setStatus({ kind: "handoff", channel: "whatsapp" });
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("company_website")) return; // honeypot: silently ignore bots
    const values = readValues(form);

    if (!CONTACT_ENDPOINT) {
      handoffEmail(values);
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...values, source: window.location.href }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setStatus({ kind: "sent" });
      form.reset();
    } catch {
      setStatus({
        kind: "error",
        message: "We couldn't send your message right now. Please try again, or reach us by email or WhatsApp.",
      });
    }
  };

  if (status.kind === "sent") {
    return (
      <div className="surface flex flex-col items-start gap-4 p-8 sm:p-10" role="status">
        <CheckCircle2 className="h-10 w-10 text-flare-400" aria-hidden="true" />
        <h3 className="text-2xl text-mist-100">Thank you — your message has been sent.</h3>
        <p className="text-muted-foreground">We'll review your project details and reply to the email address you provided.</p>
        <Button variant="outline" onClick={() => setStatus({ kind: "idle" })}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="surface relative p-6 sm:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="cf-name" className="text-sm font-medium text-mist-100">
            Full name <span className="text-flare-400" aria-hidden="true">*</span>
          </label>
          <input id="cf-name" name="name" required autoComplete="name" className={fieldClass} placeholder="Your name" />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="cf-email" className="text-sm font-medium text-mist-100">
            Email <span className="text-flare-400" aria-hidden="true">*</span>
          </label>
          <input id="cf-email" name="email" type="email" required autoComplete="email" className={fieldClass} placeholder="you@company.com" />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="cf-phone" className="text-sm font-medium text-mist-100">
            Phone / WhatsApp <span className="font-normal text-mist-400">(optional)</span>
          </label>
          <input id="cf-phone" name="phone" type="tel" autoComplete="tel" className={fieldClass} placeholder="+880…" />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="cf-service" className="text-sm font-medium text-mist-100">
            What do you need?
          </label>
          <div className="relative">
            <select
              id="cf-service"
              name="service"
              defaultValue={presetService && serviceOptions.includes(presetService) ? presetService : ""}
              className={cn(fieldClass, "appearance-none pr-10")}
            >
              <option value="">Select a service</option>
              {serviceOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-mist-400" aria-hidden="true">
              ▾
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <label htmlFor="cf-message" className="text-sm font-medium text-mist-100">
            Project details <span className="text-flare-400" aria-hidden="true">*</span>
          </label>
          <textarea
            id="cf-message"
            name="message"
            required
            minLength={10}
            rows={6}
            className={cn(fieldClass, "resize-y")}
            placeholder="Tell us about your idea, goals and timeline…"
            defaultValue={presetPlan ? `I'm interested in the ${presetPlan} hosting plan.` : ""}
          />
        </div>
        {/* Honeypot — hidden from people and assistive tech */}
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label htmlFor="cf-company-website">Company website</label>
          <input id="cf-company-website" name="company_website" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div aria-live="polite" className="mt-6 empty:hidden">
        {status.kind === "handoff" && (
          <p className="flex gap-3 rounded-xl bg-night-800 p-4 text-sm text-mist-200">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-flare-400" aria-hidden="true" />
            {status.channel === "email" ? (
              <span>
                Your email app should now open with your message ready to send. If it didn't, email us directly at{" "}
                <a className="font-medium underline" href={`mailto:${site.contact.email}`}>
                  {site.contact.email}
                </a>
                .
              </span>
            ) : (
              <span>WhatsApp opened in a new tab with your message — press send there to reach us.</span>
            )}
          </p>
        )}
        {status.kind === "error" && (
          <p className="flex gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {status.message}
          </p>
        )}
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" variant="accent" size="lg" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              {CONTACT_ENDPOINT ? "Send inquiry" : "Send via email"}
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={handoffWhatsApp}>
          <MessageCircle aria-hidden="true" />
          Send via WhatsApp
        </Button>
      </div>
      {!CONTACT_ENDPOINT && (
        <p className="mt-4 text-xs leading-relaxed text-mist-400">
          Your message is sent from your own email or WhatsApp app to {site.contact.email} — nothing is stored on this website.
        </p>
      )}
    </form>
  );
};

export default ContactForm;
