export interface PasswordOptions {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  /** Ensure at least one character from every selected set. */
  requireEach: boolean;
}

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>/?~",
};
const AMBIGUOUS = /[Il1O0o]/g;

/** Unbiased random integer in [0, max) via rejection sampling over Uint32. */
export const randomInt = (max: number) => {
  if (max <= 0 || max > 2 ** 32) throw new RangeError("max out of range");
  const limit = Math.floor(2 ** 32 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % max;
  }
};

const shuffle = <T,>(a: T[]) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const activeSets = (o: PasswordOptions) =>
  (Object.keys(SETS) as (keyof typeof SETS)[])
    .filter((k) => o[k])
    .map((k) => (o.excludeAmbiguous ? SETS[k].replace(AMBIGUOUS, "") : SETS[k]));

export const generatePassword = (o: PasswordOptions) => {
  const sets = activeSets(o);
  if (!sets.length) throw new Error("Select at least one character set.");
  if (o.length < 4 || o.length > 256) throw new Error("Length must be between 4 and 256.");
  if (o.requireEach && o.length < sets.length) throw new Error("Length is shorter than the number of required sets.");
  const pool = sets.join("");
  const chars: string[] = o.requireEach ? sets.map((s) => s[randomInt(s.length)]) : [];
  while (chars.length < o.length) chars.push(pool[randomInt(pool.length)]);
  return shuffle(chars).join("");
};

/** Theoretical entropy in bits for a uniformly random password from the pool. */
export const poolEntropy = (o: PasswordOptions) => {
  const size = activeSets(o).join("").length;
  return size ? o.length * Math.log2(size) : 0;
};

/* Passphrases from a small embedded list are intentionally not offered: a short
 * wordlist would give misleadingly low entropy. */
