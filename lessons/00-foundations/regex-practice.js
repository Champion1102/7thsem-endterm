(() => {
  const practiceUrl = 'topic.html?stage=practice';
  const reportUrl = `${practiceUrl}&report=1`;
  const dfaUrl = '../01-automata/topic.html';
  const attemptCache = new Map();

  const questions = [
    {
      title: 'Match the whole string',
      pattern: '0',
      examples: [
        { tiles: ['0'], mark: [0], fits: true, reason: 'One 0 uses the entire pattern and the entire string.' },
        { tiles: ['0', '0'], mark: [1], fits: false, reason: 'The pattern uses the first 0. The second 0 is left over.' },
      ],
    },
    {
      title: 'Choose either side',
      pattern: '1|00',
      examples: [
        { tiles: ['1'], mark: [0], fits: true, reason: 'Choose the left side. It gives the whole string 1.' },
        { tiles: ['0', '0'], mark: [0, 1], fits: true, reason: 'Choose the right side. It gives the whole string 00.' },
        { tiles: ['1', '00'], mark: [1], fits: false, reason: 'Choosing 1 leaves 00 unused. Choosing 00 fails at the first digit. The bar lets you choose one side.' },
      ],
    },
    {
      title: 'Join the digits in order',
      pattern: '100',
      examples: [
        { tiles: ['1', '0', '0'], mark: [0, 1, 2], fits: true, reason: 'Read 1, then 0, then 0. Every digit is in the required position.' },
        { tiles: ['0', '0', '1'], mark: [0], fits: false, reason: 'The pattern starts with 1. This string starts with 0.' },
      ],
    },
    {
      title: 'Repeat one digit',
      pattern: '0*',
      examples: [
        { tiles: ['ε'], mark: [0], fits: true, reason: 'Zero repeats give ε, the empty string.' },
        { tiles: ['0', '0', '0'], mark: [0, 1, 2], fits: true, reason: 'Three repeats give one 0 each, making 000.' },
        { tiles: ['0', '0', '1'], mark: [2], fits: false, reason: 'Two repeats give 00. Repeating 0 can never supply the final 1.' },
      ],
    },
    {
      title: 'Repeat a pair',
      pattern: '(01)*',
      examples: [
        { tiles: ['01', '01'], mark: [0, 1], fits: true, reason: 'Each repeat gives a whole 01. Two copies make 0101.' },
        { tiles: ['01', '1'], mark: [1], fits: false, reason: 'One copy gives 01 and leaves a lone 1. The next copy would have to start with 0.' },
      ],
    },
    {
      title: 'Write a pattern that ends in 0',
      examples: [
        { tiles: ['0'], mark: [0], fits: true, reason: 'This 0 is already the last digit. You can use zero digits before it.' },
        { tiles: ['1', '1', '0'], mark: [2], fits: true, reason: 'The two 1s go before the required last 0.' },
        { tiles: ['1', '0', '1'], mark: [2], fits: false, reason: 'There is a 0 inside the string, but the last digit is 1.' },
        { tiles: ['ε'], mark: [0], fits: false, reason: 'The empty string has no last digit. The rule requires a 0.' },
      ],
    },
  ];

  const reasoning = [
    { id: 'kept', answer: 'The star always keeps the last digit it repeats.', feedback: 'A star allows zero repeats. With zero repeats, the group gives you no digits at all.' },
    { id: 'skipped', answer: 'The star could skip a 0 placed only inside the group.', feedback: 'With zero repeats, the group gives you no digits. The 0 after the group is still required.' },
    { id: 'empty', answer: 'A 0 inside the group would mean ε.', feedback: 'A 0 still means one digit inside a group. It is the star that allows you to skip the whole group.' },
  ];

  function reviewUrl(number) {
    return `start-here.html?practice=${number}#step=${10 + number}`;
  }

  function attemptKey(number) {
    return `compiler-design:regex-practice:v1:q${number}`;
  }

  function readStoredAttempt(key) {
    for (const store of ['sessionStorage', 'localStorage']) {
      try {
        const saved = JSON.parse(window[store].getItem(key));
        if (saved && typeof saved === 'object') return saved;
      } catch {
        // A blocked storage area or invalid entry can be skipped.
      }
    }
    return {};
  }

  function storedAnswer(entry, isValid) {
    return isValid(entry?.value) ? { value: entry.value, reviewed: entry.reviewed === true } : null;
  }

  function isChoice(value) {
    return value === 'fits' || value === 'does-not-fit';
  }

  function isDraft(value) {
    return typeof value === 'string' && value.length <= 160 && value.trim() !== '';
  }

  function isReasoningAnswer(value) {
    return reasoning.some(choice => choice.id === value);
  }

  function readAttempt(number) {
    if (attemptCache.has(number)) return attemptCache.get(number);
    const saved = readStoredAttempt(attemptKey(number));
    const choices = questions[number - 1].examples.map((_, index) => {
      const choice = saved.choices?.[index];
      return isChoice(choice) ? choice : null;
    });
    const checked = saved.checked === true && choices.every(Boolean);
    const attempt = {
      choices,
      checked,
      draft: typeof saved.draft === 'string' ? saved.draft.slice(0, 160) : '',
      reasoning: isReasoningAnswer(saved.reasoning) ? saved.reasoning : null,
      modelOpen: saved.modelOpen === true,
      modelSeen: saved.modelSeen === true || saved.modelOpen === true,
      patternTested: saved.patternTested === true,
      evidence: {
        choices: choices.map((choice, index) => storedAnswer(saved.evidence?.choices?.[index], isChoice)
          ?? (checked ? { value: choice, reviewed: false } : null)),
        draft: storedAnswer(saved.evidence?.draft, isDraft),
        reasoning: storedAnswer(saved.evidence?.reasoning, isReasoningAnswer),
      },
    };
    attemptCache.set(number, attempt);
    return attempt;
  }

  function saveAttempt(number, attempt) {
    const key = attemptKey(number);
    const value = JSON.stringify(attempt);
    try {
      localStorage.setItem(key, value);
      try { sessionStorage.removeItem(key); } catch {}
      return true;
    } catch {
      try {
        sessionStorage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    }
  }

  function recordAnswer(previous, value, reviewed) {
    if (!value || previous?.value === value) return previous;
    return { value, reviewed: Boolean(previous) || reviewed };
  }

  function recordExamples(attempt) {
    attempt.evidence.choices = attempt.choices.map((choice, index) =>
      recordAnswer(attempt.evidence.choices[index], choice, attempt.modelSeen));
  }

  function exampleMarkup(example, index) {
    const value = example.tiles.join('');
    const empty = value === 'ε';
    const tiles = example.tiles.map((tile, tileIndex) => `
      <span class="rp-tile-group"${example.mark.includes(tileIndex) ? ' data-deciding' : ''}>
        ${Array.from(tile, digit => `<span class="rp-tile">${digit}</span>`).join('')}
      </span>`).join('');
    return `
      <fieldset class="rp-example" data-result="${example.fits ? 'fits' : 'does-not-fit'}">
        <legend class="visually-hidden">${empty ? 'Empty string (ε)' : `String ${value}`}</legend>
        <div class="rp-example-line">
          <div class="rp-string" aria-hidden="true">
            <span class="rp-tiles">${tiles}</span>
            ${empty ? '<span class="rp-empty">empty string</span>' : ''}
          </div>
          <div class="rp-choices">
            <label><input type="radio" name="rp-example-${index}" value="fits"> <span>Fits</span></label>
            <label><input type="radio" name="rp-example-${index}" value="does-not-fit"> <span>Doesn’t fit</span></label>
          </div>
        </div>
        <p class="rp-reason" id="rp-reason-${index}" hidden><strong></strong> ${example.reason}</p>
      </fieldset>`;
  }

  function draftMarkup() {
    return `
      <p class="rp-rule">Use only <code>0</code> and <code>1</code>. Each string must end in <code>0</code>.</p>
      <label class="rp-draft-label" for="rp-draft">Your pattern</label>
      <div class="rp-draft-controls">
        <input type="text" id="rp-draft" class="rp-draft" spellcheck="false" autocapitalize="off" maxlength="160" aria-describedby="rp-draft-hint">
        <button type="button" class="secondary rp-test-draft">Test my pattern</button>
      </div>
      <p class="rp-draft-hint" id="rp-draft-hint">See if your pattern follows the rule on short strings.</p>
      <div class="rp-draft-result" role="status"></div>`;
  }

  function reasoningMarkup() {
    return `
      <fieldset class="rp-reasoning" id="rp-reasoning">
        <legend>Why put the final <code>0</code> after the group with the star?</legend>
        ${reasoning.map(choice => `
          <label><input type="radio" name="rp-reasoning" value="${choice.id}"> <span>${choice.answer}</span></label>`).join('')}
      </fieldset>
      <details class="rp-model">
        <summary>See a worked solution</summary>
        <p class="rp-model-pattern"><code>(0|1)*<strong>0</strong></code></p>
        <ol>
          <li><code>(0|1)*</code> makes any number of digits before the last one. Each time, choose <code>0</code> or <code>1</code>.</li>
          <li>The final <code>0</code> is outside the parentheses. Add one <code>0</code> after all the repeats.</li>
        </ol>
        <p>To make <code>110</code>, choose <code>1</code> twice and then add the final <code>0</code>. To make <code>0</code> alone, use zero repeats.</p>
      </details>`;
  }

  function practiceMarkup(question, number) {
    const isLast = number === questions.length;
    return `
      <header class="rp-header">
        <div class="rp-position">
          <p>Question ${number} of ${questions.length}</p>
          <progress aria-label="Position in regex practice" value="${number}" max="${questions.length}"></progress>
        </div>
        <h1>${question.title}</h1>
      </header>
      <form class="rp-grid" autocomplete="off">
        <div class="rp-pattern-panel">
          ${isLast ? draftMarkup() + reasoningMarkup() : `
            <p class="rp-pattern-label">The pattern</p>
            <p class="rp-pattern"><code>${question.pattern}</code></p>
            <p class="rp-rule">A string is accepted when the pattern fits the whole string, with no symbols left over.</p>`}
        </div>
        <div class="rp-working" id="rp-predictions">
          <h2>${isLast ? 'Predict which strings fit' : 'Which strings fit?'}</h2>
          <div class="rp-examples">${question.examples.map(exampleMarkup).join('')}</div>
          <div class="rp-actions">
            <button type="submit" class="${isLast ? 'secondary' : 'study-button'}">${isLast ? 'Check examples' : 'Check answer'}</button>
            <button type="button" class="secondary rp-retry" hidden>Try again</button>
            ${isLast ? '<button type="submit" value="report" class="study-button">See results</button>' : ''}
          </div>
          <p class="rp-status" role="status"></p>
          ${isLast ? '<p class="rp-finish-note">See results checks the examples, pattern and explanation you’ve filled in.</p>' : ''}
        </div>
      </form>
      <nav class="rp-navigation" aria-label="Practice questions">
        <div class="rp-back-links">
          ${number > 1 ? `<a href="${practiceUrl}&q=${number - 1}">Previous question</a>` : ''}
          <a href="${reviewUrl(number)}">Review this step</a>
          ${isLast ? '' : `<a class="rp-see-results" href="${reportUrl}">See results</a>`}
        </div>
        ${isLast ? '' : `<a class="study-button" href="${practiceUrl}&q=${number + 1}">Next question</a>`}
      </nav>`;
  }

  function escapeText(value) {
    return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  }

  function assessPattern(pattern) {
    try {
      const result = testEndingInZero(pattern);
      if (!result) {
        const sampleCount = 2 ** (regexExampleLimit + 1) - 1;
        return { correct: true, message: `Agrees with the rule on all ${sampleCount} tested strings up to ${regexExampleLimit} digits long, including ε.` };
      }
      const { row, accepted } = result;
      const message = accepted
        ? 'Your pattern misses this string ending in 0.'
        : row
          ? 'Your pattern accepts this string ending in 1. The rule requires a final 0.'
          : 'Your pattern accepts the empty string. The rule requires a final 0.';
      return { correct: false, row, message };
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return { correct: false, message: error.message };
    }
  }

  function patternFeedback(result) {
    const example = result.row === undefined ? '' : `Try <code>${result.row.slice(0, -1)}<mark>${result.row.at(-1) ?? 'ε'}</mark></code>. `;
    return example + escapeText(result.message);
  }

  function describePending(answers, evidence) {
    const unchecked = answers.filter((answer, index) => answer && answer !== evidence[index]?.value).length;
    const missing = answers.filter((answer, index) => !answer && !evidence[index]).length;
    const cleared = answers.some((answer, index) => !answer && evidence[index]);
    const notes = [];
    if (unchecked) notes.push(`${unchecked} current ${unchecked === 1 ? 'answer is' : 'answers are'} unchecked.`);
    if (missing) notes.push(`${missing} ${missing === 1 ? 'answer is' : 'answers are'} missing.`);
    if (cleared) notes.push('A cleared answer still has an earlier check.');
    return notes.join(' ');
  }

  function exampleSkill(question, number, attempt) {
    const checked = attempt.evidence.choices.filter(Boolean);
    let earned = 0;
    const misses = [];
    attempt.evidence.choices.forEach((answer, index) => {
      if (!answer) return;
      const example = question.examples[index];
      if ((answer.value === 'fits') === example.fits) {
        earned += 1;
        return;
      }
      misses.push(`<li><code>${example.tiles.join('')}</code> ${example.reason}</li>`);
    });
    return {
      number,
      title: question.pattern ? question.title : 'Predict the last digit',
      target: question.pattern ? '' : '#rp-predictions',
      possible: question.examples.length,
      checked: checked.length,
      earned,
      details: misses.length ? `<ul class="rp-misses">${misses.join('')}</ul>` : '',
      pending: describePending(attempt.choices, attempt.evidence.choices),
      reviewed: checked.some(answer => answer.reviewed),
    };
  }

  function finalSkills(number, attempt) {
    const draft = attempt.evidence.draft;
    const pattern = draft && assessPattern(draft.value);
    const explained = attempt.evidence.reasoning;
    const explanation = explained && reasoning.find(choice => choice.id === explained.value);
    return [
      {
        number,
        title: 'Write the pattern',
        target: '#rp-draft',
        possible: 1,
        checked: Number(Boolean(draft)),
        earned: Number(pattern?.correct === true),
        details: draft ? `<p class="rp-checked-pattern"><code>${escapeText(draft.value)}</code></p><p>${patternFeedback(pattern)}</p>` : '',
        pending: describePending([attempt.draft.trim() ? attempt.draft : null], [draft]),
        reviewed: draft?.reviewed,
      },
      {
        number,
        title: 'Explain the final zero',
        target: '#rp-reasoning',
        possible: 1,
        checked: Number(Boolean(explained)),
        earned: Number(explained?.value === 'skipped'),
        details: explanation ? `<p>${explanation.feedback}</p>` : '',
        pending: describePending([attempt.reasoning], [explained]),
        reviewed: explained?.reviewed,
      },
    ];
  }

  function skillMarkup(skill, index) {
    const state = skill.earned === skill.possible ? 'correct' : skill.earned < skill.checked ? 'review' : 'pending';
    return `
      <article class="rp-skill" id="rp-skill-${index + 1}" data-state="${state}">
        <div class="rp-skill-meta">
          <span>Question ${skill.number}</span>
          <span class="rp-skill-score">${skill.checked ? `${skill.earned} / ${skill.possible}` : `— / ${skill.possible}`}<span class="visually-hidden"> points${skill.checked ? '' : ', unchecked'}</span></span>
        </div>
        <h3>${skill.title}</h3>
        ${skill.details}
        ${skill.pending ? `<p class="rp-pending">${skill.pending}</p>` : ''}
        ${skill.reviewed ? '<p class="rp-reviewed">Includes an answer checked after feedback or a worked solution.</p>' : ''}
        <div class="rp-skill-links">
          <a href="${reviewUrl(skill.number)}" aria-label="Review step for ${skill.title.toLowerCase()}">Review step</a>
          <a href="${practiceUrl}&q=${skill.number}${skill.target}" aria-label="${skill.checked ? 'Retry' : 'Try question on'} ${skill.title.toLowerCase()}">${skill.checked ? 'Retry' : 'Try question'}</a>
        </div>
      </article>`;
  }

  function mountReport(root, storageBlocked = false) {
    const skills = questions.map((question, index) => exampleSkill(question, index + 1, readAttempt(index + 1)));
    skills.push(...finalSkills(questions.length, readAttempt(questions.length)));
    const possible = skills.reduce((sum, skill) => sum + skill.possible, 0);
    const earned = skills.reduce((sum, skill) => sum + skill.earned, 0);
    const checked = skills.reduce((sum, skill) => sum + skill.checked, 0);
    window.studyProgress?.record('regex', earned, checked, possible);
    const reviewLinks = skills.map((skill, index) => ({ skill, index }))
      .filter(({ skill }) => skill.earned < skill.checked)
      .sort((a, b) => (a.skill.earned / a.skill.checked) - (b.skill.earned / b.skill.checked))
      .slice(0, 3)
      .map(({ skill, index }) => `<a href="#rp-skill-${index + 1}">${skill.title}</a>`).join(' · ');
    root.classList.add('regex-practice');
    root.innerHTML = `
      <header class="rp-header rp-report-header">
        <h1 tabindex="-1">Practice results</h1>
        <a class="study-button" href="${dfaUrl}">Continue to DFA and NFA</a>
      </header>
      <div class="rp-report-summary">
        <p class="rp-total">${checked ? `<strong>${earned}</strong> / ${possible} points` : `<strong>—</strong> / ${possible} points`}</p>
        <div>
          <p><strong>${checked} of ${possible} answers checked.</strong> Results use the most recent check of each answer.</p>
          ${reviewLinks ? `<p class="rp-review-next"><strong>Review next</strong> ${reviewLinks}</p>` : ''}
          <p>The pattern point uses a sample of strings up to ${regexExampleLimit} digits long. To show it works for every length, explain what the repeat can do and why the final 0 is required.</p>
          ${storageBlocked ? '<p>Browser storage is unavailable. These results include work available on this page and may be lost when you leave.</p>' : ''}
        </div>
      </div>
      <section class="rp-report-skills" aria-labelledby="rp-skills-title">
        <h2 id="rp-skills-title">Skill breakdown</h2>
        <div class="rp-skill-grid">${skills.map(skillMarkup).join('')}</div>
      </section>`;
    root.querySelector('h1').focus();
  }

  window.mountRegexPracticeReport = mountReport;

  window.mountRegexPractice = (root, questionNumber) => {
    const number = Number(questionNumber);
    if (!root || !Number.isInteger(number) || number < 1 || number > questions.length) return;

    const question = questions[number - 1];
    const attempt = readAttempt(number);
    root.classList.add('regex-practice');
    root.innerHTML = practiceMarkup(question, number);

    const form = root.querySelector('form');
    const rows = Array.from(form.querySelectorAll('.rp-example'));
    const status = form.querySelector('.rp-status');
    const retry = form.querySelector('.rp-retry');
    const draft = form.querySelector('.rp-draft');
    const model = form.querySelector('.rp-model');
    const reportLink = root.querySelector('.rp-see-results');
    const save = () => saveAttempt(number, attempt);

    function openReport() {
      if (save()) {
        location.assign(reportUrl);
        return;
      }
      // Keep the in-memory submission visible when neither storage area can save it.
      mountReport(root, true);
    }

    function showFeedback() {
      let correctCount = 0;
      rows.forEach((row, index) => {
        const correct = attempt.choices[index] === row.dataset.result;
        const reason = row.querySelector('.rp-reason');
        if (attempt.checked) {
          if (correct) correctCount += 1;
          row.dataset.feedback = correct ? 'correct' : 'review';
          row.setAttribute('aria-describedby', reason.id);
          const result = question.examples[index].fits ? 'Fits.' : 'Doesn’t fit.';
          reason.querySelector('strong').textContent = correct ? `Correct. ${result}` : result;
        } else {
          delete row.dataset.feedback;
          row.removeAttribute('aria-describedby');
        }
        reason.hidden = !attempt.checked;
      });
      retry.hidden = !attempt.checked;
      status.textContent = attempt.checked
        ? `${correctCount} of ${rows.length} correct. ${correctCount === rows.length ? 'Read the highlighted tiles to see why.' : 'Look at the highlighted tiles, then try again.'}`
        : '';
    }

    rows.forEach((row, index) => {
      const radios = Array.from(row.querySelectorAll('input'));
      radios.forEach(radio => {
        radio.checked = radio.value === attempt.choices[index];
      });
      row.addEventListener('change', event => {
        attempt.choices[index] = event.target.value;
        attempt.checked = false;
        row.removeAttribute('data-unanswered');
        showFeedback();
        save();
      });
    });

    if (draft) {
      const result = form.querySelector('.rp-draft-result');
      const test = form.querySelector('.rp-test-draft');
      const reasonChoices = form.querySelectorAll('input[name="rp-reasoning"]');
      function showPatternTest() {
        result.innerHTML = patternFeedback(assessPattern(draft.value));
        if (draft.value.trim()) {
          attempt.patternTested = true;
          save();
        }
      }
      draft.value = attempt.draft;
      draft.addEventListener('input', () => {
        attempt.draft = draft.value;
        result.replaceChildren();
        save();
      });
      test.addEventListener('click', showPatternTest);
      draft.addEventListener('keydown', event => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        showPatternTest();
      });
      reasonChoices.forEach(radio => {
        radio.checked = attempt.reasoning === radio.value;
        radio.addEventListener('change', () => {
          attempt.reasoning = radio.value;
          save();
        });
      });
      model.open = attempt.modelOpen;
      model.addEventListener('toggle', () => {
        attempt.modelOpen = model.open;
        attempt.modelSeen ||= model.open;
        save();
      });
    }

    reportLink?.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || save()) return;
      event.preventDefault();
      mountReport(root, true);
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (event.submitter?.value === 'report') {
        attempt.modelSeen ||= model.open;
        attempt.checked = attempt.choices.every(Boolean);
        recordExamples(attempt);
        attempt.evidence.draft = recordAnswer(attempt.evidence.draft, attempt.draft.trim() && attempt.draft, attempt.modelSeen || attempt.patternTested);
        attempt.evidence.reasoning = recordAnswer(attempt.evidence.reasoning, attempt.reasoning, attempt.modelSeen);
        openReport();
        return;
      }
      const firstBlank = attempt.choices.indexOf(null);
      rows.forEach((row, index) => row.toggleAttribute('data-unanswered', attempt.choices[index] === null));
      if (firstBlank !== -1) {
        status.textContent = 'Choose Fits or Doesn’t fit for each string.';
        rows[firstBlank].querySelector('input').focus();
        return;
      }
      attempt.checked = true;
      attempt.modelSeen ||= model?.open === true;
      recordExamples(attempt);
      showFeedback();
      save();
    });

    retry.addEventListener('click', () => {
      form.querySelectorAll('.rp-example input:checked').forEach(radio => {
        radio.checked = false;
      });
      attempt.choices.fill(null);
      attempt.checked = false;
      showFeedback();
      save();
      rows[0].querySelector('input').focus();
    });

    showFeedback();
  };
})();
