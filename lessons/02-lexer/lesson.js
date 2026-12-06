(() => {
  const escapeHTML = value => value.replace(/[&<>"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
  })[char]);
  const code = value => `<code>${escapeHTML(value)}</code>`;
  const pre = (value, { focus = false } = {}) =>
    `<pre${focus ? " data-focus" : ""}><code>${escapeHTML(value)}</code></pre>`;
  const table = (headers, rows, { trace = false } = {}) => `<table${trace ? ' class="lexer-trace"' : ''}><thead><tr>${headers.map(header =>
    `<th scope="col">${header}</th>`).join("")}</tr></thead><tbody>${rows.map(row =>
    `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const tiles = (text, start, end) => `<div class="study-tiles" aria-label="${escapeHTML(text)}">${Array.from(text, (char, index) =>
    `<span${index >= start && index < end ? ' class="active"' : ''}>${char === " " ? "·" : escapeHTML(char)}</span>`
  ).join("")}</div>`;
  const flow = (...items) => `<div class="study-flow" data-focus>${items.map((item, index) => (
    `${index ? '<span aria-hidden="true">→</span>' : ''}<span>${item}</span>`
  )).join("")}</div>`;

  const scanFile = String.raw`%{
#include <stdio.h>
%}
%option noyywrap
DIGIT [0-9]
%%
[ \t]+      ;
"if"        { printf("<IF>"); }
[a-z]+      { printf("<ID:%s>", yytext); }
"="|"=="    { printf("<OP:%s>", yytext); }
{DIGIT}+    { printf("<NUM:%s>", yytext); }
\n          { printf("\n"); }
.           { printf("<?%s>", yytext); }
%%
int main(void) { yylex(); return 0; }`;

  const number = String.raw`num [0-9]+(\.[0-9]+)?`;
  const numericAction = "{num} { yylval = atof(yytext); return NUM; }";
  const buildCommand = "gcc lex.yy.c y.tab.c -o result -lm";
  const boardLayout = `<style>
    .lexer-scene { display: grid; justify-items: center; gap: 10px; }
    .lexer-scene > :is(p, table, pre) { margin-block: 0; }
    .lexer-scene table { width: 100%; }
    @media (max-height: 800px) {
      #walk-board:has(.lexer-scene) { min-height: 0; padding-block: 12px; }
      .lexer-scene { gap: 7px; }
      .lexer-scene :is(.study-tiles, .study-flow) { font-size: 1.25rem; }
      .lexer-scene :is(.study-tiles, .study-flow) > span { padding: .17em .49em; }
      .lexer-scene :is(th, td) { padding-block: 3px; }
      .lexer-scene pre { padding-block: 7px; }
    }
  </style>`;
  const traceMotion = `<style>
    @media (prefers-reduced-motion: no-preference) {
      .lexer-trace tbody tr { animation: lexer-trace-row .55s ease-out both; }
      .lexer-trace tbody tr:nth-child(2) { animation-delay: .65s; }
      .lexer-trace tbody tr:nth-child(3) { animation-delay: 1.3s; }
      .lexer-end { animation: lexer-trace-row .55s 1.95s ease-out both; }
      @keyframes lexer-trace-row {
        from { opacity: 0; transform: translateY(5px); }
        to { opacity: 1; transform: translateY(0); }
      }
    }
  </style>`;

  window.courseLesson = {
    title: "Lexical analysis and Lex/Flex",
    intro: "Turn a row of characters into labelled pieces, then use the same matching method to fill the kinds of Lex blanks asked in the mid-semester papers.",
    sources: [
      {
        name: "00 - Index.txt · Theory of Automata and Compiler Design - Lecture Notes",
        detail: "The nested archive indexes scanner decisions in Lecture 05, generated scanners in Lecture 07 and Lex/Yacc with Lab 2 in Lecture 15. Lecture 14 - Lecture 21.pdf, PDF pp. 20–22, introduces Yacc and a Bison calculator.",
      },
      {
        name: "Lecture 05 - Notes.pdf · PDF pp. 4–6, 16, 22–24",
        detail: "Original longest-match example `>=z`, equal-length IF/ID tie, whitespace and structured token output. The lesson traces the same decisions on a shortened Notebook input.",
      },
      {
        name: "The Compiler Notebook.html · §§1.1, 1.16, 1.19 and 3.14",
        detail: "The standalone scanner adapts §1.19's first example line by removing spaces around == (if iffy==42), naming DIGIT and retaining its letters-only [a-z]+ rule and print format. §3.14 describes the generated parser and shared token header.",
      },
      {
        name: "Lecture 07 - L10_Lex_Part2.pdf · PDF pp. 2–5, 9, 11–13",
        detail: "Three sections, Lex rules and user code, manual versus generated scanners, boundary cases and checking both implementations against the same expected output.",
      },
      {
        name: "Lecture 15 - Lec22_Lex_and_Yacc.pptx.pdf · PDF pp. 7–9, 14, 16–17",
        detail: "Pattern syntax, longest match then source order, file anatomy, generated filenames and the yylex/yytext/yyleng/yylval interface. The slide gives bison -dy as a way to generate Yacc filenames. It shows -ll and -ly; Set A provides its own yywrap and main. Its call to pow is covered by -lm.",
      },
      {
        name: "Lecture 15 - Lab2-20261007T063754Z-1-001.zip",
        detail: "Lab2/countLWC.l, lines 5–9, uses the Set B counting rules. Lab2/LongestW.l, lines 9–16, uses a letter-only longest-word rule; Set B uses non-whitespace instead. Lab2/expr1.y, lines 43–49, builds both generated C files.",
      },
      {
        name: "CD MidSem 2026 Written Set A.docx.pdf · Q2 (5 marks), PDF pp. 3–5",
        detail: "Original lexer blanks are Part 1 Items 1–2 on pp. 3–4; Part 3 Item 5 on p. 5 asks for the compile command. The lesson works those items and supplies 12.5 and 12. as teaching examples.",
      },
      {
        name: "CD MidSem 2026 Written Set B_2023.pdf · Re-Mid Q2 (5 marks), PDF pp. 3–5",
        detail: "Original input Hi All !!!!! and last printf appear in Item 5, p. 5. The lesson works that exact output and traces counters for the visible characters. Blank-page practice adapts Items 1–5 with a new input, an explicit newline and a tie.",
      },
    ],
    chapters: [
      { title: "Read the input as pieces", time: 0, step: 1 },
      { title: "Use rule order on a tie", time: 45.067, step: 2 },
      { title: "Take the longest match", time: 72.933, step: 3 },
      { title: "Read a three-section Lex file", time: 131.733, step: 4 },
      { title: "Follow the action", time: 179.367, step: 5 },
      { title: "Trace the exam counters", time: 209.6, step: 6 },
      { title: "Return a number to the parser", time: 302.8, step: 7 },
      { title: "Build the scanner", time: 352.967, step: 8 },
    ],
    steps: [
      {
        title: "Read the input as pieces",
        board: `<p>Start with the same row a scanner sees. Each middle dot shows a space.</p>
          ${tiles("if iffy==42", 3, 7)}
          ${table(["Exact text · lexeme", "Category · token kind", "Rule · pattern"], [
            [code("iffy"), code("ID") + " (identifier or name)", code("[a-z]+")],
          ])}`,
        caption: `Lexical analysis groups raw characters into meaningful pieces. A <strong>lexeme</strong> is the exact text. A <strong>token kind</strong> labels it. A <strong>pattern</strong> describes what text fits. Here ${code("[a-z]")} matches one lowercase letter and ${code("+")} repeats that letter class one or more times.`,
      },
      {
        title: "Use rule order on a tie",
        board: `<p>Start at the first unread character. The space stays unread while these rules compete.</p>
          ${tiles("if iffy==42", 0, 2)}
          ${table(["Order in file", "Text matched here", "Length"], [
            [code('1. "if"'), code("if"), "2"],
            [code("2. [a-z]+"), code("if"), "2"],
          ])}
          ${flow("2 = 2", "Earlier rule wins", code("<IF>"))}`,
        caption: `Compare the lengths first. Here both candidates match the first two characters, so choose the earlier rule. The scanner consumes those two letters. At the next position the whitespace rule consumes the space without printing.`,
      },
      {
        title: "Take the longest match",
        board: `${tiles("iffy==42", 0, 4)}${traceMotion}
          ${table(["At the next unread position", "Candidate matches", "Write"], [
            [code("iffy==42"), `${code("if")} (2), ${code("iffy")} (4)`, code("<ID:iffy>")],
            [code("==42"), `${code("=")} (1), ${code("==")} (2)`, code("<OP:==>")],
            [code("42"), `${code("42")} (2)`, code("<NUM:42>")],
          ], { trace: true })}
          <div class="lexer-end">${flow("Whole printed result", code("<IF><ID:iffy><OP:==><NUM:42>"))}</div>`,
        caption: `At each new position, use the longest valid piece. This is <strong>maximal munch</strong>. A hand-written scanner can look ahead at the second equals sign, consume it if it matches, then begin the next token at ${code("4")}. Only use rule order when the longest candidates have equal length.`,
      },
      {
        title: "Read a three-section Lex file",
        board: `<div class="study-diagram" data-focus>${table(["Section", "What goes here"], [
            ["Definitions", `C includes inside ${code("%{ … %}")}, Flex options and named patterns. ${code("DIGIT [0-9]")} names one digit.`],
            ["Rules", `Between two ${code("%%")} lines. A line pairs a pattern with what to do, such as ${code('{DIGIT}+    { printf("<NUM:%s>", yytext); }')}.`],
            ["User code", `After the second ${code("%%")}. Ordinary C, such as ${code("int main(void) { yylex(); return 0; }")}.`],
          ])}</div>
          <details><summary>Read the whole scan.l file</summary>${pre(scanFile)}</details>`,
        caption: `Think <strong>set up → match and act → run</strong>. Flex generates ${code("yylex()")} from the rules. In this standalone program, ${code("main()")} calls it and ${code("%option noyywrap")} says to finish at end of input.`,
      },
      {
        title: "Follow the action",
        board: `${tiles("42", 0, 2)}
          ${flow(code("{DIGIT}+"), `${code('yytext = "42"')} and ${code("yyleng = 2")}`, code("<NUM:42>"))}
          ${table(["Pattern–action pair", "What the action does"], [
            [code(String.raw`[ \t]+ ;`), "Consume a run of spaces or tabs and print nothing."],
            [code(String.raw`\n { printf("\n"); }`), "Print a newline. It has its own rule."],
            [code('. { printf("<?%s>", yytext); }'), `Report one other character, such as ${code("<?@>")} for ${code("@")}. Then keep scanning.`],
          ])}`,
        caption: `${code("yytext")} holds the current matched characters. ${code("yyleng")} counts them. The standalone action prints the lexeme. The dot rule goes last so legitimate one-character matches win ties. A dot by itself excludes newline.`,
      },
      {
        title: "Trace the exam counters",
        board: `<p><strong>Original Re-Mid Set B Q2, Item 5.</strong> Count every matched character. Count a word for every non-whitespace run.</p>
          ${tiles("Hi All !!!!!", 7, 12)}${traceMotion}
          ${table(["Match", "Chars so far", "Words so far", "Saved text / length"], [
            [code("Hi"), "2", "1", code("Hi / 2")],
            ["space, then " + code("All"), "6", "2", code("All / 3")],
            ["space, then " + code("!!!!!"), "12", "3", code("!!!!! / 5")],
          ], { trace: true })}
          <div class="lexer-end">${flow(code("longWord, longest"), code("Longest word is: !!!!! (Length: 5)"))}</div>
          <details><summary>Review the original written blanks</summary>
            <ol>
              <li>On a newline, add ${code("nchar++;")} after the given ${code("nline++;")}.</li>
              <li>On a word, write ${code("nword++; nchar += yyleng;")}.</li>
              <li>Use ${code("yyleng > longest")}. The first two arguments to ${code("strncpy")} are ${code("longWord, yytext")} in destination, source order.</li>
              <li>Pass ${code("longWord, longest")} to the final ${code("printf")}.</li>
            </ol>
          </details>`,
        caption: `${code(String.raw`[^ \t\n]+`)} matches one or more characters other than space, tab and newline. Use ${code("nword++; nchar += yyleng;")} on a word. Save ${code("yytext")} into ${code("longWord")} only if ${code("yyleng > longest")}. A space also counts as one character. A trailing newline would increase ${code("nline")} and ${code("nchar")} by one each. The paper asks for the final longest-word print.`,
      },
      {
        title: "Return a number to the parser",
        board: `<p><strong>Original Mid-Sem Set A Q2, Part 1.</strong> Build a number from a digit run and an optional decimal part.</p>
          ${pre(number, { focus: true })}
          ${table(["Input", "Number rule takes", "Next unread"], [
            [code("12"), code("12"), "End of input"],
            [code("12.5"), code("12.5"), "End of input"],
            [code("12."), code("12"), code(".")],
          ])}
          ${pre(numericAction)}
          ${flow(code('yytext = "12.5"'), code("yylval = 12.5"), code("return NUM"))}`,
        caption: `${code(String.raw`\.`)} matches a literal dot. ${code("?")} makes the whole parenthesized group optional. The group includes at least one digit, so a bare dot stays unread. ${code("atof(yytext)")} converts the matched text. Assign it to ${code("yylval")}, then return ${code("NUM")} so the parser gets the value and the token kind.`,
      },
      {
        title: "Build the scanner",
        board: `<p><strong>Standalone scanner</strong></p>
          ${flow(code("flex scan.l"), code("lex.yy.c"), code("gcc lex.yy.c -o scan"), code("./scan"))}
          <p><strong>Mid-Sem Set A Q2, Part 3.</strong> Flex makes the scanner. Yacc makes the parser and the shared header.</p>
          ${table(["Provided command", "Generated files"], [
            [code("flex Expr.l"), code("lex.yy.c")],
            [code("yacc -d Expr.y"), `${code("y.tab.c")} and ${code("y.tab.h")}`],
          ])}
          ${pre(buildCommand)}
          <details><summary>Run Set A with your local tools</summary>
            <p>The lecture gives ${code("bison -dy Expr.y")} as another way to create ${code("y.tab.c")} and ${code("y.tab.h")}. If your Yacc puts only token numbers in the header, include ${code("extern YYSTYPE yylval;")} in the lexer's ${code("%{ … %}")} block so the lexer can see the parser's value variable.</p>
          </details>`,
        caption: `Compile both generated C files into ${code("result")}. ${code("y.tab.h")} gives the scanner and parser the same token codes. ${code("-lm")} links the math library used by ${code("pow")} in Set A. The given lexer supplies ${code("yywrap()")} and the parser supplies ${code("main()")}.`,
      },
    ].map(step => ({ ...step, board: `${boardLayout}<div class="lexer-scene">${step.board}</div>` })),
    checks: [
      {
        skill: "Recognise a lexeme",
        step: 1,
        prompt: `The name ${code("rate")} is classified as ${code("ID")}. What is its lexeme?`,
        options: ["ID", "rate", "[a-z]+"],
        correct: 1,
        feedback: "The lexeme is rate, the four actual characters in the input. ID is the category and [a-z]+ is the pattern.",
      },
      {
        skill: "Explain priority",
        step: 2,
        prompt: `Suppose you swap the rules, putting ${code("[a-z]+")} before ${code('"if"')}. The next input is ${code("if")} followed by a space. Why does the winner change?`,
        options: ["The letter rule now matches three characters.", "The exact word rule still beats the letter rule.", "Both match two characters and the letter rule now comes first."],
        correct: 2,
        feedback: "The first space still ends each candidate after i and f. When both lengths are two, the earlier rule wins. Here ID wins.",
      },
      {
        skill: "Produce an output trace",
        step: 3,
        prompt: `Use the original ${code("scan.l")} rules. Write exactly the output for ${code("ifx=if")} with no trailing newline.`,
        correct: "<ID:ifx><OP:=><IF>",
        feedback: "ID takes all three letters in ifx, OP takes the single equals sign, then IF wins the two-character tie at the end.",
        help: `<p>Compare ${code('"if"')} and ${code("[a-z]+")} starting with the first character. Restart at the first unread position after each match.</p>`,
      },
      {
        skill: "Recognise a Lex section",
        step: 4,
        prompt: `Where should the line ${code("DIGIT [0-9]")} go?`,
        options: ["Before the first %%", "Between the %% lines", "After the second %%"],
        correct: 0,
        feedback: "DIGIT gives a pattern a reusable name. Put that definition above the first %%. A rule can then use {DIGIT} between the dividers.",
      },
      {
        skill: "Produce a match length",
        step: 5,
        prompt: `The pattern ${code("{DIGIT}+")} matches ${code("007")}. Write the value of ${code("yyleng")} as a number.`,
        correct: "3",
        feedback: "The action sees all three characters: 0, 0, and 7. yyleng counts matched characters, including both leading zeros.",
      },
      {
        skill: "Produce a counter update",
        step: 6,
        prompt: `In the Set B word action, fill the right side in ${code("nchar += _____;")}. Add the length of the current match.`,
        correct: ["yyleng", "strlen(yytext)"],
        feedback: "Add the length of the whole matched run. The course uses yyleng. strlen(yytext) gives the same length for the ordinary text used in the question.",
        help: `<p>If the match is ${code("All")}, you must add three to the character total in a single action.</p>`,
      },
      {
        skill: "Produce a named number pattern",
        step: 7,
        whitespace: "exact",
        prompt: `Write just the regex for the Set A ${code("num")} definition. It should take ${code("8")} or ${code("8.25")}, with at least one digit before the dot and at least one after it if present.`,
        correct: [
          String.raw`[0-9]+(\.[0-9]+)?`,
          String.raw`[0-9]+("."[0-9]+)?`, String.raw`[0-9]+([.][0-9]+)?`,
          String.raw`[[:digit:]]+(\.[[:digit:]]+)?`, String.raw`[[:digit:]]+([.][[:digit:]]+)?`,
        ],
        feedback: "Write one or more digits, followed by an optional group containing a literal dot and one or more digits. The checker accepts common spellings. If yours differs, test it with 8, 8.25 and 8. and compare its match lengths.",
        help: `<p>Give ${code("?")} a whole parenthesized group to make optional. Group the dot with the digits that must follow it.</p>`,
      },
      {
        skill: "Produce the parser value assignment",
        step: 7,
        prompt: `Fill the left side of ${code("_____ = atof(yytext);")} in the original Set A lexer.`,
        correct: "yylval",
        feedback: "yylval carries the converted numeric value to the parser. yytext holds the original matched characters.",
      },
      {
        skill: "Produce a build command",
        step: 8,
        whitespace: "tokens",
        prompt: `After ${code("flex Expr.l")} and ${code("yacc -d Expr.y")}, write the compile command for Set A. Name the output ${code("result")} and include the math library.`,
        correct: [
          buildCommand, "gcc y.tab.c lex.yy.c -o result -lm", "gcc -o result lex.yy.c y.tab.c -lm",
          "gcc -o result y.tab.c lex.yy.c -lm", "cc lex.yy.c y.tab.c -o result -lm", "cc y.tab.c lex.yy.c -o result -lm",
        ],
        feedback: "Compile lex.yy.c and y.tab.c together. Use -o result for the executable name and -lm for the call to pow. The checker accepts common GCC or cc orderings.",
      },
    ],
    paper: {
      prompt: `<p><strong>Fresh written question · adapted from Re-Mid Set B Q2, Items 1–5.</strong> Start from a blank page. Fill the five labelled parts and trace the input by hand. A word is a run of characters other than a space, tab or newline. Keep the first word when two words have the same longest length.</p>
        ${pre(String.raw`%{
#include <stdio.h>
#include <string.h>
int nchar = 0, nword = 0, nline = 0, longest = 0;
char longWord[256] = "";
%}
%option noyywrap
%%
\n          { nline++; [1] }
[^ \t\n]+ {
    [2]
    if ([3a]) {
        longest = yyleng;
        strncpy([3b], [3c], sizeof(longWord) - 1);
        longWord[sizeof(longWord) - 1] = '\0';
    }
}
.           { nchar++; }
%%
int main(void) {
    yylex();
    printf("Chars\tWords\tLines\n");
    printf("%d\t%d\t%d\n", nchar, nword, nline);
    printf("Longest word is: %s (Length: %d)\n", [4a], [4b]);
    return 0;
}`)}
        <p><strong>[5]</strong> The input has one space on each line and exactly one newline, between the two lines below. Write the complete three lines of output. Show the character total and the saved longest word after every match.</p>
        ${pre("No !!!!\nGo ??!!")}`,
      solution: `<p><strong>Self-mark out of 5.</strong> Give one mark for each numbered part whose answer matches the criteria below.</p>
        <ol>
          <li>Write ${code("nchar++;")}. The newline counts as a character and the given ${code("nline++;")} also counts it as a line.</li>
          <li>Write both ${code("nword++;")} and ${code("nchar += yyleng;")}. One run is one word and contributes all its characters.</li>
          <li>Write ${code("yyleng > longest")} in [3a], ${code("longWord")} in [3b], and ${code("yytext")} in [3c]. The strict comparison keeps the earlier run on a tie. Copy into the saved array from the current text.</li>
          <li>Write ${code("longWord, longest")} as the two printf arguments. The text fills %s, the length fills %d.</li>
          <li>Write the output below and show why the second length-4 word leaves the saved word unchanged.</li>
        </ol>
        ${pre("Chars\tWords\tLines\n15\t4\t1\nLongest word is: !!!! (Length: 4)")}
        ${table(["Match", "Chars", "Words", "Lines", "Saved text / length"], [
          [code("No"), "2", "1", "0", code("No / 2")],
          ["space", "3", "1", "0", code("No / 2")],
          [code("!!!!"), "7", "2", "0", code("!!!! / 4")],
          ["newline", "8", "2", "1", code("!!!! / 4")],
          [code("Go"), "10", "3", "1", code("!!!! / 4")],
          ["space", "11", "3", "1", code("!!!! / 4")],
          [code("??!!"), "15", "4", "1", code("!!!! / 4")],
        ])}
        <p><a href="course-topic.html?topic=lexer&amp;stage=walkthrough&amp;step=6">Review the exam counters</a> for the trace or the saved word. <a href="course-topic.html?topic=lexer&amp;stage=walkthrough&amp;step=5">Review the match action</a> for ${code("yytext")} and ${code("yyleng")}.</p>`,
    },
  };
})();
