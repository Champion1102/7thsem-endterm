window.mountTopicVideo = ({ source, chapters, storageKey, parameters, walkthrough, endedText }) => {
  const video = document.getElementById('topic-video');
  const note = document.getElementById('watch-note');
  const duration = document.getElementById('film-duration');
  const requested = Number(parameters.get('chapter'));
  const directChapter = Number.isInteger(requested) ? chapters[requested - 1] : undefined;
  const timestamp = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  let savedSecond = -1;

  video.addEventListener('loadedmetadata', () => {
    duration.textContent = timestamp(Math.round(video.duration));
    if (directChapter && directChapter.time < video.duration) {
      video.currentTime = directChapter.time;
      return;
    }
    try {
      const resume = Number(localStorage.getItem(storageKey));
      if (resume > 0 && resume < video.duration - 2) video.currentTime = resume;
    } catch {
      // Watching is still available with storage off.
    }
  });
  video.addEventListener('timeupdate', () => {
    const seconds = Math.floor(video.currentTime);
    if (seconds === savedSecond) return;
    savedSecond = seconds;
    try { localStorage.setItem(storageKey, String(seconds)); } catch {}
  });
  video.addEventListener('ended', () => {
    note.textContent = endedText;
    try { localStorage.removeItem(storageKey); } catch {}
  });
  video.addEventListener('error', () => {
    const direct = document.createElement('a');
    direct.href = source;
    direct.textContent = 'local MP4';
    note.replaceChildren('Open the ', direct, ' or continue to the walkthrough.');
  });
  window.addEventListener('pagehide', () => video.pause());
  if (chapters.length) {
    const list = document.getElementById('chapter-list');
    list.innerHTML = chapters.map((chapter, index) => `
      <li><button class="secondary" type="button" data-chapter="${index}">
        <span>${timestamp(Math.floor(chapter.time))}</span> ${chapter.title}
      </button><a href="${walkthrough}#step=${chapter.step}">Walk through<span class="visually-hidden"> ${chapter.title}</span></a></li>`).join('');
    list.addEventListener('click', event => {
      const button = event.target.closest('[data-chapter]');
      if (!button || !Number.isFinite(video.duration)) return;
      const index = Number(button.dataset.chapter);
      video.currentTime = chapters[index].time;
      parameters.set('chapter', String(index + 1));
      history.replaceState(null, '', `?${parameters}`);
    });
    document.getElementById('film-chapters').hidden = false;
  }
  video.src = source;
};
