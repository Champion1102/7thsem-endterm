(() => {
  const folders = { lexer: '02-lexer', cfg: '03-cfg', predictive: '04-predictive', 'automata-basics': '01-automata' };
  const position = new URLSearchParams(location.search);
  const topic = position.get('topic');
  const folder = Object.hasOwn(folders, topic) ? folders[topic] : '';
  const warmup = topic === 'automata-basics';
  const practiceUrl = warmup ? '01-automata/topic.html?stage=practice' : null;
  const nextTopics = { lexer: ['cfg', 'Continue to CFG and PDA'], cfg: ['predictive', 'Continue to Predictive parsing'] };
  const byId = id => document.getElementById(id);
  const validNumber = (value, limit) => {
    const number = Number(value);
    return Number.isInteger(number) && number >= 1 && number <= limit ? number : 1;
  };
  const stage = ['walkthrough', 'practice'].includes(position.get('stage')) ? position.get('stage') : 'watch';

  function url(where, extra = {}) {
    const params = new URLSearchParams({ topic, ...(where === 'watch' ? {} : { stage: where }), ...extra });
    return `course-topic.html?${params}`;
  }

  function read(key) {
    for (const area of ['sessionStorage', 'localStorage']) {
      try {
        const value = JSON.parse(window[area].getItem(key));
        if (value !== null) return value;
      } catch {}
    }
    return null;
  }

  function store(key, value) {
    const encoded = JSON.stringify(value);
    try {
      localStorage.setItem(key, encoded);
      try { sessionStorage.removeItem(key); } catch {}
    } catch {
      try { sessionStorage.setItem(key, encoded); }
      catch { return false; }
    }
    return true;
  }

  function roadmap(extra) {
    const params = new URLSearchParams({ lesson: topic, stage, ...extra });
    document.querySelectorAll('.roadmap-link').forEach(link => link.href = `../study.html?${params}`);
  }

  function markStage() {
    const tabs = { watch: 'watch-stage', walkthrough: 'walk-stage', practice: 'practice-stage' };
    Object.entries(tabs).forEach(([where, id]) => byId(id).href = url(where));
    if (warmup) {
      byId('watch-stage').href = '01-automata/topic.html';
      byId('practice-stage').href = practiceUrl;
    }
    byId(tabs[stage]).setAttribute('aria-current', 'step');
  }

  function showWatch(lesson) {
    const name = warmup ? 'basics' : 'lesson';
    const file = `${folder}/video/${name}.mp4`;
    byId('watch').hidden = false;
    byId('watch-title').textContent = lesson.title;
    byId('topic-video').poster = `${folder}/video/${name}.jpg`;
    byId('film-download').href = file;
    byId('watch-note').textContent = lesson.intro;
    byId('start-walkthrough').href = url('walkthrough', { step: 1 });
    roadmap();
    mountTopicVideo({
      source: file,
      chapters: lesson.chapters || [],
      storageKey: `compiler-design:${topic}:film-time`,
      parameters: position,
      walkthrough: url('walkthrough'),
      endedText: 'Next, work through the example one move at a time.',
    });
  }

  function showWalk(lesson) {
    const key = `compiler-design:${topic}:walk-step`;
    const hashStep = new URLSearchParams(location.hash.slice(1)).get('step');
    const number = validNumber(hashStep || position.get('step') || read(key), lesson.steps.length);
    const step = lesson.steps[number - 1];
    const moving = byId('walk-board');
    store(key, number);
    const retry = position.get('q');
    roadmap({ step: number, ...(retry ? { q: retry } : {}) });
    byId('walk').hidden = false;
    byId('outline').hidden = false;
    byId('step-title').textContent = step.title;
    byId('step-progress-copy').textContent = `Step ${number} of ${lesson.steps.length}`;
    byId('step-progress').max = lesson.steps.length;
    byId('step-progress').value = number;
    byId('walk-caption').innerHTML = step.caption;
    moving.innerHTML = step.board;
    const enter = () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      moving.getAnimations().forEach(animation => animation.cancel());
      const focus = moving.querySelector('.active, [data-focus]') || moving.firstElementChild;
      focus?.getAnimations().forEach(animation => animation.cancel());
      focus?.animate([{ opacity: .45, translate: '0 7px' }, { opacity: 1, translate: '0 0' }],
        { duration: 450, easing: 'ease-out' });
    };
    enter();
    byId('replay-step').addEventListener('click', enter);
    byId('previous-step').href = number === 1 ? byId('watch-stage').href : url('walkthrough', { step: number - 1, ...(retry ? { q: retry } : {}) });
    const next = byId('next-step');
    next.href = number < lesson.steps.length
      ? url('walkthrough', { step: number + 1, ...(retry ? { q: retry } : {}) })
      : warmup ? '01-automata/topic.html?film=dfa' : url('practice', retry ? { q: retry } : {});
    next.textContent = number < lesson.steps.length ? 'Next move' : warmup ? 'Watch the full DFA lesson' : retry ? 'Return to practice' : 'Start practice';
    if (retry) byId('practice-stage').href = url('practice', { q: retry });
    byId('outline-links').innerHTML = lesson.steps.map((item, index) => `
      <a class="outline-step" ${index + 1 === number ? 'aria-current="step"' : ''}
        href="${url('walkthrough', { step: index + 1, ...(retry ? { q: retry } : {}) })}">
        <span class="outline-number">${index + 1}</span><span>${item.title}</span>
      </a>`).join('');
    const full = byId('expand-lesson');
    const main = byId('topic-main');
    full.hidden = !document.fullscreenEnabled;
    full.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await main.requestFullscreen();
      } catch { byId('walk-status').textContent = 'Full screen is unavailable in this window.'; }
    });
    document.addEventListener('fullscreenchange', () => {
      full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    });
  }

  function score(check, value) {
    if (check.options) {
      const expected = Array.isArray(check.correct) ? check.correct : [check.correct];
      const given = Array.isArray(value) ? value : [value];
      return given.length === expected.length && expected.every(index => given.includes(index));
    }
    const normalize = text => {
      const trimmed = String(text).trim();
      const spaced = check.whitespace === 'exact' ? trimmed
        : check.whitespace === 'tokens' ? trimmed.replace(/\s+/g, ' ') : trimmed.replace(/\s+/g, '');
      return check.ignoreCase ? spaced.toLowerCase() : spaced;
    };
    const possible = Array.isArray(check.correct) ? check.correct : [check.correct];
    return possible.some(answer => normalize(answer) === normalize(value));
  }

  function summary(lesson) {
    return lesson.checks.map((check, index) => {
      const attempt = read(`compiler-design:${topic}:check:${index + 1}`) || {};
      const checked = attempt.answer !== undefined;
      return { check, attempt, checked, correct: checked && score(check, attempt.answer) };
    });
  }

  function publish(lesson) {
    const items = summary(lesson);
    const earned = items.filter(item => item.correct).length;
    const checked = items.filter(item => item.checked).length;
    window.studyProgress.record(topic, earned, checked, items.length);
    return { items, earned, checked };
  }

  function report(lesson, root) {
    roadmap({ report: 1 });
    const { items, earned, checked } = publish(lesson);
    const unaided = items.filter(item => item.correct && !item.attempt.assisted).length;
    const weaknesses = items.filter(item => item.checked && !item.correct);
    root.innerHTML = `
      <header class="step-header course-result-top"><h1 tabindex="-1">Practice results</h1>
        ${nextTopics[topic] ? `<a class="study-button" href="course-topic.html?topic=${nextTopics[topic][0]}">${nextTopics[topic][1]}</a>` : ''}
      </header>
      <div class="course-score"><strong>${checked ? earned : '—'} / ${items.length} points</strong>
        <p>${checked} of ${items.length} checked · ${unaided} correct unaided · ${earned - unaided} correct after help</p>
        ${weaknesses.length ? `<p>Review next · ${weaknesses.slice(0, 3).map(item => `<a href="${url('walkthrough', { step: item.check.step, q: items.indexOf(item) + 1 })}">${item.check.skill}</a>`).join(' · ')}</p>` : ''}
      </div>
      <div class="course-skill-grid">${items.map(({ check, checked, correct, attempt }, index) => `
        <article class="course-skill" data-grade="${checked ? correct ? 'correct' : 'review' : 'unchecked'}">
          <h2>${check.skill}</h2><p><strong>${checked ? correct ? '1 / 1' : '0 / 1' : 'Unchecked'}</strong></p>
          ${attempt.draft !== undefined && JSON.stringify(attempt.draft) !== JSON.stringify(attempt.answer) ? '<p>Draft waiting to be checked</p>' : ''}
          ${checked && !correct ? `<p>${check.feedback}</p>` : ''}
          <a href="${url('walkthrough', { step: check.step, q: index + 1 })}">Review step ${check.step}</a>
          <a href="${url('practice', { q: index + 1 })}">${checked ? 'Retry' : 'Try question'}</a>
        </article>`).join('')}</div>
      <details class="course-paper"><summary>Paper practice</summary>
        <div>${lesson.paper?.prompt || ''}</div>
        <details><summary>Check the written solution</summary><div>${lesson.paper?.solution || ''}</div></details>
      </details>`;
    root.querySelector('h1').focus({ preventScroll: true });
  }

  function showPractice(lesson) {
    const root = byId('practice');
    root.hidden = false;
    if (position.get('report') === '1') { report(lesson, root); return; }
    const number = validNumber(position.get('q'), lesson.checks.length);
    const check = lesson.checks[number - 1];
    const key = `compiler-design:${topic}:check:${number}`;
    const attempt = read(key) || {};
    const last = number === lesson.checks.length;
    const multiple = Array.isArray(check.correct);
    roadmap({ q: number });
    root.innerHTML = `<header class="step-header"><p class="step-tag">Question ${number} of ${lesson.checks.length}</p>
      <h1>${check.skill}</h1></header>
      <form class="course-question" autocomplete="off">
        <fieldset><legend>${check.prompt}</legend>
          ${check.options ? check.options.map((option, index) =>
            `<label class="course-choice"><input name="answer" type="${multiple ? 'checkbox' : 'radio'}" value="${index}"><span>${option}</span></label>`).join('')
            : '<label class="course-text-answer">Your answer <input name="answer" type="text" spellcheck="false" maxlength="200"></label>'}
        </fieldset>
        ${check.help ? `<details class="course-help"><summary>Show a hint</summary><div>${check.help}</div></details>` : ''}
        <div class="course-practice-actions">
          <button class="study-button" type="submit">Check answer</button>
          ${last ? '<button class="secondary" type="submit" value="report">Check and see results</button>' : ''}
        </div>
        <p class="course-feedback" role="status"></p>
      </form>
      <nav class="course-question-nav" aria-label="Practice questions">
        ${number > 1 ? `<a href="${url('practice', { q: number - 1 })}">Previous question</a>` : ''}
        <a href="${url('walkthrough', { step: check.step, q: number })}">Review the move</a>
        <a href="${url('practice', { report: 1 })}">See results</a>
        ${!last ? `<a class="secondary" href="${url('practice', { q: number + 1 })}">Next question</a>` : ''}
      </nav>`;
    const form = root.querySelector('form');
    const feedback = root.querySelector('.course-feedback');
    const inputs = Array.from(form.querySelectorAll('[name="answer"]'));
    const hint = form.querySelector('details');
    const restored = attempt.draft ?? attempt.answer;
    if (check.options) inputs.forEach(input => {
      input.checked = (Array.isArray(restored) ? restored : [restored]).includes(Number(input.value));
    });
    else inputs[0].value = typeof restored === 'string' ? restored : '';
    const showFeedback = answer => {
      const correct = score(check, answer);
      feedback.dataset.grade = correct ? 'correct' : 'review';
      feedback.innerHTML = `<strong>${correct ? 'Correct.' : 'Review this move.'}</strong> ${check.feedback}`;
    };
    if (attempt.answer !== undefined && JSON.stringify(restored) === JSON.stringify(attempt.answer)) showFeedback(attempt.answer);
    function readAnswer() {
      const selected = inputs.filter(input => input.checked).map(input => Number(input.value));
      return check.options ? multiple ? selected : selected[0] : inputs[0].value.trim();
    }
    form.addEventListener('input', () => {
      attempt.draft = readAnswer();
      feedback.textContent = '';
      delete feedback.dataset.grade;
      store(key, attempt);
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const answer = readAnswer();
      if (answer === undefined || answer === '' || (Array.isArray(answer) && !answer.length)) {
        feedback.textContent = 'Enter an answer before checking.';
        inputs[0].focus();
        return;
      }
      attempt.assisted = Boolean(hint?.open || attempt.sawHint ||
        (attempt.answer !== undefined && (attempt.assisted || JSON.stringify(attempt.answer) !== JSON.stringify(answer))));
      attempt.answer = answer;
      delete attempt.draft;
      const saved = store(key, attempt);
      showFeedback(answer);
      if (saved) {
        publish(lesson);
        if (event.submitter?.value === 'report') location.href = url('practice', { report: 1 });
      } else {
        feedback.append(' Browser storage is unavailable, so this check cannot appear in the saved report.');
      }
    });
    if (hint) hint.addEventListener('toggle', () => {
      if (hint.open) {
        attempt.sawHint = true;
        store(key, attempt);
      }
    });
  }

  if (!folder) {
    byId('load-note').textContent = 'Choose a topic from the study roadmap.';
    return;
  }
  const script = document.createElement('script');
  script.src = `${folder}/${warmup ? 'basics-lesson' : 'lesson'}.js`;
  script.addEventListener('load', () => {
    const lesson = window.courseLesson;
    if (!lesson) { byId('load-note').textContent = 'The topic material could not be opened.'; return; }
    byId('load-note').hidden = true;
    document.title = `${lesson.title} · Compiler Design`;
    markStage();
    if (stage === 'watch') showWatch(lesson);
    else if (stage === 'walkthrough') showWalk(lesson);
    else if (warmup) { location.replace(practiceUrl); return; }
    else showPractice(lesson);
    if (lesson.sources?.length) {
      byId('lesson-sources').hidden = false;
      lesson.sources.forEach(({name, detail}) => {
        const item = document.createElement('li');
        const label = document.createElement('strong');
        label.textContent = name;
        item.append(label, ` · ${detail}`);
        byId('source-list').append(item);
      });
    }
  });
  script.addEventListener('error', () => { byId('load-note').textContent = 'The topic file could not be opened.'; });
  document.head.append(script);
})();
