(() => {
  const edge = (id, from, to, symbol, path, x, y) => ({ id, from, to, symbol, path, x, y });
  const dfa = {
    label: 'DFA for binary strings ending in 1',
    entry: 'M 219 25 L 219 86', startLabel: [232, 45], view: '115 14 448 214',
    states: [['q0', 219, 120, false], ['q1', 418, 120, true]],
    edges: [
      edge('stay0', 'q0', 'q0', '0', 'M 199 91 C 145 26 115 142 185 130', 139, 67),
      edge('cross1', 'q0', 'q1', '1', 'M 251 101 Q 320 43 383 102', 319, 62),
      edge('cross0', 'q1', 'q0', '0', 'M 384 144 Q 320 206 250 138', 319, 201),
      edge('stay1', 'q1', 'q1', '1', 'M 449 95 C 515 32 543 147 456 131', 515, 68),
    ],
  };
  const fork = {
    label: 'NFA for binary strings ending in 1',
    entry: 'M 44 147 L 128 147', startLabel: [51, 129], view: '24 18 508 196',
    states: [['q0', 162, 147, false], ['q1', 451, 147, true]],
    edges: [
      edge('scan', 'q0', 'q0', '0, 1', 'M 143 119 C 82 43 233 36 180 118', 163, 52),
      edge('guess', 'q0', 'q1', '1', 'M 196 147 L 413 147', 306, 133),
    ],
  };
  const contest = {
    label: 'Contest 1 Question 2 epsilon-NFA',
    entry: 'M 15 124 L 66 124', startLabel: [10, 101], view: '0 0 564 247',
    states: [['q1', 102, 124, false], ['q2', 288, 42, false],
             ['q3', 288, 195, false], ['q4', 517, 124, true]],
    edges: [
      edge('start-up', 'q1', 'q2', 'ε', 'M 133 110 L 257 56', 193, 72),
      edge('start-down', 'q1', 'q3', 'ε', 'M 133 137 L 256 183', 192, 184),
      edge('read-down', 'q2', 'q3', 'a', 'M 273 72 L 273 164', 249, 130),
      edge('free-up', 'q3', 'q2', 'ε', 'M 302 165 L 302 73', 325, 129),
      edge('finish-up', 'q2', 'q4', 'ε', 'M 319 54 L 479 110', 405, 71),
      edge('finish-down', 'q3', 'q4', 'a', 'M 320 184 L 479 136', 403, 190),
    ],
  };
  const changed = {
    ...contest,
    label: 'Practice NFA with a on the q2 to q4 arrow',
    edges: contest.edges.map(arrow => arrow.id === 'finish-up' ? { ...arrow, symbol: 'a' } : arrow),
  };
  const converted = {
    label: 'DFA equivalent to the Contest 1 NFA',
    entry: 'M 94 120 L 179 120', startLabel: [97, 103], view: '76 40 482 158',
    states: [['A', 219, 120, true], ['B', 418, 120, true]],
    edges: [
      edge('to-b', 'A', 'B', 'a', 'M 257 120 L 379 120', 319, 103),
      edge('loop-b', 'B', 'B', 'a', 'M 449 95 C 515 32 543 147 456 131', 515, 68),
    ],
  };
  const missing = {
    label: 'NFA with a missing move on 1',
    entry: 'M 58 120 L 155 120', startLabel: [65, 101], view: '40 54 502 137',
    states: [['r0', 190, 120, false], ['r1', 420, 120, true]],
    edges: [edge('only', 'r0', 'r1', '0', 'M 224 120 L 381 120', 307, 107)],
  };

  window.automataModels = { dfa, fork, contest, changed, converted, missing };

  window.describeAutomataGraph = model => {
    const accepting = model.states.filter(state => state[3]).map(state => state[0]);
    const arrows = model.edges.map(({ from, to, symbol }) =>
      `${from} goes to ${to} on ${symbol === 'ε' ? 'ε (no input)' : symbol}.`);
    return `Start at ${model.states[0][0]}. Accepting states: ${accepting.join(', ') || 'none'}. ${arrows.join(' ')}`;
  };

  let graphCount = 0;
  window.renderAutomataGraph = (svg, model, { active = [], edges = [], animate = false } = {}) => {
    const id = svg.dataset.markerKey || `automata-${++graphCount}`;
    svg.dataset.markerKey = id;
    svg.setAttribute('viewBox', model.view);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${model.label}. ${window.describeAutomataGraph(model)}`);
    const motion = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    svg.innerHTML = `
      <defs>
        <marker id="${id}-normal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 Z" fill="var(--graph-muted)"/>
        </marker>
        <marker id="${id}-focus" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 Z" fill="var(--graph-signal)"/>
        </marker>
      </defs>
      <path class="shaft" style="marker-end:url(#${id}-normal)" d="${model.entry}"/>
      <text class="start-label" x="${model.startLabel[0]}" y="${model.startLabel[1]}">Start</text>
      ${model.edges.map(({ id: name, path, symbol, x, y }) => {
        const focus = edges.includes(name);
        return `<g class="edge${symbol === 'ε' ? ' epsilon' : ''}${focus ? ' focus' : ''}">
          <path class="shaft" style="marker-end:url(#${id}-${focus ? 'focus' : 'normal'})" d="${path}"/>
          <text x="${x}" y="${y}" text-anchor="middle">${symbol}</text>
          ${focus && motion ? `<circle class="pulse" r="5.5" opacity="0">
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.8;1" dur=".80s" begin="0s"/>
            <animateMotion path="${path}" dur=".80s" begin="0s"/>
          </circle>` : ''}
        </g>`;
      }).join('')}
      ${model.states.map(([name, x, y, accepting]) => `<g class="state${active.includes(name) ? ' focus' : ''}">
        <circle cx="${x}" cy="${y}" r="32"/>
        ${accepting ? `<circle cx="${x}" cy="${y}" r="38" class="accepting-ring"/>` : ''}
        <text class="graph-name" x="${x}" y="${y + 8}" text-anchor="middle">${name}</text>
      </g>`).join('')}`;
    if (motion) svg.setCurrentTime(0);
  };
})();
