(() => {
  const practiceUrl = 'topic.html?stage=practice';
  const reportUrl = `${practiceUrl}&report=1`;
  const unsaved = new Map();
  const answers = ['Reject', 'Accept'];
  const binaryStates = ['q0', 'q1'];
  const changedStates = ['q1', 'q2', 'q3', 'q4'];

  const machines = {
    dfa: {
      name: 'DFA · alphabet {0, 1}',
      description: 'Start at q0. Only q1 has a double ring. From q0, 0 goes to q0 and 1 goes to q1. From q1, 0 goes to q0 and 1 goes to q1.',
      start: 'q0',
    },
    fork: {
      name: 'NFA · alphabet {0, 1}',
      description: 'Start at q0. Only q1 has a double ring. From q0, 0 loops back to q0. On 1, q0 can loop back to q0 or go to q1. There are no arrows out of q1.',
      start: 'q0',
    },
    changed: {
      name: 'Contest-style ε-NFA · alphabet {a}',
      description: 'Start at q1. Only q4 has a double ring. ε arrows go from q1 to q2, q1 to q3, and q3 to q2. Arrows labelled a go from q2 to q3, q2 to q4, and q3 to q4.',
      start: 'q1',
    },
  };

  const highlights = {
    first: ['q1', 'cross1'], second: ['q1', 'stay1'], third: ['q0', 'cross0'],
    verdict: ['q0', 'cross0'], 'after-1': ['q0,q1', 'scan,guess'], 'after-0': ['q0', 'scan'],
    compare: ['q1', 'guess'], start: ['q1,q2,q3', 'start-up,start-down,free-up'],
    move: ['q3,q4', 'read-down,finish-up,finish-down'], closure: ['q2,q3,q4', 'free-up'],
    'b-move': ['q3,q4', 'read-down,finish-up,finish-down'], 'b-closure': ['q2,q3,q4', 'free-up'],
  };

  const questions = [
    {
      title: 'Trace a DFA one digit at a time', machine: 'dfa', input: '110', step: 3,
      prompt: 'Start at <code>q0</code>. Follow one arrow for each digit, including an arrow that loops back to the same state.',
      skills: [
        { title: 'Trace each digit', parts: [
          { id: 'first', label: 'After the first 1', options: binaryStates, answer: 'q1', reason: 'Follow the 1 arrow from q0 to q1.' },
          { id: 'second', label: 'After the second 1', options: binaryStates, answer: 'q1', reason: 'Follow the 1 loop at q1. You use up a digit even when you stay at q1.' },
          { id: 'third', label: 'After the final 0', options: binaryStates, answer: 'q0', reason: 'Follow the 0 arrow from q1 back to q0.' },
        ], compact: true },
        { title: 'Decide when input ends', parts: [
          { id: 'verdict', label: 'What happens to 110, and why?', radio: true, answer: '2', options: [
            'Accept. We reached the double ring after the first 1.',
            'Reject. A 0 always makes the machine reject immediately.',
            'Reject. After the last digit, we are at the single ring q0.',
          ], reason: 'The final 0 takes you to q0. A later 1 could leave q0 again, so check the ring only after reading every digit.' },
        ] },
      ],
    },
    {
      title: 'Keep both paths in an NFA', machine: 'fork', input: '10', step: 4,
      prompt: 'An NFA can have two arrows for the same digit. For <code>10</code>, keep track of every place you could be after each digit.',
      skills: [
        { title: 'Track the possible states', parts: [
          { id: 'after-1', label: 'Which states are possible after the first 1?', set: binaryStates, answer: 'q0,q1', reason: 'Use both 1 arrows from q0. The loop keeps q0 possible and the other arrow reaches q1.' },
          { id: 'after-0', label: 'Which states are possible after the final 0?', set: binaryStates, answer: 'q0', reason: 'From q0, the 0 loop keeps q0 possible. From q1, there is no 0 arrow, so that path ends before using all the input.' },
        ] },
        { title: 'Explain which path accepts', parts: [
          { id: 'compare', label: 'Compare 10 and 01. Which reasoning works?', radio: true, answer: '1', options: [
            'Both pass because each string contains a 1.',
            'Only 01 passes. Its 0 loops at q0 and its last 1 can finish at q1.',
            'Both fail because a path can finish at q0 on either string.',
          ], reason: 'On 10, the path through q1 runs out of arrows with a 0 still waiting. On 01, one path uses both digits and finishes at q1, so 01 passes even though another path finishes at q0.' },
        ] },
      ],
    },
    {
      title: 'Find the starting set', machine: 'changed', step: 5,
      prompt: 'From <code>q1</code>, collect every state you can reach before reading anything. These free moves use the dashed ε arrows. The whole set is the <strong>ε-closure</strong> of <code>q1</code>. Call it <code>A</code>.',
      paper: 'Copy the machine onto paper. Find the starting set. Work out what each DFA state does on a and mark which states accept. Finish by writing the language and a regex. Keep your working to check in questions 3–6.',
      skills: [
        { title: 'Find the starting ε-closure', parts: [
          { id: 'start', label: 'Which states belong to A? Select every one.', set: changedStates, answer: 'q1,q2,q3', reason: 'Keep q1 because you can take zero arrows. Its dashed arrows reach q2 and q3, and the dashed arrow from q3 leads back to q2. Every arrow into q4 reads an a.' },
        ] },
      ],
    },
    {
      title: 'Read one a, then take free moves', machine: 'changed', input: 'a', step: 6,
      prompt: 'Start with your set <code>A</code>. Collect the destinations of arrows labelled <code>a</code>. Then keep those destinations and add any states you can reach from them by ε arrows. Call the finished set <code>B</code>.',
      skills: [
        { title: 'Follow arrows labelled a', parts: [
          { id: 'move', label: 'Immediately after one a, which destinations do you reach?', set: changedStates, answer: 'q3,q4', reason: 'The a arrows from q2 reach q3 and q4. The a arrow from q3 also reaches q4. No a arrow ends at q2.' },
        ] },
        { title: 'Add the ε-closure after a', parts: [
          { id: 'closure', label: 'After the free moves, which states belong to B?', set: changedStates, answer: 'q2,q3,q4', reason: 'Keep q3 and q4, then follow the dashed arrow from q3 to q2. Reaching q2 for free adds it to this set. Any further a arrow would need another input symbol.' },
        ] },
      ],
    },
    {
      title: 'Complete the equivalent DFA', machine: 'changed', step: 7,
      prompt: 'Turn your sets into rows of a DFA table. <code>A</code> is the set before any input and <code>B</code> is the set after one <code>a</code>. Check whether another <code>a</code> needs a new row.',
      rowLabels: ['A (start)', 'B'],
      skills: [
        { title: 'Repeat the move from B', parts: [
          { id: 'b-move', label: 'From B, immediately after the next a', set: changedStates, answer: 'q3,q4', reason: 'The a arrows from q2 and q3 reach q3 and q4 between them. q4 has no outgoing arrow.' },
          { id: 'b-closure', label: 'From those destinations, after free moves', set: changedStates, answer: 'q2,q3,q4', reason: 'The dashed q3 → q2 arrow adds q2 to q3 and q4. The finished set is the same B.' },
        ] },
        { title: 'Fill the transition column', table: 'On a', parts: [
          { id: 'a-to', label: 'A on a', options: ['A', 'B', 'New state'], answer: 'B', reason: 'A is before any input. Reading one a takes you to B.' },
          { id: 'b-to', label: 'B on a', options: ['A', 'B', 'New state'], answer: 'B', reason: 'The move followed by the free moves gives B again, so draw a loop at B.' },
        ] },
        { title: 'Mark the accepting states', table: 'If input ends', step: 8, parts: [
          { id: 'a-accepts', label: 'A if input ends', options: answers, answer: 'Reject', reason: 'A has no q4. Ending in A rejects the empty string.' },
          { id: 'b-accepts', label: 'B if input ends', options: answers, answer: 'Accept', reason: 'One member of B is q4. That gives a path ending at the original double ring.' },
        ] },
      ],
    },
    {
      title: 'Write the language and a regex', machine: 'changed', step: 9,
      prompt: 'Use your DFA table. The <strong>language</strong> is the set of whole strings it accepts. A <strong>regex</strong> is a short way to write that same rule.',
      skills: [
        { title: 'Describe the language', parts: [
          { id: 'language', label: 'Which strings does the DFA accept?', options: ['Zero or more copies of a', 'Exactly one a', 'One or more copies of a', 'An even number of a’s'], answer: 'One or more copies of a', reason: 'The empty string leaves you in A and fails. One a reaches B. Every extra a follows the loop and finishes at B again.' },
        ] },
        { title: 'Write an equivalent regex', parts: [
          { id: 'regex', label: 'Your regex', regex: true, answer: 'aa*', reason: 'The first a is required. The starred a supplies zero or more extra copies.' },
        ] },
        { title: 'Explain the empty-string boundary', parts: [
          { id: 'boundary', label: 'Why would a* change the language?', radio: true, answer: '2', options: [
            'It would exclude the string a.',
            'It would exclude strings longer than one a.',
            'It would include ε, because the star can repeat zero times.',
          ], reason: 'The star can give zero, one or many copies. The extra string in a* is ε. The DFA rejects ε because it would stay at A.' },
        ] },
      ],
    },
  ];

  const questionUrl = number => `${practiceUrl}&q=${number}`;
  const walkthrough = (number, step) => `walkthrough.html?practice=${number}#step=${step}`;
  const attemptKey = number => `compiler-design:automata-practice:v1:q${number}`;
  const partsOf = question => question.skills.flatMap(skill => skill.parts);

  function readAttempt(number) {
    if (unsaved.has(number)) return unsaved.get(number);
    for (const area of ['sessionStorage', 'localStorage']) {
      try {
        const value = JSON.parse(window[area].getItem(attemptKey(number)));
        if (value?.parts && typeof value.parts === 'object' && !Array.isArray(value.parts)) return value;
      } catch {
        // Another storage area may still be usable.
      }
    }
    return { parts: {}, solutionSeen: false };
  }

  function saveAttempt(number, attempt) {
    const key = attemptKey(number);
    const value = JSON.stringify(attempt);
    try {
      window.localStorage.setItem(key, value);
      try { window.sessionStorage.removeItem(key); } catch {}
    } catch {
      try {
        window.sessionStorage.setItem(key, value);
      } catch {
        unsaved.set(number, attempt);
        return false;
      }
    }
    unsaved.delete(number);
    return true;
  }

  // Build a small ε-NFA for the learner's expression, then compare it with the
  // target on every length until the reachable state set repeats.
  function assessRegex(value) {
    const text = value.replace(/[\s·⋅]/gu, '').replaceAll('⁺', '+').replaceAll('λ', 'ε');
    if (!/^[aε()|*+]+$/u.test(text)) {
      return { correct: false, reason: 'Use a, ε, parentheses, | for a choice, * for zero or more, or + for one or more.' };
    }
    let index = 0;
    const edges = [];
    const node = () => edges.push({ free: [], read: [] }) - 1;
    const free = (from, to) => edges[from].free.push(to);

    function term() {
      const symbol = text[index++];
      let start = node();
      let end = node();
      if (symbol === '(') {
        [start, end] = choice();
        if (text[index++] !== ')') throw new SyntaxError('Close each opening parenthesis.');
      } else if (symbol === 'a') {
        edges[start].read.push(end);
      } else if (symbol === 'ε') {
        free(start, end);
      } else {
        throw new SyntaxError('Put a pattern inside each group and before a repeat sign.');
      }
      const repeat = text[index];
      if (repeat !== '*' && repeat !== '+') return [start, end];
      index += 1;
      const entry = node();
      const exit = node();
      free(entry, start);
      free(end, start);
      free(end, exit);
      if (repeat === '*') free(entry, exit);
      return [entry, exit];
    }

    function sequence() {
      const [start, firstEnd] = term();
      let end = firstEnd;
      while (index < text.length && text[index] !== ')' && text[index] !== '|') {
        const [nextStart, nextEnd] = term();
        free(end, nextStart);
        end = nextEnd;
      }
      return [start, end];
    }

    function choice() {
      const start = node();
      const end = node();
      do {
        const [from, to] = sequence();
        free(start, from);
        free(to, end);
        if (text[index] !== '|') break;
        index += 1;
      } while (true);
      return [start, end];
    }

    function closure(initial) {
      const states = new Set(initial);
      for (const state of states) for (const next of edges[state].free) states.add(next);
      return states;
    }

    let start, end;
    try {
      [start, end] = choice();
      if (index !== text.length) throw new SyntaxError('Match each closing parenthesis with an opening parenthesis.');
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return { correct: false, reason: error.message };
    }
    let active = closure([start]);
    const seen = new Set();
    for (let length = 0; ; length += 1) {
      if (active.has(end) !== (length > 0)) {
        const reason = length === 0 ? 'Your regex accepts ε. The DFA rejects the empty string.'
          : length <= 8 ? `Your regex misses ${'a'.repeat(length)}. The DFA accepts it.`
            : `Your regex misses the string with ${length} copies of a. The DFA accepts it.`;
        return { correct: false, reason };
      }
      const key = [...active].sort((a, b) => a - b).join(',');
      if (seen.has(key)) return { correct: true, reason: 'Your regex accepts every nonempty string of a’s and excludes ε.' };
      if (length > 0) seen.add(key);
      active = closure([...active].flatMap(state => edges[state].read));
    }
  }

  function assess(part, value) {
    if (part.regex) return assessRegex(value);
    return { correct: value === part.answer, reason: part.reason };
  }

  function solutionAnswer(part) {
    if (part.regex) return '<code>aa*</code>';
    if (part.set) return `<code>{${part.answer.split(',').join(', ')}}</code>`;
    return part.radio ? part.options[Number(part.answer)] : part.answer;
  }

  function machineMarkup(question, number) {
    const machine = machines[question.machine];
    return `
      <aside class="ap-reference" aria-label="Machine for question ${number}">
        <figure class="ap-machine">
          <figcaption><span>${machine.name}</span>${question.input ? `
            <span class="ap-input">Input <code>${question.input}</code></span>` : ''}</figcaption>
          <div class="ap-graph"><svg role="img" aria-label="${machine.name}" aria-describedby="ap-machine-description"></svg></div>
          <p id="ap-machine-description" class="visually-hidden">${machine.description}</p>
          <details class="ap-arrows"><summary>Read the arrows as text</summary><p>${machine.description}</p></details>
        </figure>
        ${question.paper ? `<details class="ap-paper"><summary>Try the whole conversion on paper first</summary><p>${question.paper}</p></details>` : ''}
      </aside>`;
  }

  function partMarkup(part, inTable = false) {
    const id = `ap-${part.id}`;
    const title = `<label for="${id}"${inTable ? ' class="visually-hidden"' : ''}>${part.label}</label>`;
    const feedback = `<p class="ap-feedback" id="${id}-feedback" hidden><strong></strong> <span></span></p>`;
    if (part.set || part.radio) {
      const options = part.set || part.options;
      return `<fieldset class="ap-part" id="${id}" data-part="${part.id}">
        <legend>${part.label}</legend>
        <div class="${part.set ? 'ap-state-options' : 'ap-reason-options'}">
          ${options.map((option, index) => `<label><input type="${part.set ? 'checkbox' : 'radio'}" name="${id}" value="${part.set ? option : index}"> <span>${option}</span></label>`).join('')}
        </div>${feedback}</fieldset>`;
    }
    const control = part.regex
      ? `<input type="text" id="${id}" maxlength="48" spellcheck="false" autocapitalize="off" aria-describedby="${id}-hint">`
      : `<select id="${id}"><option value="">Choose</option>${part.options.map(option => `<option>${option}</option>`).join('')}</select>`;
    return `<div class="ap-part" data-part="${part.id}">${title}${control}${part.regex ? `<p class="ap-hint" id="${id}-hint">Use course notation. If you use <code>+</code>, it means one or more repeats.</p>` : ''}${feedback}</div>`;
  }

  function tableMarkup(question, columns) {
    return `
      <div class="ap-dfa-table">
        <table>
          <caption>Your DFA table</caption>
          <thead><tr><th scope="col">State</th>${columns.map(skill => `<th scope="col">${skill.table}</th>`).join('')}</tr></thead>
          <tbody>${question.rowLabels.map((state, index) => `<tr><th scope="row">${state}</th>${columns.map(skill => `<td>${partMarkup(skill.parts[index], true)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>`;
  }

  function practiceMarkup(question, number) {
    const parts = partsOf(question);
    const table = question.skills.filter(skill => skill.table);
    return `
      <header class="ap-header">
        <div class="ap-position"><p>Question ${number} of ${questions.length}</p><progress aria-label="Position in automata practice" value="${number}" max="${questions.length}"></progress></div>
        <h1 tabindex="-1">${question.title}</h1>
      </header>
      <div class="ap-grid">
        ${machineMarkup(question, number)}
        <form class="ap-working" id="ap-working" autocomplete="off">
          <p class="ap-prompt">${question.prompt}</p>
          ${question.skills.filter(skill => !skill.table).map(skill => `
            <div class="ap-parts${skill.compact ? ' ap-checkpoints' : ''}">${skill.parts.map(part => partMarkup(part)).join('')}</div>`).join('')}
          ${table.length ? tableMarkup(question, table) : ''}
          <div class="ap-actions">
            <button class="study-button" type="submit">Check my work</button>
            <button class="secondary ap-retry" type="button" hidden>Try again</button>
          </div>
          <p class="ap-status" role="status"></p>
          <details class="ap-solution">
            <summary>See the worked answer</summary>
            <ul>${parts.map(part => `<li><strong>${part.label}</strong><br>${solutionAnswer(part)}${part.radio ? '' : '.'} ${part.reason}</li>`).join('')}</ul>
          </details>
        </form>
      </div>
      <nav class="ap-navigation" aria-label="Practice questions">
        <div>
          ${number > 1 ? `<a href="${questionUrl(number - 1)}" data-question="${number - 1}">Previous question</a>` : ''}
          <a href="${walkthrough(number, question.step)}">Review this step</a>
          ${number < questions.length ? `<a href="${reportUrl}" data-report>See results</a>` : ''}
        </div>
        ${number < questions.length
          ? `<a class="study-button" href="${questionUrl(number + 1)}" data-question="${number + 1}">Next question</a>`
          : '<button class="study-button" type="submit" form="ap-working" value="report">Check and see results</button>'}
      </nav>`;
  }

  function buildSkills() {
    return questions.flatMap((question, index) => {
      const number = index + 1;
      const attempt = readAttempt(number);
      return question.skills.map(skill => {
        const points = { unaided: 0, afterHelp: 0, checked: 0, drafts: 0, skipped: 0 };
        const gaps = [];
        for (const part of skill.parts) {
          const state = attempt.parts[part.id];
          const checked = state?.check;
          if (state?.draft && (!checked || !state.show)) points.drafts += 1;
          if (!checked) {
            if (!state?.draft) points.skipped += 1;
            continue;
          }
          points.checked += 1;
          const result = assess(part, checked.value);
          if (!result.correct) gaps.push({ label: part.label, reason: result.reason });
          else if (checked.assisted) points.afterHelp += 1;
          else points.unaided += 1;
        }
        return {
          ...skill, ...points, gaps, number, step: skill.step || question.step,
          total: skill.parts.length, correct: points.unaided + points.afterHelp,
        };
      });
    });
  }

  function skillMarkup(skill) {
    const state = skill.gaps.length ? 'review' : skill.correct === skill.total ? 'correct' : 'pending';
    const question = questionUrl(skill.number);
    const target = `ap-${skill.parts[0].id}`;
    return `<article class="ap-skill" id="skill-${target}" data-state="${state}">
      <div class="ap-skill-meta">
        <span>Question ${skill.number}</span>
        <span class="ap-points">${skill.checked ? `${skill.correct} / ${skill.total}` : `— / ${skill.total}`}<span class="visually-hidden"> points${skill.checked ? '' : ', unchecked'}</span></span>
      </div>
      <h3>${skill.title}</h3>
      ${skill.gaps.length ? `<ul>${skill.gaps.map(gap => `<li><strong>${gap.label}</strong> <span>${gap.reason}</span></li>`).join('')}</ul>` : ''}
      ${skill.afterHelp ? `<p>${skill.unaided} correct unaided · ${skill.afterHelp} correct after help</p>` : ''}
      ${skill.drafts ? `<p>${skill.drafts} ${skill.drafts === 1 ? 'unsubmitted answer' : 'unsubmitted answers'}</p>` : ''}
      ${skill.skipped ? `<p>${skill.skipped} skipped</p>` : ''}
      <div class="ap-skill-links">
        <a href="${walkthrough(skill.number, skill.step)}" aria-label="Review step for ${skill.title.toLowerCase()}">Review step ${skill.step}</a>
        <a href="${question}#${target}" data-question="${skill.number}" aria-label="${skill.checked ? 'Retry' : 'Try'} ${skill.title.toLowerCase()}">${skill.checked ? 'Retry' : 'Try question'}</a>
      </div>
    </article>`;
  }

  function reportMarkup() {
    const skills = buildSkills();
    const sum = key => skills.reduce((total, skill) => total + skill[key], 0);
    const next = skills.filter(skill => skill.gaps.length)
      .sort((a, b) => b.gaps.length / b.checked - a.gaps.length / a.checked)
      .slice(0, 3);
    const checked = sum('checked');
    window.studyProgress?.record('automata', sum('correct'), checked, sum('total'));
    return `
      <header class="ap-header ap-report-header">
        <h1 tabindex="-1">DFA and NFA practice results</h1>
        <a class="study-button" href="../course-topic.html?topic=lexer">Continue to Lex/Flex</a>
        <a class="secondary" href="${questionUrl(1)}" data-question="1">Back to question 1</a>
      </header>
      <div class="ap-report-summary">
        <p class="ap-total"><strong>${checked ? sum('correct') : '—'}</strong> / ${sum('total')} points</p>
        <div>
          <p><strong>${checked} of ${sum('total')} answers checked.</strong> Each point uses the most recent check for that answer.</p>
          <p>${sum('unaided')} correct unaided · ${sum('afterHelp')} correct after feedback or a worked answer</p>
          ${next.length ? `<p class="ap-review-next"><strong>Review next</strong> ${next.map(skill => `<a href="#skill-ap-${skill.parts[0].id}">${skill.title}</a>`).join(' · ')}</p>` : ''}
          ${unsaved.size ? '<p>Browser storage is unavailable. Keep this page open to preserve your work.</p>' : ''}
        </div>
      </div>
      <section class="ap-report-skills" aria-labelledby="ap-skills-title">
        <h2 id="ap-skills-title">Skill breakdown</h2>
        <div class="ap-skill-grid">${skills.map(skillMarkup).join('')}</div>
      </section>`;
  }

  function mountReport(root) {
    if (!root) return;
    root.classList.add('automata-practice');
    root.innerHTML = reportMarkup();
    root.querySelector('h1').focus();
  }

  function answerControl(form, part, saved) {
    const row = form.querySelector(`[data-part="${part.id}"]`);
    const inputs = [...row.querySelectorAll('input, select')];
    const feedback = row.querySelector('.ap-feedback');
    function fill(value) {
      if (part.set) inputs.forEach(input => { input.checked = value.split(',').includes(input.value); });
      else if (part.radio) inputs.forEach(input => { input.checked = input.value === value; });
      else inputs[0].value = value;
    }
    function read() {
      if (part.set) return inputs.filter(input => input.checked).map(input => input.value).join(',');
      if (part.radio) return inputs.find(input => input.checked)?.value || '';
      return inputs[0].value.trim();
    }
    function show() {
      const result = saved.show && saved.check ? assess(part, saved.check.value) : null;
      feedback.hidden = !result;
      inputs.forEach(input => input.setAttribute('aria-describedby', [part.regex && `ap-${part.id}-hint`, result && feedback.id].filter(Boolean).join(' ')));
      if (result) {
        row.dataset.feedback = result.correct ? 'correct' : 'review';
        feedback.querySelector('strong').textContent = result.correct ? 'Correct.' : 'Check this step.';
        feedback.querySelector('span').textContent = result.reason;
      } else {
        delete row.dataset.feedback;
      }
      return result;
    }
    fill(saved.draft || '');
    return { inputs, saved, fill, read, show, id: part.id };
  }

  function mountPractice(root, questionNumber) {
    const number = Number(questionNumber);
    const question = Number.isInteger(number) ? questions[number - 1] : null;
    if (!root || !question) return;
    const attempt = readAttempt(number);
    const save = () => saveAttempt(number, attempt);
    root.classList.add('automata-practice');
    root.innerHTML = practiceMarkup(question, number);

    const svg = root.querySelector('.ap-graph svg');
    const machine = machines[question.machine];
    const model = window.automataModels?.[question.machine];
    function draw(highlight, animate = false) {
      if (!model || !window.renderAutomataGraph) return;
      const [active, edges] = highlight || [machine.start, ''];
      window.renderAutomataGraph(svg, model, { active: active.split(','), edges: edges ? edges.split(',') : [], animate });
      svg.setAttribute('aria-label', machine.name);
    }
    draw();
    if (!model || !window.renderAutomataGraph) {
      svg.parentElement.hidden = true;
      root.querySelector('.ap-arrows').open = true;
    }

    const form = root.querySelector('form');
    const status = form.querySelector('.ap-status');
    const retry = form.querySelector('.ap-retry');
    const solution = form.querySelector('.ap-solution');
    const controls = partsOf(question).map(part => {
      const saved = attempt.parts[part.id] ||= {};
      const control = answerControl(form, part, saved);
      control.inputs.forEach(input => input.addEventListener('input', () => {
        saved.draft = control.read();
        saved.show = false;
        control.show();
        draw();
        status.textContent = '';
        save();
      }));
      return control;
    });

    function showSubmitted(animate = false) {
      const shown = controls.map(control => ({ id: control.id, result: control.show() })).filter(({ result }) => result);
      retry.hidden = !controls.some(control => control.saved.check);
      if (!shown.length) return;
      const misses = shown.filter(({ result }) => !result.correct);
      const highlighted = misses.find(({ id }) => highlights[id]) || (misses.length ? null : shown.findLast(({ id }) => highlights[id]));
      draw(highlights[highlighted?.id], animate);
      const correct = shown.length - misses.length;
      const skipped = controls.length - shown.length;
      status.textContent = `${correct} of ${shown.length} checked ${shown.length === 1 ? 'answer' : 'answers'} correct.${skipped ? ` ${skipped} ${skipped === 1 ? 'answer needs' : 'answers need'} a check.` : ''}`;
    }

    solution.addEventListener('toggle', () => {
      if (!solution.open) return;
      attempt.solutionSeen = true;
      save();
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      const reporting = event.submitter?.value === 'report';
      const hadFeedback = controls.some(control => control.saved.check);
      const hasSubmission = controls.some(control => control.read());
      if (!hasSubmission && !reporting) {
        status.textContent = 'Enter at least one answer before checking. You can leave a part blank and come back to it.';
        controls[0].inputs[0].focus();
        return;
      }
      attempt.solutionSeen ||= solution.open;
      for (const control of controls) {
        const { saved } = control;
        saved.draft = control.read();
        if (!saved.draft || saved.show) continue;
        saved.check = { value: saved.draft, assisted: hadFeedback || attempt.solutionSeen };
        saved.show = true;
      }
      if (!reporting) showSubmitted(true);
      save();
      if (reporting) goTo(root, reportUrl);
    });

    retry.addEventListener('click', () => {
      for (const control of controls) {
        control.saved.draft = '';
        control.saved.show = false;
        control.fill('');
        control.show();
      }
      solution.open = false;
      retry.hidden = true;
      draw();
      status.textContent = 'Try the question again. Your earlier checks count until you submit new answers.';
      save();
      controls[0].inputs[0].focus();
    });

    showSubmitted();
    const target = document.getElementById(location.hash.slice(1));
    if (target && root.contains(target)) {
      const control = target.matches('input, select') ? target : target.querySelector('input, select');
      control?.focus();
    } else {
      root.querySelector('h1').focus({ preventScroll: true });
    }
  }

  function goTo(root, url) {
    if (!unsaved.size) {
      location.assign(url);
      return;
    }
    history.pushState(null, '', url);
    mountCurrentPracticePage(root);
  }

  function mountCurrentPracticePage(root) {
    const position = new URLSearchParams(location.search);
    if (position.get('stage') !== 'practice') return;
    if (position.get('report') === '1') mountReport(root);
    else mountPractice(root, position.get('q') || 1);
  }

  function wireOfflineLinks(root) {
    // Keep the same navigation and results when neither storage area is usable.
    if (root.dataset.apOfflineLinks) return;
    root.dataset.apOfflineLinks = 'true';
    root.addEventListener('click', event => {
      if (!unsaved.size || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('[data-question], [data-report]');
      if (!link) return;
      event.preventDefault();
      goTo(root, link.href);
    });
    window.addEventListener('popstate', () => {
      if (!unsaved.size) return;
      mountCurrentPracticePage(root);
    });
  }

  window.mountAutomataPractice = (root, questionNumber) => {
    if (!root) return;
    wireOfflineLinks(root);
    mountPractice(root, questionNumber);
  };
  window.mountAutomataReport = root => {
    if (!root) return;
    wireOfflineLinks(root);
    mountReport(root);
  };
})();
