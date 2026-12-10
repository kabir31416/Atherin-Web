import { useMemo, useState } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { Notice, RunButton, Segmented, StatusChip, ToolGuide } from "../components/controls";
import { decodeJwt, SUPPORTED_ALGS, verifyJwt } from "../lib/jwt";

// Demo token signed (HS256) with the public demo secret below. Not a real credential.
const EXAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsIm5hbWUiOiJEZW1vIFVzZXIiLCJyb2xlIjoiZGV2ZWxvcGVyIiwiaXNzIjoiaHR0cHM6Ly9leGFtcGxlLmNvbSIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjo0MTAyNDQ0ODAwfQ.Uriw6hpNBu2HWpmyOYlP8HcycN_al80nwUSHWEJzcNM";
const EXAMPLE_SECRET = "atherin-demo-secret";

const JwtDecoder = () => {
  const [token, setToken] = useState("");
  const [key, setKey] = useState("");
  const [keyEnc, setKeyEnc] = useState<"utf8" | "base64">("utf8");
  const [verify, setVerify] = useState<{ state: "idle" | "busy" | "valid" | "invalid" | "error"; message?: string }>({ state: "idle" });

  const decoded = useMemo(() => {
    if (!token.trim()) return null;
    try {
      return { ok: true as const, ...decodeJwt(token) };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  }, [token]);

  const alg = decoded?.ok ? String(decoded.header.alg ?? "") : "";
  const isHmac = alg.startsWith("HS");
  const canVerify = decoded?.ok && (SUPPORTED_ALGS as string[]).includes(alg);

  const runVerify = async () => {
    if (!decoded?.ok) return;
    setVerify({ state: "busy" });
    try {
      const ok = await verifyJwt(decoded, key, keyEnc);
      setVerify({ state: ok ? "valid" : "invalid" });
    } catch (e) {
      setVerify({ state: "error", message: (e as Error).message });
    }
  };

  const headerJson = decoded?.ok ? JSON.stringify(decoded.header, null, 2) : "";
  const payloadJson = decoded?.ok ? (typeof decoded.payload === "string" ? decoded.payload : JSON.stringify(decoded.payload, null, 2)) : "";

  return (
    <>
      <Notice tone="info">Tokens are decoded and verified locally with WebCrypto. Nothing you paste here is sent anywhere or saved.</Notice>
      <div className="grid gap-5 lg:grid-cols-2">
        <ToolInput
          label="Encoded token"
          value={token}
          onChange={(v) => {
            setToken(v);
            setVerify({ state: "idle" });
          }}
          placeholder="eyJhbGciOi…"
          rows={10}
          gutter={false}
          sensitive
          error={decoded && !decoded.ok ? decoded.error : null}
        />
        <ToolOutput label="Header" isEmpty={!decoded?.ok} empty="Paste a JWT — it decodes as you type." actions={<CopyButton value={headerJson} />}>
          {decoded?.ok && (
            <>
              <CodeOutput value={headerJson} />
              {alg && (
                <p className="border-t border-white/[0.06] px-3.5 py-2 text-[12.5px] text-mist-300">
                  Algorithm <span className="font-mono text-mist-100">{alg}</span>
                  {decoded.header.kid ? (
                    <>
                      {" "}· key id <span className="font-mono text-mist-100">{String(decoded.header.kid)}</span>
                    </>
                  ) : null}
                </p>
              )}
            </>
          )}
        </ToolOutput>
      </div>

      {decoded?.ok && (
        <div className="grid gap-5 lg:grid-cols-2">
          <ToolOutput label="Payload" actions={<CopyButton value={payloadJson} />}>
            <CodeOutput value={payloadJson} />
          </ToolOutput>
          <section className="lab-panel" aria-label="Registered claims">
            <div className="lab-panel-head">
              <h2 className="lab-panel-title">Claims</h2>
            </div>
            {decoded.claims.length ? (
              <ul className="divide-y divide-white/[0.05]">
                {decoded.claims.map((c) => (
                  <li key={c.claim} className="flex flex-wrap items-start justify-between gap-2 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[12.5px] text-mist-400">
                        {c.label} <span className="font-mono text-mist-400">({c.claim})</span>
                      </p>
                      <p className="break-all font-mono text-[13px] text-mist-100">{c.value}</p>
                      {c.note && <p className="mt-0.5 text-[12px] text-mist-300">{c.note}</p>}
                    </div>
                    {c.status && <StatusChip status={c.status === "ok" ? "pass" : c.status}>{c.status === "ok" ? "ok" : c.status}</StatusChip>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3.5 py-3 text-[13px] text-mist-400">No registered claims (iss, sub, aud, exp, nbf, iat, jti).</p>
            )}
          </section>
        </div>
      )}

      {decoded?.ok && (
        <div className="lab-panel space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="lab-panel-title">Verify signature</h2>
            {verify.state === "valid" && <StatusChip status="pass">Signature valid</StatusChip>}
            {verify.state === "invalid" && <StatusChip status="fail">Invalid signature</StatusChip>}
          </div>
          {!canVerify ? (
            <Notice tone="warn">{alg.toLowerCase() === "none" ? "This token is unsigned (alg: none)." : `Algorithm "${alg}" isn't supported for verification here.`}</Notice>
          ) : (
            <>
              {isHmac && (
                <Segmented label="Secret encoding" size="sm" value={keyEnc} onChange={setKeyEnc} options={[{ value: "utf8", label: "Text secret" }, { value: "base64", label: "Base64 secret" }]} />
              )}
              <textarea
                value={key}
                onChange={(e) => {
                  setKey(e.target.value);
                  setVerify({ state: "idle" });
                }}
                rows={isHmac ? 2 : 6}
                placeholder={isHmac ? "Shared secret" : "-----BEGIN PUBLIC KEY-----\n…\n-----END PUBLIC KEY-----"}
                aria-label={isHmac ? "Shared secret" : "Public key (PEM, SPKI)"}
                spellCheck={false}
                autoComplete="off"
                data-1p-ignore
                data-lpignore
                className="lab-input h-auto resize-y py-2"
              />
              <div className="flex flex-wrap items-center gap-3">
                <RunButton onClick={runVerify} loading={verify.state === "busy"} disabled={!key}>
                  Verify
                </RunButton>
                {verify.state === "error" && <p className="text-[12.5px] text-red-300">{verify.message}</p>}
                {verify.state === "invalid" && <p className="text-[12.5px] text-red-300">The signature does not match this key.</p>}
              </div>
            </>
          )}
        </div>
      )}

      <ToolGuide
        steps={["Paste a JWT (a leading “Bearer ” is stripped).", "Header, payload and registered claims decode instantly; exp / nbf / iat are checked against your clock.", "To verify, paste the HMAC secret or the issuer's PEM public key (RS/PS/ES algorithms).", "Decoding is not verification — never trust claims from an unverified token."]}
        example={`HS256 demo token (sub: user_123, role: developer)\nsecret: ${EXAMPLE_SECRET}`}
        onExample={() => {
          setToken(EXAMPLE);
          setKey(EXAMPLE_SECRET);
          setKeyEnc("utf8");
          setVerify({ state: "idle" });
        }}
      />
    </>
  );
};

export default JwtDecoder;
