import type { ZxcvbnResult } from "@zxcvbn-ts/core";

/** Lazily load zxcvbn-ts and its dictionaries (~1 MB) only when the tool is used. */
let factory: Promise<{ check: (pw: string, userInputs?: string[]) => ZxcvbnResult }> | null = null;

export const loadStrengthChecker = () => {
  factory ??= Promise.all([
    import("@zxcvbn-ts/core"),
    import("@zxcvbn-ts/language-common"),
    import("@zxcvbn-ts/language-en"),
  ]).then(([core, common, en]) => {
    const z = new core.ZxcvbnFactory({
      translations: en.translations,
      graphs: common.adjacencyGraphs,
      dictionary: { ...common.dictionary, ...en.dictionary },
    });
    return { check: (pw: string, userInputs?: string[]) => z.check(pw, userInputs) };
  });
  return factory;
};

export const SCORE_LABELS = ["Very weak", "Weak", "Fair", "Strong", "Very strong"] as const;

/** Character-class composition — shown alongside zxcvbn's pattern analysis. */
export const composition = (pw: string) => ({
  length: [...pw].length,
  lower: /[a-z]/.test(pw),
  upper: /[A-Z]/.test(pw),
  digits: /\d/.test(pw),
  symbols: /[^A-Za-z0-9\s]/.test(pw),
  spaces: /\s/.test(pw),
  unicode: [...pw].some((c) => c.codePointAt(0)! > 0x7f),
});
