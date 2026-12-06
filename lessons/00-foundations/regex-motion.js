const regexScenes = {
  choice: {
    rule: '0|1',
    label: 'Choose either digit',
    choices: true,
    moves: [
      { focus: 'choice', caption: 'The bar means <strong>or</strong>. Pick one side.' },
      { row: '0', from: 'zero', caption: 'Choose the left side. It puts one <strong>0</strong> in the row.' },
      { row: '1', from: 'one', caption: 'In a <strong>fresh row</strong>, choose the right side instead. Each choice gives one digit. The exam word is <strong>union</strong>.' },
    ],
  },
  join: {
    rule: '01',
    label: 'First 0, then 1',
    moves: [
      { row: '0', from: 'zero', caption: 'The <strong>0</strong> on the left fills the first place.' },
      { row: '01', from: 'one', caption: 'The <strong>1</strong> on the right goes next. Joining patterns in this order is <strong>concatenation</strong>.' },
    ],
  },
  star: {
    rule: 'a*',
    label: 'Repeat the a',
    star: true,
    moves: [
      { row: '', repeats: 0, focus: 'star', caption: 'The <strong>star</strong> allows zero or more copies of a. With <strong>zero copies</strong>, the row is empty. We call it ε.' },
      { row: 'a', repeats: 1, from: 'a', caption: 'With <strong>one copy</strong>, put one a in the row.' },
      { row: 'aa', repeats: 2, from: 'a', caption: 'Copy a again. <strong>Two copies</strong> make aa.' },
    ],
  },
  repeat: {
    rule: '(0|1)*',
    label: 'Repeat this whole choice',
    choices: true,
    star: true,
    group: true,
    moves: [
      { row: '', repeats: 0, focus: 'star', caption: 'The parentheses group the choice <strong>0 or 1</strong>. The star repeats that whole choice. <strong>Zero repeats</strong> leaves the row empty: ε.' },
      { row: '0', repeats: 1, from: 'zero', caption: 'Choose <strong>0</strong> once. Now there is <strong>one real digit</strong> in the row.' },
      { row: '01', repeats: 2, from: 'one', caption: 'Choose again from the same group. This time, put <strong>1</strong> after the 0.' },
      { row: '011', repeats: 3, from: 'one', caption: 'Both options are available on every repeat. Choosing <strong>1 again</strong> is allowed.' },
    ],
  },
  ending: {
    rule: '(0|1)*1',
    label: 'Repeat a choice before the end',
    choices: true,
    star: true,
    group: true,
    suffix: true,
    moves: [
      { row: '1', repeats: 1, from: 'one', caption: 'Start with the repeated group. Its first choice puts <strong>1</strong> in the row. The last place is still waiting.' },
      { row: '10', repeats: 2, from: 'zero', caption: 'Next, choose <strong>0</strong> from the group. Together, these two choices make <strong>10</strong> before the end.' },
      { row: '10', repeats: 2, last: '1', from: 'last', result: '101 matches', caption: 'Now add the <strong>1 outside the parentheses</strong>. It must go last. The complete row is <strong>101</strong>.' },
      { row: '1', last: '0', sample: '10', from: 'sample-last', result: '10 does not match', rejected: true, caption: 'Check the final digit of <strong>10</strong>. It is 0, and the last place requires 1.' },
      { row: '', repeats: 0, last: '1', from: 'last', result: '1 matches', caption: 'Try <strong>zero repeats</strong> before the end. That part stays empty. The required final <strong>1</strong> still goes in.' },
    ],
  },
};

function sourceToken(symbol, key, focus) {
  return `<span class="regex-token${focus === key ? ' is-active' : ''}" data-origin="${key}">${symbol}</span>`;
}

function regexPattern(scene, focus) {
  const zero = sourceToken('0', 'zero', focus);
  const one = sourceToken('1', 'one', focus);
  const star = sourceToken('*', 'star', focus);
  let pattern;
  if (scene.choices) {
    pattern = `${zero}${sourceToken('|', 'choice', focus)}${one}`;
    if (scene.group) {
      pattern = `<span class="regex-choice"><span>(</span>${pattern}<span>)</span></span>${star}`;
    }
  } else {
    pattern = scene.star ? sourceToken('a', 'a', focus) + star : zero + one;
  }
  return `<div class="regex-pattern" role="group" aria-label="Pattern ${scene.rule}">
    <div class="regex-pattern-part"><div class="regex-notation" aria-hidden="true">${pattern}</div>
      <span class="regex-label">${scene.label}</span></div>
    ${scene.suffix ? `<div class="regex-pattern-part regex-required-source">
      <div class="regex-notation" aria-hidden="true">${sourceToken('1', 'last', focus)}</div>
      <span class="regex-label">Required final 1</span></div>` : ''}
  </div>`;
}

function regexOutput(scene, move) {
  const row = move.row ?? '';
  const animateRow = move.from && move.last === undefined;
  const count = move.repeats === undefined ? '' :
    ` · ${move.repeats} ${scene.group
      ? (move.repeats === 1 ? 'repeat' : 'repeats')
      : (move.repeats === 1 ? 'copy' : 'copies')}`;
  const empty = move.repeats === 0 ? 'Empty row · ε' : 'Waiting for a digit';
  const output = row ? Array.from(row, (digit, i) =>
    `<span class="regex-token regex-output-tile"${animateRow && i === row.length - 1 ? ' data-arrival' : ''}>${digit}</span>`).join('')
    : `<span class="regex-empty">${empty}</span>`;
  const suffix = move.last === undefined ? '<span class="regex-empty">Waiting for 1</span>' :
    `<span class="regex-token regex-output-tile${move.rejected ? ' is-rejected' : ''}"${move.from ? ' data-arrival' : ''}>${move.last}</span>`;
  const sample = move.sample ?
    `<div class="regex-sample"><span>Test this row</span>
      ${Array.from(move.sample, (digit, i) =>
        sourceToken(digit, i === move.sample.length - 1 ? 'sample-last' : 'sample-first', move.from)).join('')}</div>` : '';
  return `${sample}<div class="regex-output">
    <div class="regex-output-part regex-prefix">
      <span class="regex-label">${scene.suffix ? 'Before the end' : 'Result'}${count}</span>
      <div class="regex-output-row">${output}</div>
    </div>
    ${scene === regexScenes.repeat && move.repeats > 0 ? `<div class="regex-output-part regex-comparison">
      <span class="regex-label">Compare · 0 repeats</span>
      <div class="regex-output-row"><span class="regex-empty">Empty row · ε</span></div>
    </div>` : ''}
    ${scene.suffix ? `<div class="regex-output-part regex-required-slot">
      <span class="regex-label">Last place</span><div class="regex-output-row">${suffix}</div></div>` : ''}
  </div>`;
}

function drawRegexMove(stage, scene, move, reducedMotion) {
  stage.innerHTML = `<div class="regex-playfield${scene.suffix ? ' has-suffix' : ''}">
    ${regexPattern(scene, move.from ?? move.focus)}
    <div class="regex-direction" aria-hidden="true"><span>↓</span>${scene.suffix ? '<span>↓</span>' : ''}</div>
    ${regexOutput(scene, move)}
    </div>
    <div class="regex-callout">
      ${move.result ? `<span class="regex-result${move.rejected ? ' is-rejected' : ''}">${move.result}</span>` : ''}
      <p>${move.caption}</p>
    </div>`;

  if (reducedMotion) return;
  if (!move.from) {
    stage.querySelector('.regex-token.is-active')?.animate(
      [{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], { duration: 620, easing: 'ease-in-out' },
    );
    if (move.repeats === 0) {
      stage.querySelector('.regex-empty')?.animate(
        [{ opacity: .3 }, { opacity: 1 }], { duration: 450, delay: 180, fill: 'backwards' },
      );
    }
    return;
  }
  const origin = stage.querySelector(`[data-origin="${move.from}"]`);
  const arrival = stage.querySelector('[data-arrival]');
  if (!origin || !arrival) return;
  const start = origin.getBoundingClientRect();
  const target = arrival.getBoundingClientRect();
  const x = start.left + (start.width - target.width) / 2 - target.left;
  const y = start.top + (start.height - target.height) / 2 - target.top;
  const duration = 760;
  arrival.animate([
    { transform: `translate(${x}px, ${y}px)`, opacity: .85 },
    { transform: 'translate(0, 0)', opacity: 1 },
  ], { duration, easing: 'cubic-bezier(.25,.7,.25,1)' });
  stage.querySelector('.regex-result')?.animate([{ opacity: 0 }, { opacity: 1 }],
    { duration: 200, delay: duration - 120, fill: 'backwards' });
}
