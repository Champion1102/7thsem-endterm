const sourceLine = 'total = 10 + 1';
const tokens = [['total', 'name'], ['=', 'assignment'], ['10', 'number'], ['+', 'addition'], ['1', 'number']];

function strip(items, active = -1) {
  return `<div class="example-strip">${items.map((item, i) =>
    `<span class="example-cell${i === active ? ' current' : ''}" style="--i:${i}">${item}</span>`).join('')}</div>`;
}

function flow(items, active) {
  return `<div class="example-flow">${items.map((item, i) =>
    `${i ? '<span class="example-arrow" aria-hidden="true">→</span>' : ''}<div class="example-node${i === active ? ' current' : ''}" style="--i:${i}">${item}</div>`).join('')}</div>`;
}

function examples(items) {
  return `<div class="example-outcomes">${items.map(([value, label], i) =>
    `<div class="example-node" style="--i:${i}"><strong>${value}</strong><span>${label}</span></div>`).join('')}</div>`;
}

const steps = [
  {
    title: 'Start with one instruction', short: 'Program and source code',
    text: '<p>A <strong>program</strong> tells a computer what to do. This line says to add 10 and 1, and keep the result under the name total.</p><p>The text we write to give those instructions is called <strong>source code</strong>.</p>',
    visual: `<p class="example-label">A line of source code</p><p class="example-code">${sourceLine}</p>`,
    question: 'Which is the source code, the line you see or the result of the addition?',
    answer: 'The line you see. The result comes from carrying out the instruction.',
    note: 'Read the line as an instruction.',
  },
  {
    title: 'What a compiler does', short: 'The compiler',
    text: '<p>A <strong>compiler</strong> is a program that translates source code into another form.</p><p>One possible output is <strong>machine instructions</strong>, small commands the computer can run. The source code goes in, and translated code comes out.</p>',
    visual: flow(['Source code<span>What you write</span>', 'Compiler<span>Translates</span>', 'Output<span>Translated code</span>'], 1),
    question: 'What does the compiler receive, and what does it produce?',
    answer: 'It receives source code and produces translated code.',
    note: 'Follow the arrows from input to output.',
  },
  {
    title: 'The first jobs inside a compiler', short: 'Compiler stages',
    text: '<p>The compiler works in steps called <strong>stages</strong>. The letters, digits and marks in the source are <strong>characters</strong>.</p><p>First, a <strong>lexer</strong> groups those characters into pieces. Next, a <strong>parser</strong> checks how the pieces fit together. Later steps check what the code means and work toward the output.</p>',
    visual: flow(['Lexer<span>Find pieces</span>', 'Parser<span>Check structure</span>', 'Meaning check<span>Check use</span>', 'Translate<span>Work toward output</span>'], 0),
    question: 'Which stage finds the pieces in the source text?',
    answer: 'The lexer. The parser gets those pieces afterward.',
    note: 'Start on the left. The last box groups later jobs.',
  },
  {
    title: 'Watch the lexer find the pieces', short: 'Lexical analysis',
    text: '<p>The <strong>lexer</strong> reads the source from left to right. It groups letters into <strong>total</strong> and digits into <strong>10</strong>.</p><p>The signs = and + get a piece each. Spaces help separate pieces here and are skipped.</p>',
    definition: 'The job of grouping and labelling source text is called lexical analysis.',
    visual: `<p class="example-code">${sourceLine}</p><p class="example-arrow" aria-hidden="true">↓</p>${strip(tokens.map(([value]) => value), 2)}`,
    question: 'How many pieces are there? Do the two digits in 10 make one piece together?',
    answer: 'Five pieces. 10 is one piece made of two characters.',
    note: 'Watch the line separate into five pieces.',
  },
  {
    title: 'Give each piece a kind', short: 'Tokens and kinds',
    text: '<p>A <strong>token</strong> is one piece together with its <strong>kind</strong>. The exact text 10 has the kind number. So does 1, even though it is written differently.</p><p>Names such as total are called <strong>identifiers</strong>. A written value such as 10 is a <strong>literal</strong>.</p>',
    visual: examples(tokens),
    question: 'Which two pieces have the same kind?',
    answer: '10 and 1 both have the kind number. Their exact written text is different.',
    note: 'Read the exact text above each label.',
  },
  {
    title: 'Names, special words and signs', short: 'Keywords and operators',
    text: '<p>An <strong>identifier</strong> is a name the programmer chooses, such as total. A <strong>keyword</strong> is a word the language reserves for a particular job, often if.</p><p>An <strong>operator</strong> is a sign that tells us to do something, such as + for addition or = for keeping a value under a name in this example.</p>',
    visual: examples([['total', 'identifier'], ['if', 'keyword'], ['10', 'literal'], ['+', 'operator']]),
    question: 'In count + 42, which piece is a name and which piece is a written value?',
    answer: 'count is a name, so it is an identifier. 42 is a written value, so it is a literal.',
    note: 'Compare the jobs of the four kinds.',
  },
  {
    title: 'Choose the symbols we can use', short: 'Symbols and alphabet',
    text: '<p>Now look at the written digits of 10. A <strong>symbol</strong> is one item we can read. Here a digit is one symbol.</p><p>We will use 0 and 1 for our next examples. The collection of allowed symbols is called the <strong>alphabet</strong>.</p>',
    definition: 'We call a collection like this a set. The braces in {0, 1} show which symbols are in it.',
    visual: `<p class="example-code">{0, 1}</p>${strip(['0', '1'])}`,
    question: 'Is 2 in this alphabet?',
    answer: 'No. This example allows two symbols, 0 and 1.',
    note: 'These are the two allowed tiles.',
  },
  {
    title: 'Put symbols into a row', short: 'Strings and length',
    text: '<p>A <strong>string</strong> is a row of symbols in a certain order. The string 10 has 1 first and 0 second.</p><p>Its <strong>length</strong> is 2, because there are two positions. Changing the order gives the different string 01.</p>',
    visual: `<p class="example-label">Read each row left to right</p>${strip(['1', '0'], 0)}${strip(['0', '1'], 0)}`,
    question: 'How long is 101? How many different symbols does it use?',
    answer: 'It has three positions and uses two different symbols, 0 and 1.',
    note: 'Compare the first position in each row.',
  },
  {
    title: 'A row can contain nothing', short: 'The empty string',
    text: '<p>An <strong>empty string</strong> contains zero symbols. We write it as <strong>ε</strong>, pronounced epsilon.</p><p>The string 0 has one symbol, because there is a digit in its first position.</p>',
    visual: examples([['ε', 'empty row · length 0'], ['0', 'one digit · length 1']]),
    question: 'Which string has length zero, ε or 0?',
    answer: 'ε. The digit 0 takes one position.',
    note: 'Count positions, even when the digit itself is 0.',
  },
  {
    title: 'Make a collection of strings', short: 'A language',
    text: '<p>A <strong>language</strong> is a set of strings. For this example, let our language contain every string made from 0s and 1s that <strong>ends in 1</strong>.</p><p>The string 01 fits that rule. The string 10 ends in 0, so it is outside this collection.</p>',
    visual: examples([['01', 'fits the rule'], ['1', 'fits the rule'], ['10', 'outside'], ['ε', 'outside']]),
    question: 'Does 101 belong to the language of strings ending in 1?',
    answer: 'Yes. Its last symbol is 1.',
    note: 'Look at the last digit before judging each row.',
  },
  {
    title: 'Write a rule as a pattern', short: 'What a regex does',
    text: '<p>A <strong>regular expression</strong>, or regex, writes a rule for which strings fit. In this lesson we check the <strong>whole string</strong>.</p><p>The pattern 1 fits the one-symbol string 1. The string 10 has an extra symbol.</p>',
    visual: `<p class="example-code">1</p>${examples([['1', 'matches the whole row'], ['10', 'outside the pattern']])}`,
    question: 'Does the whole string 11 match the pattern 1?',
    answer: 'No. The pattern asks for exactly one symbol, 1.',
    note: 'Compare the whole example with the pattern above it.',
  },
  {
    title: 'Choose either side', short: 'Choice · union',
    motion: 'choice',
    question: 'Does 0|1 also match 01?',
    answer: 'No. Each choice gives just one digit.',
  },
  {
    title: 'Join two patterns in order', short: 'Joining · concatenation',
    motion: 'join',
    question: 'Does 10 match the pattern 01?',
    answer: 'No. It has the two digits in the opposite order.',
  },
  {
    title: 'Repeat zero or more times', short: 'Repetition · star',
    motion: 'star',
    question: 'Do ε and aaa both match a*?',
    answer: 'Yes. They use zero and three copies of a.',
  },
  {
    title: 'Repeat a choice', short: 'Grouping with parentheses',
    motion: 'repeat',
    question: 'How many repeats make ε? How many repeats make the one-digit row 0?',
    answer: 'Zero repeats make the empty row, ε. One repeat can choose 0 and put that digit in the row.',
  },
  {
    title: 'Build the rule “ends in 1”', short: 'A full pattern',
    motion: 'ending',
    question: 'For 1 and 01, point to the digit supplied by the required last 1. How many repeats came before it?',
    answer: 'In both rows the final 1 comes from outside the group. The row 1 has zero repeats first. The row 01 has one repeat first, which gives 0.',
  },
];

const parts = [
  { label: 'Code and tokens', start: 0, end: 6 },
  { label: 'Symbols and strings', start: 6, end: 10 },
  { label: 'Writing patterns', start: 10, end: steps.length },
];
