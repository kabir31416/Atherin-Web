import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import ToolOutput from "../components/ToolOutput";
import DownloadButton from "../components/DownloadButton";
import { contrastRatio, parseColor } from "../lib/color";
import { Notice, Range, Segmented, SelectBox, TextField, Toggle, ToolGuide } from "../components/controls";

type Kind = "text" | "url" | "wifi";
type Ecc = "L" | "M" | "Q" | "H";

/** Escape per the Wi-Fi QR convention: \ ; , : " */
const wifiEscape = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");

const QrCodeGenerator = () => {
  const [kind, setKind] = useState<Kind>("url");
  const [text, setText] = useState("");
  const [ssid, setSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [security, setSecurity] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [hidden, setHidden] = useState(false);
  const [ecc, setEcc] = useState<Ecc>("M");
  const [size, setSize] = useState(320);
  const [margin, setMargin] = useState(2);
  const [dark, setDark] = useState("#09090d");
  const [light, setLight] = useState("#ffffff");
  const [svg, setSvg] = useState<string | null>(null);
  const [png, setPng] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const payload = useMemo(() => {
    if (kind === "wifi") {
      if (!ssid) return { error: null, value: "" };
      return { error: null, value: `WIFI:T:${security};S:${wifiEscape(ssid)};${security !== "nopass" ? `P:${wifiEscape(wifiPass)};` : ""}${hidden ? "H:true;" : ""};` };
    }
    if (kind === "url" && text) {
      try {
        const u = new URL(text.trim());
        if (!/^https?:$/.test(u.protocol)) return { error: "Only http:// and https:// URLs are supported in URL mode.", value: "" };
        return { error: null, value: u.href };
      } catch {
        return { error: "Enter a full URL including https://", value: "" };
      }
    }
    return { error: null, value: text };
  }, [kind, text, ssid, wifiPass, security, hidden]);

  useEffect(() => {
    setError(payload.error);
    if (!payload.value) {
      setSvg(null);
      setPng(null);
      return;
    }
    let cancelled = false;
    const opts = { errorCorrectionLevel: ecc, margin, color: { dark, light } };
    Promise.all([QRCode.toString(payload.value, { ...opts, type: "svg" }), QRCode.toDataURL(payload.value, { ...opts, width: size })])
      .then(([s, p]) => {
        if (cancelled) return;
        setSvg(s);
        setPng(p);
        setError(null);
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setSvg(null);
        setPng(null);
        setError(/too big|amount of data/i.test(e.message) ? "Too much data for a QR code at this error-correction level. Shorten the content or lower the level." : e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [payload, ecc, size, margin, dark, light]);

  const pngBlob = () => {
    const [, b64] = png!.split(",");
    const bin = atob(b64);
    return new Blob([Uint8Array.from(bin, (c) => c.charCodeAt(0))], { type: "image/png" });
  };

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="lab-panel space-y-4 p-4">
          <Segmented label="Content type" value={kind} onChange={setKind} options={[{ value: "url", label: "URL" }, { value: "text", label: "Text" }, { value: "wifi", label: "Wi-Fi" }]} />
          {kind === "wifi" ? (
            <>
              <TextField label="Network name (SSID)" value={ssid} onChange={setSsid} maxLength={64} />
              <SelectBox label="Security" value={security} onChange={setSecurity} options={[{ value: "WPA", label: "WPA/WPA2/WPA3" }, { value: "WEP", label: "WEP" }, { value: "nopass", label: "None (open)" }]} />
              {security !== "nopass" && <TextField label="Password" type="password" value={wifiPass} onChange={setWifiPass} maxLength={128} data-1p-ignore data-lpignore hint="Encoded into the image locally; not stored." />}
              <Toggle checked={hidden} onChange={setHidden} label="Hidden network" />
            </>
          ) : kind === "url" ? (
            <TextField label="URL" value={text} onChange={setText} placeholder="https://atherin.cc/tools" />
          ) : (
            <div>
              <label htmlFor="qr-text" className="lab-label">
                Text
              </label>
              <textarea id="qr-text" value={text} onChange={(e) => setText(e.target.value.slice(0, 2900))} rows={4} className="lab-input h-auto resize-y py-2 font-sans" />
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectBox label="Error correction" value={ecc} onChange={setEcc} options={[{ value: "L", label: "L · 7%" }, { value: "M", label: "M · 15%" }, { value: "Q", label: "Q · 25%" }, { value: "H", label: "H · 30%" }]} />
            <div className="flex items-end gap-3">
              <label className="text-[12.5px] text-mist-200">
                Dark
                <input type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="mt-1.5 block h-10 w-12 cursor-pointer rounded-xl border border-white/10 bg-night-900 p-1" />
              </label>
              <label className="text-[12.5px] text-mist-200">
                Light
                <input type="color" value={light} onChange={(e) => setLight(e.target.value)} className="mt-1.5 block h-10 w-12 cursor-pointer rounded-xl border border-white/10 bg-night-900 p-1" />
              </label>
            </div>
          </div>
          <Range label="PNG size" value={size} onChange={setSize} min={128} max={1024} step={32} unit="px" />
          <Range label="Quiet zone" value={margin} onChange={setMargin} min={0} max={8} unit=" modules" />
        </div>
        <ToolOutput
          label="QR code"
          isEmpty={!svg && !error}
          empty="Enter content to generate a QR code."
          error={error ? <Notice tone="error">{error}</Notice> : undefined}
          actions={
            svg && (
              <>
                <DownloadButton data={svg} filename="qr-code.svg" mime="image/svg+xml" label="SVG" />
                <DownloadButton data={pngBlob} filename="qr-code.png" label="PNG" />
              </>
            )
          }
        >
          {png && (
            <div className="grid place-items-center p-6">
              <img src={png} alt="Generated QR code" className="h-auto w-full max-w-[320px] rounded-xl" style={{ imageRendering: "pixelated" }} />
              {contrastRatio(parseColor(dark), parseColor(light)) < 4 && <Notice tone="warn" className="mt-4">Low contrast between dark and light colours may make the code hard to scan.</Notice>}
            </div>
          )}
        </ToolOutput>
      </div>
      <ToolGuide steps={["Choose URL, plain text or Wi-Fi credentials.", "Pick an error-correction level — higher survives damage/logos but holds less data.", "Download as SVG (scalable, for print) or PNG. Generated entirely in your browser."]} example="https://atherin.cc/tools" onExample={() => { setKind("url"); setText("https://atherin.cc/tools"); }} />
    </>
  );
};

export default QrCodeGenerator;
