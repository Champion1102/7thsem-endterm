(() => {
  const digits = (first, second, count) => `<div class="warm-input"><span>Input</span>
    <div class="study-tiles">
      <span class="${count === 0 ? 'active' : 'used'}">${first}</span>
      <span class="${count === 1 ? 'active' : count === 2 ? 'used' : ''}">${second}</span>
    </div><span>${count} of 2 read</span></div>`;
  const memory = value => `<div class="study-flow"><span>Was the most recent digit 1?</span><span class="active">${value}</span></div>`;
  const fork = mode => `<svg class="warm-graph" viewBox="0 0 570 190" role="img" aria-label="From q0, 0 loops back. On 1 you can loop or reach q1. q1 has no outgoing arrows.">
    <defs><marker id="end" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
    <path d="M60 118 H147 M159 91 C104 25 251 16 214 91 M225 118 H415" fill="none" marker-end="url(#end)" stroke="currentColor" stroke-width="3"/>
    <text x="53" y="100">Start</text><text x="175" y="44">0, 1</text><text x="310" y="102">1</text>
    <circle cx="187" cy="118" r="37" class="warm-node possible"/>
    <circle cx="459" cy="118" r="37" class="warm-node ${mode === 1 ? 'possible' : mode === 2 ? 'stopped' : ''}"/>
    <circle cx="459" cy="118" r="43" fill="none" stroke="currentColor" stroke-width="2"/>
    <text x="171" y="126">q0</text><text x="443" y="126">q1</text>
    ${mode === 2 ? '<text x="353" y="181">Path stopped on 0</text>' : ''}
  </svg>`;
  const free = (mode, read) => `<div class="warm-input"><span>Input</span><div class="study-tiles"><span class="${read ? 'used' : 'active'}">1</span></div><span>${read ? 'Read' : 'Waiting'}</span></div>
    <svg class="warm-graph" viewBox="0 0 520 155" role="img" aria-label="p goes to r on epsilon. r goes back to p on 1.">
      <defs><marker id="end" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
      <path class="${mode === 'free' ? 'warm-arrow-focus' : ''}" d="M189 66 Q260 7 331 66" fill="none" stroke-dasharray="7 6" marker-end="url(#end)" stroke="currentColor" stroke-width="3"/>
      <path class="${mode === 'read' ? 'warm-arrow-focus' : ''}" d="M329 101 Q260 143 191 101" fill="none" marker-end="url(#end)" stroke="currentColor" stroke-width="3"/>
      <circle cx="155" cy="84" r="36" class="warm-node possible"/>
      <circle cx="365" cy="84" r="36" class="warm-node ${mode === 'free' ? 'possible' : ''}"/>
      <text x="147" y="91">p</text><text x="357" y="91">r</text><text x="252" y="37">ε</text><text x="253" y="141">1</text>
    </svg>`;

  window.courseLesson = {
    title: 'Start with one automata move',
    intro: 'Read one digit before looking at the contest diagram.',
    steps: [
      { title: 'Remember just one fact', board: `${digits(1, 0, 0)}${memory('No')}`,
        caption: 'Ask one question. <strong>Was the most recent digit 1?</strong> We have read nothing so far. The answer starts at <strong>No</strong>.' },
      { title: 'Read the first digit', board: `${digits(1, 0, 1)}${memory('Yes')}`,
        caption: 'Read <strong>1</strong>. The answer changes to Yes because the digit we just read was 1. The 0 is still waiting, so we have a fact about the row so far.' },
      { title: 'Give the remembered answers names', board: `${digits(1, 0, 2)}<div class="study-flow"><span class="active">No · q0</span><span>Yes · double ring q1</span></div>`,
        caption: 'Read <strong>0</strong>. The answer is No and nothing is left to read, so <strong>10 is rejected</strong>. Each remembered answer is a state. The diagram starts at q0 and gives q1 a double ring because a finished Yes accepts.' },
      { title: 'Look for arrows before using the digit', board: `${digits(1, 0, 0)}${fork(0)}`,
        caption: 'We are at q0. Look only at the arrows labelled <strong>1</strong> from this circle. The loop says stay at q0. The other arrow says go to q1.' },
      { title: 'Keep two places after the same digit', board: `${digits(1, 0, 1)}${fork(1)}<div class="study-flow"><span class="active">{q0, q1}</span></div>`,
        caption: 'Use the first 1 once. We could now be at q0 or q1. The set <strong>{q0, q1}</strong> describes the possible seats after reading the <strong>same part</strong> of the input.' },
      { title: 'A path must finish reading', board: `${digits(1, 0, 2)}${fork(2)}<div class="study-flow"><span class="active">{q0} · Reject</span></div>`,
        caption: 'The loop at q0 can read 0. There is no 0 arrow from q1, so that path stops with a digit unread. The only path that finishes is at q0. A finished path at a double ring would be enough to accept.' },
      { title: 'Leave the next digit waiting', board: free('start', false),
        caption: 'Use a smaller diagram. The dashed arrow is labelled <strong>ε</strong>. You may follow it without reading a digit. The input 1 stays in place.' },
      { title: 'A free move adds a possibility', board: `${free('free', false)}<div class="study-flow"><span class="active">{p, r}</span></div>`,
        caption: 'You may stay at p by taking zero free moves. You may also reach r. The complete collection <strong>{p, r}</strong> is the ε-closure of p.' },
      { title: 'Read once and note where you land', board: `${free('read', true)}<div class="study-flow"><span class="active">Land at {p}</span></div>`,
        caption: 'From the set {p, r}, only r has a 1 arrow. Follow it to p and use up the single 1. The landing set is <strong>{p}</strong>.' },
      { title: 'Open the free arrows again', board: `${free('free', true)}<table aria-label="One row of the new DFA"><thead><tr><th>DFA state</th><th>Represents</th><th>On 1</th></tr></thead><tbody><tr><th>A</th><td>{p, r}</td><td class="active">A</td></tr></tbody></table>`,
        caption: 'From p, take the same free move to r. We get <strong>{p, r}</strong> again. Call this collection A and record <strong>A on 1 goes to A</strong>. The contest uses this same sequence with more circles.' },
    ],
    sources: [
      { name: 'Lecture 04, pp. 12–17', detail: 'Instructor order for conversion. Start with free moves, read a symbol, then collect free moves again.' },
      { name: 'Course example and simplified bridge', detail: 'The ends-in-1 machine comes from the study topic. The two-circle ε example is a smaller original example before Contest 1.' },
    ],
  };
})();
