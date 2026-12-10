export interface RegexMatch {
  index: number;
  end: number;
  text: string;
  groups: { name: string; value: string | undefined }[];
}

export type RegexResult =
  | { ok: true; matches: RegexMatch[]; truncated: boolean; replaced?: string }
  | { ok: false; error: string };

export const MAX_MATCHES = 1000;

/**
 * Returns the label of each capturing group in source order: the group name for
 * (?<name>…), otherwise "$n". Skips escapes, character classes and non-capturing
 * / lookaround groups.
 */
export const captureGroupLabels = (source: string) => {
  const labels: string[] = [];
  let inClass = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (inClass) {
      if (c === "]") inClass = false;
      continue;
    }
    if (c === "[") {
      inClass = true;
      continue;
    }
    if (c !== "(") continue;
    if (source[i + 1] !== "?") {
      labels.push(`$${labels.length + 1}`);
      continue;
    }
    const named = /^\(\?<([A-Za-z_$][\w$]*)>/.exec(source.slice(i));
    if (named) labels.push(named[1]);
  }
  return labels;
};

/** Pure regex evaluation (runs inside a Web Worker in the UI so it can be killed). */
export const runRegex = (pattern: string, flags: string, text: string, replacement?: string): RegexResult => {
  if (!/^[dgimsuyv]*$/.test(flags) || new Set(flags).size !== flags.length) return { ok: false, error: `Invalid flags "${flags}".` };
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
  const labels = captureGroupLabels(pattern);
  const global = flags.includes("g");
  const matches: RegexMatch[] = [];
  let truncated = false;
  for (const m of text.matchAll(re)) {
    matches.push({
      index: m.index!,
      end: m.index! + m[0].length,
      text: m[0],
      groups: m.slice(1).map((value, i) => ({ name: labels[i] ?? `$${i + 1}`, value })),
    });
    if (!global) break;
    if (matches.length >= MAX_MATCHES) {
      truncated = true;
      break;
    }
  }
  let replaced: string | undefined;
  if (replacement !== undefined) replaced = text.replace(new RegExp(pattern, flags), replacement);
  return { ok: true, matches, truncated, replaced };
};
