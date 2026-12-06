// Generates walk.json for NLP block 11, RAG (walkthrough v2, research/walkthrough-v2/spec.md §7,
// adapted by research/nlp/walk-brief.md). Edit this file, then run:
//   node lessons/nlp-11-rag/build_walk.mjs
// and check with:
//   node lessons/nlp-11-rag/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Sizes used by the overlap check live in verify_walk.mjs (sizeOf, as block 01).
// Every number shown here is recomputed in verify_walk.mjs.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), slot = E("slot"), label = E("label"), text = E("text");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tb = (ref, hidden = [], extra = {}) => ({ kind: "table", ref, ...(hidden.length ? { hidden } : {}), ...extra });
const R = (txt, moves, hinglish) => {
  const r = { text: txt };
  if (hinglish) r.hinglish = hinglish;
  if (moves && moves.length) r.moves = moves;
  return r;
};
const appear = (...ids) => ({ do: "appear", ids: ids.flat() });
const hide = (...ids) => ({ do: "hide", ids: ids.flat() });
const dim = (...ids) => ({ do: "dim", ids: ids.flat() });
const mark = (...ids) => ({ do: "mark", ids: ids.flat() });
const unmark = (...ids) => ({ do: "unmark", ids: ids.flat() });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });
const fly = (id, to) => ({ do: "fly", id, to });
const trace = (...path) => ({ do: "trace", path: path.flat() });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const withH = (els, hidden = true) => els.map((e) => ({ ...e, ...(hidden ? { hidden: true } : {}) }));

// ---------- tables (walk.data.tables) ----------
const tables = {};
const T = (name, cols, rows, extra = {}) => { tables[name] = { cols, rows: rows.map(([head, ...cells]) => ({ head, cells })), ...extra }; return name; };
const cellIds = (name, { rows, cols } = {}) => {
  const t = tables[name];
  return t.rows.filter((r) => !rows || rows.includes(r.head)).flatMap((r) => t.cols.filter((c) => !cols || cols.includes(c)).map((c) => `${r.head}:${c}`));
};

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const NOTES = "LLM Notes"; // LLM_Lecture_Notes_Fine_Tuning_RLHF_Embeddings_RAG_Evaluation.pdf
const SP = "Sample Paper"; // NLP_Practice_Sample_Paper (1).pdf

// =====================================================================
// c01 · Why an LLM must look things up
// =====================================================================
const loopStage = (hiddenAll = true) => st(
  box("docs", "policy files", 310, 130, { w: 190, ...(hiddenAll ? H : {}) }),
  chip("q", "question", 110, 300, { w: 180 }),
  box("find", "look up", 310, 300, { w: 170, ...(hiddenAll ? H : {}) }),
  chip("pass", "best pages", 520, 300, { w: 200, ...(hiddenAll ? H : {}) }),
  box("llm", "LLM", 725, 300, { w: 150 }),
  chip("ans", "answer", 900, 300, { w: 170, ...(hiddenAll ? H : {}) }),
  label("ans-lbl", "+ page number", 900, 370, { tone: "reason", ...(hiddenAll ? H : {}) }),
);
T("ftrag", ["Fine-tuning", "RAG"], [
  ["What changes", "model weights", "text added at answer time"],
  ["Best for", "style, format, behaviour", "current or private facts"],
  ["New facts", "another training run", "update the files"],
  ["Sources", "not built in", "can point to them"],
]);
C("c01", "Why an LLM must look things up",
  "Define RAG and explain why it is needed: stale and private knowledge, hallucination, no sources, costly retraining.",
  [
    S("c01-why", "why", "The model answers from memory",
      st(label("asks", "a student asks an LLM", 500, 70, { tone: "muted" }),
        text("qtext", "“Can I skip the final evaluation for an internship?”", 500, 135),
        box("llm", "LLM", 500, 250, { w: 160 }),
        text("bad", "“Yes, interns are exempt.”", 500, 360, { tone: "trap", hidden: true }),
        label("bad-note", "no such rule is in the policy", 500, 415, { tone: "trap", hidden: true }),
        text("want", "check the policy → answer from it → show the page", 500, 520, { tone: "reason", hidden: true })),
      [
        R("A large language model, or LLM, is a program trained on huge amounts of text to predict the next word. A student asks one: “Can I skip the final evaluation for an internship?”", [mark("qtext"), arrow("qtext", "llm")]),
        R("It replies at once: “Yes, interns are exempt.” It sounds sure. But it never saw your college's policy, and ==no such rule exists==. It wrote what sounds likely, not what is true.", [unmark("qtext"), appear("bad", "bad-note"), arrow("llm", "bad")]),
        R("We want it to check the real policy first, answer from it, and show the page it used.", [appear("want")]),
      ], { source: `${NOTES} p. 11 §4.1; worked example p. 12 §4.6` }),
    S("c01-picture", "picture", "Picture a closed-book and an open-book exam",
      st(box("cb", "closed-book exam", 270, 180, { w: 300 }), box("ob", "open-book exam", 730, 180, { w: 300, hidden: true }),
        label("cb1", "answer from memory", 270, 270, H), label("cb2", "may misremember", 270, 320, { tone: "trap", hidden: true }),
        label("ob1", "find the right page first", 730, 270, H), label("ob2", "write the page number", 730, 320, { tone: "reason", hidden: true })),
      [
        R("Think of two exams. In a closed-book exam you answer from memory. If you half-remember a rule, you may write it wrong and never notice.", [appear("cb1", "cb2")]),
        R("In an open-book exam you first find the right page in the official textbook, copy the facts, and write the page number beside them.", [appear("ob", "ob1", "ob2")]),
        R("++The student did not get smarter; they got the right page.++ That is the whole idea of this block.", [mark("ob2")]),
      ], { source: "Analogy from the block 11 notes" }),
    S("c01-build1", "build", "Five problems with answering from memory",
      st(box("llm", "LLM", 500, 300, { w: 160 }),
        chip("p1", "old facts", 230, 140, H), chip("p2", "no private files", 770, 140, H),
        chip("p3", "makes things up", 230, 460, H), chip("p4", "no source", 770, 460, H),
        chip("p5", "costly to retrain", 500, 550, H)),
      [
        R("Problem 1: the LLM learned from text up to a fixed date. A policy changed last week is simply ==not in its memory==.", [appear("p1")]),
        R("Problem 2: your college handbook was never public, so it was never learned. Problem 3: when the answer is missing, the LLM ++still writes a fluent guess++.", [appear("p2", "p3")]),
        R("Problem 4: it cannot say where a fact came from. Problem 5: training it again for every new policy costs a full training run each time.", [appear("p4", "p5")]),
      ], { source: `${NOTES} p. 11 §4.1` }),
    S("c01-build2", "build", "The fix: look it up, then answer",
      loopStage(true),
      [
        R("Now add one step before answering. The question first goes to a search over your own policy files.", [appear("find", "docs"), arrow("q", "find"), arrow("docs", "find")]),
        R("The search hands back the few passages that match best. They are pasted into the text the LLM receives, just above the question.", [appear("pass"), arrow("find", "pass"), arrow("pass", "llm")]),
        R("The LLM now writes its answer ++from those passages++ and says which page each fact came from. To update what it knows, you just update the files.", [appear("ans", "ans-lbl"), arrow("llm", "ans")], "Pehle dhoondo, phir likho, aur source batao."),
      ], { source: `${NOTES} p. 11 §4, §4.1` }),
    S("c01-name", "name", "Name it: RAG",
      loopStage(false),
      [
        R("This design is called **Retrieval-Augmented Generation**, or RAG. **Retrieval** is the look-up step: finding the passages that match the question.", [set("find", "Retrieve"), mark("find")]),
        R("Augmented means the prompt, the text sent to the LLM, is enlarged with those passages, called the context. Generation is the LLM writing the answer.", [unmark("find"), set("pass", "Augment"), set("llm", "Generate")]),
        R("What a model memorised in training is **parametric knowledge**, stored in its weights, the numbers it learned. The files it looks up are **non-parametric knowledge**. A confident made-up answer is a **hallucination**."),
      ], { source: `${NOTES} p. 11 §4; glossary p. 20` }),
    S("c01-watch", "watchout", "Watch out: RAG is not fine-tuning",
      tb("ftrag", cellIds("ftrag")),
      [
        R("Fine-tuning, from block 08, trains the model's weights further. It is easy to confuse with RAG, so compare them row by row.", [appear(cellIds("ftrag", { rows: ["What changes"] }))]),
        R("Fine-tuning teaches style, format and behaviour. RAG supplies current or private facts. For a changed policy, fine-tuning needs another training run; RAG just updates the file.", [appear(cellIds("ftrag", { rows: ["Best for", "New facts"] }))]),
        R("Only RAG can point to its sources. Your teacher's rule: ++fine-tuning changes how a model responds; RAG supplies what it should consult.++ The two can be combined.", [appear(cellIds("ftrag", { rows: ["Sources"] }))]),
      ], { source: `${NOTES} p. 13 §4.9` }),
    S("c01-check", "check", "Check: a rule that changes every semester",
      tb("ftrag"),
      [R("Think about what has to change when the rule changes, in each approach.")],
      {
        check: {
          prompt: "Your college changes its attendance rule every semester. Why is RAG the better way to keep a policy assistant current?",
          options: [
            "Only the policy file is replaced; no training run is needed, and answers can show the current version.",
            "RAG retrains the model's weights on each new rule, only faster than fine-tuning does it.",
            "RAG makes the model memorise every past version of the rule, so that nothing is lost.",
          ],
          answer: 0,
          why: "In RAG the knowledge lives outside the model, in the files it looks up. A new rule means replacing one file; the weights never change, and the answer can point to the current version. Fine-tuning would need a new training run every semester and still could not show its source.",
          wrong: {
            1: "RAG never touches the weights. That is the point: the model stays the same and only the files change.",
            2: "RAG does not memorise anything. It looks up the current file at question time, which is why old versions should be removed.",
          },
        },
        source: `${NOTES} checkpoint p. 14`,
      }),
    S("c01-exam", "exam", "Exam line: define RAG",
      st(code("def", "retrieve → augment → generate", 500, 200), label("def2", "knowledge outside the weights", 500, 290, { tone: "reason" })),
      [
        R("[[Define RAG: it retrieves external evidence at question time and supplies it to the LLM as context, instead of relying only on knowledge stored in its parameters.]]"),
        R("For “why RAG?”, list the limits: out-of-date knowledge, no private data, hallucination, no sources, costly retraining. Then the fix: ++knowledge lives outside the model, so you update documents, not weights.++"),
      ], { source: `${NOTES} pp. 11, 13–14` }),
  ]);

// =====================================================================
// c02 · Two pipelines
// =====================================================================
const PX5 = [100, 300, 500, 700, 900];
const offRow = (texts, hidden) => texts.map((t, i) => box("o" + (i + 1), t, PX5[i], 150, { w: 180, ...(hidden ? H : {}) }));
const onRow = (texts, hidden) => texts.map((t, i) => box("n" + (i + 1), t, PX5[i], 400, { w: 180, ...(hidden ? H : {}) }));
const OFF0 = ["Files", "Clean", "Cut", "To numbers", "Shelf"];
const OFF1 = ["Source files", "Parse/clean", "Chunk", "Embed", "Search index"];
const ON0 = ["Question", "Fetch best", "Sort + pack", "LLM", "Sources"];
const ON1 = ["Question", "Top-k search", "Rerank + pack", "LLM answer", "Citations"];
const rowArrows = (p) => [arrow(p + "1", p + "2"), arrow(p + "2", p + "3"), arrow(p + "3", p + "4"), arrow(p + "4", p + "5")];
C("c02", "Two pipelines",
  "Draw the RAG architecture: the offline indexing pipeline and the online question-answering pipeline.",
  [
    S("c02-why", "why", "Finding the right page fast",
      st(text("t1", "Read every file for every question?", 500, 200, { tone: "look" }),
        label("t2", "far too slow: thousands of pages", 500, 280, { tone: "trap", hidden: true }),
        text("t3", "prepare once · answer fast", 500, 400, { tone: "reason", hidden: true })),
      [
        R("In the last concept, the system looked up the right pages before answering. But how can it find them quickly among thousands of pages?"),
        R("Reading every file for every question would take far too long.", [appear("t2")]),
        R("So the work is split in two: ++slow preparation, done once before any question++, and a fast part that runs each time someone asks.", [appear("t3")]),
      ], { source: `${NOTES} p. 11 §4.2` }),
    S("c02-picture", "picture", "Picture a librarian",
      st(chip("a1", "new books", 180, 200), box("a2", "catalogue", 500, 200, { w: 200 }), box("a3", "shelf", 820, 200, { w: 200 }),
        chip("b1", "reader asks", 180, 420, H), box("b2", "fetch pages", 500, 420, { w: 200, hidden: true }), box("b3", "read + answer", 820, 420, { w: 200, hidden: true })),
      [
        R("A library works like this. When new books arrive, the librarian catalogues each one and puts it on the right shelf. This is slow, but done once per book.", [arrow("a1", "a2"), arrow("a2", "a3")]),
        R("When a reader asks something, the librarian walks to the right shelf and brings back the best few pages. ++It is fast, because the shelving was done earlier.++", [appear("b1", "b2", "b3"), arrow("b1", "b2"), arrow("a3", "b2"), arrow("b2", "b3")], "Taiyaari pehle, jawab baad mein."),
      ], { source: "Analogy from the block 11 notes" }),
    S("c02-build1", "build", "Before any question: prepare the files",
      st(offRow(OFF0, true), label("olbl", "before any question · again when files change", 500, 235, { tone: "muted", hidden: true })),
      [
        R("First, before anyone asks anything, the system prepares every file. It loads the files and cleans out junk, such as page headers repeated on every page.", [appear("o1", "o2"), arrow("o1", "o2")]),
        R("Next it cuts each long file into small passages, and turns each passage into a list of numbers that captures its meaning.", [appear("o3", "o4"), arrow("o2", "o3"), arrow("o3", "o4")]),
        R("Finally it stores those numbers on a “shelf” built for fast search. ++This slow work happens once++, and again only when a file changes.", [appear("o5", "olbl"), arrow("o4", "o5")]),
      ], { source: `${NOTES} p. 11 §4.2 (figure)` }),
    S("c02-build2", "build", "At question time: fetch, then answer",
      st(offRow(OFF0, false), onRow(ON0, true), label("nlbl", "for every question · must be fast", 500, 485, { tone: "muted", hidden: true })),
      [
        R("Now a student asks a question. The system turns it into numbers the same way, and fetches the closest few passages from the shelf.", [appear("n1", "n2"), arrow("n1", "n2"), arrow("o5", "n2")]),
        R("It re-sorts them, best first, and packs the best ones into the LLM's prompt. The LLM writes the answer, and the sources are shown with it.", [appear("n3", "n4", "n5"), arrow("n2", "n3"), arrow("n3", "n4"), arrow("n4", "n5")]),
        R("++This part runs for every question++, so it must be quick. All the slow preparing already happened earlier.", [appear("nlbl"), trace("n1", "n2", "n3", "n4", "n5")]),
      ], { source: `${NOTES} p. 11 §4.2 (figure)` }),
    S("c02-name1", "name", "Name it: the offline side",
      st(offRow(OFF0, false), onRow(ON0, false)),
      [
        R("The preparing side is the **offline pipeline**: it runs before questions arrive. Pulling clean, readable text out of a file is **parsing**.", [set("o1", OFF1[0]), set("o2", OFF1[1]), mark("o2")]),
        R("Each small passage is a **chunk**. Turning text into a list of numbers that captures its meaning is **embedding**.", [unmark("o2"), set("o3", OFF1[2]), set("o4", OFF1[3])]),
        R("The shelf built for fast search is the **search index**. Similar meanings get nearby numbers, so close numbers mean a close match.", [set("o5", OFF1[4]), mark("o5")]),
      ], { source: `${NOTES} p. 11 §4.2–4.3` }),
    S("c02-name2", "name", "Name it: the online side",
      st(offRow(OFF1, false), onRow(ON0, false)),
      [
        R("The question-time side is the **online pipeline**. It fetches the **top-k** chunks: the k closest ones, for example the top 10.", [set("n2", ON1[1]), mark("n2")]),
        R("A **reranker** then re-scores those few more carefully and puts the best first. The best ones are packed into the prompt.", [unmark("n2"), set("n3", ON1[2]), set("n4", ON1[3])]),
        R("Each fact in the answer carries a **citation**: a pointer to its source, such as a document and page number.", [set("n5", ON1[4]), mark("n5")], "Offline: taiyaari ek baar. Online: har sawaal pe."),
      ], { source: `${NOTES} p. 11 §4.2, p. 12 §4.4` }),
    S("c02-check", "check", "Check: which side is it on?",
      st(offRow(OFF1, false), onRow(ON1, false)),
      [R("Sort each step by when it runs: before questions, or for every question.")],
      {
        check: {
          prompt: "Which of these steps belongs to the online pipeline?",
          options: ["Chunking each policy file", "Reranking the fetched chunks", "Embedding every chunk of the handbook"],
          answer: 1,
          why: "The online pipeline runs for each question: retrieve the top-k chunks, rerank them, pack the best into the prompt, answer and cite. Chunking files and embedding every chunk are preparation, done once in the offline pipeline and repeated only when a file changes.",
          wrong: {
            0: "Chunking prepares the files before any question arrives, so it is offline.",
            2: "Embedding every chunk is preparation, done offline. Online, only the question itself is embedded.",
          },
        },
        source: `${NOTES} p. 11 §4.2`,
      }),
    S("c02-exam", "exam", "Exam line: draw both pipelines",
      st(offRow(OFF1, false), onRow(ON1, false)),
      [
        R("[[RAG architecture: offline, source files → parse and clean → chunk → embed → search index; online, question → retrieve top-k → rerank and assemble context → LLM answer → citations.]]"),
        R("Draw both rows and label them. Markers look for the split: ++offline runs before questions and again when files change; online runs for every question++."),
      ], { source: `${NOTES} p. 11 §4.2` }),
  ]);

// =====================================================================
// c03 · Ingestion and cleaning
// =====================================================================
const recLines = ["title: Evaluation Policy", "url: uni.edu/policy/eval", "page: 4 · section: 3.2", "date: 2026-07-01", "who may see: all students"];
C("c03", "Ingestion and cleaning",
  "Describe document ingestion and preprocessing: authorised sources, metadata, parsing and cleaning.",
  [
    S("c03-why", "why", "Text that never comes out",
      st(box("scan", "scanned page: a photo, no text", 500, 160, { w: 420 }),
        label("qq", "question about fees", 500, 280, { tone: "look" }),
        label("found", "found: nothing", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Before anything can be searched, the text must come out of the files. Some files make that hard."),
        R("A scanned page is only a photo of text. If nobody turns it into real letters, ==a search for fees finds nothing==, however clever the search is.", [appear("found"), arrow("qq", "found")]),
        R("So the first stage loads files carefully and pulls out clean text, together with useful labels about where it came from."),
      ], { source: `${NOTES} p. 13 §4.8 (bad parsing)` }),
    S("c03-build1", "build", "Load the file, keep its labels",
      st(box("pdf", "Evaluation Policy.pdf", 170, 300, { w: 290 }),
        recLines.map((t, i) => code("rec" + i, t, 650, 140 + 70 * i, H)),
        label("recl", "saved with the text", 650, 520, { tone: "muted", hidden: true })),
      [
        R("This stage loads every file the system is allowed to use: PDFs, Word files, web pages and database records.", [mark("pdf")]),
        R("Along with the text, it saves labels about the file: its title, web address, page, section and date.", [unmark("pdf"), appear("rec0", "rec1", "rec2", "rec3", "recl"), arrow("pdf", "rec0")]),
        R("It also saves ++who is allowed to see it++. Later these labels let an answer name its page, and keep private files private.", [appear("rec4"), mark("rec4")], "Label ke bina page number kaise bataoge?"),
      ], { source: `${NOTES} p. 11 §4.3 Step 1` }),
    S("c03-build2", "build", "Clean the text, keep the structure",
      st(code("hdr", "== UNIVERSITY HEADER · PAGE 4 ==", 500, 90),
        code("messy", "Attendance   is    mandatory  .", 500, 190),
        code("tb0", "Fee      | Amount", 500, 290), code("tb1", "Exam fee | ₹1,500", 500, 350), code("tb2", "Late fee | ₹500", 500, 410),
        label("flat", "flattened: “Fee Amount Exam fee 1500 Late fee 500” ✗", 500, 500, { tone: "trap", hidden: true })),
      [
        R("Raw text from a PDF is messy. The same header is printed on every page, so a search would match it everywhere. It gets removed.", [tone("trap", "hdr")]),
        R("Broken spacing is tidied into normal sentences.", [hide("hdr"), set("messy", "Attendance is mandatory.")]),
        R("But the fee table keeps its rows and columns. ++Flattened into a jumble of numbers, it could never be matched to a question about fees.++", [mark("tb1", "tb2"), appear("flat")]),
      ], { source: `${NOTES} p. 11 §4.3 Step 2` }),
    S("c03-name", "name", "Name it: ingestion, metadata",
      st(box("n1", "load allowed files", 500, 130, { w: 300 }), box("n2", "parse and clean", 500, 250, { w: 300 }),
        chip("n3", "clean text + labels", 500, 370),
        label("quote", "“Poor parsing produces poor retrieval regardless of embedding quality.”", 500, 490, { tone: "reason", hidden: true })),
      [
        R("Loading files from allowed sources is **ingestion**. The labels saved with the text are **metadata**: data about the data, such as title, page, date and access rights.", [mark("n1"), arrow("n1", "n2")]),
        R("Parsing then extracts readable text, removes repeated headers and footers, normalises spacing, and keeps tables and structure that carry meaning.", [unmark("n1"), mark("n2"), arrow("n2", "n3")]),
        R("Your teacher's key sentence: ++“Poor parsing produces poor retrieval regardless of embedding quality.”++", [unmark("n2"), appear("quote")]),
      ], { source: `${NOTES} p. 11 §4.3 Steps 1–2` }),
    S("c03-check", "check", "Check: the flattened fee table",
      st(code("tb0", "Fee      | Amount", 500, 200), label("flat", "flattened: “Fee Amount Exam fee 1500 Late fee 500”", 500, 300, { tone: "trap" })),
      [R("Think about what the search actually receives from this file.")],
      {
        check: {
          prompt: "A policy PDF is a scanned image, and its fee table is flattened into a jumble of numbers. Fee questions fail even with the best embedding model. Why?",
          options: [
            "The embedding model is too small to understand fee questions.",
            "The text never came out cleanly, so no search can match it.",
            "The search index needs more pages to learn the fee words from.",
          ],
          answer: 1,
          why: "Retrieval can only find text that ingestion and parsing produced. A scanned page with no text and a table flattened into loose numbers give the embedding nothing meaningful to capture. That is your teacher's point: poor parsing produces poor retrieval regardless of embedding quality. Fix the parsing first.",
          wrong: {
            0: "A bigger model cannot embed text that was never extracted. The fault is earlier, in parsing.",
            2: "A search index does not learn from pages; it stores what parsing gave it. Here that was junk.",
          },
        },
        source: `${NOTES} p. 11 §4.3`,
      }),
    S("c03-exam", "exam", "Exam line: ingestion and preprocessing",
      st(code("e1", "load authorised sources + metadata", 500, 200), code("e2", "parse · clean · keep tables", 500, 290)),
      [
        R("[[Ingestion: load authorised sources and keep metadata (title, URL, page, section, date, access permissions). Preprocessing: parse and clean, remove repeated headers and footers, normalise whitespace, preserve tables.]]"),
        R("End with her sentence: ++poor parsing produces poor retrieval regardless of embedding quality.++ It shows you know why this stage matters."),
      ], { source: `${NOTES} p. 11 §4.3` }),
  ]);

// =====================================================================
// c04 · Chunking strategies
// =====================================================================
const DOC = ["§1 Attendance", "rule paragraph", "rule paragraph", "fee table", "§2 Hostel", "hostel paragraph"];
const DY = [100, 172, 244, 316, 388, 460];
const docEls = () => DOC.map((t, i) => box("d" + i, t, 180, DY[i], { w: 260, ...(t === "fee table" ? { tone: "look" } : {}) }));
const CUTS = [172, 208, 280, 316, 352, 424];
const cutEls = () => CUTS.map((y) => label("k" + y, "✂", 330, y, { hidden: true, tone: y === 172 || y === 316 ? "trap" : "look" }));
T("strat", ["How it cuts", "Useful for"], [
  ["Fixed-size", "by token count", "a simple baseline"],
  ["Recursive", "headings, paragraphs,\nthen smaller breaks", "general documents"],
  ["Structure-aware", "respects sections,\ntables, code, pages", "manuals and reports"],
  ["Semantic", "where the meaning\nchanges", "documents whose\ntopic changes"],
]);
const stratHidden = [...tables.strat.rows.map((r) => r.head), ...cellIds("strat")];
C("c04", "Chunking strategies",
  "List the four chunking strategies (fixed-size, recursive, structure-aware, semantic) with how each splits and when to use it.",
  [
    S("c04-why", "why", "Why cut files at all?",
      st(box("doc", "handbook: 50 pages", 250, 220, { w: 280 }), chip("one", "1 list of numbers", 730, 220, H),
        label("blur", "attendance + fees + hostel → one blurred meaning", 500, 350, { tone: "trap", hidden: true }),
        label("fix", "cut into focused pieces, one topic each", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Why cut files at all? Suppose the whole 50-page handbook became one single embedding.", [appear("one"), arrow("doc", "one")]),
        R("That one list of numbers would mix attendance, fees and hostel rules into ==one blurred meaning==, so no question would match it well. Also, an LLM cannot take whole files into its prompt.", [appear("blur")]),
        R("So each file is cut into chunks, each about one thing. The real question is where to cut.", [appear("fix")]),
      ], { source: `${NOTES} p. 11 §4.3 Step 3` }),
    S("c04-build", "build", "Four ways to cut the same handbook",
      st(docEls(), cutEls(), text("way", "", 680, 140, { w: 560 }), label("note", "", 680, 210, { w: 560 })),
      [
        R("First way: cut every 300 tokens (word pieces), wherever that lands. It is simple, but ==a cut can split a paragraph or the fee table==.", [set("way", "1 · every 300 tokens"), set("note", "cuts land mid-paragraph or mid-table"), tone("trap", "note"), appear("k172", "k316")]),
        R("Second way: cut at headings first. If a piece is still too long, cut at paragraphs, then at sentences.", [hide("k172", "k316"), set("way", "2 · headings → paragraphs → sentences"), set("note", "smaller breaks only when needed"), tone("muted", "note"), appear("k208", "k280", "k352")]),
        R("Third way: follow the document's own structure. Sections, tables, code and pages stay whole, so the fee table is never split.", [hide("k208", "k280"), set("way", "3 · keep sections and tables whole"), set("note", "the fee table stays in one piece"), mark("d3")]),
        R("Fourth way: cut wherever the topic changes, here from rules to fees, and from fees to hostel life.", [unmark("d3"), set("way", "4 · cut where the topic changes"), set("note", "rules | fees | hostel"), appear("k280")]),
      ], { source: `${NOTES} p. 11 §4.3 Step 3 (table)` }),
    S("c04-name", "name", "Name it: the four chunking strategies",
      tb("strat", stratHidden),
      [
        R("These are the four strategies in your teacher's table. Cutting by token count is **fixed-size chunking**: the simple baseline.", [appear("Fixed-size", cellIds("strat", { rows: ["Fixed-size"] }))]),
        R("Headings, then paragraphs, then smaller breaks is **recursive chunking**, good for general documents.", [appear("Recursive", cellIds("strat", { rows: ["Recursive"] }))]),
        R("Respecting sections, tables, code or pages is **structure-aware chunking**, for manuals and reports. Cutting where the meaning changes is **semantic chunking**, for documents whose topic keeps changing.", [appear("Structure-aware", "Semantic", cellIds("strat", { rows: ["Structure-aware", "Semantic"] }))], "Kaatna hai, par sahi jagah se."),
      ], { source: `${NOTES} p. 11 §4.3 Step 3` }),
    S("c04-check", "check", "Check: the lab manual",
      tb("strat"),
      [R("Look at what goes wrong with the fixed cuts, then find the row that prevents it.")],
      {
        check: {
          prompt: "A lab manual has numbered sections, step lists and fee tables. Fixed 300-token cuts often split a table in half or separate a step list from its heading. Which strategy fits best?",
          options: ["Fixed-size chunking with smaller pieces", "Structure-aware chunking", "Semantic chunking of every sentence"],
          answer: 1,
          why: "Structure-aware chunking respects sections, tables, code and page structure, so a table or a step list stays whole with its heading. Your teacher's table says it is useful for manuals and reports, which is exactly this document.",
          wrong: {
            0: "Smaller fixed pieces still ignore the structure; they would cut tables even more often.",
            2: "Single sentences lose their headings and split step lists apart; the problem gets worse.",
          },
        },
        source: `${NOTES} p. 11 §4.3`,
      }),
    S("c04-exam", "exam", "Exam line: chunking strategies",
      tb("strat"),
      [
        R("[[Chunking strategies: fixed-size (token count, a baseline), recursive (headings, paragraphs, then smaller separators), structure-aware (sections, tables, code), semantic (where the meaning changes).]]"),
        R("If asked why we chunk at all: ++one vector for a whole file blurs its topics, and whole files do not fit in the prompt++. Small, focused chunks are found more precisely."),
      ], { source: `${NOTES} p. 11 §4.3` }),
  ]);

// =====================================================================
// c05 · Chunk size, overlap and the count
// =====================================================================
const N0 = 2000, SIZE0 = 300, OV0 = 50, STRIDE0 = SIZE0 - OV0;
const chunks0 = [];
for (let s = 0; ; s += STRIDE0) { const e = Math.min(s + SIZE0, N0); chunks0.push([s, e]); if (e >= N0) break; }
const SX = (t) => 100 + 0.4 * t;
const stripEls = () => [
  ...chunks0.map(([s, e], i) => box("c" + (i + 1), String(i + 1), SX((s + e) / 2), i % 2 ? 320 : 250, { w: 0.4 * (e - s), hidden: true })),
  ...chunks0.map(([s], i) => label("sl" + i, s.toLocaleString("en-US"), SX(s), 395, { tone: "muted", hidden: true })),
  label("sl-end", N0.toLocaleString("en-US"), SX(N0), 395, { tone: "muted", hidden: true }),
];
C("c05", "Chunk size, overlap and the count",
  "Explain chunk size and overlap (the trade-offs) and compute the number of chunks: ⌈(N − overlap) ÷ (size − overlap)⌉.",
  [
    S("c05-why", "why", "Where the cut lands",
      st(code("pa", "…rescheduling needs written", 500, 150), label("cut", "✂ cut here", 500, 215, { tone: "trap" }),
        code("pb", "approval from the coordinator…", 500, 280),
        label("qq", "Who approves rescheduling?", 500, 380, { tone: "look", hidden: true }),
        label("neither", "neither piece answers it alone", 500, 440, { tone: "trap", hidden: true })),
      [
        R("Cutting has a hidden danger. Here a cut landed in the middle of a sentence.", [mark("cut")]),
        R("A student asks “Who approves rescheduling?” The first piece has the topic but not the answer. The second has the answer but ==not what it refers to==.", [unmark("cut"), appear("qq", "neither")]),
        R("Think of photocopying a long scroll onto A4 sheets: if each sheet repeats the last few lines of the one before, no line is ever cut in half. ++And how big should each piece be?++"),
      ], { source: `${NOTES} p. 13 §4.8 (bad chunking)` }),
    S("c05-build1", "build", "Too small, too big, about right",
      st(label("l1", "too small", 120, 150), code("s1", "approval from the coordinator.", 560, 150), label("w1", "no heading: approval for what?", 560, 205, { tone: "trap", hidden: true }),
        label("l2", "too big", 120, 300, H), box("s2", "§3 whole section · 2,000 tokens · 1 useful line", 560, 300, { w: 600, hidden: true }), label("w2", "useful line buried; fills the prompt", 560, 365, { tone: "trap", hidden: true }),
        label("l3", "about right", 120, 460, H), code("s3", "§3.4 Rescheduling: coordinator approves", 600, 460, H), label("w3", "a few hundred tokens: one topic, with its heading", 600, 520, { tone: "reason", hidden: true })),
      [
        R("Too small: one line like “approval from the coordinator.” has lost its heading. Approval for what? ++Tiny pieces lose context.++", [appear("w1")]),
        R("Too big: a whole 2,000-token section holds one useful line among many unrelated ones. Its embedding is blurred, and ==it eats space in the LLM's prompt==.", [appear("l2", "s2", "w2")]),
        R("About right: a few hundred tokens, one topic, with its heading. Your teacher's example uses pieces of 500 tokens.", [appear("l3", "s3", "w3")]),
      ], { source: `${NOTES} p. 11 §4.3 Step 3` }),
    S("c05-build2", "build", "Repeat a little at each cut",
      st(box("pa", "chunk 1: 0–300", 300, 220, { w: 300 }), box("pb", "chunk 2: 250–550", 550, 310, { w: 300, hidden: true }),
        label("shared", "tokens 250–300 are in both", 425, 395, { tone: "look", hidden: true }),
        label("cost", "cost: stored twice · bigger index · duplicates", 500, 480, { tone: "trap", hidden: true })),
      [
        R("Now the fix. Chunk 1 covers tokens 0 to 300.", [mark("pa")]),
        R("Chunk 2 does not start at 300. It starts 50 tokens earlier, at 250, and runs to 550. ++A sentence near the cut is now whole in at least one chunk.++", [unmark("pa"), appear("pb", "shared")]),
        R("The cost: those 50 tokens are stored twice. The search index grows, embedding costs more, and two near-identical chunks may both come back for one question.", [appear("cost")]),
      ], { source: `${NOTES} p. 11 §4.3 Step 3` }),
    S("c05-build3", "build", "Count the chunks: 2,000 tokens, size 300, 50 shared",
      st(stripEls(),
        code("f1", "next start = previous start + 250", 500, 480, H),
        code("f2", "8 chunks · the last is 1,750–2,000", 500, 545, H)),
      [
        R("A full count: a 2,000-token policy, chunks of 300, sharing 50 tokens at each cut. So each new chunk starts 300 − 50 = 250 tokens after the last.", [appear("c1", "c2", "sl0", "sl1", "f1")]),
        R("The starts are 0, 250, 500, 750, and so on. Keep adding chunks until one reaches the end of the document at token 2,000.", [appear(range(3, 7).map((i) => "c" + i), range(2, 6).map((i) => "sl" + i))]),
        R("Chunk 8 starts at 1,750 and stops at the end, 2,000: only 250 tokens long. ++The last chunk may be shorter.++ Total: 8 chunks.", [appear("c8", "sl7", "sl-end", "f2"), mark("c8")]),
      ], { source: `${SP} Section B Q16(a)` }),
    S("c05-name", "name", "Name it: chunk size, overlap, stride",
      st(code("n1", "chunk size = 300", 500, 110, H), code("n2", "overlap = 50", 500, 180, H),
        code("n3", "stride = 300 − 50 = 250", 500, 250, H),
        code("n4", "chunks = ⌈(N − overlap) ÷ stride⌉", 500, 350, H),
        code("n5", "= ⌈(2000 − 50) ÷ 250⌉ = ⌈7.8⌉ = 8", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Tokens per chunk is the **chunk size**, here 300. The tokens repeated at each cut are the **overlap**, here 50.", [appear("n1", "n2")]),
        R("The step from one chunk's start to the next is the **stride**: chunk size − overlap = 250.", [appear("n3")]),
        R("The count, for a document longer than one chunk: chunks = ⌈(N − overlap) ÷ stride⌉. N is the length in tokens, and ⌈ ⌉ means round up: ⌈1,950 ÷ 250⌉ = ⌈7.8⌉ = 8.", [appear("n4", "n5")], "Stride se bhaag do, size se nahi."),
      ], { source: `${NOTES} p. 11 (500/50 example); ${SP} B16(a)` }),
    S("c05-watch", "watchout", "Watch out: dividing by the size",
      st(code("w1", "2000 ÷ 300 = 6.67 → 7", 500, 130, { tone: "trap" }), label("w1l", "ignores the overlap ✗", 500, 190, { tone: "trap" }),
        code("w2", "⌈1950 ÷ 250⌉ = ⌈7.8⌉ = 8", 500, 300, { tone: "reason", hidden: true }), label("w2l", "uses the stride, rounds up ✓", 500, 360, { tone: "reason", hidden: true }),
        label("big", "10,000 tokens · 500 / 50 → ⌈9,950 ÷ 450⌉ = 23", 500, 460, H)),
      [
        R("The common slip: !!2,000 ÷ 300 = 6.67, so 7 chunks!!. That pretends each chunk moves forward 300 tokens. With overlap, each moves forward only 250.", [mark("w1")]),
        R("Divide by the stride and round up: even 7.1 would mean 8, because leftover tokens still need a chunk. Your teacher's 500 / 50 setting on 10,000 tokens gives ⌈9,950 ÷ 450⌉ = 23.", [unmark("w1"), appear("w2", "w2l", "big")]),
      ], { source: `${NOTES} p. 11; block 11 notes (trap list)` }),
    S("c05-check", "check", "Check: count the chunks",
      st(code("n4", "chunks = ⌈(N − overlap) ÷ stride⌉", 500, 250)),
      [R("Find the stride first, then use the formula and round up. List the starts to be sure.")],
      {
        check: {
          prompt: "A 1,000-token document is cut with chunk size 200 and overlap 50 (the last chunk may be shorter). How many chunks are created?",
          options: ["5", "7", "6"],
          answer: 1,
          why: "Stride = 200 − 50 = 150. Chunks = ⌈(1,000 − 50) ÷ 150⌉ = ⌈6.33⌉ = 7. Check by listing the starts: 0, 150, 300, 450, 600, 750, 900. The last chunk runs from 900 to 1,000, only 100 tokens.",
          wrong: {
            0: "1,000 ÷ 200 = 5 ignores the overlap: each chunk moves forward only 150 tokens, not 200.",
            2: "6.33 must be rounded up. Chunk 6 ends at 950, and tokens 950 to 1,000 still need a seventh chunk.",
          },
        },
        source: "new example (pattern of Sample Paper B16(a))",
      }),
    S("c05-exam", "exam", "Exam line: size, overlap, count",
      st(code("n4", "chunks = ⌈(N − overlap) ÷ (size − overlap)⌉", 500, 250)),
      [
        R("[[Chunk count = ⌈(N − overlap) ÷ (size − overlap)⌉; list the starts and give the last chunk's length. Sample Paper B16(a): 8 chunks.]]"),
        R("For “what trade-off does overlap create?”: ++better continuity at the cuts, against a larger index, more embedding cost and duplicate results++. For size: tiny chunks lose context; very large ones dilute relevance and fill the prompt."),
      ], { source: `${NOTES} p. 11, checkpoint p. 14; ${SP} B16(a)` }),
  ]);

// =====================================================================
// c06 · Embedding, indexing and the query
// =====================================================================
const recordLines = ["vector: [0.12, −0.40, 0.88, …]", "text: §3.4 Rescheduling needs…", "source: Evaluation Policy, p. 4", "model: embed-v2 · chunks 500/50"];
C("c06", "Embedding, indexing and the query",
  "Explain embedding and indexing (one vector per chunk with text and metadata, record the model version) and query processing (rewriting, acronym expansion, multi-query).",
  [
    S("c06-why", "why", "Both sides must speak the same numbers",
      st(chip("ch", "chunk", 160, 200), box("m1", "model A", 500, 200, { w: 200 }), code("v1", "[0.12, −0.40, …]", 820, 200),
        chip("qq", "question", 160, 400), box("m2", "model ?", 500, 400, { w: 200, tone: "look" }), code("v2", "[ ? ]", 820, 400),
        label("same", "both sides: the same model", 500, 300, { tone: "reason", hidden: true })),
      [
        R("Search compares lists of numbers. Chunks get theirs in the offline pipeline. The student's question gets its own online, at the moment it is asked.", [arrow("ch", "m1"), arrow("m1", "v1"), arrow("qq", "m2"), arrow("m2", "v2")]),
        R("If the two lists come from different models, comparing them is like comparing prices in rupees and dollars without converting. ++Both sides must use the same embedding model.++", [set("m2", "model A"), appear("same")]),
        R("And the question itself may be a poor thing to search with. This concept fixes both problems."),
      ], { source: `${NOTES} p. 12 §4.3 Step 4, §4.4 Step 1` }),
    S("c06-build1", "build", "One record per chunk",
      st(code("src", "§3.4 Rescheduling needs approval…", 500, 80), box("emb", "embedding model v2", 500, 175, { w: 260 }),
        recordLines.map((t, i) => code("r" + i, t, 500, 275 + 70 * i, H)),
        label("one", "one record per chunk", 500, 565, { tone: "muted", hidden: true })),
      [
        R("Each chunk passes through the embedding model and comes out as one vector: a list of a few hundred numbers that captures its meaning.", [arrow("src", "emb"), appear("r0"), arrow("emb", "r0")]),
        R("The vector is stored together with the chunk's own text and its metadata, so a match can be shown and cited later.", [appear("r1", "r2")]),
        R("Also record ++which model and settings made the vector++. A new model gives numbers on a different scale, so every chunk must be embedded again.", [appear("r3", "one"), mark("r3")]),
      ], { source: `${NOTES} p. 12 §4.3 Step 4` }),
    S("c06-build2", "build", "The question goes through the same model",
      st(chip("qq", "Who approves rescheduling?", 290, 100), box("emb", "embedding model v2", 290, 210, { w: 260 }), code("qv", "[0.10, −0.38, 0.91, …]", 290, 320, H),
        chip("h1", "§3.4 Rescheduling", 790, 150, { w: 330, hidden: true }), chip("h2", "§3.1 Attendance", 790, 260, { w: 330, hidden: true }), chip("h3", "§5 Hostel fees", 790, 370, { w: 330, hidden: true }),
        label("near", "closest first", 790, 450, { tone: "muted", hidden: true })),
      [
        R("At question time, the student's question passes through the same embedding model and becomes a vector too.", [arrow("qq", "emb"), appear("qv"), arrow("emb", "qv")]),
        R("The search index compares it with every chunk vector, using cosine similarity from block 10, and returns the closest ones first.", [appear("h1", "h2", "h3", "near"), trace("h1", "h2", "h3")]),
        R("This works when the question is clear and complete. ==Real questions in a chat often are not.==", [mark("qq")]),
      ], { source: `${NOTES} p. 12 §4.4 Step 2` }),
    S("c06-build3", "build", "Fix the question before searching",
      st(text("u1", "You: Tell me about the Dell XPS 13 laptop.", 500, 80), text("b1", "Bot: It is a 13-inch laptop with …", 500, 135, { tone: "muted" }),
        text("u2", "You: And what is its price?", 500, 190, { tone: "look" }),
        code("sq", "What is the price of the Dell XPS 13 laptop?", 500, 300, H),
        label("ac", "CGPA rules → cumulative grade point average rules", 500, 400, H),
        label("mq", "1 question → 3 versions → merge what each finds", 500, 470, H)),
      [
        R("In a chat, a student asks: “And what is its price?” On its own, “its” could mean anything, so ==the search returns junk==.", [mark("u2")]),
        R("The fix: an LLM first restates it using the chat history: “What is the price of the Dell XPS 13 laptop?” Now the search has real words to match.", [unmark("u2"), appear("sq"), arrow("u2", "sq")]),
        R("Two more fixes: expand short forms, so “CGPA rules” becomes “cumulative grade point average rules”; or write several versions of the question and merge what each finds.", [appear("ac", "mq")]),
      ], { source: `${NOTES} p. 12 §4.4 Step 1; ${SP} A Q38` }),
    S("c06-name", "name", "Name it: query, query rewriting, multi-query",
      st(text("u2", "You: And what is its price?", 500, 190, { tone: "look" }),
        code("sq", "What is the price of the Dell XPS 13 laptop?", 500, 300),
        label("t1", "query rewriting", 840, 245, H),
        label("ac", "CGPA rules → cumulative grade point average rules", 500, 400),
        label("mq", "1 question → 3 versions → merge what each finds", 500, 470),
        label("t2", "multi-query", 860, 520, H)),
      [
        R("The text actually sent to the search is the **query**. Turning a follow-up into a standalone question is **query rewriting**.", [appear("t1"), mark("sq")]),
        R("Searching with several versions and merging the results is **multi-query**. Spelling out short forms is called acronym expansion.", [unmark("sq"), appear("t2")]),
        R("A caution from your teacher: ++rewriting helps the search find more, but it can change what the student meant++. Check that the new query still asks the same thing.", [], "Sawaal saaf, toh khoj saaf."),
      ], { source: `${NOTES} p. 12 §4.4 Step 1` }),
    S("c06-watch", "watchout", "Watch out: a new embedding model",
      st(code("o1", "chunk vectors: model v1", 500, 140), code("o2", "query vector: model v2", 500, 220, { tone: "trap" }),
        label("o3", "different scales → nonsense matches ✗", 500, 295, { tone: "trap", hidden: true }),
        code("o4", "re-embed every chunk with v2 ✓", 500, 410, { tone: "reason", hidden: true })),
      [
        R("A team switches to a better embedding model for queries but keeps the old chunk vectors. !!Retrieval quality collapses.!!", [appear("o3")]),
        R("The two sets of numbers come from different models, so closeness between them means nothing. ++The fix: embed every chunk again with the new model.++ That is why the model version is recorded.", [appear("o4")]),
      ], { source: `${NOTES} p. 12 §4.3 Step 4` }),
    S("c06-check", "check", "Check: “And what is its price?”",
      st(text("u2", "You: And what is its price?", 500, 250, { tone: "look" })),
      [R("Ask yourself where the problem is: in the chunks, in the answer, or in the words being searched.")],
      {
        check: {
          prompt: "In a multi-turn RAG chatbot the user asks “And what is its price?” after discussing a laptop model, and retrieval returns irrelevant chunks. The best fix is to:",
          options: [
            "Increase the chunk overlap",
            "Embed only the last message exactly as typed",
            "Lower the generation temperature",
            "Rewrite the query using the conversation history into a standalone question before retrieval",
          ],
          answer: 3,
          why: "The search received “And what is its price?”, which names no product, so nothing could match. Query rewriting uses the chat history to make a standalone query, “What is the price of the Dell XPS 13 laptop?”, before retrieval. The chunks and the generator were never the problem.",
          wrong: {
            0: "Overlap fixes sentences cut at chunk boundaries. The chunks are fine; the query names nothing.",
            1: "That is exactly what failed: the last message alone does not say which laptop.",
            2: "Temperature changes how the answer is written. The wrong chunks were fetched before generation began.",
          },
        },
        source: `${SP} Section A Q38`,
      }),
    S("c06-exam", "exam", "Exam line: embedding, indexing, query",
      st(code("e1", "1 chunk → 1 vector + text + metadata", 500, 200), code("e2", "follow-up → standalone query", 500, 290)),
      [
        R("[[Embedding and indexing: one vector per chunk, stored with its text and metadata; record the embedding model version; re-embed everything if the model changes.]]"),
        R("[[Query processing: rewrite follow-ups into standalone queries, expand acronyms, or use multi-query, before retrieval.]] Sample Paper A Q38 tests exactly this."),
      ], { source: `${NOTES} p. 12 §4.3–4.4` }),
  ]);

// =====================================================================
// c07 · Dense, sparse, hybrid retrieval and reranking
// =====================================================================
T("dvs", ["meaning search", "word search"], [
  ["skip the exam", "✓ finds the paraphrase", "✗ no shared words"],
  ["AC-204", "✗ may miss the code", "✓ exact match"],
]);
T("dsh", ["works on", "strong at", "weak at"], [
  ["Dense", "learned vectors", "meaning,\nparaphrases", "exact codes,\nrare names"],
  ["Sparse", "word weights\n(BM25)", "exact terms, IDs", "paraphrases"],
  ["Hybrid", "both, fused", "exact + meaning", "needs fusion\nand tuning"],
]);
// Two ranked lists for "Does rule AC-204 let me skip the exam?" (fused with RRF, k = 60, in verify).
const DENSE_LIST = ["§3.1 attendance", "FAQ: exams", "§3.4 reschedule"];
const SPARSE_LIST = ["AC-204", "§3.1 attendance", "hostel notice"];
const FUSED_TOP3 = ["§3.1 attendance", "AC-204", "FAQ: exams"];
const LY = [170, 250, 330];
const CANDS = ["hostel fee notice", "blog: internship tips", "policy §3.1 attendance", "FAQ: exams", "policy §3.4 rescheduling"];
const RERANKED = ["policy §3.1 attendance", "policy §3.4 rescheduling", "FAQ: exams", "blog: internship tips", "hostel fee notice"];
const RY = [150, 230, 310, 390, 470];
C("c07", "Dense, sparse, hybrid retrieval and reranking",
  "Compare dense, sparse and hybrid retrieval; apply metadata (access) filters during retrieval; explain reranking.",
  [
    S("c07-why", "why", "Two kinds of question",
      st(text("qa", "“Can I skip the exam?”", 280, 150), text("da", "policy: “absence from evaluation”", 280, 230, { tone: "muted" }),
        label("la", "same meaning, no shared words", 280, 300, { tone: "look", hidden: true }),
        text("qb", "“What does rule AC-204 say?”", 720, 150, H), text("db", "policy: “AC-204: late submission”", 720, 230, { tone: "muted", hidden: true }),
        label("lb", "exact code, no real meaning", 720, 300, { tone: "look", hidden: true }),
        label("both", "one search style fails on each", 500, 430, { tone: "trap", hidden: true })),
      [
        R("Two students ask two kinds of question. One says “Can I skip the exam?”, but the policy says “absence from evaluation”. Same meaning, no shared words.", [appear("la")]),
        R("The other asks about rule AC-204. There, the exact code is what matters; there is no meaning to compare.", [appear("qb", "db", "lb")]),
        R("++One search style fails on each of these.++ So how should we search?", [appear("both")]),
      ], { source: `${NOTES} p. 18 (case study)` }),
    S("c07-build1", "build", "Meaning search against word search",
      tb("dvs", cellIds("dvs")),
      [
        R("Meaning search compares embedding vectors. So “skip the exam” lands near “absence from evaluation”, and the search finds it.", [appear("skip the exam:meaning search")]),
        R("Word search scores chunks by the words they share with the query, counting rare words more: BM25 from block 10. No shared words here, so it misses.", [appear("skip the exam:word search")]),
        R("Flip it for AC-204. A code carries no meaning for an embedding to capture, so meaning search may miss it. ++Word search matches it exactly.++", [appear("AC-204:meaning search", "AC-204:word search")]),
      ], { source: `${NOTES} p. 10 (table); block 10 notes` }),
    S("c07-build2", "build", "Run both, then merge the lists",
      st(text("qq", "“Does rule AC-204 let me skip the exam?”", 500, 60),
        label("lh", "meaning search", 180, 110), DENSE_LIST.map((t, i) => chip("m" + i, t, 180, LY[i], { w: 300 })),
        label("wh", "word search", 500, 110), SPARSE_LIST.map((t, i) => chip("w" + i, t, 500, LY[i], { w: 300 })),
        label("fh", "merged", 820, 110, H), FUSED_TOP3.map((t, i) => chip("f" + i, t, 820, LY[i], { w: 300, hidden: true })),
        label("fl", "high in both lists → top", 500, 430, { tone: "reason", hidden: true })),
      [
        R("A student asks: “Does rule AC-204 let me skip the exam?” It holds a code and a paraphrase. So run both searches; each returns its own ranked list.", [mark("qq")]),
        R("Merge the two lists into one. A simple method from block 10 gives each chunk points for its rank in each list, so a chunk ranked high in both rises to the top.", [unmark("qq"), appear("fh", "f0", "f1", "f2", "fl")]),
        R("§3.1 was in both lists, so it leads; AC-204 and the FAQ follow. ++Exact codes and paraphrases are both covered.++", [mark("f0"), trace("m0", "w1", "f0")]),
      ], { source: `${NOTES} p. 10, p. 18; block 10 notes (RRF)` }),
    S("c07-build3", "build", "Keep only what this user may see",
      st(chip("k1", "2026 attendance policy · all students", 500, 150), chip("k2", "2019 attendance policy · all students", 500, 250),
        chip("k3", "staff salary rules · staff only", 500, 350), label("user", "asked by: a student", 500, 460, { tone: "muted" })),
      [
        R("The labels saved at ingestion pay off now. The search can keep only chunks of a certain document type, date or customer: here, only the current policy year.", [dim("k2")]),
        R("Most important: keep only chunks this user may see. ==A student's search must never return the staff-only salary file.==", [tone("trap", "k3"), mark("user")]),
        R("So it is dropped during the search itself. What survives is current and allowed, and only these candidates move on.", [unmark("user"), hide("k3", "k2")]),
      ], { source: `${NOTES} p. 12 §4.4 Step 2, p. 13 §4.8` }),
    S("c07-build4", "build", "Re-score the top few carefully",
      st(label("lh", "fast search order", 250, 80), CANDS.map((t, i) => chip("a" + i, t, 250, RY[i], { w: 460 })),
        label("rh", "after careful re-scoring", 750, 80, H), RY.map((y, i) => slot("s" + i, "", 750, y, { w: 460 })),
        RY.map((y, i) => label("rk" + i, String(i + 1), 500, y, { tone: "muted" }))),
      [
        R("The fast search is rough. For the internship question, a hostel fee notice came first and the official policy only third.", [mark("a2")]),
        R("Now the reranker, a slower and more careful model, reads the question and each candidate together, and gives every pair a relevance score.", [unmark("a2"), appear("rh")]),
        R("Sorted by that score, ++the official policy passages move to the top++. Only the top 10 to 50 candidates are re-scored, so the slow model stays affordable.", RERANKED.map((t, i) => fly("a" + CANDS.indexOf(t), "s" + i))),
      ], { source: `${NOTES} p. 12 §4.4 Step 3, §4.6` }),
    S("c07-name", "name", "Name it: dense, sparse, hybrid, metadata filter",
      tb("dsh", [...tables.dsh.rows.map((r) => r.head), ...cellIds("dsh")]),
      [
        R("Meaning search with embedding vectors is **dense retrieval**: short vectors, almost every number non-zero. Word search is **sparse retrieval**: a vector as long as the vocabulary, mostly zeros.", [appear("Dense", "Sparse", cellIds("dsh", { rows: ["Dense", "Sparse"] }))]),
        R("Running both and fusing the lists is **hybrid retrieval**. It balances exact and meaning matches, but the fusion needs tuning.", [appear("Hybrid", cellIds("dsh", { rows: ["Hybrid"] }))]),
        R("Keeping only chunks whose labels pass a rule, such as a date or an access right, is a **metadata filter**.", [], "Matlab ke liye dense, code ke liye sparse, dono ke liye hybrid."),
      ], { source: `${NOTES} p. 10 (dense/sparse/hybrid table), p. 12 §4.4` }),
    S("c07-watch", "watchout", "Watch out: permissions after the answer",
      st(chip("w1", "staff-only chunk", 180, 180, { tone: "trap" }), chip("w2", "prompt", 450, 180), chip("w3", "answer", 700, 180), label("w4", "salary leaked ✗", 880, 180, { tone: "trap" }),
        box("f1", "access check", 180, 400, { w: 200, hidden: true }), chip("f2", "search", 450, 400, H), chip("f3", "prompt", 700, 400, H),
        label("ok", "nothing restricted reaches the prompt ✓", 500, 500, { tone: "reason", hidden: true })),
      [
        R("A tempting shortcut: search everything, then hide restricted facts after the LLM answers. !!Once a restricted chunk is in the prompt, the LLM may repeat it!!, and no instruction reliably stops that.", [arrow("w1", "w2"), arrow("w2", "w3")]),
        R("So access rules belong ++inside retrieval, as a metadata filter++, before anything reaches the prompt.", [appear("f1", "f2", "f3", "ok"), arrow("f1", "f2"), arrow("f2", "f3")]),
      ], { source: `${NOTES} p. 13 §4.8; checkpoint p. 14` }),
    S("c07-check", "check", "Check: a code and a paraphrase",
      tb("dsh"),
      [R("Each question suits a different kind of search. Which setup covers both?")],
      {
        check: {
          prompt: "One student asks about course code “CSA01C4302”; another asks “What happens if I can't attend the final?” Which retrieval setup serves both best?",
          options: ["Sparse retrieval only, with BM25 word weights", "Dense retrieval only, with embedding vectors", "Hybrid: dense and sparse, fused"],
          answer: 2,
          why: "The course code needs an exact match, which sparse retrieval (BM25) is strong at. “Can't attend the final” is a paraphrase of words like “absence from evaluation”, which dense retrieval is strong at. Hybrid retrieval runs both and fuses the ranked lists, so each question is served.",
          wrong: {
            0: "Sparse finds the exact code but misses the paraphrased question, which shares no words with the policy.",
            1: "Dense handles the paraphrase but can miss an exact code, which carries little meaning to embed.",
          },
        },
        source: `${NOTES} p. 18; Part A Q6 p. 21`,
      }),
    S("c07-exam", "exam", "Exam line: compare the three",
      tb("dsh"),
      [
        R("[[Compare dense, sparse and hybrid retrieval (Part A Q6): what each works on, what it is strong at, and where it is weak. Draw the three-row table.]]"),
        R("Add two lines: ++apply metadata filters, including access permissions, during retrieval++; then a reranker re-scores the top candidates so official passages rise above loosely related ones."),
      ], { source: `${NOTES} p. 21 Part A Q6; p. 12 §4.4–4.6` }),
  ]);

// =====================================================================
// c08 · Context, the prompt and grounded answers
// =====================================================================
const WIN = 4096, TPL = 300, RES = 500, CH = 350;
const BUDGET = WIN - TPL - RES, FIT = Math.floor(BUDGET / CH);
const BX = (t) => 60 + (880 / WIN) * t;
const barEls = () => {
  const s = 880 / WIN;
  const els = [box("tpl", String(TPL), BX(TPL / 2), 230, { w: TPL * s - 4, hidden: true })];
  for (let i = 0; i < FIT; i++) els.push(box("ck" + (i + 1), String(CH), BX(TPL + CH * i + CH / 2), 230, { w: CH * s - 4, hidden: true }));
  els.push(box("res", String(RES), BX(WIN - RES / 2), 230, { w: RES * s - 4, hidden: true }));
  els.push(box("ck10", String(CH), BX(TPL + CH * FIT + CH / 2), 330, { w: CH * s - 4, tone: "trap", hidden: true }));
  return els;
};
const TEMPLATE = ["SYSTEM:", "Answer using the supplied context.", "If evidence is insufficient, say so.", "Do not invent facts or citations.", "Cite source identifiers for factual claims.", "CONTEXT:", "[Source A, page 4] ...", "[Source B, section 2] ...", "QUESTION: ..."];
const internEls = (hid) => [
  text("iq", "“Can I miss the final project evaluation because I am doing an internship?”", 500, 70, { w: 920 }),
  text("k1", "[A p.4] Final evaluation attendance is mandatory.", 500, 160, { tone: "muted", ...(hid ? H : {}) }),
  text("k2", "[A p.5] Rescheduling needs written approval from the coordinator.", 500, 215, { tone: "muted", ...(hid ? H : {}) }),
  text("a1", "Attendance is mandatory [A, p.4].", 500, 320, hid ? H : {}),
  text("a2", "Rescheduling needs written approval from the coordinator [A, p.5].", 500, 375, hid ? H : {}),
  text("a3", "The policy does not specify an internship exception.", 500, 450, { tone: "reason", ...(hid ? H : {}) }),
];
C("c08", "Context, the prompt and grounded answers",
  "Construct the context within the token budget, augment the prompt, and generate a grounded answer with citations that abstains when evidence is missing.",
  [
    S("c08-why", "why", "The prompt has a size limit",
      st(box("win", "the LLM reads at most 4,096 tokens", 500, 180, { w: 460 }),
        label("need", "instructions + question + chunks + room for the answer", 500, 290, H),
        label("bury", "too many chunks bury the useful one", 500, 400, { tone: "trap", hidden: true })),
      [
        R("The reranked chunks now go into the prompt. But an LLM can read only a limited number of tokens at once, here 4,096.", [mark("win")]),
        R("Into that space must fit the instructions, the question, the chunks, and ++room for the answer it will write++.", [unmark("win"), appear("need")]),
        R("And more is not always better: ==too many chunks bury the useful one== among the noise. So we must choose carefully.", [appear("bury")]),
      ], { source: `${NOTES} p. 12 §4.4 Step 3, p. 13 §4.8` }),
    S("c08-build1", "build", "Pick and label the chunks",
      st(code("p1", "[A p.4] attendance is mandatory", 500, 130), code("p2", "[A p.5] rescheduling: written approval", 500, 210),
        code("p3", "[A p.5] …rescheduling: written approval", 500, 290), code("p4", "[FAQ] exam timetable", 500, 370),
        label("lbl", "source label from the metadata", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Start from the reranked list, best first. Each chunk arrives with its source label from the metadata: [A p.4] means document A, page 4.", [appear("lbl"), mark("p1")]),
        R("Chunks 2 and 3 are almost the same text; the overlap at a cut made them. ++Keep one: a duplicate wastes space and adds nothing.++", [unmark("p1"), tone("trap", "p3")]),
        R("Keep the source label beside each chunk's text, so the answer can cite exactly where each fact came from. Then add chunks, best first, until the space runs out.", [hide("p3")]),
      ], { source: `${NOTES} p. 12 §4.4 Step 3` }),
    S("c08-build2", "build", "How many chunks fit in 4,096 tokens?",
      st(barEls(),
        label("lt", "prompt + question", 150, 150, H), label("lc", "chunks: 9 × 350 = 3,150", 500, 150, H), label("la", "answer reserve", 886, 150, H),
        label("l10", "a 10th chunk: 3,500 > 3,296 ✗", 640, 400, { tone: "trap", hidden: true }),
        code("calc1", "4096 − 300 − 500 = 3296", 500, 475, H), code("calc2", "3296 ÷ 350 = 9.42 → 9", 500, 545, H)),
      [
        R("Draw the 4,096 tokens as one bar. The instructions and question take 300 tokens, and 500 are kept free for the answer.", [appear("tpl", "res", "lt", "la")]),
        R("What is left for chunks: 4,096 − 300 − 500 = 3,296 tokens. Each chunk here is 350 tokens long.", [appear("calc1")]),
        R("Add chunks one by one. Nine use 9 × 350 = 3,150 tokens and fit; 3,296 ÷ 350 = 9.42.", [appear(range(1, 9).map((i) => "ck" + i), "lc", "calc2")]),
        R("A tenth chunk would bring the total to 3,500, more than the 3,296 available. ==It would overflow==, so the answer is 9.", [appear("ck10", "l10")]),
      ], { source: `${SP} Section A Q36` }),
    S("c08-build3", "build", "Write the prompt",
      st(TEMPLATE.map((t, i) => code("tl" + i, t, 500, 60 + 58 * i, { hidden: true, ...(i === 0 || i === 5 || i === 8 ? { tone: "muted" } : {}) }))),
      [
        R("Now write the prompt. Your teacher's template starts with four rules for the model: answer from the context, admit missing evidence, never invent facts or sources, and cite sources.", [appear(range(0, 4).map((i) => "tl" + i))]),
        R("Next comes the context: the chosen chunks, each with its source label, like [Source A, page 4].", [appear("tl5", "tl6", "tl7")]),
        R("The student's question comes last. ++Each rule keeps the answer tied to the pasted chunks.++", [appear("tl8")]),
      ], { source: `${NOTES} p. 12 §4.4 Step 4` }),
    S("c08-build4", "build", "The internship question, answered properly",
      st(internEls(true)),
      [
        R("Back to the internship question. Reranking put the official policy pages first, and they fill the context.", [appear("k1", "k2")]),
        R("The answer uses only those pages, and names them: attendance is mandatory [A, p.4]; rescheduling needs written approval from the coordinator [A, p.5].", [appear("a1", "a2")]),
        R("No page mentions internships. So ++the answer says the policy does not specify an internship exception++, instead of inventing one.", [appear("a3")]),
      ], { source: `${NOTES} pp. 12–13 §4.6` }),
    S("c08-name1", "name", "Name it: context window, budget, augmentation",
      st(code("n1", "context window = 4,096", 500, 130, H), code("n2", "context budget = 4096 − 300 − 500 = 3296", 500, 210, H),
        code("n3", "chunks that fit = ⌊3296 ÷ 350⌋ = 9", 500, 290, H), label("n4", "⌊ ⌋ = round down", 500, 350, H)),
      [
        R("The most tokens a model can read at once is its **context window**. What remains for chunks after the template, question and answer reserve is the **context budget**.", [appear("n1", "n2")]),
        R("Choosing, de-duplicating and ordering chunks within that budget is **context construction**. Chunks that fit = ⌊budget ÷ chunk size⌋, where ⌊ ⌋ means round down.", [appear("n3", "n4")]),
        R("Pasting the chosen chunks into the template is **prompt augmentation**: the “augmented” in RAG."),
      ], { source: `${NOTES} p. 12 §4.4 Step 3; ${SP} A Q36` }),
    S("c08-name2", "name", "Name it: grounded generation",
      st(internEls(false)),
      [
        R("Answering only from the supplied context, with citations, is **grounded generation**. The answer stands on the evidence the way a building stands on its foundation.", [mark("a1", "a2")]),
        R("Saying “the context does not say” instead of guessing is to **abstain**. ++Abstaining when evidence is missing is correct behaviour, not a failure.++", [unmark("a1", "a2"), mark("a3")], "Jo likha hai wahi bolo; jo nahi likha, woh bhi bata do."),
      ], { source: `${NOTES} p. 12 §4.4 Step 4, §4.6` }),
    S("c08-watch", "watchout", "Watch out: two traps",
      st(code("t1", "3296 ÷ 350 = 9.42 → 10 ✗", 500, 140, { tone: "trap" }), label("t1l", "10 × 350 = 3,500 > 3,296: overflow", 500, 200),
        code("t2", "“Answer using the supplied context.”", 500, 330), label("t2l", "helps, but does not guarantee it", 500, 390, { tone: "trap", hidden: true })),
      [
        R("Trap one: !!rounding 9.42 up to 10!!. Ten chunks need 3,500 tokens and overflow the window. Always round down here.", [mark("t1")]),
        R("Trap two: trusting the rules alone. Your teacher: !!“A prompt instruction helps but does not guarantee grounded output.”!! You still check each claim against the evidence.", [unmark("t1"), appear("t2l")]),
      ], { source: `${NOTES} p. 12; ${SP} A Q36` }),
    S("c08-check", "check", "Check: a bigger window",
      st(code("n3", "chunks that fit = ⌊budget ÷ chunk size⌋", 500, 250)),
      [R("Subtract both fixed parts from the window first, then divide and round down.")],
      {
        check: {
          prompt: "A model has an 8,192-token context window. The template and question use 500 tokens, 1,000 are reserved for the answer, and each chunk has 400 tokens. How many chunks fit?",
          options: ["16", "17", "20"],
          answer: 0,
          why: "Budget = 8,192 − 500 − 1,000 = 6,692 tokens. 6,692 ÷ 400 = 16.73, rounded down to 16: sixteen chunks use 6,400 tokens. A seventeenth would need 6,800, which is more than 6,692.",
          wrong: {
            1: "16.73 was rounded up. 17 × 400 = 6,800 tokens overflow the 6,692-token budget.",
            2: "8,192 ÷ 400 = 20.48 forgets the template, the question and the answer reserve.",
          },
        },
        source: "new example (pattern of Sample Paper A Q36)",
      }),
    S("c08-exam", "exam", "Exam line: budget and grounding",
      st(code("n3", "⌊(4096 − 300 − 500) ÷ 350⌋ = 9", 500, 250)),
      [
        R("[[Chunks that fit = ⌊(window − template and question − answer reserve) ÷ chunk size⌋. Sample Paper A Q36: ⌊3,296 ÷ 350⌋ = 9.]]"),
        R("For grounded generation, write her four prompt rules, then the internship example: cite the supported claims, and ++say the policy does not specify an exception rather than invent one++."),
      ], { source: `${SP} A Q36; ${NOTES} p. 12` }),
  ]);

// =====================================================================
// c09 · Precision@k and Recall@k
// =====================================================================
const LIST = ["R", "N", "R", "N", "R"];
const TOTAL_REL = 4;
const fx = (v, d = 2) => v.toFixed(d);
const hitsAt = (list, k) => list.slice(0, k).filter((x) => x === "R").length;
const pkRows = LIST.map((r, i) => { const k = i + 1, h = hitsAt(LIST, k); return [String(k), r, String(h), `${h}/${k} = ${fx(h / k)}`, `${h}/${TOTAL_REL} = ${fx(h / TOTAL_REL)}`]; });
T("pk", ["result", "hits so far", "hits ÷ k", "hits ÷ 4"], pkRows, { corner: "k" });
T("pk2", ["result", "hits", "P@k", "R@k"], pkRows, { corner: "k" });
C("c09", "Precision@k and Recall@k",
  "Compute Precision@k and Recall@k on a ranked list and distinguish them.",
  [
    S("c09-why", "why", "Which stage failed?",
      st(["parse", "chunk", "retrieve", "rerank", "prompt", "LLM"].map((t, i) => box("st" + i, t, 95 + 162 * i, 200, { w: 140 })),
        ["parse", "chunk", "retrieve", "rerank", "prompt", "LLM"].map((t, i) => label("qm" + i, "?", 95 + 162 * i, 280, { tone: "look", hidden: true })),
        label("wr", "a wrong answer", 500, 380, { tone: "trap" })),
      [
        R("A RAG system gives a wrong answer. Which stage failed? The file may not have parsed, or a chunk may have split the evidence. Retrieval may have missed it, or reranking pushed it down. The prompt may have dropped it, or the LLM invented something.", [appear(range(0, 5).map((i) => "qm" + i))]),
        R("One overall score cannot tell these apart. ++So each stage gets its own measures.++ We start with retrieval: did the useful chunks come back, and near the top?", [mark("st2")]),
      ], { source: `${NOTES} p. 13 §4.7` }),
    S("c09-picture", "picture", "Picture fishing with a net",
      st(label("lake", "the lake holds 4 fish", 500, 120, { tone: "muted" }),
        ["fish", "boot", "fish", "boot", "fish"].map((t, i) => chip("n" + i, t, 200 + 150 * i, 230, { w: 110, tone: t === "fish" ? "reason" : "trap", hidden: true })),
        label("q1", "fish in the net ÷ things in the net = 3/5", 500, 360, H),
        label("q2", "fish in the net ÷ fish in the lake = 3/4", 500, 440, H)),
      [
        R("Picture fishing with a net. The lake holds 4 fish. You pull up 5 things: 3 fish and 2 old boots.", [appear(range(0, 4).map((i) => "n" + i))]),
        R("Question one: what share of your catch is fish? 3 out of 5. ++Boots in the net lower this share.++", [appear("q1")]),
        R("Question two: what share of all the lake's fish did you catch? 3 out of 4. ++Fish left in the lake lower this one.++", [appear("q2")], "Jaal mein kitna kaam ka, aur jheel ka kitna pakda."),
      ], { source: "Analogy from the block 11 notes" }),
    S("c09-build1", "build", "Mark each result",
      tb("pk", cellIds("pk")),
      [
        R("Now real numbers. A question has 4 useful chunks in the whole collection (the corpus); we call them relevant. The search returns its top 5, in order. Row k means the top k results."),
        R("Mark each result: R for relevant, N for not. Ours come back R, N, R, N, R.", [appear(cellIds("pk", { cols: ["result"] }))]),
        R("Count the R's in the top k, row by row: 1, 1, 2, 2, 3. These are the hits.", [appear(cellIds("pk", { cols: ["hits so far"] }))]),
      ], { source: "new example (block 11 notes, Example 3)" }),
    S("c09-build2", "build", "Two shares, cell by cell",
      tb("pk", cellIds("pk", { cols: ["hits ÷ k", "hits ÷ 4"] })),
      [
        R("Question one, the share of shown results that are useful: divide hits by k. Row 1: 1 ÷ 1 = 1.00. Row 2: 1 ÷ 2 = 0.50.", [appear("1:hits ÷ k"), appear("2:hits ÷ k")]),
        R("Rows 3 to 5 give 0.67, 0.50 and 0.60. ==This share rises and falls== as k grows.", [appear("3:hits ÷ k", "4:hits ÷ k", "5:hits ÷ k")]),
        R("Question two, the share of all 4 useful chunks we found: divide hits by 4. That gives 0.25, 0.25, 0.50, 0.50, 0.75. ++This share never goes down++: more results can only find more.", [appear(cellIds("pk", { cols: ["hits ÷ 4"] }))]),
      ], { source: "new example (block 11 notes, Example 3)" }),
    S("c09-name", "name", "Name it: Precision@k, Recall@k",
      tb("pk2", ["col:P@k", "col:R@k", ...cellIds("pk2", { cols: ["P@k", "R@k"] })]),
      [
        R("Hits ÷ k is **Precision@k**, read “precision at k”: of what we retrieved, how much is useful?", [appear("col:P@k", cellIds("pk2", { cols: ["P@k"] }))]),
        R("Hits ÷ all relevant is **Recall@k**: of everything useful, how much did we retrieve?", [appear("col:R@k", cellIds("pk2", { cols: ["R@k"] }))]),
        R("Row 5 is your teacher's own numerical: 3 relevant in the top 5, and 4 exist. Precision@5 = 3/5 = 0.60 and Recall@5 = 3/4 = 0.75.", [mark("5:P@k", "5:R@k")]),
      ], { source: `${NOTES} p. 13 §4.7; Part B Q4 and answer key p. 21` }),
    S("c09-watch", "watchout", "Watch out: the two denominators",
      st(code("w1", "Precision@k = hits ÷ k", 500, 120), code("w2", "Recall@k = hits ÷ all relevant", 500, 190),
        label("w3", "not ÷ k", 500, 250, { tone: "trap" }),
        code("e1", "2 relevant exist, both in the top 5", 500, 360, H), code("e2", "P@5 = 2/5 = 0.40   R@5 = 2/2 = 1.00", 500, 430, H)),
      [
        R("The classic slip: !!using k as the denominator for recall!!. Precision divides by k. Recall divides by all the relevant chunks in the collection, wherever they are.", [mark("w2")]),
        R("The two can tell different stories. If only 2 relevant chunks exist and both are in the top 5, Precision@5 = 2/5 = 0.40, but Recall@5 = 2/2 = 1.00.", [unmark("w2"), appear("e1", "e2")]),
      ], { source: "block 11 notes (trap list)" }),
    S("c09-check", "check", "Check: Sample Paper Q39",
      tb("pk2"),
      [R("Count the hits, then use k for one denominator and the total relevant for the other.")],
      {
        check: {
          prompt: "A retriever returns 5 chunks, of which 2 are relevant; 4 relevant chunks exist in the corpus. The values of Precision@5 and Recall@5 are:",
          options: ["Precision@5 = 0.4 and Recall@5 = 1.0", "Precision@5 = 0.2 and Recall@5 = 0.5", "Precision@5 = 0.5 and Recall@5 = 0.4", "Precision@5 = 0.4 and Recall@5 = 0.5"],
          answer: 3,
          why: "Precision@5 = relevant in the top 5 ÷ 5 = 2/5 = 0.4. Recall@5 = relevant in the top 5 ÷ all relevant = 2/4 = 0.5. Precision divides by k; recall divides by everything relevant that exists, here 4.",
          wrong: {
            0: "Recall 1.0 would mean all 4 relevant chunks were retrieved; only 2 were.",
            1: "0.2 divides by 10. Precision@5 divides the 2 hits by k = 5.",
            2: "The two values are swapped: 2/4 is recall and 2/5 is precision.",
          },
        },
        source: `${SP} Section A Q39`,
      }),
    S("c09-exam", "exam", "Exam line: Precision@k and Recall@k",
      tb("pk2"),
      [
        R("[[Precision@k = relevant in the top k ÷ k; Recall@k = relevant in the top k ÷ all relevant. Lecture Part B Q4: 0.60 and 0.75; Sample Paper A Q39: 0.4 and 0.5.]]"),
        R("For “distinguish Recall@k from Precision@k”, write one line each with its denominator, and add ++recall never falls as k grows, while precision can rise or fall++."),
      ], { source: `${NOTES} checkpoint p. 14, p. 21` }),
  ]);

// =====================================================================
// c10 · MRR
// =====================================================================
const MRRQ = [["Q1", "R N N N N"], ["Q2", "N N R N R"], ["Q3", "N R N N N"], ["Q4", "N N N N N"]];
const firstR = (s) => { const i = s.split(" ").indexOf("R"); return i < 0 ? null : i + 1; };
const f3 = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(3).replace(/0+$/, "").replace(/\.$/, ""));
const rrCell = (r) => (r === null ? "0" : r === 1 ? "1/1 = 1" : `1/${r} = ${f3(1 / r)}`);
T("mrr", ["top 5", "first R at", "1 ÷ rank"], MRRQ.map(([q, s]) => [q, s, firstR(s) === null ? "none" : String(firstR(s)), rrCell(firstR(s))]), { corner: "query" });
const rrs = MRRQ.map(([, s]) => (firstR(s) === null ? 0 : 1 / firstR(s)));
const mrr3 = (rrs[0] + rrs[1] + rrs[2]) / 3, mrr4 = (rrs[0] + rrs[1] + rrs[2] + rrs[3]) / 4;
C("c10", "MRR",
  "Compute reciprocal rank and MRR over several queries; MRR suits reranking.",
  [
    S("c10-why", "why", "Order matters",
      st(code("l1", "list 1:  R N N N N", 360, 170), label("p1", "P@5 = 1/5 = 0.20", 760, 170, H),
        code("l2", "list 2:  N N N N R", 360, 260), label("p2", "P@5 = 1/5 = 0.20", 760, 260, H),
        label("same", "same score, but list 1 is clearly better", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Two searches each return 5 results with one relevant chunk. In list 1 it sits at rank 1; in list 2, at rank 5."),
        R("Both have Precision@5 = 1/5 = 0.20. ++Precision ignores the order++ inside the top k.", [appear("p1", "p2")]),
        R("But list 1 is clearly better: the student, or the LLM, meets the useful chunk first. We need a score that rewards an early first hit.", [appear("same"), mark("l1")]),
      ], { source: `${NOTES} p. 13 §4.7` }),
    S("c10-build1", "build", "Score the first hit",
      tb("mrr", ["Q4", ...cellIds("mrr", { cols: ["first R at", "1 ÷ rank"] }), "Q4:top 5"]),
      [
        R("Three questions, each with its own top 5. For each one, find the first R. Q1: it is at rank 1, so the score is 1 ÷ 1 = 1.", [appear("Q1:first R at", "Q1:1 ÷ rank")]),
        R("Q2: the first R is at rank 3, so 1 ÷ 3 = 0.333. ==The R at rank 5 is ignored==: only the first hit counts.", [appear("Q2:first R at", "Q2:1 ÷ rank")]),
        R("Q3: the first R is at rank 2, so 1 ÷ 2 = 0.5. A hit at rank 1 earns the full 1; lower hits earn less and less.", [appear("Q3:first R at", "Q3:1 ÷ rank")]),
      ], { source: "new example (block 11 notes, Example 4)" }),
    S("c10-build2", "build", "Average over the questions",
      tb("mrr", ["Q4", ...cellIds("mrr", { rows: ["Q4"] })], { reason: "average = ?" }),
      [
        R("Average the three scores: (1 + 0.333 + 0.5) ÷ 3 = 1.833 ÷ 3 = 0.611.", [set("reason", `(1 + 0.333 + 0.5) ÷ 3 = ${f3(mrr3)}`)]),
        R("Now add Q4, whose top 5 holds no relevant chunk at all. ++It scores 0, and it still counts.++", [appear("Q4", cellIds("mrr", { rows: ["Q4"] }))]),
        R("(1 + 0.333 + 0.5 + 0) ÷ 4 = 0.458. A question the search fails on pulls the average down, as it should.", [set("reason", `(1 + 0.333 + 0.5 + 0) ÷ 4 = ${f3(mrr4)}`)]),
      ], { source: "new example (block 11 notes, Example 4)" }),
    S("c10-name", "name", "Name it: reciprocal rank, MRR",
      st(code("n1", "RR = 1 ÷ rank of the first relevant result", 500, 130, H), code("n2", "MRR = average of RR over all queries", 500, 210, H),
        label("ex", "reranker: first hits at 3 and 4 → 1 and 2", 500, 320, H), code("ex2", "MRR 0.292 → 0.75", 500, 385, { tone: "reason", hidden: true })),
      [
        R("1 ÷ (rank of the first relevant result) is the **reciprocal rank**, RR. “Reciprocal” means one over.", [appear("n1")]),
        R("The average of RR over all queries is **MRR**, mean reciprocal rank. It measures how soon the first useful chunk appears.", [appear("n2")]),
        R("So it suits reranking. A reranker that lifts the first hits from ranks 3 and 4 to 1 and 2 raises MRR from 0.292 to 0.75.", [appear("ex", "ex2")], "Pehla sahi jawab jitna upar, utna accha."),
      ], { source: `${NOTES} p. 13 §4.7` }),
    S("c10-watch", "watchout", "Watch out: two MRR slips",
      st(code("x1", "✗ add 1 ÷ rank for every R", 500, 130, { tone: "trap" }), code("y1", "✓ only the first R per query", 500, 200, { tone: "reason" }),
        code("x2", "✗ skip a query with no R", 500, 330, { tone: "trap", hidden: true }), code("y2", "✓ count it as 0", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Two slips cost marks. First, !!MRR uses only the first relevant result!! of each query; the later R's add nothing.", [mark("y1")]),
        R("Second, !!a query with no relevant result is not skipped!!. Its RR is 0, and it still counts in the average.", [unmark("y1"), appear("x2", "y2")]),
      ], { source: "block 11 notes (trap list)" }),
    S("c10-check", "check", "Check: three first hits",
      st(code("n1", "RR = 1 ÷ rank of the first relevant result", 500, 200), code("n2", "MRR = average of RR over all queries", 500, 280)),
      [R("Turn each rank into its reciprocal first, then average.")],
      {
        check: {
          prompt: "Three queries have their first relevant result at ranks 2, 4 and 1. What is the MRR?",
          options: ["0.583", "0.429", "1.750"],
          answer: 0,
          why: "The reciprocal ranks are 1/2 = 0.5, 1/4 = 0.25 and 1/1 = 1. MRR = (0.5 + 0.25 + 1) ÷ 3 = 1.75 ÷ 3 = 0.583. Average the reciprocals, not the ranks.",
          wrong: {
            1: "0.429 is 1 ÷ (average rank 7/3): it averages the ranks first. MRR averages the reciprocals.",
            2: "1.75 is the sum of the three RR values. Divide it by the 3 queries.",
          },
        },
        source: "new example (block 11 notes, Practice Q4)",
      }),
    S("c10-exam", "exam", "Exam line: MRR",
      tb("mrr", [], { reason: `(1 + 0.333 + 0.5 + 0) ÷ 4 = ${f3(mrr4)}` }),
      [
        R("[[RR = 1 ÷ rank of the first relevant result (0 if there is none); MRR = the mean of RR over all queries.]]"),
        R("Lay it out as a table: query | first relevant rank | RR, then the average. ++Show each reciprocal before averaging++; the marks are in the steps."),
      ], { source: `${NOTES} p. 13 §4.7` }),
  ]);

// =====================================================================
// c11 · nDCG
// =====================================================================
const GR = [3, 2, 3, 0, 1];
const disc = (i) => Math.log2(i + 2); // rank i+1 → log2(rank + 1)
const d3 = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(3));
const IDEAL = [...GR].sort((a, b) => b - a);
const dcgOf = (g) => g.reduce((s, r, i) => s + r / disc(i), 0);
const DCG = dcgOf(GR), IDCG = dcgOf(IDEAL);
T("dcg", ["grade", "log₂(i+1)", "grade ÷ log₂(i+1)"], [
  ...GR.map((g, i) => [String(i + 1), String(g), d3(disc(i)), d3(g / disc(i))]),
  ["Σ", "", "", DCG.toFixed(3)],
], { corner: "rank i" });
T("idcg", ["best grade", "log₂(i+1)", "best ÷ log₂(i+1)"], [
  ...IDEAL.map((g, i) => [String(i + 1), String(g), d3(disc(i)), d3(g / disc(i))]),
  ["Σ", "", "", IDCG.toFixed(3)],
], { corner: "rank i" });
C("c11", "nDCG",
  "Compute DCG, IDCG and nDCG on a ranked list with graded relevance, using log₂(i + 1) discounts.",
  [
    S("c11-why", "why", "Every position, and how useful",
      st(GR.map((g, i) => label("rk" + i, "rank " + (i + 1), 200 + 150 * i, 220, { tone: "muted" })),
        GR.map((g, i) => chip("g" + i, String(g), 200 + 150 * i, 290, H)),
        label("scale", "0 useless · 1 partly · 2 good · 3 perfect", 500, 400, H)),
      [
        R("Precision ignores order, and MRR looks only at the first hit. Neither notices whether the second, third or fifth results are any good."),
        R("Also, useful is not just yes or no. One chunk answers the question perfectly; another only partly. ++We want a score that uses every position and these levels of usefulness.++", [appear(range(0, 4).map((i) => "g" + i), "scale")]),
      ], { source: `${NOTES} p. 13 §4.7` }),
    S("c11-build1", "build", "Points that shrink with rank",
      tb("dcg", cellIds("dcg")),
      [
        R("Grade each result: 0 useless, 1 partly useful, 2 good, 3 perfect. Our top 5 get 3, 2, 3, 0, 1.", [appear(cellIds("dcg", { cols: ["grade"], rows: ["1", "2", "3", "4", "5"] }))]),
        R("Lower results are worth less, because readers may never reach them. So divide each grade by log₂(rank + 1), the power of 2 that gives rank + 1: 1, 1.585, 2, 2.322 and 2.585.", [appear(cellIds("dcg", { cols: ["log₂(i+1)"], rows: ["1", "2", "3", "4", "5"] }))]),
        R("Divide row by row: 3, 1.262, 1.5, 0 and 0.387.", [appear(cellIds("dcg", { cols: ["grade ÷ log₂(i+1)"], rows: ["1", "2", "3", "4", "5"] }))]),
        R("Add the column: 3 + 1.262 + 1.5 + 0 + 0.387 = 6.149. ++Every result counts, but higher ones count more.++", [appear(cellIds("dcg", { rows: ["Σ"] })), mark("Σ:grade ÷ log₂(i+1)")]),
      ], { source: "new example (block 11 notes, Example 5)" }),
    S("c11-build2", "build", "The best possible order",
      tb("idcg", cellIds("idcg"), { reason: "ours ÷ best = ?" }),
      [
        R("Is 6.149 good? Compare it with the best possible order: all the relevant chunks in the collection, sorted highest first. Here that is 3, 3, 2, 1, 0.", [appear(cellIds("idcg", { cols: ["best grade"], rows: ["1", "2", "3", "4", "5"] }))]),
        R("Same discounts, same division: 3, 1.893, 1, 0.431, 0. The best possible total is 6.323.", [appear(cellIds("idcg", { cols: ["log₂(i+1)", "best ÷ log₂(i+1)"], rows: ["1", "2", "3", "4", "5"] }), cellIds("idcg", { rows: ["Σ"] }))]),
        R("Ours ÷ best = 6.149 ÷ 6.323 = 0.972. ++A perfect order would score 1.++ Ours is close: only the 2 at rank 2 and the 3 at rank 3 are swapped.", [set("reason", `ours ÷ best = ${DCG.toFixed(3)} ÷ ${IDCG.toFixed(3)} = ${(DCG / IDCG).toFixed(3)}`)]),
      ], { source: "new example (block 11 notes, Example 5)" }),
    S("c11-name", "name", "Name it: graded relevance, DCG, IDCG, nDCG",
      st(code("n1", "DCG@k = Σ relᵢ ÷ log₂(i + 1)", 500, 130, H), code("n2", "IDCG@k = DCG of the ideal order", 500, 210, H),
        code("n3", "nDCG@k = DCG@k ÷ IDCG@k", 500, 290, H), code("n4", "6.149 ÷ 6.323 = 0.972", 500, 370, { tone: "reason", hidden: true }),
        label("n5", "some books use gain 2^rel − 1: say which you use", 500, 460, { tone: "muted", hidden: true })),
      [
        R("The 0–3 grades are **graded relevance** labels; relᵢ is the grade at rank i. The rank-discounted total, Σ meaning “add them all up”, is **DCG**, discounted cumulative gain.", [appear("n1")]),
        R("The DCG of the ideal order is **IDCG**. Dividing gives **nDCG**, normalised DCG. It is always between 0 and 1, so different queries can be compared.", [appear("n2", "n3", "n4")]),
        R("Some books use 2^rel − 1 as the gain instead of rel. Say which you use; with 0/1 grades the two agree.", [appear("n5")], "Upar wale ko poore marks, neeche walon ko kam."),
      ], { source: `${NOTES} p. 13 §4.7; block 11 notes` }),
    S("c11-watch", "watchout", "Watch out: the ideal uses every relevant chunk",
      st(code("l", "R N R N R · 4 relevant exist", 500, 90), code("d", "DCG = 1 + 0.5 + 0.387 = 1.887", 500, 165),
        code("bad", "ideal from retrieved: R R R N N → 2.131", 500, 260, { tone: "trap", hidden: true }), label("badl", "1.887 ÷ 2.131 = 0.885 ✗", 500, 320, { tone: "trap", hidden: true }),
        code("good", "ideal from all 4: R R R R N → 2.562", 500, 420, { tone: "reason", hidden: true }), label("goodl", "1.887 ÷ 2.562 = 0.737 ✓", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Yes-or-no grades work too: R = 1, N = 0. For R N R N R, DCG = 1 + 0.5 + 0.387 = 1.887, and 4 relevant chunks exist in the collection.", [mark("l")]),
        R("The trap: !!building the ideal order from only the 3 retrieved R's!! gives 0.885, which is too generous. ++The ideal uses all 4++, so nDCG = 1.887 ÷ 2.562 = 0.737.", [unmark("l"), appear("bad", "badl", "good", "goodl")]),
      ], { source: "block 11 notes (Example 5, binary version; trap list)" }),
    S("c11-check", "check", "Check: a short nDCG",
      st(code("n1", "DCG@k = Σ relᵢ ÷ log₂(i + 1)", 500, 200), code("n3", "nDCG@k = DCG@k ÷ IDCG@k", 500, 280)),
      [R("Work out DCG, then put both relevant chunks first for the ideal, then divide.")],
      {
        check: {
          prompt: "Yes-or-no grades for the top 3 are 0, 1, 1, and exactly 2 relevant chunks exist. What is nDCG@3? (log₂ 2 = 1, log₂ 3 = 1.585, log₂ 4 = 2)",
          options: ["0.693", "1.131", "1.000"],
          answer: 0,
          why: "DCG = 0 ÷ 1 + 1 ÷ 1.585 + 1 ÷ 2 = 0.631 + 0.5 = 1.131. The ideal order is 1, 1, 0, so IDCG = 1 + 0.631 = 1.631. nDCG@3 = 1.131 ÷ 1.631 = 0.693.",
          wrong: {
            1: "1.131 is the DCG. Divide it by the ideal DCG, 1.631, to normalise.",
            2: "1.000 needs both relevant chunks at ranks 1 and 2; here rank 1 is useless.",
          },
        },
        source: "new example",
      }),
    S("c11-exam", "exam", "Exam line: nDCG",
      tb("dcg"),
      [
        R("[[nDCG: draw rank | rel | log₂(i+1) | rel ÷ log₂(i+1); the sum is DCG; sort all relevant grades for IDCG; nDCG = DCG ÷ IDCG.]]"),
        R("Write the discounts you used and keep three decimals. Your teacher's line: nDCG ++“rewards relevant items near the top and supports graded relevance labels”++."),
      ], { source: `${NOTES} p. 13 §4.7` }),
  ]);

// =====================================================================
// c12 · Generation metrics
// =====================================================================
const CTX = ["policy: attendance", "policy: rescheduling", "hostel fee notice", "hostel fee table"];
const CLAIMS = ["attendance is mandatory", "needs written approval", "from the coordinator", "interns are exempt"];
const SUPPORTED = [true, true, true, false];
const ONTOPIC = [true, true, false, false];
const claimStage = (shown) => st(
  label("kh", "retrieved chunks", 200, 70, { tone: "muted" }), CTX.map((t, i) => chip("k" + i, t, 200, 140 + 90 * i, { w: 388 })),
  label("ch", "answer, split into claims", 650, 70, { tone: "muted" }), CLAIMS.map((t, i) => chip("c" + i, t, 650, 140 + 90 * i, { w: 442, ...(shown ? {} : H) })),
  SUPPORTED.map((ok, i) => label("v" + i, ok ? "✓" : "✗", 930, 140 + 90 * i, { tone: ok ? "reason" : "trap", ...(shown ? {} : H) })),
  label("f", "supported ÷ claims = 3/4 = 0.75", 500, 515, shown ? {} : H),
  label("f2", "on-topic chunks ÷ retrieved = 2/4 = 0.50", 500, 572, H),
);
T("stages", ["Diagnostic question", "Measures"], [
  ["Indexing", "right documents\nparsed and indexed?", "coverage, parse errors,\nmetadata checks"],
  ["Retrieval", "relevant evidence\nin the candidates?", "Recall@k, Precision@k,\nMRR, nDCG"],
  ["Reranking", "useful passages\nmoved up?", "MRR, nDCG,\npairwise relevance"],
  ["Generation", "answer correct\nand supported?", "correctness, faithfulness,\ncitation precision"],
  ["System", "useful and\nefficient?", "latency, cost, abstention,\nuser feedback"],
]);
C("c12", "Faithfulness, answer and context relevance",
  "Define and compute faithfulness, answer relevance and context relevance; evaluate every stage of a RAG system.",
  [
    S("c12-why", "why", "Right chunks, wrong answer",
      st(chip("ok", "retrieval: perfect ✓", 500, 170, { tone: "reason" }), chip("bad", "answer: adds an invented exemption ✗", 500, 280, { tone: "trap", hidden: true }),
        label("q", "which retrieval score catches this?", 500, 400, H)),
      [
        R("Suppose retrieval was perfect: every relevant chunk came back, at the top. Precision, recall, MRR and nDCG all look great."),
        R("Yet the answer adds an internship exemption that no chunk mentions. ==None of the retrieval scores can see this.==", [appear("bad")]),
        R("Retrieval scores judge the chunks, not the answer. So the answer itself needs its own measures, and that is this concept.", [appear("q")]),
      ], { source: `${NOTES} p. 13 §4.7` }),
    S("c12-build1", "build", "Check each claim against the chunks",
      claimStage(false),
      [
        R("The answer: “Attendance is mandatory; rescheduling needs written approval from the coordinator; internship students are automatically exempt.” Split it into single facts, called claims: here 4.", [appear("c0", "c1", "c2", "c3")]),
        R("Check each claim against the retrieved chunks. Mandatory: ✓. Written approval: ✓. From the coordinator: ✓.", [appear("v0", "v1", "v2")]),
        R("Automatically exempt: ✗, because no chunk says so. ==3 of the 4 claims are supported==: 3/4 = 0.75.", [appear("v3", "f"), tone("trap", "c3")]),
      ], { source: `${NOTES} p. 16 §5.8 (adapted); block 11 notes Example 6` }),
    S("c12-build2", "build", "Was the retrieved context on topic?",
      claimStage(true),
      [
        R("Now judge the retrieved chunks themselves. Two are about final-project attendance and rescheduling. Two are about hostel fees, which the question never asked about.", [tone("trap", "k2", "k3")]),
        R("On-topic share: 2 of 4 chunks, so 0.50. ++Noise like this makes the model dig, and invites claims the evidence does not support++, like that exemption.", [appear("f2")]),
      ], { source: "block 11 notes Example 6" }),
    S("c12-build3", "build", "Did it answer the question asked?",
      st(text("qq", "Q: Can I miss the final project evaluation for an internship?", 500, 90, { w: 900 }),
        text("aa", "A: Attendance is mandatory; no internship exception is stated.", 500, 200, H), label("av", "addresses the question ✓", 500, 255, { tone: "reason", hidden: true }),
        text("ab", "B: The university was founded in 1965 and has 40 departments.", 500, 360, H), label("bv", "true, but answers a different question ✗", 500, 415, { tone: "trap", hidden: true })),
      [
        R("One more question: does the answer address what was asked? Answer A does: it speaks directly to missing the evaluation.", [appear("aa", "av")]),
        R("Answer B may be completely true, and even supported by some document. ==It is still useless here==, because it answers a question nobody asked.", [appear("ab", "bv")]),
        R("One automatic way to score this: let an LLM write the questions an answer would fit, then compare them with the real question by cosine similarity."),
      ], { source: `${NOTES} p. 13 §4.7; RAGAS (notes' references)` }),
    S("c12-name1", "name", "Name it: faithfulness, answer relevance, context relevance",
      st(code("n1", "faithfulness = supported claims ÷ all claims", 500, 120, H),
        code("n2", "answer relevance: does it address the question?", 500, 200, H),
        code("n3", "context relevance = relevant chunks ÷ retrieved", 500, 280, H),
        label("n4", "also: correctness · citation precision · completeness", 500, 380, H)),
      [
        R("Supported claims ÷ all claims is **faithfulness**: did the answer stick to its context? Ours scored 0.75.", [appear("n1")]),
        R("Whether the answer addresses the question asked is **answer relevance**. The on-topic share of the retrieved context is **context relevance**; ours was 0.50.", [appear("n2", "n3")]),
        R("Your teacher adds three more: correctness (matches a trusted reference), citation precision (each citation supports its claim) and completeness (covers what is needed, without padding).", [appear("n4")], "Faithful matlab context se chipka hua; sach hona alag baat hai."),
      ], { source: `${NOTES} p. 13 §4.7` }),
    S("c12-name2", "name", "Name it: a measure for every stage",
      tb("stages", cellIds("stages")),
      [
        R("Your teacher's table puts it all together, with one diagnostic question per stage. Indexing: were the right documents parsed and indexed? Retrieval: did relevant evidence come back?", [appear(cellIds("stages", { rows: ["Indexing", "Retrieval"] }))]),
        R("Reranking: did useful passages move up? Generation: is the answer correct and supported by the evidence?", [appear(cellIds("stages", { rows: ["Reranking", "Generation"] }))]),
        R("System: is it useful and efficient? Here you measure latency, cost, how often it abstains, and user feedback.", [appear(cellIds("stages", { rows: ["System"] }))]),
      ], { source: `${NOTES} p. 13 §4.7 (table)` }),
    S("c12-watch", "watchout", "Watch out: faithful is not the same as true",
      st(text("e1", "Source: “The Eiffel Tower is in Rome.”", 500, 100), text("e2", "Answer: “It is in Rome.”", 500, 160),
        label("e3", "faithful ✓ (matches the source)", 290, 230, { tone: "reason" }), label("e4", "factual ✗ (it is in Paris)", 720, 230, { tone: "trap" }),
        code("r1", "Recall@k: was the evidence found?", 500, 370, H), code("r2", "faithfulness: did the answer stick to it?", 500, 440, H)),
      [
        R("!!Faithful does not mean true.!! If a source wrongly says the Eiffel Tower is in Rome and the answer repeats it, the answer is faithful to the source but not factual.", [mark("e3", "e4")]),
        R("And do not mix up recall with faithfulness. Recall@k asks whether the evidence was found. Faithfulness asks whether the answer stuck to the evidence it was given.", [unmark("e3", "e4"), appear("r1", "r2")]),
      ], { source: `${SP} A Q42; ${NOTES} p. 21 Part A Q8` }),
    S("c12-check", "check", "Check: high recall, low faithfulness",
      tb("stages"),
      [R("One score says the evidence was found. The other says what the answer did with it.")],
      {
        check: {
          prompt: "A RAG system scores Recall@5 = 1.0, but its faithfulness is only 0.5. Which stage should you fix first?",
          options: ["Retrieval: raise k so that more chunks come back", "Generation: grounded prompt, citations, claim checks", "Chunking: make every chunk smaller and re-embed"],
          answer: 1,
          why: "Recall@5 = 1.0 means every relevant chunk was already found. Faithfulness 0.5 means half the claims are not supported by those chunks: the model went beyond its evidence. That is a generation problem, so tighten the grounded prompt, require citations and verify claims.",
          wrong: {
            0: "Recall is already perfect; a bigger k only adds noise to a context that already holds the evidence.",
            2: "The evidence was found in full. Re-cutting the chunks does not stop the model adding claims.",
          },
        },
        source: `${NOTES} p. 21 Part A Q8`,
      }),
    S("c12-exam", "exam", "Exam line: generation metrics",
      tb("stages"),
      [
        R("[[Faithfulness = supported claims ÷ all claims; answer relevance = does the answer address the question; context relevance = the relevant share of the retrieved context.]]"),
        R("For a design question, list ++at least five metrics across the stages++, for example Recall@5, MRR, nDCG, faithfulness, answer relevance, citation precision and latency."),
      ], { source: `${NOTES} p. 13, p. 21 Part C` }),
  ]);

// =====================================================================
// c13 · Failures, diagnosis and advanced RAG
// =====================================================================
T("diag", ["Symptom", "Stage", "Fix"], [
  ["(i)", "cites an outdated\npolicy", "indexing: old\nversion kept", "re-ingest on update;\nprefer the newest date"],
  ["(ii)", "paraphrases never\nretrieved", "retrieval", "dense or hybrid search;\nquery rewriting"],
  ["(iii)", "adds unsupported\ndetails", "generation", "grounded prompt;\nverify claims"],
  ["(iv)", "cut off: prompt\ntoo long", "context\nconstruction", "compute the budget;\nfewer, better chunks"],
]);
const FAILS = [
  "bad parsing: tables or scans garbled",
  "bad chunking: evidence split at a cut",
  "retrieval miss: relevant chunk not in the top-k",
  "context overload: too many chunks bury the evidence",
  "stale index: updates never re-ingested",
  "permission leak: retrieval ignores access rules",
  "unsupported synthesis: a conclusion the evidence does not justify",
];
const ADV = [
  ["short query, unlike any document", "write a fake answer; search with it"],
  ["small chunks match but lack context", "search small; hand over the parent section"],
  ["needs one fact to find another", "search, read, search again"],
  ["weak or wrong chunks come back", "grade them; search again or abstain"],
];
C("c13", "Failures, diagnosis and advanced RAG",
  "Diagnose RAG failures by stage (symptom | stage | fix) and explain advanced RAG techniques that fix a weak stage.",
  [
    S("c13-why", "why", "The assistant gave a wrong answer",
      st(text("s", "“The assistant gave a wrong answer.”", 500, 200, { tone: "trap" }),
        label("adv", "debug the pipeline before changing the model", 500, 320, { tone: "reason", hidden: true }),
        label("ex", "Sample Paper B16(b): four symptoms → stage + fix", 500, 430, { tone: "exam", hidden: true })),
      [
        R("A user complains: “The assistant gave a wrong answer.” Your teacher's advice is to ++debug the pipeline before changing the model.++", [appear("adv")]),
        R("The exam asks the same thing: given a symptom, name the stage that failed and give a fix. Sample Paper Section B Q16 gives four symptoms to diagnose.", [appear("ex")]),
      ], { source: `${NOTES} p. 18; ${SP} B16(b)` }),
    S("c13-build1", "build", "Ask two questions, in order",
      st(box("t0", "weak or wrong answer", 500, 70, { w: 320 }), box("t1", "Was the evidence retrieved?", 500, 170, { w: 380, hidden: true }),
        label("no1", "no", 330, 220, H), box("f1", "fix: parse, chunk, query, search", 250, 270, { w: 420, hidden: true }),
        label("yes1", "yes", 680, 220, H), box("t2", "Was the answer supported?", 750, 270, { w: 380, hidden: true }),
        label("no2", "no", 600, 335, H), box("f2", "fix: context, prompt, generation", 520, 390, { w: 430, hidden: true }),
        label("yes2", "yes, badly phrased", 880, 440, H), box("f3", "tune the format (SFT)", 750, 500, { w: 360, hidden: true })),
      [
        R("Ask two questions, in order. First: was the evidence retrieved? Look at the chunks that actually reached the prompt.", [appear("t1"), arrow("t0", "t1")]),
        R("If not, the fault is before the LLM: parsing, chunking, the query or the search. ++Fix those; changing the LLM cannot fetch a missing page.++", [appear("no1", "f1"), arrow("t1", "f1")]),
        R("If yes, ask: was the answer supported by it? If not, fix context construction, the prompt or generation. If it was supported but badly phrased, supervised fine-tuning (SFT) on the response format may help.", [appear("yes1", "t2", "no2", "f2", "yes2", "f3"), arrow("t1", "t2"), arrow("t2", "f2"), arrow("t2", "f3")]),
      ], { source: `${NOTES} p. 18 (debugging flow)` }),
    S("c13-build2", "build", "Four symptoms from the sample paper",
      tb("diag", cellIds("diag")),
      [
        R("Symptom (i): the answer is right but cites an outdated policy. The new version was never loaded, or the old one never removed. Reload on every update and prefer the newest date.", [appear(cellIds("diag", { rows: ["(i)"] }))]),
        R("(ii) The policy exists, but paraphrased questions never find it: retrieval. Use dense or hybrid search and query rewriting.", [appear(cellIds("diag", { rows: ["(ii)"] }))]),
        R("(iii) The context is right but the answer adds details: generation. Tighten the grounded prompt and verify claims.", [appear(cellIds("diag", { rows: ["(iii)"] }))]),
        R("(iv) Answers are cut off because the prompt is too long: context construction. Compute the budget and send fewer, better chunks.", [appear(cellIds("diag", { rows: ["(iv)"] }))]),
      ], { source: `${SP} Section B Q16(b)` }),
    S("c13-build3", "build", "Upgrades for a weak stage",
      st(ADV.map(([p], i) => label("p" + i, p, 230, 130 + 110 * i, H)), ADV.map(([, u], i) => text("u" + i, u, 700, 130 + 110 * i, { tone: "reason", hidden: true }))),
      [
        R("A short question looks nothing like a policy page. So let the LLM write a fake answer first and search with that, because fake answers look like real pages.", [appear("p0", "u0"), arrow("p0", "u0")]),
        R("Small chunks match precisely but lack context. So search with small chunks, then hand the LLM the larger section each one came from.", [appear("p1", "u1"), arrow("p1", "u1")]),
        R("Some questions need one fact to find another. So search, read, write a follow-up query, and search again.", [appear("p2", "u2"), arrow("p2", "u2")]),
        R("If the chunks look weak, grade them first, then search again or abstain.", [appear("p3", "u3"), arrow("p3", "u3")]),
      ], { source: "block 11 notes, Advanced RAG table (standard practice beyond the lecture notes)" }),
    S("c13-name1", "name", "Name it: the seven failures",
      st(FAILS.map((t, i) => text("fl" + i, t, 500, 70 + 72 * i, { w: 800, hidden: true }))),
      [
        R("Your teacher lists seven failures. Two you met early: bad parsing and bad chunking. A relevant chunk missing from the top-k is a **retrieval miss**. Too many chunks burying the evidence is **context overload**.", [appear("fl0", "fl1", "fl2", "fl3")]),
        R("An index not updated after a source changed is a **stale index**. Retrieval that ignores access rules causes a **permission leak**.", [appear("fl4", "fl5")]),
        R("The model combining facts into a conclusion the evidence does not justify is **unsupported synthesis**.", [appear("fl6")], "Pehle dekho kaha toota, phir jodo."),
      ], { source: `${NOTES} p. 13 §4.8` }),
    S("c13-name2", "name", "Name it: two kinds of failure, three upgrades",
      st(text("rf", "retrieval failure: the right chunk never reached the prompt", 500, 90, { w: 800, hidden: true }),
        text("gf", "generation failure: it was there; the answer went beyond it", 500, 160, { w: 800, hidden: true }),
        text("a1", "HyDE: search with a fake answer", 500, 290, H), text("a2", "small-to-big: search small, give the parent", 500, 360, H),
        text("a3", "multi-hop: search, read, search again", 500, 430, H)),
      [
        R("When the right chunk never reached the prompt, it is a **retrieval failure**. When it was there but the answer ignored, contradicted or went beyond it, it is a **generation failure**.", [appear("rf", "gf")]),
        R("The fake-answer search is **HyDE**, hypothetical document embeddings. Searching small and handing over the parent is **small-to-big retrieval**. Search, read, search again is **multi-hop retrieval**.", [appear("a1", "a2", "a3")]),
        R("Grading chunks before answering is called corrective or self-checking RAG. Query rewriting, multi-query and hybrid search with reranking count as advanced RAG too."),
      ], { source: `${NOTES} checkpoint p. 14; block 11 notes, Advanced RAG table` }),
    S("c13-watch", "watchout", "Watch out: fine-tuning will not fetch a page",
      st(code("w1", "relevant source missing from the prompt", 500, 150), label("w2", "fine-tune the LLM? ✗", 500, 230, { tone: "trap" }),
        label("w3", "fix retrieval first ✓", 500, 310, { tone: "reason", hidden: true })),
      [
        R("A tempting fix for a retrieval miss: fine-tune the LLM on the policies. Your teacher: !!“If the relevant source is missing, fine-tuning the model is unlikely to fix retrieval.”!!", [mark("w2")]),
        R("++The model cannot use evidence it never receives.++ Fix the retrieval side first, then judge the generation.", [unmark("w2"), appear("w3")]),
      ], { source: `${NOTES} p. 18` }),
    S("c13-check", "check", "Check: paraphrases never found",
      tb("diag"),
      [R("First decide which stage failed. Then pick the change that acts on that stage.")],
      {
        check: {
          prompt: "For many paraphrased questions, the correct policy chunk is not in the top 10, although it is in the index. Which change is most likely to help?",
          options: ["Fine-tune the LLM on the policy text", "Hybrid retrieval with query rewriting", "Lower the generation temperature"],
          answer: 1,
          why: "The chunk is indexed but never retrieved, so this is a retrieval miss. Dense or hybrid retrieval matches meaning, not just shared words, and query rewriting gives the search better words. Changing the LLM cannot help, because the evidence never reaches it.",
          wrong: {
            0: "Fine-tuning changes how the model responds. It cannot make the search find a chunk.",
            2: "Temperature acts at generation, after retrieval has already missed the chunk.",
          },
        },
        source: `${SP} B16(b)(ii); ${NOTES} p. 18`,
      }),
    S("c13-exam", "exam", "Exam line: diagnose and upgrade",
      tb("diag"),
      [
        R("[[Sample Paper B16(b): draw a table symptom | stage | fix, one row per symptom.]] Name the failure too, such as stale index or unsupported synthesis."),
        R("[[B16(c): name two advanced RAG techniques and say what each fixes]], for example hybrid retrieval with reranking, query rewriting, HyDE or small-to-big retrieval."),
      ], { source: `${SP} Section B Q16(b), (c)` }),
  ]);

// =====================================================================
// c14 · Recap, the workflow in code, the long question
// =====================================================================
const OFFLINE_CODE = [
  ["1", "docs = load_documents(paths)"],
  ["2", "clean = parse_and_clean(doc)"],
  ["3", "chunks = chunk_text(clean, size=500, overlap=50)"],
  ["4", "vector = embed(chunk.text)"],
  ["4", "records.append({vector, text, source, page})"],
  ["4", "vector_store.upsert(records)"],
];
const ONLINE_CODE = [
  ["6", "candidates = vector_store.search(embed(question), top_k=10)"],
  ["7", "ranked = rerank(question, candidates)"],
  ["8", "context = select_context(ranked, token_budget=3000)"],
  ["9", "prompt = build_grounded_prompt(question, context)"],
  ["10", "response = llm.generate(prompt)"],
  ["10", "return attach_citations(response, context)"],
];
const codeRows = (rows, kind) => rows.flatMap(([n, t], i) => [
  label("sn" + i, n, 40, 90 + 80 * i, { tone: "look", hidden: true }),
  (kind === "code" ? code : text)("cl" + i, t, 520, 90 + 80 * i, { hidden: true, ...(kind === "text" ? { w: 860 } : {}) }),
]);
const RECAP2 = [
  "chunks = ⌈(N − overlap) ÷ (size − overlap)⌉ → 8",
  "chunks that fit = ⌊budget ÷ chunk size⌋ → 9",
  "P@k = hits ÷ k → 0.60 · R@k = hits ÷ all relevant → 0.75",
  "MRR = mean of 1 ÷ first relevant rank → 0.611",
  "nDCG = DCG ÷ IDCG, DCG = Σ rel ÷ log₂(i+1) → 0.972",
  "faithfulness = supported ÷ claims → 0.75",
];
C("c14", "Recap and the long question",
  "Answer Sample Paper Section B Q16 end to end, write the implementation workflow, and design a RAG system with at least five metrics.",
  [
    S("c14-recap1", "recap", "Recap: what RAG is and how it flows",
      st(offRow(OFF1, false), onRow(ON1, false)),
      [
        R("RAG retrieves evidence from your own documents at question time and makes the LLM answer from it, with citations, without changing its weights. Offline: ingest with metadata, parse and clean, chunk, embed, index. Online: rewrite the query, retrieve the top-k with hybrid search and metadata filters, and rerank. Then build the context within the budget, generate a grounded answer with citations, and abstain when evidence is missing."),
      ], { source: `${NOTES} pp. 11–13` }),
    S("c14-recap2", "recap", "Recap: every formula, with its anchor",
      st(RECAP2.map((t, i) => text("rc" + i, t, 500, 80 + 85 * i, { w: 860 }))),
      [
        R("Six formulas to carry into the exam, each with its anchor number from this block. Round chunk counts up and chunks that fit down. Precision divides by k, recall by all relevant. MRR uses only the first hit; nDCG uses every hit, discounted by rank, and divides by the ideal. Faithfulness counts supported claims."),
      ], { source: "block 11 notes, exam recipe" }),
    S("c14-build1", "build", "The workflow in code: offline",
      st(codeRows(OFFLINE_CODE, "code")),
      [
        R("Your teacher's pseudocode turns the workflow into code. Offline, step 1 loads the documents (ingestion), and step 2 parses and cleans each one.", [appear("sn0", "cl0", "sn1", "cl1")]),
        R("Step 3 cuts each clean document into chunks of 500 tokens with 50 tokens of overlap.", [appear("sn2", "cl2")]),
        R("Step 4 embeds each chunk and appends a record: its vector, text, source and page. Finally all the records go into the vector store, the search index.", [appear("sn3", "cl3", "sn4", "cl4", "sn5", "cl5")]),
      ], { source: `${NOTES} p. 12 §4.5` }),
    S("c14-build2", "build", "The workflow in code: online",
      st(codeRows(ONLINE_CODE, "text"), label("s5", "step 5, before this: rewrite the query", 500, 560, { tone: "muted", hidden: true })),
      [
        R("Online, for each question, step 5 rewrites the query if needed. Step 6 embeds the question and retrieves the top 10 candidates.", [appear("s5", "sn0", "cl0")]),
        R("Step 7 reranks them. Step 8 selects the context within a 3,000-token budget. Step 9 builds the grounded prompt.", [appear("sn1", "cl1", "sn2", "cl2", "sn3", "cl3")]),
        R("Step 10 generates the answer and attaches citations from the same context, so each citation points to a real chunk. Step 11, evaluating and monitoring, never stops.", [appear("sn4", "cl4", "sn5", "cl5")]),
      ], { source: `${NOTES} p. 12 §4.5; block 11 notes (workflow in 11 steps)` }),
    S("c14-build3", "build", "Worked: Sample Paper B16, parts (a) and (c)",
      st(text("qa", "(a) 2,000 tokens · size 300 · overlap 50", 500, 70, { tone: "exam" }),
        code("w1", "stride = 300 − 50 = 250", 500, 140, H), code("w2", "⌈(2000 − 50) ÷ 250⌉ = ⌈7.8⌉ = 8", 500, 210, H),
        text("w3", "starts 0, 250, …, 1,750 · last chunk 250 tokens", 500, 275, H),
        text("qc", "(c) two advanced techniques", 500, 365, { tone: "exam", hidden: true }),
        text("c1", "hybrid + reranking: codes and paraphrases, best first", 500, 430, H),
        text("c2", "query rewriting: follow-ups become standalone queries", 500, 495, H)),
      [
        R("Here is the long question worked in full. Part (a): stride = 300 − 50 = 250, so chunks = ⌈1,950 ÷ 250⌉ = ⌈7.8⌉ = 8. Check: starts 0 to 1,750; the last chunk has 250 tokens.", [appear("w1", "w2", "w3")]),
        R("Part (b) is the four-row table you built in the last concept. Part (c): name two techniques and say what each fixes.", [appear("qc")]),
        R("Hybrid retrieval with reranking finds both exact codes and paraphrases and puts the best first. Query rewriting turns follow-ups into standalone queries.", [appear("c1", "c2")]),
      ], { source: `${SP} Section B Q16` }),
    S("c14-build4", "build", "Your turn, with one blank",
      st(text("q", "3,000 tokens · size 400 · overlap 100", 500, 90, { tone: "exam" }),
        code("s1", "stride = 400 − 100 = 300", 500, 180, H), code("s2", "chunks = ⌈(3000 − 100) ÷ 300⌉ = ?", 500, 270, H),
        code("s3", "= ⌈9.67⌉ = 10", 500, 360, { tone: "reason", hidden: true }),
        text("s4", "starts 0, 300, …, 2,700 · last chunk 300 tokens", 500, 440, H)),
      [
        R("Same type, new numbers: a 3,000-token handbook section, chunk size 400, overlap 100. First the stride: 400 − 100 = 300.", [appear("s1")]),
        R("Now write ⌈(3,000 − 100) ÷ 300⌉ on paper, and work it out before you continue.", [appear("s2")]),
        R("2,900 ÷ 300 = 9.67, rounded up to 10 chunks. The starts run 0, 300, …, 2,700, so the last chunk is 2,700 to 3,000: a full 300 tokens.", [appear("s3", "s4")]),
      ], { source: "block 11 notes, Practice Q1 (adapted from Sample Paper B16(a))" }),
    S("c14-check", "check", "Check: Precision@3 and RR, with a hint",
      st(code("lst", "N  R  R  N  N  R", 500, 200), label("h", "3 relevant chunks exist", 500, 280, { tone: "muted" })),
      [R("Hint: count the R's in the first three places, then find where the first R sits.")],
      {
        check: {
          prompt: "A query has exactly 3 relevant chunks. Its top 6 results are N, R, R, N, N, R. What are Precision@3 and the reciprocal rank?",
          options: ["P@3 = 0.667 and RR = 0.5", "P@3 = 0.667 and RR = 1", "P@3 = 0.5 and RR = 0.5"],
          answer: 0,
          why: "The top 3 are N, R, R: 2 hits, so P@3 = 2/3 = 0.667 (and R@3 = 2/3 as well, since 3 relevant exist). The first R is at rank 2, so RR = 1/2 = 0.5. RR never looks past the first hit.",
          wrong: {
            1: "RR = 1 needs a relevant chunk at rank 1. Here rank 1 is N, so RR = 1/2.",
            2: "P@3 divides the 2 hits by k = 3, giving 0.667, not by 4.",
          },
        },
        source: "block 11 notes, Practice Q3",
      }),
    S("c14-exam", "exam", "Exam card: design a RAG system",
      st(text("e", "Part C: a RAG system for a university handbook", 500, 200, { tone: "exam" }), label("e2", "numbered list · at least five metrics", 500, 280, { tone: "muted" })),
      [
        R("[[Part C: design a RAG system for a university handbook: ingestion, chunking, embeddings, retrieval, reranking, prompt constraints, citations, an evaluation set and at least five metrics.]]"),
        R("Answer as a numbered list. Ingest with metadata and permissions. Use structure-aware chunks of about 500 tokens, 50 overlap, and one recorded embedding model. Retrieve with hybrid search and permission filters, rerank with a cross-encoder, and end with the grounded prompt, citations and abstention."),
        R("Evaluation set: answerable, unanswerable, paraphrased and conflicting questions. Metrics: Recall@5, MRR, nDCG, faithfulness, answer relevance, citation precision, latency, cost."),
      ], { source: `${NOTES} p. 21 Part C; pp. 18–19 mini-project` }),
  ]);

// ---------- glossary ----------
const glossary = {
  "Retrieval-Augmented Generation": "RAG: look up relevant passages in your own documents, add them to the prompt, and let the LLM answer from them.",
  "retrieval": "Finding and fetching the passages that best match a question.",
  "parametric knowledge": "What a model memorised during training, stored in its weights.",
  "non-parametric knowledge": "Knowledge kept outside the model, in documents it looks up at question time.",
  "hallucination": "A fluent, confident answer that is made up or not supported.",
  "offline pipeline": "The preparation done before questions arrive: load, parse and clean, chunk, embed, index.",
  "parsing": "Pulling clean, readable text (and structure such as tables) out of a file.",
  "chunk": "A small passage cut from a document; each chunk gets its own vector.",
  "embedding": "Turning text into a list of numbers (a vector) that captures its meaning.",
  "search index": "The store of chunk vectors built for fast similarity search.",
  "online pipeline": "The steps run for every question: retrieve, rerank, build the context, answer, cite.",
  "top-k": "The k best-matching chunks returned by a search, for example the top 10.",
  "reranker": "A slower, more accurate model (often a cross-encoder) that re-scores the top candidates and reorders them.",
  "citation": "A pointer from a fact in the answer to its source, such as a document and page.",
  "ingestion": "Loading documents from authorised sources into the system.",
  "metadata": "Data about the data: title, URL, page, section, date and access permissions.",
  "fixed-size chunking": "Cutting by token count, optionally with overlap; a simple baseline.",
  "recursive chunking": "Cutting by headings, then paragraphs, then smaller separators.",
  "structure-aware chunking": "Cutting that respects sections, tables, code and pages.",
  "semantic chunking": "Cutting where the topic or meaning changes.",
  "chunk size": "The number of tokens in each chunk.",
  "overlap": "Tokens repeated at the start of the next chunk, so text at a cut stays whole in one chunk.",
  "stride": "The step between chunk starts: chunk size − overlap.",
  "query": "The text actually sent to the search.",
  "query rewriting": "Turning a follow-up or vague question into a standalone query before retrieval.",
  "multi-query": "Searching with several versions of the question and merging the results.",
  "dense retrieval": "Search by meaning with learned embedding vectors; good at paraphrases.",
  "sparse retrieval": "Search by shared words with weights such as BM25; good at exact terms and IDs.",
  "hybrid retrieval": "Running dense and sparse search and fusing their ranked lists.",
  "metadata filter": "A rule on metadata (date, type, access) that keeps only allowed chunks during retrieval.",
  "context window": "The most tokens a model can read at once.",
  "context budget": "Tokens left for chunks after the template, question and answer reserve.",
  "context construction": "Choosing, de-duplicating and ordering chunks within the context budget.",
  "prompt augmentation": "Pasting the chosen chunks, with source labels, into the prompt template.",
  "grounded generation": "Answering only from the supplied context, with citations.",
  "abstain": "To say the evidence is insufficient instead of guessing.",
  "Precision@k": "Relevant results in the top k ÷ k.",
  "Recall@k": "Relevant results in the top k ÷ all relevant items that exist.",
  "reciprocal rank": "RR = 1 ÷ the rank of the first relevant result (0 if none).",
  "MRR": "Mean reciprocal rank: the average RR over all queries.",
  "graded relevance": "Usefulness labels with levels, such as 0 useless to 3 perfect.",
  "DCG": "Discounted cumulative gain: Σ relᵢ ÷ log₂(i + 1) over the top k.",
  "IDCG": "The DCG of the ideal order: all relevant items sorted best first.",
  "nDCG": "Normalised DCG = DCG ÷ IDCG, between 0 and 1.",
  "faithfulness": "Supported claims ÷ all claims: did the answer stick to its retrieved context?",
  "answer relevance": "Whether the answer addresses the question that was asked.",
  "context relevance": "The share of the retrieved context that is about the question.",
  "retrieval miss": "The relevant passage is not in the top-k.",
  "context overload": "So many chunks in the prompt that the useful evidence is buried.",
  "stale index": "An index that was not updated after its sources changed.",
  "permission leak": "Retrieval ignores access controls, so restricted text can reach the answer.",
  "unsupported synthesis": "The model combines facts into a conclusion the evidence does not justify.",
  "retrieval failure": "The right chunk never reached the prompt (missed, mis-chunked, stale or filtered out).",
  "generation failure": "The right chunk was in the prompt, but the answer ignored, contradicted or went beyond it.",
  "HyDE": "Hypothetical document embeddings: the LLM writes a fake answer, which is embedded and used for the search.",
  "small-to-big retrieval": "Search with small chunks, then give the LLM the larger parent section.",
  "multi-hop retrieval": "Retrieve, read, form a follow-up query, and retrieve again.",
};

const walk = {
  version: 2,
  title: "Retrieval-Augmented Generation (RAG)",
  glossary,
  concepts,
  data: { tables },
};
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const scenes = concepts.reduce((n, c) => n + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${scenes} scenes, ${Object.keys(tables).length} tables`);
