export type JsonResult =
  | { ok: true; output: string; stats: JsonStats }
  | { ok: false; error: string; line?: number; column?: number };

export interface JsonStats {
  type: string;
  keys: number;
  depth: number;
  bytes: number;
}

/** Map a character offset to 1-based line / column. */
export const offsetToLineCol = (text: string, offset: number) => {
  const before = text.slice(0, offset);
  const line = before.split("\n").length;
  const column = offset - before.lastIndexOf("\n");
  return { line, column };
};

/**
 * Find the offset of the first JSON syntax error with a small strict scanner.
 * (Engines differ: current V8 messages carry no position at all.)
 */
export const findJsonErrorOffset = (t: string): number | null => {
  let i = 0;
  const ws = () => {
    while (i < t.length && (t[i] === " " || t[i] === "\t" || t[i] === "\n" || t[i] === "\r")) i++;
  };
  const fail = () => {
    throw i;
  };
  const lit = (w: string) => {
    if (t.startsWith(w, i)) i += w.length;
    else fail();
  };
  const str = () => {
    i++; // opening quote
    while (i < t.length) {
      const c = t[i];
      if (c === '"') {
        i++;
        return;
      }
      if (c === "\\") {
        i++;
        if (t[i] === "u") {
          if (!/^[0-9a-fA-F]{4}$/.test(t.slice(i + 1, i + 5))) fail();
          i += 5;
        } else if ('"\\/bfnrt'.includes(t[i])) i++;
        else fail();
        continue;
      }
      if (c < " ") fail();
      i++;
    }
    fail();
  };
  const num = () => {
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(t.slice(i, i + 400));
    if (!m) fail();
    i += m![0].length;
  };
  const value = (depth: number): void => {
    if (depth > 5000) fail();
    ws();
    const c = t[i];
    if (c === "{") {
      i++;
      ws();
      if (t[i] === "}") return void i++;
      for (;;) {
        ws();
        if (t[i] !== '"') fail();
        str();
        ws();
        if (t[i] !== ":") fail();
        i++;
        value(depth + 1);
        ws();
        if (t[i] === ",") i++;
        else if (t[i] === "}") return void i++;
        else fail();
      }
    }
    if (c === "[") {
      i++;
      ws();
      if (t[i] === "]") return void i++;
      for (;;) {
        value(depth + 1);
        ws();
        if (t[i] === ",") i++;
        else if (t[i] === "]") return void i++;
        else fail();
      }
    }
    if (c === '"') return str();
    if (c === "t") return lit("true");
    if (c === "f") return lit("false");
    if (c === "n") return lit("null");
    if (c === "-" || (c >= "0" && c <= "9")) return num();
    fail();
  };
  try {
    value(0);
    ws();
    return i < t.length ? i : null;
  } catch (e) {
    return typeof e === "number" ? Math.min(e, t.length) : null;
  }
};

/** Error location: prefer engine-provided positions, else scan. */
const locate = (text: string, message: string) => {
  const lc = /line (\d+) column (\d+)/i.exec(message);
  if (lc) return { line: Number(lc[1]), column: Number(lc[2]) };
  const pos = /position (\d+)/i.exec(message);
  if (pos) return offsetToLineCol(text, Number(pos[1]));
  const off = findJsonErrorOffset(text);
  return off === null ? {} : offsetToLineCol(text, off);
};

const sortDeep = (v: unknown): unknown => {
  if (Array.isArray(v)) return v.map(sortDeep);
  if (v && typeof v === "object") {
    return Object.fromEntries(
      Object.keys(v as object)
        .sort((a, b) => a.localeCompare(b))
        .map((k) => [k, sortDeep((v as Record<string, unknown>)[k])]),
    );
  }
  return v;
};

const measure = (v: unknown, depth = 0): { keys: number; depth: number } => {
  if (Array.isArray(v)) {
    return v.reduce<{ keys: number; depth: number }>(
      (acc, x) => {
        const m = measure(x, depth + 1);
        return { keys: acc.keys + m.keys, depth: Math.max(acc.depth, m.depth) };
      },
      { keys: 0, depth: depth + 1 },
    );
  }
  if (v && typeof v === "object") {
    const entries = Object.values(v as object);
    return entries.reduce<{ keys: number; depth: number }>(
      (acc, x) => {
        const m = measure(x, depth + 1);
        return { keys: acc.keys + m.keys, depth: Math.max(acc.depth, m.depth) };
      },
      { keys: entries.length, depth: depth + 1 },
    );
  }
  return { keys: 0, depth };
};

const typeOf = (v: unknown) => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v);

export const formatJson = (input: string, opts: { indent: number | "tab" | 0; sortKeys?: boolean }): JsonResult => {
  if (!input.trim()) return { ok: false, error: "Enter some JSON to format." };
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (e) {
    const message = (e as Error).message;
    return { ok: false, error: message.replace(/^JSON\.parse: /, ""), ...locate(input, message) };
  }
  const value = opts.sortKeys ? sortDeep(parsed) : parsed;
  const space = opts.indent === "tab" ? "\t" : opts.indent;
  const output = JSON.stringify(value, null, space || undefined);
  const m = measure(parsed);
  return {
    ok: true,
    output,
    stats: { type: typeOf(parsed), keys: m.keys, depth: m.depth, bytes: new TextEncoder().encode(output).length },
  };
};
