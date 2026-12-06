(() => {
  const steps = window.automataSteps;
  const byId = id => document.getElementById(id);
  const lesson = byId('study-main');
  const board = byId('lesson-board');
  const graph = byId('machine');
  const back = byId('previous');
  const next = byId('next');
  const outline = byId('outline');
  const replay = byId('replay');
  const narration = byId('narration');
  const audio = byId('move-audio');
  const status = byId('step-status');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const progressKey = 'compiler-design:automata:walkthrough';
  const practiceRequest = Number(new URLSearchParams(location.search).get('practice'));
  const question = Number.isInteger(practiceRequest) && practiceRequest >= 1 && practiceRequest <= 6 ? practiceRequest : 0;
  const practiceUrl = question ? `topic.html?stage=practice&q=${question}` : 'topic.html?stage=practice';
  byId('practice-link').href = practiceUrl;
  if (question) {
    const returnLink = byId('return-practice');
    returnLink.href = practiceUrl;
    returnLink.hidden = false;
  }

  function integer(value, upper) {
    const number = Number(value);
    return Number.isInteger(number) && number >= 1 && number <= upper ? number : 0;
  }

  function parsePosition(fragment) {
    const params = new URLSearchParams(fragment);
    const step = integer(params.get('step'), steps.length);
    return step ? [step - 1, (integer(params.get('move'), steps[step - 1].moves.length) || 1) - 1] : null;
  }

  function initialPosition() {
    const linked = parsePosition(location.hash.slice(1));
    if (linked) return linked;
    try { return parsePosition(localStorage.getItem(progressKey)) || [0, 0]; }
    catch { return [0, 0]; }
  }

  let [stepIndex, moveIndex] = initialPosition();
  let narrating = false;
  let motionTimer;
  let group = '';
  byId('outline-links').innerHTML = steps.map((step, index) => {
    const heading = step.group === group ? '' : `<p class="outline-group">${step.group}</p>`;
    group = step.group;
    return `${heading}<a class="outline-step" href="#step=${index + 1}" data-step="${index + 1}">
      <span class="outline-number">${index + 1}</span><span>${step.title}</span></a>`;
  }).join('');

  function move() { return steps[stepIndex].moves[moveIndex]; }

  function savePosition() {
    const params = new URLSearchParams({ step: String(stepIndex + 1) });
    if (moveIndex > 0) params.set('move', String(moveIndex + 1));
    if (location.hash !== `#${params}`) history.replaceState(null, '', `#${params}`);
    try { localStorage.setItem(progressKey, params.toString()); } catch {}
    params.set('lesson', 'automata');
    params.set('stage', 'walkthrough');
    if (question) params.set('practice', String(question));
    document.querySelectorAll('.roadmap-link').forEach(link => {
      link.href = `../../study.html?${params}`;
    });
  }

  function stopNarration() {
    if (!audio.hasAttribute('src')) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }

  function playNarration() {
    if (!narrating) return;
    const source = `audio/${stepIndex + 1}-${moveIndex + 1}.mp3`;
    audio.src = source;
    audio.play().catch(error => {
      if (error.name !== 'AbortError' && audio.getAttribute('src') === source) {
        status.textContent = 'Narration is unavailable. The caption is on the board.';
      }
    });
  }

  function drawGraph() {
    const item = move();
    const model = item.model || steps[stepIndex].model;
    clearTimeout(motionTimer);
    byId('machine-kind').textContent = model.label;
    byId('graph-text').textContent = window.describeAutomataGraph(model);
    const previousStep = steps[moveIndex > 0 ? stepIndex : stepIndex - 1];
    const previous = moveIndex > 0 ? previousStep.moves[moveIndex - 1] : previousStep?.moves.at(-1);
    const sameMachine = previous && (previous.model || previousStep.model) === model;
    const moving = item.edges?.length && sameMachine && !reduceMotion.matches;
    if (!moving) {
      window.renderAutomataGraph(graph, model, { active: item.active, edges: item.edges });
      drawInput(item);
      return;
    }
    window.renderAutomataGraph(graph, model, { active: previous.active, edges: item.edges, animate: true });
    drawInput(previous.input === item.input ? previous : item);
    motionTimer = setTimeout(() => {
      window.renderAutomataGraph(graph, model, { active: item.active, edges: item.edges });
      drawInput(item);
    }, 820);
  }

  function drawInput(item) {
    const strip = byId('input-strip');
    strip.hidden = item.input === undefined;
    if (strip.hidden) return;
    strip.setAttribute('role', 'group');
    strip.setAttribute('aria-label', item.input
      ? `Input ${Array.from(item.input).join(' ')}. ${item.read} of ${item.input.length} symbols read.`
      : 'Input is the empty string. Zero symbols to read.');
    const digits = item.input ? Array.from(item.input).map((digit, index) =>
      `<span class="digit" data-state="${index < item.read ? 'read' : index === item.read ? 'next' : 'waiting'}">${digit}</span>`).join('')
      : '<span class="digit">ε</span>';
    strip.innerHTML = `<span class="graph-note">Input</span>${digits}`;
  }

  function refreshReplay() {
    replay.hidden = !narrating && (reduceMotion.matches || !move().edges?.length);
    if (replay.hidden && document.activeElement === replay) narration.focus({ preventScroll: true });
  }

  function render() {
    const step = steps[stepIndex];
    const item = move();
    const stepNumber = stepIndex + 1;
    drawGraph();
    const caption = byId('move-caption');
    caption.innerHTML = item.say;
    byId('move-result').innerHTML = item.fact;
    const table = byId('move-table');
    table.hidden = !item.table;
    table.innerHTML = item.table || '';
    board.classList.toggle('has-table', Boolean(item.table));
    byId('step-title').textContent = step.title;
    byId('progress').textContent = `${step.group} · Step ${stepNumber} of ${steps.length}`;
    byId('step-progress').max = steps.length;
    byId('step-progress').value = stepNumber;
    const counter = `Move ${moveIndex + 1} of ${step.moves.length}`;
    byId('move-number').textContent = counter;
    status.textContent = `Step ${stepNumber}. ${counter}. ${caption.textContent}`;
    outline.querySelectorAll('[data-step]').forEach(link => {
      if (Number(link.dataset.step) === stepNumber) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    byId('watch-link').href = stepIndex < 3 ? 'topic.html?film=dfa' : 'topic.html?film=nfa';
    next.textContent = question && stepIndex === steps.length - 1 && moveIndex === step.moves.length - 1
      ? 'Return to practice' : item.next;
    refreshReplay();
  }

  function show(step, selection, play = false) {
    stopNarration();
    stepIndex = step;
    moveIndex = selection;
    savePosition();
    render();
    if (play) playNarration();
    const heading = byId('step-header');
    if (heading.getBoundingClientRect().top < 0) heading.scrollIntoView({ block: 'start' });
  }

  back.addEventListener('click', () => {
    if (moveIndex > 0) show(stepIndex, moveIndex - 1, true);
    else if (stepIndex > 0) show(stepIndex - 1, steps[stepIndex - 1].moves.length - 1, true);
    else location.href = 'topic.html';
  });
  next.addEventListener('click', () => {
    if (moveIndex + 1 < steps[stepIndex].moves.length) show(stepIndex, moveIndex + 1, true);
    else if (stepIndex + 1 < steps.length) show(stepIndex + 1, 0, true);
    else location.href = practiceUrl;
  });
  outline.addEventListener('click', event => {
    const link = event.target.closest('[data-step]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    outline.open = false;
    show(Number(link.dataset.step) - 1, 0);
    byId('step-title').focus({ preventScroll: true });
  });
  outline.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !outline.open) return;
    outline.open = false;
    outline.querySelector('summary').focus();
  });
  document.addEventListener('pointerdown', event => {
    if (outline.open && !outline.contains(event.target)) outline.open = false;
  });
  narration.addEventListener('click', () => {
    narrating = !narrating;
    narration.setAttribute('aria-pressed', String(narrating));
    if (narrating) playNarration();
    else stopNarration();
    refreshReplay();
  });
  replay.addEventListener('click', () => {
    stopNarration();
    drawGraph();
    playNarration();
  });
  reduceMotion.addEventListener('change', () => { drawGraph(); refreshReplay(); });
  window.addEventListener('hashchange', () => {
    const linked = parsePosition(location.hash.slice(1));
    if (linked) show(...linked);
  });
  window.addEventListener('pagehide', () => {
    clearTimeout(motionTimer);
    stopNarration();
    narrating = false;
    narration.setAttribute('aria-pressed', 'false');
    refreshReplay();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) drawGraph(); });
  const expand = byId('expand-lesson');
  expand.hidden = !document.fullscreenEnabled;
  expand.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await lesson.requestFullscreen();
    } catch {
      status.textContent = 'Full screen is unavailable in this window.';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    expand.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
  });

  show(stepIndex, moveIndex);
})();
