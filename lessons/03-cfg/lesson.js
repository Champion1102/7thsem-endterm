(() => {
  const grammar = "<p><code>S → XY &nbsp; X → XX | a &nbsp; Y → YY | b</code></p>";
  const brackets = "<p><code>S → (S)S | ()</code></p>";

  function tiles(symbols, focus = -1) {
    return `<div class="study-tiles" aria-label="${symbols || "empty"}">${[...(symbols || "ε")].map((symbol, index) =>
      `<span${index === focus ? ' class="active"' : ""}>${symbol}</span>`
    ).join("")}</div>`;
  }

  function flow(forms) {
    return `<div class="study-flow">${forms.map((form) => `<code>${form}</code>`).join('<span aria-hidden="true">⇒</span><span class="visually-hidden">derives</span>')}</div>`;
  }

  const twoAs = ["S", ["X", ["X", ["a"]], ["X", ["a"]]], ["Y", ["b"]]];
  const splitLeft = ["S", ["X", ["X", ["X", ["a"]], ["X", ["a"]]], ["X", ["a"]]], ["Y", ["b"]]];
  const splitRight = ["S", ["X", ["X", ["a"]], ["X", ["X", ["a"]], ["X", ["a"]]]], ["Y", ["b"]]];

  function parseTree(root, description, { splitDepth = -1, showDepth = Infinity } = {}) {
    const nodes = [];
    const edges = [];
    const spacing = 68;
    let nextLeaf = 0;

    function place([symbol, ...children], depth) {
      const y = 24 + 44 * depth;
      const positions = children.map((child) => place(child, depth + 1));
      const x = children.length ?
        (positions[0].x + positions[positions.length - 1].x) / 2 :
        30 + spacing * nextLeaf++;
      const split = depth === splitDepth && children.length === 2 && symbol === "X";
      if (depth < showDepth) {
        for (const child of positions) {
          edges.push(`<line x1="${x}" y1="${y + 14}" x2="${child.x}" y2="${child.y - 14}" stroke="${split ? "var(--graph-signal, var(--signal, #9b4819))" : "currentColor"}" stroke-width="${split ? 3 : 1.6}" opacity="${split ? 1 : .56}"/>`);
        }
      }
      if (depth <= showDepth) {
        const color = split ? "var(--graph-signal, var(--signal, #9b4819))" :
          children.length ? "currentColor" : "var(--graph-focus, var(--accent-ink, #104a40))";
        nodes.push(`<text x="${x}" y="${y}" fill="${color}" font-size="23" font-family="ui-monospace, monospace" font-weight="${children.length ? 640 : 780}" dominant-baseline="central" text-anchor="middle">${symbol}</text>`);
      }
      return { x, y };
    }

    place(root, 0);
    return `<svg class="study-diagram" role="img" aria-label="${description}" viewBox="0 0 ${spacing * Math.max(3, nextLeaf)} 220" style="width:100%;max-width:23rem;max-height:14rem">${edges.join("")}${nodes.join("")}</svg>`;
  }

  function transitionBoard(rows, caption = "All moves return to q.") {
    return `<table><caption>${caption}</caption><thead><tr><th scope="col">Action</th><th scope="col">Read, pop / push</th></tr></thead><tbody>${rows.map(([action, move]) =>
      `<tr><th scope="row">${action}</th><td><code>${move}</code></td></tr>`
    ).join("")}</tbody></table>`;
  }

  function traceTable(rows, caption = "State q throughout. Stack top at left.") {
    return `<table><caption>${caption}</caption><thead><tr><th scope="col">Move just taken</th><th scope="col">Unread input</th><th scope="col">Stack ← top at left</th></tr></thead><tbody>${rows.map(([action, input, stack], index) =>
      `<tr${index === rows.length - 1 ? " data-focus" : ""}><th scope="row">${action}</th><td><code>${input}</code></td><td><code>${stack}</code></td></tr>`
    ).join("")}</tbody></table>`;
  }

  const expands = [["Expand S with the long rule", "ε, S / (S)S"], ["Expand S with the short rule", "ε, S / ()"]];
  const matches = [["Match an opening bracket", "(, ( / ε"], ["Match a closing bracket", "), ) / ε"]];

  window.courseLesson = {
    title: "CFG, ambiguity and PDA",
    intro: "Build a word from rules, show how one word can have two trees, then turn a bracket grammar into a machine with a stack. The worked problems are from Contest 1.",
    sources: [
      { name: "CD Contest 1 Subjective_2023.pdf, p. 1 Q1 and p. 2 Q3", detail: "Q1 (5 marks) gives S → XY, X → XX | a, Y → YY | b and asks for an ambiguity proof. Q3 (4 marks) gives S → (S)S | () and asks for a PDA. Both grammars are reproduced as printed. The witness aaab, bracket trace and edge cases are worked here." },
      { name: "Lecture 08 - Lecture_12.png, §§2.2–2.5 and 2.7", detail: "The Unit 2 lecture image gives G = (N, T, P, S), a single nonterminal on a rule’s left, leftmost/rightmost notation, tree yield, ambiguity, and PDA transition and stack conventions." },
      { name: "The Compiler Notebook.html, §§2.2–2.5 and 2.7", detail: "See §2.7 for the one-state CFG-to-PDA construction by empty stack, the read, pop / push convention, and snapshots (state, remaining input, stack) with stack top at the left. The paper problem is adapted for fresh practice. The binary grammar in Part B adapts the Notebook’s S → aSb | ab example." },
      { name: "Lecture 10 - Lecture 15.pptx.pdf, slides 9–11", detail: "The LL(1) parser slides show $S with top on the right and push Yₖ,…,Y₁ for X → Y₁…Yₖ. The same physical push order puts Y₁ on top. Our PDA trace uses the Notebook’s top-at-left snapshots and empties the stack." },
    ],
    chapters: [
      { title: "Read a grammar rule", time: 0, step: 1 },
      { title: "Choose which symbol to replace", time: 47, step: 3 },
      { title: "Read a parse tree", time: 105.958, step: 5 },
      { title: "Prove ambiguity", time: 140.042, step: 7 },
      { title: "Build a stack machine", time: 204.542, step: 9 },
      { title: "Write the PDA transitions", time: 255.792, step: 11 },
      { title: "Trace (())() one move at a time", time: 314.25, step: 13 },
      { title: "Check a near miss and the empty input", time: 381.583, step: 16 },
    ],
    steps: [
      {
        title: "Read the first rule",
        board: `<p>Build <code>aab</code> from <code>S</code>.</p>${grammar}${flow(["<b>S</b>", "XY"])}`,
        caption: "<strong>Start at S.</strong> The arrow in <code>S → XY</code> says replace that one <code>S</code> with <code>X</code> followed by <code>Y</code>. They are places where work is still waiting. A rule that replaces a symbol is a <strong>production</strong>.",
      },
      {
        title: "Tell a finished symbol from a placeholder",
        board: `${grammar}${tiles("XY", 0)}<p><code>X → XX | a</code> offers <code>X → XX</code> or <code>X → a</code>.</p><p><code>N = {S, X, Y} &nbsp; T = {a, b}</code></p>`,
        caption: "<strong>Nonterminals</strong> (<code>N</code>) are placeholders. <strong>Terminals</strong> (<code>T</code>) are the symbols that stay in the finished word. The bar <code>|</code> means “or”. Write <code>G = (N, T, P, S)</code>, where <code>P</code> is the set of productions and the last entry gives the start symbol. In a <strong>context-free grammar</strong> (CFG), a rule replaces one nonterminal wherever it appears.",
      },
      {
        title: "Build aab from the left",
        board: `${grammar}${flow(["<b>S</b>", "<b>X</b>Y", "<b>X</b>XY", "a<b>X</b>Y", "aa<b>Y</b>", "aab"])}<p>Bold marks the next symbol to replace.</p>`,
        caption: "A <strong>derivation</strong> is the chain of replacements. In a <strong>leftmost derivation</strong>, choose the first nonterminal each time. After <code>XXY ⇒ aXY</code>, skip the finished <code>a</code> and replace the next <code>X</code>. Use <code>→</code> to give a rule and <code>⇒</code> to show a step. The Notebook labels a leftmost step <code>⇒<sub>lm</sub></code>.",
      },
      {
        title: "Build aab from the right",
        board: `${grammar}${flow(["<b>S</b>", "X<b>Y</b>", "<b>X</b>b", "X<b>X</b>b", "<b>X</b>ab", "aab"])}<p>Bold marks the next symbol to replace.</p>`,
        caption: "In a <strong>rightmost derivation</strong>, choose the last nonterminal each time. <code>XY ⇒ Xb</code> comes early because <code>Y</code> is to the right of <code>X</code>. The Notebook labels the step <code>⇒<sub>rm</sub></code>. This order still yields <code>aab</code>.",
      },
      {
        title: "Start the tree at S",
        board: `<p><code>S → XY</code></p>${parseTree(twoAs, "The root S has left child X and right child Y.", { showDepth: 1 })}`,
        caption: "A <strong>parse tree</strong> shows which symbols each rule produced. Put the start symbol <code>S</code> at the top. This is the <strong>root</strong>. Its first two <strong>children</strong> are <code>X</code> and <code>Y</code>, in the order printed on the right side of the rule.",
      },
      {
        title: "Read the leaves from left to right",
        board: `${parseTree(twoAs, "S has X and Y. X branches to two X nodes, which each produce a. Y produces b.")}${tiles("aab")}`,
        caption: "The ends of branches are called <strong>leaves</strong>. Read them from left to right to get the word, also called the tree’s <strong>yield</strong>. An <code>ε</code> leaf would contribute no symbol. Our two derivation orders gave these same branches and this same yield, <code>aab</code>.",
      },
      {
        title: "Look for a word with two trees",
        board: `${grammar}${tiles("aaab", 2)}<p><code>X → XX</code> makes two places to grow. Which child could grow again?</p>`,
        caption: "Contest 1 Q1 asks for a proof of <strong>ambiguity</strong>. Add a third <code>a</code> while keeping the single <code>b</code>. The first <code>X → XX</code> gives two <code>X</code> children. Try splitting the left child, then try splitting the right child in a separate tree.",
      },
      {
        title: "Show both trees for aaab",
        board: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;text-align:center">
          <div><strong>Left X splits again</strong>${parseTree(splitLeft, "S gives X Y. X groups the three a leaves as (aa)a. Y gives b.", { splitDepth: 2 })}</div>
          <div><strong>Right X splits again</strong>${parseTree(splitRight, "S gives X Y. X groups the three a leaves as a(aa). Y gives b.", { splitDepth: 2 })}</div>
          </div>${tiles("aaab")}`,
        caption: "Both trees yield <code>aaab</code>. One groups the first two <code>a</code> leaves, and the other groups the last two. Write the witness, draw the two different trees, and conclude that the grammar is <strong>ambiguous</strong>. Two distinct leftmost derivations of the same word can also prove it. The change from leftmost to rightmost in steps 3–4 kept the same tree.",
      },
      {
        title: "Read the bracket grammar",
        board: `${brackets}${flow(["S", "(S)S", "(())S", "(())()"])}<p>Base case <code>S ⇒ ()</code></p>`,
        caption: "Contest 1 Q3 uses literal brackets as terminals. <code>()</code> has two symbols. The long rule puts one <code>S</code> inside a pair and one after it. Replacing both with <code>()</code> makes <code>(())()</code>. Read the exact short choice before constructing the machine.",
      },
      {
        title: "Make a stack of unfinished symbols",
        board: `${brackets}<p>Push <code>S</code>, <code>)</code>, <code>S</code>, <code>(</code> in that order.</p>
          <div class="study-flow"><code>S</code><span>→</span><code>)S</code><span>→</span><code>S)S</code><span>→</span><code>(S)S</code></div>
          <p>Stack top at left</p>${tiles("(S)S", 0)}`,
        caption: "A <strong>stack</strong> is a pile you can use from the top. <strong>Push</strong> puts a symbol on top. <strong>Pop</strong> removes it. In this stack row the top is at the left. To make the leftmost symbol the new top, push the replacement’s symbols from right to left.",
      },
      {
        title: "Make one PDA move per production",
        board: `${brackets}${transitionBoard(expands, "Start in q with S on the stack.")}`,
        caption: "A <strong>pushdown automaton</strong> (PDA) is a state machine with a stack. Here we use one state <code>q</code>. A loop label is <code>read, pop / push</code>. With <code>ε, S / (S)S</code>, read no input, remove the top <code>S</code>, then replace it with <code>(S)S</code> with <code>(</code> on top. Each alternative gets its own loop.",
      },
      {
        title: "Add the matching moves",
        board: `${transitionBoard(matches)}<p>Accept when the unread input and stack are both empty.</p>`,
        caption: "A terminal at the top must match the next input symbol. Read it and pop the copy on the stack. In <code>), ) / ε</code>, the <code>ε</code> means push nothing. Some branches may get stuck after guessing a production. One branch with all input read and the stack empty is enough to accept.",
      },
      {
        title: "Expand S and match the first bracket",
        board: traceTable([
          ["Start", "(())()", "S"],
          ["Expand S → (S)S", "(())()", "(S)S"],
          ["Match (", "())()", "S)S"],
        ]),
        caption: "In one <strong>snapshot</strong>, write <code>(state, unread input, stack)</code>. Expanding <code>S</code> changes the stack without reading input. Matching <code>(</code> removes it from both the stack and the unread input. The inner <code>S</code> is now on top.",
      },
      {
        title: "Finish the inner pair and close the outer one",
        board: traceTable([
          ["Expand inner S → ()", "())()", "())S"],
          ["Match (", "))()", "))S"],
          ["Match )", ")()", ")S"],
          ["Match outer )", "()", "S"],
        ]),
        caption: "Use the short rule on the inner <code>S</code>. Match its two brackets one at a time. The following <code>)</code> was waiting from the first expansion. Match it before expanding the last <code>S</code>.",
      },
      {
        title: "Finish with an empty stack and empty input",
        board: traceTable([
          ["Expand last S → ()", "()", "()"],
          ["Match (", ")", ")"],
          ["Match )", "ε", "ε"],
        ]),
        caption: "The last <code>S</code> supplies the trailing pair. After the last match, there are no unread symbols and the stack is empty. Write <code>(q, ε, ε)</code> and mark the branch accepted.",
      },
      {
        title: "Check ()() and the empty input",
        board: `<table><caption>Try both initial productions.</caption><thead><tr><th scope="col">Input</th><th scope="col">Short choice</th><th scope="col">Long choice</th></tr></thead><tbody>
          <tr><th scope="row"><code>()()</code></th><td>Stack empties with <code>()</code> unread.</td><td>The inner <code>S</code> must start with <code>(</code> at position 2. The input has <code>)</code>.</td></tr>
          <tr><th scope="row"><code>ε</code></th><td>The first <code>(</code> cannot match.</td><td>The first <code>(</code> cannot match.</td></tr>
          </tbody></table>`,
        caption: "Both inputs are rejected. To show a word fails a machine with choices, account for every branch that could have accepted it. In the long rule, every expansion of the inner <code>S</code> puts <code>(</code> next, so the mismatch at position 2 covers both choices there.",
      },
      {
        title: "Write the full PDA answer",
        board: `<svg class="study-diagram" role="img" aria-label="The start arrow enters q. Four labels on its loop read epsilon, S slash open S close S; epsilon, S slash open close; open, open slash epsilon; and close, close slash epsilon." viewBox="0 0 435 195" style="width:100%;max-width:30rem">
          <defs><marker id="cfg-loop-arrow" markerWidth="9" markerHeight="8" refX="8" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L9 4 L0 8 Z" fill="currentColor"/></marker></defs>
          <g stroke="currentColor" stroke-width="2.1" fill="none" marker-end="url(#cfg-loop-arrow)"><path d="M38 148 H100"/><path d="M109 127 C31 72 219 72 142 127"/></g>
          <circle cx="125" cy="148" r="25" fill="none" stroke="currentColor" stroke-width="2"/>
          <g font-family="ui-monospace, monospace" fill="currentColor"><text x="125" y="155" text-anchor="middle" font-size="22">q</text>
            <text x="190" y="64" font-size="20" fill="var(--graph-signal, #ffcc92)">ε, S / (S)S</text>
            <text x="190" y="93" font-size="20" fill="var(--graph-signal, #ffcc92)">ε, S / ()</text>
            <text x="190" y="122" font-size="20" fill="var(--graph-focus, #b4f2dc)">(, ( / ε</text>
            <text x="190" y="151" font-size="20" fill="var(--graph-focus, #b4f2dc)">), ) / ε</text>
          </g></svg><p>Initial stack <code>S</code>. Accept when input and stack are both empty.</p>`,
        caption: "For Q3, give <code>Q = {q}</code>, input alphabet <code>Σ = {(, )}</code>, stack alphabet <code>Γ = {S, (, )}</code>, and initial state and stack <code>(q, S)</code>. The four labels share one drawn loop. You can also list them in a transition table. Write the empty-stack acceptance condition beside your answer.",
      },
    ],
    checks: [
      {
        skill: "Recognize the symbols",
        step: 2,
        prompt: "<p>In the Contest 1 Q1 grammar, select all the terminals.</p>",
        options: ["S", "a", "X", "b"],
        correct: [1, 3],
        feedback: "<code>a</code> and <code>b</code> stay in the finished word. <code>S</code> and <code>X</code> can still be replaced.",
        help: "<p>Find the symbols that never occur on the left of a production in this grammar.</p>",
      },
      {
        skill: "Write a leftmost step",
        step: 3,
        prompt: "<p>From <code>aXY</code>, apply <code>X → a</code> at the leftmost nonterminal. Type the resulting word of symbols, without an arrow.</p>",
        correct: "aaY",
        feedback: "The first <code>a</code> stays. The <code>X</code> in position 2 becomes <code>a</code>, and the last <code>Y</code> stays for the next step.",
      },
      {
        skill: "Write a rightmost step",
        step: 4,
        prompt: "<p>Start from <code>XXb</code>. Use <code>X → a</code> once in a rightmost derivation. Type the next row.</p>",
        correct: "Xab",
        feedback: "Scan from the right. Skip the terminal <code>b</code> and replace the second <code>X</code>. The first <code>X</code> remains.",
      },
      {
        skill: "Read a parse tree",
        step: 6,
        prompt: `<p>Write the yield of this tree.</p>${parseTree(["S", ["X", ["a"]], ["Y", ["Y", ["b"]], ["Y", ["b"]]]], "S gives X Y. X gives a. Y gives Y Y. Each Y child gives b.")}`,
        correct: "abb",
        feedback: "The first leaf is <code>a</code> below <code>X</code>. Read the two <code>b</code> leaves below <code>Y</code> after it.",
      },
      {
        skill: "Explain ambiguity",
        step: 8,
        prompt: "<p>You have two derivations of <code>aab</code>. One expands <code>Y</code> first, and the other expands <code>X</code> first. They build the same tree. What evidence would prove ambiguity?</p>",
        options: ["Two different trees with the same yield", "Two different orders for this same tree", "One tree for aab and one tree for aaab"],
        correct: 0,
        feedback: "Look at branches, then yields. The proof needs different branches for the same terminal string.",
      },
      {
        skill: "Write a stack replacement",
        step: 10,
        prompt: "<p>The stack is <code>S)</code> with top on the left. Apply <code>ε, S / (S)S</code>. Type the whole new stack from top to bottom.</p>",
        correct: "(S)S)",
        feedback: "Replace only the first <code>S</code>. The old closing bracket stays at the far right. The replacement’s opening bracket goes on top.",
        help: "<p>Circle the top symbol. Copy the replacement into its place and keep everything below it.</p>",
      },
      {
        skill: "Read an expansion move",
        step: 11,
        prompt: "<p>What changes when the PDA takes <code>ε, S / ()</code>?</p>",
        options: ["The next two input brackets are read.", "The top S becomes () and the input stays unread.", "S stays and the input position moves one place."],
        correct: 1,
        feedback: "The first <code>ε</code> means read no input. The second slot tells you to pop <code>S</code>. The <code>()</code> after the slash is the replacement.",
      },
      {
        skill: "Match input to the stack",
        step: 14,
        prompt: "<p>Input left is <code>))()</code> and the stack, top at left, is <code>))S</code>. Take one matching move. Type the new unread input.</p>",
        correct: ")()",
        feedback: "One matching move reads just the first <code>)</code>. Another <code>)</code> and the final pair still wait.",
      },
      {
        skill: "Explain acceptance",
        step: 16,
        prompt: "<p>After the short expansion on <code>()()</code>, the PDA matches two brackets and reaches <code>(q, (), ε)</code>. What happens on that branch?</p>",
        options: ["It accepts because the stack is empty.", "It matches again with the empty stack.", "It fails because the final pair is still unread."],
        correct: 2,
        feedback: "The middle field still contains <code>()</code>. With no stack top the machine cannot match it. Empty-stack acceptance requires the entire input to be read.",
      },
    ],
    paper: {
      prompt: `<p>Work on a fresh page. Give yourself 10 minutes for these two problems (9 practice marks).</p><ol>
        <li><strong>Ambiguity (5).</strong> For <code>P → UV</code>, <code>U → u</code>, <code>V → VV | v</code>, find a witness. Draw both trees, underline the yields, and explain what changed.</li>
        <li><strong>PDA (4).</strong> For <code>R → 0R1 | 01</code>, construct the one-state PDA that accepts by empty stack. Label its moves using <code>read, pop / push</code>. Show the snapshots for <code>0011</code> with stack top at left.</li>
        </ol>`,
      solution: `<h3>1. Ambiguity (5 marks)</h3><p><code>uvvv</code> is a witness. In both trees <code>P</code> has children <code>U</code> and <code>V</code>. <code>U</code> gives <code>u</code>. Expand <code>V → VV</code> and split its left child in the first tree and its right child in the second.</p>
        <pre aria-label="Two ordered trees"><code>P(U(u), V(V(V(v), V(v)), V(v)))
        yield: u v v v

P(U(u), V(V(v), V(V(v), V(v))))
        yield: u v v v</code></pre>
        <p>Every <code>V → VV</code> creates two children, and every <code>V → v</code> creates a leaf. Both trees yield <code>uvvv</code>. The extra split is in different branches, so the grammar is ambiguous.</p>
        <p>Give 1 mark for a valid common witness, 1 per valid tree, 1 for the two yields, and 1 for explaining the different grouping and giving the conclusion. A different valid common witness earns the same credit.</p>
        <h3>2. PDA (4 marks)</h3>
        ${transitionBoard([
          ["Expand R", "ε, R / 0R1"],
          ["Expand R", "ε, R / 01"],
          ["Match 0", "0, 0 / ε"],
          ["Match 1", "1, 1 / ε"],
        ], "Start in q with stack R. Accept when the stack is empty and the input is used up.")}
        ${traceTable([
          ["Start", "0011", "R"],
          ["Expand R → 0R1", "0011", "0R1"],
          ["Match 0", "011", "R1"],
          ["Expand R → 01", "011", "011"],
          ["Match 0", "11", "11"],
          ["Match 1", "1", "1"],
          ["Match 1", "ε", "ε"],
        ])}
        <p>Give 1 mark for the start and acceptance conditions, 1 for both expansion loops, 1 for both matching loops, and 1 for the trace through <code>(q, ε, ε)</code>. These are practice marks.</p>`,
    },
  };
})();
