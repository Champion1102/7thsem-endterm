// The Papers page intro: what kinds of assessment a subject's solved papers are, read from
// the paper titles (lib/content/load.ts loadPapers) so nothing is hard-coded per subject.
// Pure, so the tests run under node --test.

type PaperKind = "sample" | "worksheet" | "remid" | "midquiz" | "mid" | "contest" | "quiz" | "endsem";

const KIND_RULES: [PaperKind, RegExp][] = [
  ["sample", /sample paper/i],
  ["worksheet", /worksheet/i],
  ["remid", /re-?mid/i],
  ["midquiz", /mid[- ]?(?:sem(?:ester)?|term)\b.*\bquiz/i],
  ["mid", /mid[- ]?(?:sem(?:ester)?|term)/i],
  ["endsem", /end[- ]?(?:sem(?:ester)?|term)/i],
  ["contest", /contest/i],
  ["quiz", /quiz/i],
];

const KIND_LABEL: Record<PaperKind, [string, string]> = {
  sample: ["sample paper", "sample papers"],
  worksheet: ["worksheet", "worksheets"],
  remid: ["re-mid exam", "re-mid exams"],
  midquiz: ["mid-term quiz", "mid-term quizzes"],
  mid: ["mid-term exam", "mid-term exams"],
  endsem: ["end-semester paper", "end-semester papers"],
  contest: ["contest", "contests"],
  quiz: ["quiz", "quizzes"],
};

/** "a", "an" or the count, then the singular or plural label. */
function counted(n: number, [one, many]: [string, string]): string {
  if (n > 1) return `${n} ${many}`;
  return `${/^[aeiou]/i.test(one) ? "an" : "a"} ${one}`;
}

/** "A, B and C". */
export function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/** A title without its "(15 marks, 25 min)" tail and " — Oct 2026" date. */
const shortTitle = (title: string) => title.replace(/\s*\(.*\)\s*$/, "").replace(/\s+[—–-]\s+.*$/, "").trim();

/**
 * What kinds of assessment a subject's papers are, from their titles, in first-seen order:
 * ["3 contests", "a mid-term exam", "a re-mid exam"]. A title that matches no rule is kept
 * as its own entry, shortened.
 */
export function paperKinds(titles: readonly string[]): string[] {
  const order: string[] = [];
  const counts = new Map<string, number>();
  for (const title of titles) {
    const key = KIND_RULES.find(([, re]) => re.test(title))?.[0] ?? `other:${shortTitle(title)}`;
    if (!counts.has(key)) order.push(key);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return order.map((key) => {
    const n = counts.get(key)!;
    if (key.startsWith("other:")) return n > 1 ? `${n} × ${key.slice(6)}` : key.slice(6);
    return counted(n, KIND_LABEL[key as PaperKind]);
  });
}
