// Forgiving match for typed walkthrough checks (walk.json `check.answer` as a string).
// Backward compatible with the old rule (trim, ignore case, ignore all spaces), plus:
// - thousands commas are ignored in numbers ("30,000,000" = "30000000");
// - when the expected answer is a number, a typed number (or a simple fraction such as
//   4/9) is right when it rounds to the same value at the expected answer's number of
//   decimals (expected 0.496 accepts 0.4960, 0.4958 and 0.49555; expected 30 accepts 30.0 but not 30.4:
//   a whole-number answer must be exact).
// No imports: shared by the client, the check script and `node --test`.

const squash = (text: string) => text.trim().replace(/\s+/g, "").replace(/−/g, "-").toLowerCase();

const DECIMAL = /^[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?$/;
const FRACTION = /^([-+]?\d+)\/(\d+)$/;

/** The number a squashed answer writes, or null. Fractions only when `fractions` is set. */
function parseNumber(text: string, fractions: boolean): number | null {
  if (DECIMAL.test(text) && /\d/.test(text)) return Number(text.replace(/,/g, ""));
  const f = fractions ? FRACTION.exec(text) : null;
  if (f && Number(f[2]) !== 0) return Number(f[1]) / Number(f[2]);
  return null;
}

/** Digits after the decimal point of a plain decimal ("0.496" -> 3, "30,000" -> 0). */
const decimalsOf = (text: string) => /\.(\d+)$/.exec(text)?.[1]?.length ?? 0;

/** Round half away from zero at `d` decimals, as text (so 0.1 + 0.2 compares cleanly). */
function rounded(value: number, d: number): string {
  const fixed = (Math.sign(value) * Math.round(Math.abs(value) * 10 ** d + 1e-9) / 10 ** d).toFixed(d);
  return /^-0(\.0+)?$/.test(fixed) ? fixed.slice(1) : fixed;
}

/** True when `given` (what the learner typed) matches the expected typed answer. */
export function typedAnswerMatches(given: string, expected: string): boolean {
  const g = squash(given);
  const e = squash(expected);
  if (!g) return false;
  if (g === e) return true;
  const want = parseNumber(e, false);
  if (want === null) {
    // A non-decimal expected answer (e.g. "4/9", "x = 3"): equal once number commas are dropped.
    return g.replace(/(\d),(?=\d{3}\b)/g, "$1") === e.replace(/(\d),(?=\d{3}\b)/g, "$1");
  }
  const got = parseNumber(g, true);
  if (got === null || !Number.isFinite(got)) return false;
  const d = decimalsOf(e);
  // A whole-number answer (a count such as "9 chunks") must be exact: 9.42 is the trap, not 9.
  if (d === 0) return Math.abs(got - want) < 1e-9;
  return rounded(got, d) === rounded(want, d);
}
