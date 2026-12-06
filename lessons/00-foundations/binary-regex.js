// In the writing exercise, build the strings a pattern can make up to four digits.
// The finite sample shows counterexamples and leaves the proof to the learner.
const regexExampleLimit = 4;

function joinExamples(left, right) {
  const joined = new Set();
  for (const before of left) {
    for (const after of right) {
      if (before.length + after.length <= regexExampleLimit) joined.add(before + after);
    }
  }
  return joined;
}

function repeatExamples(pattern) {
  const strings = new Set(['']);
  let frontier = strings;
  while (frontier.size) {
    frontier = new Set([...joinExamples(frontier, pattern)].filter(row => !strings.has(row)));
    for (const row of frontier) strings.add(row);
  }
  return strings;
}

function shortRegexExamples(pattern) {
  const symbols = pattern.replace(/\s/g, '');
  if (!symbols) throw new SyntaxError('Write a pattern first.');
  if (/[^01ε()|*]/u.test(symbols)) {
    throw new SyntaxError('Use the notation from this lesson. The allowed symbols are 0, 1, ε, ( ), | and *.');
  }

  let cursor = 0;

  function choice() {
    const rows = sequence();
    while (symbols[cursor] === '|') {
      cursor += 1;
      for (const row of sequence()) rows.add(row);
    }
    return rows;
  }

  function sequence() {
    let rows = new Set(['']);
    let foundTerm = false;
    while (cursor < symbols.length && !['|', ')'].includes(symbols[cursor])) {
      rows = joinExamples(rows, term());
      foundTerm = true;
    }
    if (!foundTerm) throw new SyntaxError('Put a pattern on each side of | and inside each group. Write ε for the empty string.');
    return rows;
  }

  function term() {
    const symbol = symbols[cursor++];
    let rows;
    if (symbol === '(') {
      rows = choice();
      if (symbols[cursor] !== ')') throw new SyntaxError('Close the group with a right parenthesis.');
      cursor += 1;
    } else {
      if (symbol === '*') throw new SyntaxError('Put a digit or a group before the star. One star is enough for each part.');
      rows = new Set([symbol === 'ε' ? '' : symbol]);
    }
    if (symbols[cursor] === '*') {
      cursor += 1;
      return repeatExamples(rows);
    }
    return rows;
  }

  const rows = choice();
  if (cursor !== symbols.length) throw new SyntaxError('This right parenthesis needs a matching left parenthesis.');
  return rows;
}

function testEndingInZero(pattern) {
  const rows = shortRegexExamples(pattern);
  const examples = [''];
  for (let i = 0; i < examples.length; i++) {
    const row = examples[i];
    if (row.length < regexExampleLimit) examples.push(row + '0', row + '1');
    const accepted = row.endsWith('0');
    if (rows.has(row) !== accepted) return { row, accepted };
  }
  return null;
}
