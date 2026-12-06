(() => {
  "use strict";

  const tiles = (symbols, active = -1) => {
    const items = symbols.split(" ").map((symbol, index) =>
      '<span' + (index === active ? ' class="active"' : '') + '>' + symbol + '</span>');
    return '<div class="study-tiles">' + items.join('') + '</div>';
  };
  const board = (content) => '<div class="study-diagram">' + content + '</div>';
  const grammar = (first, second) => '<p><code>' + first + '</code><br><code>' + second + '</code></p>';
  const exampleRules = grammar('S → a B a', 'B → b B | ε');
  const table = (headers, records) =>
    '<table><thead><tr>' + headers.map((name) => '<th scope="col">' + name + '</th>').join('') +
    '</tr></thead><tbody>' + records.map(([name, ...cells]) =>
      '<tr><th scope="row">' + name + '</th>' + cells.map((value) => '<td>' + value + '</td>').join('') +
      '</tr>').join('') + '</tbody></table>';
  const parsingTable = (s, b, e) => table(
    ['Row', '<code>a</code>', '<code>b</code>', '<code>$</code>'],
    [['<code>S</code>', s, '·', '·'], ['<code>B</code>', e, b, '·']],
  );
  const firstS = '<strong class="active"><code>S → a B a</code></strong>';
  const firstB = '<strong class="active"><code>B → b B</code></strong>';
  const emptyB = '<strong class="active"><code>B → ε</code></strong>';

  const trace = [
    ['$ S', 'a b b a $', 'Apply S → a B a'],
    ['$ a B a', 'a b b a $', 'Match a'],
    ['$ a B', 'b b a $', 'Apply B → b B'],
    ['$ a B b', 'b b a $', 'Match b'],
    ['$ a B', 'b a $', 'Apply B → b B'],
    ['$ a B b', 'b a $', 'Match b'],
    ['$ a B', 'a $', 'Apply B → ε'],
    ['$ a', 'a $', 'Match a'],
    ['$', '$', 'Accept'],
  ];

  const traceState = (index) => {
    const [stack, input] = trace[index];
    return '<div data-focus style="display:flex;flex-wrap:wrap;justify-content:center;gap:0 2.6rem;text-align:center">' +
      '<div><p><strong>Stack</strong> · top on the right</p>' +
      tiles(stack, stack.split(' ').length - 1) + '</div>' +
      '<div><p><strong>Unread input</strong> · lookahead on the left</p>' + tiles(input, 0) + '</div></div>';
  };
  const traceMove = (index) => board(
    traceState(index) +
    '<p><strong>' + trace[index][2] + '</strong></p>' +
    '<p>Then <code>' + trace[index + 1][0] + '</code> on the stack · <code>' +
    trace[index + 1][1] + '</code> unread</p>',
  );
  const traceTable = (records, firstMove = 1) => table(
    ['Move', 'Stack (top right)', 'Unread input', 'Action'],
    records.map(([stack, input, action], i) =>
      [firstMove + i, '<code>' + stack + '</code>', '<code>' + input + '</code>', action]),
  );

  window.courseLesson = {
    title: "Predictive parsing",
    intro: "Build an LL(1) table, then use it to check a row of tokens one move at a time. Start with a single lookahead and work up to the stack trace you can write in an exam.",
    sources: [
      {
        name: "TOC & Compiler Design Syllabus 2026(1).md",
        detail: "Lines 52–66 list recursive descent, grammar rewrites, FIRST and FOLLOW, ε, LL(1) table construction and conflict detection, and the predictive driver.",
      },
      {
        name: "Lecture archive · 00 - Index.txt",
        detail: "The 17 September entry is Lecture 10, Top-Down Parsing (Lecture 15 file). The 22 September entry is Lecture 11, LL(1) Grammar and Parsing Table Construction (Lec16 file). Page references here use PDF page numbers.",
      },
      {
        name: "Lecture 10 - Lecture 15.pptx.pdf",
        detail: "pp. 1–4 introduce lookahead and prediction. pp. 9–10 specify the right-top stack and parser actions. p. 11 works Example 1, S → a B a and B → b B | ε, on abba. p. 12 shows its leftmost derivation. p. 16 gives the FIRST rules, p. 18 gives FOLLOW, p. 20 builds the table and p. 22 gives the LL(1) test. p. 24 supplies the dangling-else conflict.",
      },
      {
        name: "Lecture 11 - Lec16.pptx.pdf",
        detail: "p. 2 repeats the worked dangling-else collision at M[E, e]. p. 4 identifies the two driver errors, a terminal mismatch and a blank table cell. pp. 5–8 take those errors into panic-mode recovery.",
      },
      {
        name: "The Compiler Notebook.html",
        detail: "§§2.10–2.11 give the grammar rewrites. §§2.13–2.14 derive FIRST and FOLLOW and build the table. §2.14's short FIRST/FOLLOW conflict, S → A a and A → a | ε, is the lesson's conflict example.",
      },
      {
        name: "CD MidSem 2026 Written Set B_2023.pdf · Re-Mid Q1",
        detail: "pp. 1–3 give a left-factored grammar and its FOLLOW sets, then ask for an SLR(1) table and a justification (10 marks). This is evidence for the written table-and-justification format. The LL(1) exercise here follows the lecture example and has its own practice marks.",
      },
      {
        name: "CD MidSem 2026 Written Set A.docx.pdf · Q1",
        detail: "pp. 1–2 give a canonical LR(1) automaton and ask for the table and a justification. The worked LL(1) trace in this lesson comes from the lecture. The supplied written papers do not establish an end-semester mark allocation for LL(1).",
      },
    ],
    chapters: [
      // The film renderer records these start times in its timeline output.
      { title: "Can the grammar make a b b a?", time: 0, step: 1 },
      { title: "Remove direct left recursion", time: 52.667, step: 3 },
      { title: "Left-factor a shared beginning", time: 103.333, step: 5 },
      { title: "FIRST asks what can start here", time: 139.7, step: 6 },
      { title: "FOLLOW asks what can come after", time: 174.533, step: 8 },
      { title: "Build the LL(1) table", time: 227.933, step: 10 },
      { title: "Trace a b b a one action at a time", time: 283.833, step: 13 },
      { title: "Test a boundary, a near miss and a conflict", time: 382.433, step: 22 },
    ],
    steps: [
      {
        title: "Read the grammar",
        board: board(tiles('a b b a') + exampleRules),
        caption: "Our job is to check whether the grammar can make <code>a b b a</code>. Start at <code>S</code>, the name for the whole row. The rule <code>S → a B a</code> says to put an <code>a</code> at each end and expand <code>B</code> in the middle.<br><code>S</code> and <code>B</code> are <strong>non-terminals</strong>, names we can expand. <code>a</code> and <code>b</code> are <strong>terminals</strong>, actual input tokens. Each arrow rule is a <strong>production</strong>.",
      },
      {
        title: "Peek at one unread token",
        board: board('<p>First <code>a</code> matched. Now decide what <code>B</code> does.</p>' +
          tiles('b b a', 0) + '<p><code>B → <strong>b B</strong> | ε</code></p>'),
        caption: "The bar means choose one alternative. <code>b B</code> supplies a <code>b</code> and keeps the middle open. <code>ε</code> is the empty string, so it supplies zero tokens and finishes <code>B</code>.<br>The next unread <code>b</code> is our <strong>lookahead</strong>. Peeking lets us choose <code>B → b B</code> without trying both choices. That is the aim of <strong>predictive parsing</strong>.",
      },
      {
        title: "Spot direct left recursion",
        board: board('<p><code>B → <strong>B</strong> b | ε</code></p>' + tiles('B b b', 0) +
          '<p><code>B ⇒ B b ⇒ B b b</code></p>'),
        caption: "Suppose we wrote the middle with <code>B</code> at the start of its own right-hand side. Every time we use that option, <code>B</code> comes right back at the left. Expanding it again can loop before the parser matches anything.<br>That shape, <code>B → B b</code>, is <strong>direct left recursion</strong>.",
      },
      {
        title: "Put the stopping choice first",
        board: board('<p><code>B → B α | β</code> with <code>α = b</code> and <code>β = ε</code></p>' +
          grammar('B → B′', 'B′ → b B′ | ε') + '<p>Rename the only useful middle rule to get <code>B → b B | ε</code>.</p>'),
        caption: "In <code>A → A α | β</code>, <code>α</code> is the repeated ending and <code>β</code> is the choice that gets out of the loop. Write <code>A → β A′</code> and <code>A′ → α A′ | ε</code>, with a fresh name <code>A′</code>.<br>Here <code>β</code> contributes nothing, so <code>B → B′</code>. <code>B′</code> produces each <code>b</code> before asking for the rest. We can use a single name again and get the lecture's <code>B → b B | ε</code>.",
      },
      {
        title: "Left-factor a shared beginning",
        board: board('<p><code>Q → <strong>a</strong> b | <strong>a</strong> c | <strong>a</strong></code></p>' +
          grammar('Q → a Q′', 'Q′ → b | c | ε')),
        caption: "In this separate rewrite example, seeing <code>a</code> leaves all three choices open. Pull the common <code>a</code> outside the choice. A fresh name <code>Q′</code> holds what each alternative has left. The plain <code>a</code> has an empty remainder, so include <code>ε</code>.<br>This rewrite is <strong>left factoring</strong>. It lets the parser match the shared beginning and defer the decision. Still check the resulting table for conflicts.",
      },
      {
        title: "Find FIRST of one name",
        board: board(exampleRules + '<p><strong>FIRST(B)</strong></p>' + tiles('b ε', 0)),
        caption: "Ask what can come out <em>first</em> when we expand <code>B</code>. <code>b B</code> starts with <code>b</code>. The other alternative can make the empty string, so record <code>ε</code> too. <code>FIRST(B) = {b, ε}</code>.<br>Also record <code>FIRST(S) = {a}</code>, because the sole rule for <code>S</code> begins with the terminal <code>a</code>.",
      },
      {
        title: "Keep looking past an optional symbol",
        board: board(tiles('B a', 0) +
          '<p><code>B</code> supplies <code>b</code> → <code>b</code> can start.</p>' +
          '<p><code>B</code> supplies <code>ε</code> → <code>a</code> can start.</p><p><strong><code>FIRST(B a) = {b, a}</code></strong></p>'),
        caption: "Read a sequence from left to right. Take the starting tokens from the current symbol and look further only if that symbol can vanish. A symbol that can produce the empty string is <strong>nullable</strong>.<br><code>B</code> is nullable, but the <code>a</code> behind it is required. So the sequence <code>B a</code> cannot produce the empty string. Add <code>ε</code> to a sequence's FIRST only if the whole sequence can vanish.",
      },
      {
        title: "Look immediately to the right for FOLLOW",
        board: board('<p><code>S $  ⇒  a B a $</code></p>' + tiles('a B a $', 2) +
          '<p><strong><code>FOLLOW(B) = {a}</code></strong> · <strong><code>FOLLOW(S) = {$}</code></strong></p>'),
        caption: "<strong>FOLLOW(B)</strong> means tokens that can stand immediately after <code>B</code> as we expand from the start symbol. In <code>S → a B a</code>, look straight to the right of <code>B</code>. The final <code>a</code> belongs in <code>FOLLOW(B)</code>.<br><code>$</code> marks the end of input. <code>S</code> starts as the whole input, so put <code>$</code> in <code>FOLLOW(S)</code>. The final <code>a</code> separates <code>B</code> from <code>$</code> in this grammar.",
      },
      {
        title: "Pass FOLLOW through an empty ending",
        board: board('<p>In the lecture <code>S → a B <strong>a</strong></code> puts <code>a</code> after <code>B</code>.</p>' +
          '<p>In the variant <code>S → a <strong>B</strong></code>, <code>B</code> is last and inherits <code>$</code>.</p>' +
          '<p><strong>General rule</strong> · <code>X → … Y Z</code></p>' +
          '<p>Take <code>FIRST(Z)</code> without <code>ε</code>. If <code>Z</code> can vanish, also take <code>FOLLOW(X)</code>.</p>'),
        caption: "When a name is at the end of a rule, anything after the left-hand name can follow it too. The same holds when the entire suffix after it can vanish. Here, <code>B → b B</code> just passes <code>FOLLOW(B)</code> back to itself.<br>In a larger grammar, scan all the rules until no set grows. FOLLOW contains only possible next tokens and the end marker where appropriate.",
      },
      {
        title: "Draw the table",
        board: board(parsingTable('·', '·', '·') +
          '<p><code>M[B, a]</code> is the cell in row <code>B</code>, column <code>a</code>.</p>'),
        caption: "Put a grammar name on each row and an actual possible lookahead on each column, including the end marker <code>$</code>. A table cell tells us which production to use for that name and lookahead.",
      },
      {
        title: "Place the rules that start with a token",
        board: board(parsingTable(firstS, firstB, '·') +
          '<p><code>FIRST(a B a) = {a}</code> · <code>FIRST(b B) = {b}</code></p>'),
        caption: "For each production, use the FIRST of its <strong>own right-hand side</strong>. Place <code>S → a B a</code> under <code>a</code> and <code>B → b B</code> under <code>b</code>. One production can occupy multiple columns if its right side has multiple possible first tokens.<br>Try locating the cell for <code>B → ε</code> before moving on.",
      },
      {
        title: "Place the empty rule using FOLLOW",
        board: board(parsingTable('<code>S → a B a</code>', '<code>B → b B</code>', emptyB) +
          '<p><code>FOLLOW(B) = {a}</code> ⇒ put <code>B → ε</code> in <code>M[B, a]</code>.</p>'),
        caption: "When a right side can vanish, place that production under each lookahead in the left side's FOLLOW. The <code>a</code> in <code>FOLLOW(B)</code> tells us we can finish <code>B</code> and leave the <code>a</code> for what follows it.<br>A dot marks a blank error cell. This table has at most one rule in each cell, so the grammar is <strong>LL(1)</strong>: read <strong>l</strong>eft to right, use a <strong>l</strong>eftmost derivation, and peek <strong>1</strong> token ahead.",
      },
      {
        title: "Set up the stack and input",
        board: board(traceState(0)),
        caption: "The <strong>stack</strong> is a pile of symbols still to handle. The lecture writes its <strong>top on the right</strong>. Start the stack with <code>$</code> at the bottom and <code>S</code> on top. Write <code>$</code> after the input and point at the leftmost unread token.",
      },
      {
        title: "Expand S with one table lookup",
        board: traceMove(0),
        caption: "<code>S</code> is on top and the unread token is <code>a</code>. <code>M[S, a]</code> gives <code>S → a B a</code>. Pop <code>S</code> and put the right-hand symbols on the stack in <strong>reverse order</strong>, so the first <code>a</code> of the rule is worked on first. The input has not moved.",
      },
      {
        title: "Match the first a",
        board: traceMove(1),
        caption: "The stack top and lookahead now show the same terminal <code>a</code>. Pop that <code>a</code> from the stack and advance one token in the input. <code>B</code> is now on top and the first <code>b</code> is unread.",
      },
      {
        title: "Expand B before the first b",
        board: traceMove(2),
        caption: "<code>M[B, b]</code> gives <code>B → b B</code>. Pop <code>B</code> and push <code>B</code> then <code>b</code>. The little <code>b</code> now sits on top. The first <code>b</code> in the input is still unread.",
      },
      {
        title: "Match the first b",
        board: traceMove(3),
        caption: "Pop the top <code>b</code> and advance one token. The other <code>b</code> becomes the lookahead. The <code>B</code> waiting on top handles the rest of the middle.",
      },
      {
        title: "Expand B before the second b",
        board: traceMove(4),
        caption: "Same stack top, same lookahead. Use <code>M[B, b]</code> again. Put <code>B</code> below <code>b</code> so that this <code>b</code> can be matched next.",
      },
      {
        title: "Match the second b",
        board: traceMove(5),
        caption: "Pop the top <code>b</code> and move the input pointer one place. Now the stack top is <code>B</code> and the lookahead has changed to <code>a</code>. Predict the new table entry and whether the input will move.",
      },
      {
        title: "Pop B and keep a unread",
        board: traceMove(6),
        caption: "<code>M[B, a]</code> tells us to use <code>B → ε</code>. Pop <code>B</code> and push nothing. The waiting <code>a</code> underneath is now on top. The unread <code>a</code> stays where it is because an expansion does not match a token.",
      },
      {
        title: "Match the final a and accept",
        board: traceMove(7),
        caption: "Match the last <code>a</code>. We now have <code>$</code> at the stack top and <code>$</code> as the lookahead. Accept when both sides reach that marker.<br>Read the production rows in order to get the leftmost derivation <code>S ⇒ a B a ⇒ a b B a ⇒ a b b B a ⇒ a b b a</code>.",
      },
      {
        title: "Try zero b tokens",
        board: board('<p>After matching the first <code>a</code> of <code>a a</code></p>' +
          '<p>Stack <code>$ a B</code> · unread input <code>a $</code></p>' +
          '<p><code>M[B, a] = B → ε</code> → match final <code>a</code> → <strong>accept</strong></p>'),
        caption: "One <code>a</code> is required on each end. Zero <code>b</code> tokens are allowed. The lookahead of <code>a</code> immediately puts us in the FOLLOW cell for <code>B</code>.",
      },
      {
        title: "Find the error in a near miss",
        board: board('<p>After matching <code>a b b</code></p>' +
          '<p>Stack <code>$ a B</code> · unread input <code>$</code></p>' +
          '<p><code>M[B, $]</code> is blank → <strong>error</strong></p>'),
        caption: "The closing <code>a</code> is missing. <code>$</code> is outside <code>FOLLOW(B)</code>, so the empty rule is unavailable in that cell. A different error occurs if the stack top is a terminal and the unread token differs. In either case, record where the trace stops.",
      },
      {
        title: "Show exactly where two rules collide",
        board: board(grammar('S → A a', 'A → a | ε') +
          '<p><code>FIRST(a) = {a}</code> puts <code>A → a</code> in <code>M[A, a]</code>.</p>' +
          '<p><code>FOLLOW(A) = {a}</code> puts <code>A → ε</code> in that same cell.</p>' +
          '<p><strong><code>M[A, a]</code> has two rules. This grammar fails the LL(1) test.</strong></p>'),
        caption: "The same unread <code>a</code> could belong to <code>A</code> or to the terminal after it. This is a <strong>FIRST/FOLLOW conflict</strong>. A conflict is two competing productions in one cell. Two alternatives that both start with the same token cause a FIRST/FIRST conflict.<br>Lecture 11 p. 2 applies the same idea to <code>M[E, e]</code> for dangling else. A rewrite alone gives no guarantee. Show the exact colliding cell, with both productions.",
      },
      {
        title: "See the written trace together",
        board: board('<div style="display:flex;align-items:flex-start;flex-wrap:wrap;gap:1.25rem">' +
          '<div style="flex:1 1 19rem">' + traceTable(trace.slice(0, 5)) + '</div>' +
          '<div style="flex:1 1 19rem">' + traceTable(trace.slice(5), 6) + '</div></div>'),
        caption: "Write the stack and input as they were <strong>before</strong> the action in each row. When the top is a name, use the table. When a terminal matches, pop it and advance the input. Accept at <code>$</code> and <code>$</code>. For a full written answer, show the productions, sets, table and conclusion before the trace.",
      },
    ],
    checks: [
      {
        skill: "Find the next unread token",
        step: 2,
        prompt: "The parser has matched <code>x</code> in <code>x y z</code>. Which token is its one lookahead?",
        options: ["x", "y", "z", "$"],
        correct: 1,
        feedback: "Look at the first unread token. Only x has been matched so far.",
      },
      {
        skill: "Remove direct left recursion",
        step: 4,
        prompt: "Remove direct left recursion from <code>A → A x | y</code> using a fresh name <code>R</code>. Type just the right side of the new <code>A</code> rule.",
        correct: "y R",
        feedback: "Start the new A rule with the alternative that could leave the old loop, then put the name for the repeated tail after it.",
        help: "<p>Match <code>A → A α | β</code> with α equal to <code>x</code> and β equal to <code>y</code>. The name for the tail is <code>R</code>.</p>",
      },
      {
        skill: "Left-factor a shared opening",
        step: 5,
        prompt: "Factor only the alternatives that share a beginning in <code>G → m n | m | z</code>. Call the fresh name <code>H</code> and write just its right side. You can type <code>epsilon</code> for <code>ε</code>.",
        correct: ["n|ε", "ε|n", "n|epsilon", "epsilon|n"],
        feedback: "After you take m away from m n and plain m, one remainder has a token and the other is empty. The z alternative stays with G.",
        help: "<p>Start with <code>G → m H | z</code>. Write the two possible remainders of the grouped alternatives.</p>",
      },
      {
        skill: "Find FIRST of a sequence",
        step: 7,
        prompt: "Given <code>C → h | ε</code>, give <code>FIRST(C z)</code>. Type the entries separated by commas.",
        correct: ["h,z", "z,h", "{h,z}", "{z,h}"],
        feedback: "A nonempty C can start with h. If C disappears, the required z is exposed. Epsilon would require the whole sequence to disappear.",
      },
      {
        skill: "Carry FOLLOW across a nullable suffix",
        step: 9,
        prompt: "Given <code>S → U V</code>, <code>U → p</code> and <code>V → q | ε</code>, with start <code>S</code>, find <code>FOLLOW(U)</code>. Type the entries separated by commas.",
        correct: ["q,$", "$,q", "{q,$}", "{$,q}"],
        feedback: "Check what the suffix V can start with. Then ask what follows S if the whole suffix vanishes.",
      },
      {
        skill: "Place an ε rule in the table",
        step: 12,
        prompt: "Given <code>S → p N q</code> and <code>N → r N | ε</code>, name the column in row <code>N</code> that holds <code>N → ε</code>. Type a single symbol.",
        correct: "q",
        feedback: "Find N in the start rule and read what comes right after it. Put the empty production under that token.",
      },
      {
        skill: "Explain a table conflict",
        step: 24,
        prompt: "<code>S → N x</code> and <code>N → x | ε</code>. Which two reasons put rules in <code>M[N, x]</code>? Select both.",
        options: [
          "x starts the right side of N → x.",
          "x follows N in S → N x, so N → ε also goes under x.",
          "ε is a lookahead that shares the x column.",
          "Every rule goes into the first terminal column.",
        ],
        correct: [0, 1],
        feedback: "Check FIRST of the nonempty right side and FOLLOW of N separately. Both uses of x point to the same cell.",
      },
      {
        skill: "Push a right side onto the stack",
        step: 14,
        prompt: "Stack <code>$ d K</code>, with top on the right. The table says <code>K → p R q</code>. What is the stack immediately after the expansion? Type it from bottom to top.",
        correct: "$ d q R p",
        feedback: "Keep $ and d. Pop K, then add q, R, p in that order so the first symbol p is on top.",
      },
      {
        skill: "Keep input still on an ε move",
        step: 20,
        prompt: "The stack is <code>$ q N</code> and the unread input is <code>q $</code>. You use <code>N → ε</code>. What happens to the unread q?",
        options: [
          "It stays unread because the empty rule pops N and consumes nothing.",
          "It is consumed because it selected the rule.",
          "It is consumed because ε is written on the right side.",
        ],
        correct: 0,
        feedback: "Use the lookahead for a table lookup, then move the input only on a terminal match. Applying an empty rule is an expansion.",
      },
      {
        skill: "Find the blank cell for an error",
        step: 23,
        prompt: "Given <code>S → p N q</code> and <code>N → r N | ε</code>, input <code>p r</code> has been fully read. Stack top is <code>N</code>. Where does the trace stop?",
        options: [
          "Accept because the input is fully read.",
          "Error because M[N, $] is blank.",
          "Use M[N, q] because q is required.",
        ],
        correct: 1,
        feedback: "Use the actual end marker as the column. q is a required token after N, but it is missing from this input.",
      },
    ],
    paper: {
      prompt: '<p>On a blank page, start with <code>S → p R q | p s</code> and <code>R → R r | t</code>. Start symbol <code>S</code>. Work without the solution first.</p>' +
        '<ol><li>Left-factor <code>S</code> and remove the direct left recursion in <code>R</code>. Show the common beginning and the repeated ending.</li>' +
        '<li>Compute FIRST and FOLLOW of every non-terminal in the new grammar. Show how FOLLOW reaches the name that can vanish.</li>' +
        '<li>Build the LL(1) table and justify the verdict.</li>' +
        '<li>Trace <code>p t r q</code>, with the stack top on the right. Show every expansion and match on its own row.</li></ol>',
      solution: '<p><strong>12 practice marks.</strong> Names for fresh non-terminals may differ.</p>' +
        '<p><strong>Rewrites · 3 marks</strong><br><code>S → p C</code>, <code>C → R q | s</code>. The shared beginning is <code>p</code> (1 mark).<br>' +
        '<code>R → t R′</code>, <code>R′ → r R′ | ε</code>. Start with <code>t</code> (1 mark), then repeat <code>r</code> or stop (1 mark).</p>' +
        '<p><strong>Sets · 3 marks</strong></p>' +
        table(['Name', 'FIRST', 'FOLLOW'], [
          ['<code>S</code>', '<code>{p}</code>', '<code>{$}</code>'],
          ['<code>C</code>', '<code>{t, s}</code>', '<code>{$}</code>'],
          ['<code>R</code>', '<code>{t}</code>', '<code>{q}</code>'],
          ['<code>R′</code>', '<code>{r, ε}</code>', '<code>{q}</code>'],
        ]) +
        '<p>1 mark for all FIRST sets. 1 mark for FOLLOW of <code>S</code>, <code>C</code> and <code>R</code>. ' +
        '1 mark for explaining that <code>R′</code> is last in <code>R → t R′</code>, so it inherits <code>q</code> from <code>FOLLOW(R)</code>. <code>C</code> is last in <code>S → p C</code> and inherits <code>$</code>.</p>' +
        '<p><strong>Table · 3 marks</strong> · A dot marks an error cell.</p>' +
        table(['Row', 'p', 'q', 'r', 's', 't', '$'], [
          ['<code>S</code>', '<code>S → p C</code>', '·', '·', '·', '·', '·'],
          ['<code>C</code>', '·', '·', '·', '<code>C → s</code>', '<code>C → R q</code>', '·'],
          ['<code>R</code>', '·', '·', '·', '·', '<code>R → t R′</code>', '·'],
          ['<code>R′</code>', '·', '<code>R′ → ε</code>', '<code>R′ → r R′</code>', '·', '·', '·'],
        ]) +
        '<p>1 mark for the FIRST placements in <code>S</code> and <code>C</code>. 1 mark for the FIRST placements in <code>R</code> and <code>R′</code>. ' +
        '1 mark for the FOLLOW placement <code>M[R′, q]</code> and the verdict: every cell contains at most one rule, so the rewritten grammar is LL(1).</p>' +
        '<p><strong>Trace · 3 marks</strong></p>' +
        traceTable([
          ['$ S', 'p t r q $', 'Apply S → p C'],
          ['$ C p', 'p t r q $', 'Match p'],
          ['$ C', 't r q $', 'Apply C → R q'],
          ['$ q R', 't r q $', 'Apply R → t R′'],
          ['$ q R′ t', 't r q $', 'Match t'],
          ['$ q R′', 'r q $', 'Apply R′ → r R′'],
          ['$ q R′ r', 'r q $', 'Match r'],
          ['$ q R′', 'q $', 'Apply R′ → ε'],
          ['$ q', 'q $', 'Match q'],
          ['$', '$', 'Accept'],
        ]) +
        '<p>1 mark for the stack order in the first four rows. 1 mark for matching <code>t</code> and expanding and matching <code>r</code>. ' +
        '1 mark for leaving <code>q</code> unread on the empty expansion, then matching it and accepting with both sides at <code>$</code>.</p>',
    },
  };
})();
