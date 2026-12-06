(() => {
  const { dfa, fork, contest, converted, missing } = window.automataModels;
  const definition = '<span><strong>q0</strong> · Start, or last digit was 0</span><span><strong>q1</strong> · Last digit was 1</span>';
  const endTable = `<table aria-label="Equivalent DFA transition table">
    <thead><tr><th scope="col">DFA state</th><th scope="col">Possible NFA states</th><th scope="col">On a</th><th scope="col">Accepts?</th></tr></thead>
    <tbody><tr><th scope="row">A (start)</th><td>{q1, q2, q3, q4}</td><td>B</td><td>Yes</td></tr>
    <tr><th scope="row">B</th><td>{q2, q3, q4}</td><td>B</td><td>Yes</td></tr></tbody>
  </table>`;

  window.automataSteps = [
    { title: 'Give each circle a job', group: 'DFA', model: dfa, moves: [
      { active: ['q0'], fact: 'The outside arrow marks the start', next: 'Give the circles meaning',
        say: 'Imagine checking whether a row ends in one. The machine reads from left to right. Before reading, the outside arrow puts us at <strong>q0</strong>.' },
      { active: ['q0'], fact: definition, next: 'Find the next digit',
        say: 'A <strong>state</strong> is what the machine remembers so far. Here one circle means the last digit was one. The other means it was zero, or we have read nothing yet.' },
    ] },
    { title: 'Use one digit to follow one arrow', group: 'DFA', model: dfa, moves: [
      { active: ['q0'], input: '10', read: 0, fact: 'Read from left to right', next: 'Follow the 1 arrow',
        say: 'Start on <strong>q0</strong> with <strong>10</strong> still waiting. Look at the first digit, then look only at arrows leaving your current circle.' },
      { active: ['q1'], edges: ['cross1'], input: '10', read: 1, fact: 'q0 → q1 · One digit left', next: 'Finish the trace',
        say: 'The arrow labelled one takes us to <strong>q1</strong>. That move is called a <strong>transition</strong>. We used the one, and the zero is still waiting.' },
    ] },
    { title: 'Check the double ring at the end', group: 'DFA', model: dfa, moves: [
      { active: ['q0'], edges: ['cross0'], input: '10', read: 2, fact: 'q0 → q1 → q0 · Reject', next: 'Try a loop',
        say: 'The zero takes us back to <strong>q0</strong>. Now the row is used up. We finish at a single ring, so the machine <strong>rejects</strong> this row.' },
      { active: ['q0'], edges: ['stay0'], input: '01', read: 1, fact: 'q0 → q0 · The loop uses the 0', next: 'Read the last 1',
        say: 'Try <strong>01</strong>. The zero takes an arrow back to the same state. That is a <strong>loop</strong>, and an ordinary loop still uses one digit.' },
      { active: ['q1'], edges: ['cross1'], input: '01', read: 2, fact: 'q0 → q0 → q1 · Accept', next: 'Read nothing',
        say: 'The one takes us to the double ring. With no digits left to read, the machine <strong>accepts</strong>. A double ring is an accepting state.' },
      { active: ['q0'], input: '', read: 0, fact: 'ε ends at q0 · Reject', next: 'See what can branch',
        say: 'The empty string, <strong>ε</strong>, leaves us at the start. It fails here. In a <strong>DFA</strong>, every state has exactly one move for each allowed input symbol. One digit always tells you where to go.' },
    ] },
    { title: 'Let more than one path stay possible', group: 'NFA', model: fork, moves: [
      { active: ['q0', 'q1'], edges: ['scan', 'guess'], input: '10', read: 1, fact: 'After 1 · {q0, q1}', next: 'Read the 0',
        say: 'This <strong>NFA</strong> has two ways to read one from q0. Try both. After the first digit, either circle can be the current state.' },
      { active: ['q0'], edges: ['scan'], input: '10', read: 2, fact: 'After 10 · {q0} · Reject', next: 'Try 01',
        say: 'The path at q1 cannot read the remaining zero. It stops before finishing. The other path reads zero and ends at q0, so <strong>10 is rejected</strong>.' },
      { active: ['q0'], edges: ['scan'], input: '01', read: 1, fact: 'After 0 · {q0}', next: 'Fork on the last digit',
        say: 'Start over with <strong>01</strong>. The first zero has just one move, the loop. We are at q0 with one digit still waiting.' },
      { active: ['q0', 'q1'], edges: ['scan', 'guess'], input: '01', read: 2, fact: 'After 01 · {q0, q1} · Accept', next: 'Meet the ε arrow',
        say: 'The last one branches again. This time the q1 path has read everything. <strong>One completed accepting path</strong> is enough, so the machine accepts.' },
    ] },
    { title: 'Collect every circle reachable for free', group: 'ε and conversion', model: contest, moves: [
      { active: ['q1'], input: 'a', read: 0, fact: 'Start collection · {q1}', next: 'Follow the free arrows',
        say: 'This is the Contest One diagram. A dashed <strong>ε arrow</strong> lets you move without reading input. Start at q1 and keep it in the collection. The letter <code>a</code> is still waiting.' },
      { active: ['q1', 'q2', 'q3'], edges: ['start-up', 'start-down'], input: 'a', read: 0, fact: 'Collected · {q1, q2, q3}', next: 'Check the new circles',
        say: 'Both dashed arrows leave q1. They add <strong>q2 and q3</strong> to our collection without taking the waiting letter.' },
      { active: ['q1', 'q2', 'q3'], edges: ['free-up'], input: 'a', read: 0, fact: 'q2 was already collected', next: 'Add q4',
        say: 'Check the free arrow from q3. It goes back to q2, which we have already written. Write each circle only once.' },
      { active: ['q1', 'q2', 'q3', 'q4'], edges: ['finish-up'], input: 'a', read: 0, fact: 'A = {q1, q2, q3, q4}', next: 'Read exactly one letter',
        say: 'The free arrow from q2 adds q4. No more circles can be added. The whole collection is the <strong>ε-closure</strong> of q1. Call this DFA state A.' },
    ] },
    { title: 'Read once, then collect free moves again', group: 'ε and conversion', model: contest, moves: [
      { active: ['q1', 'q2', 'q3', 'q4'], input: 'a', read: 0, fact: 'Start at A · Try the same letter from each member', next: 'Read from q2',
        say: 'A holds every place we might be at before reading. Try the same letter from each member independently. Take only arrows labelled with that letter for this part.' },
      { active: ['q3'], edges: ['read-down'], input: 'a', read: 1, fact: 'From q2 · Land at q3', next: 'Try the letter from q3',
        say: 'If we start this move at q2, the letter <code>a</code> takes us to <strong>q3</strong>. Write down q3 as one destination.' },
      { active: ['q3', 'q4'], edges: ['finish-down'], input: 'a', read: 1, fact: 'Immediate destinations · {q3, q4}', next: 'Follow ε from the landing set',
        say: 'If we had started the same move at q3, the letter would take us to q4. This is <strong>another way to use the same letter</strong>. q1 and q4 have no arrow labelled <code>a</code>.' },
      { active: ['q2', 'q3', 'q4'], edges: ['free-up', 'finish-up'], input: 'a', read: 1, fact: 'B = {q2, q3, q4} · A goes to B on a', next: 'Work out the B row',
        say: 'Now follow free arrows from the destinations. q3 adds q2. From q2 we reach q4, already in the set. Call the closed collection <strong>B</strong>.' },
    ] },
    { title: 'Reuse a collection you already have', group: 'ε and conversion', model: contest, moves: [
      { active: ['q2', 'q3', 'q4'], input: 'aa', read: 1, fact: 'We are at B · The second a is waiting', next: 'Read the second letter',
        say: 'There is a second letter now. Start this move at B, which contains q2, q3 and q4. Use the same rule again.' },
      { active: ['q3', 'q4'], edges: ['read-down', 'finish-down'], input: 'aa', read: 2, fact: 'Immediate destinations · {q3, q4}', next: 'Close the new set',
        say: 'On the second <code>a</code>, q2 takes us to q3 and q3 takes us to q4. q4 adds no new destination on <code>a</code>.' },
      { active: ['q2', 'q3', 'q4'], edges: ['free-up', 'finish-up'], input: 'aa', read: 2, fact: 'Same members as B · Draw B → B on a', next: 'Check the accepting states',
        say: 'Free arrows add q2 again. The result has exactly the same members as B. <strong>Reuse B</strong> and draw a loop for the letter <code>a</code>.' },
    ] },
    { title: 'Mark accepting sets and recognize a dead set', group: 'Write the result', model: converted, moves: [
      { active: ['A', 'B'], fact: 'A and B both contain the accepting NFA state q4', next: 'See a separate empty-set example',
        say: 'A collection gets a <strong>double ring</strong> if it contains an accepting NFA state. Both A and B contain q4. A is the starting state, so the empty string is accepted here.' },
      { model: missing, active: ['r0'], input: '1', read: 0, fact: 'Separate example · Allowed symbols 0 and 1', next: 'See what happens on 1',
        say: 'In this smaller NFA, r0 only has an arrow on zero. If the input is one, there is no matching arrow and there is nowhere to land.' },
      { model: missing, active: [], input: '1', read: 1, fact: '∅ · No possible states remain', next: 'Write the contest answer',
        say: 'In the converted DFA, this move goes to the <strong>empty set</strong>. From no possible states, every later input still leaves none, so that state rejects and loops. The contest machine never reaches this case.' },
    ] },
    { title: 'Write the three parts of the exam answer', group: 'Write the result', model: converted, moves: [
      { active: ['A', 'B'], table: endTable, fact: 'One row per reachable collection', next: 'Describe the language',
        say: 'Write the <strong>equivalent DFA</strong> as a diagram or table. Begin at A, take one <code>a</code> to B, and write the <code>a</code> loop on B. Both states accept.' },
      { active: ['A', 'B'], fact: 'Language · Zero or more copies of a', next: 'Write the regex',
        say: 'Zero letters leaves us in A. One letter takes us to B. Every later letter keeps us at B. So the <strong>language</strong> is zero or more copies of <code>a</code>.' },
      { active: ['A', 'B'], fact: 'Regex · <code>a*</code>', next: 'Start scored practice',
        say: 'Write <strong><code>a*</code></strong> for zero or more copies of <code>a</code>. The original NFA and this DFA accept the same strings, so we call them <strong>equivalent</strong>.' },
    ] },
  ];
})();
