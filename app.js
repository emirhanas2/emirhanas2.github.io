const films = window.PORTFOLIO_FILMS || [];
function initialiseConceptShowcase() {
  const stage = document.querySelector('#concept-stage');
  const choices = document.querySelector('#concept-choices');
  const watch = document.querySelector('#concept-watch');
  const previous = stage.querySelector('.concept-previous');
  const next = stage.querySelector('.concept-next');
  const category = document.querySelector('#concept-category');
  const title = document.querySelector('#concept-film-title');

  // Editorial picks are listed in the order of the cover rail.
  const controls = document.querySelector('.deck-controls');
  const sky = document.querySelector('.sky');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const entries = [
    { category: 'olcek', name: 'Ölçek', filmId: 'olcek-07', tint: '#ce6e30' },
    { category: 'sinematik', name: 'Sinematik', filmId: '1SDu0qaeOG7DoYMbkqJ9R0iQ_vSIHuW6z', cover: 'concepts/gece-metrosu.webp', tint: '#bf4225' },
    { series: 'portal', name: 'Portal', filmId: 'portal-01', tint: '#659681' },
    { category: 'oyun', name: 'Oyun', filmId: 'gta', cover: 'concepts/gta.webp', tint: '#995cac' },
    { category: 'finans', name: 'Finans', filmId: '16d7xFfs8SBTR3pTMK05PBEs3UQ2WKUWj', cover: 'concepts/demirbank.webp', tint: '#928451' },
    { category: 'produksiyon', name: 'Prodüksiyon', filmId: 'corba', tint: '#996341' },
    { category: 'futbol', name: 'Futbol', filmId: 'ridvan-dilmen', tint: '#4266b0' }
  ].map(entry => {
    const selectedFilm = films.find(film => film.id === entry.filmId && film.poster);
    const alternative = selectedFilm ? null : films.find(film => film.poster && (
      entry.series ? film.series === entry.series : film.category === entry.category && !film.series
    ));
    const film = selectedFilm || alternative;
    return film ? { name: entry.name, tint: entry.tint, film, cover: selectedFilm && entry.cover ? entry.cover : film.poster } : null;
  }).filter(Boolean);

  if (entries.length === 0) return;

  function showCover(card, entry) {
    card.querySelector('img').src = `assets/${entry.cover}`;
  }

  function linkFilm(link, entry) {
    showCover(link, entry);
    link.href = '#izle/' + encodeURIComponent(entry.film.id);
    link.dataset.video = entry.film.id;
    link.setAttribute('aria-label', `${entry.film.title} videosunu izle`);
  }

  let index = -1;
  const cards = [previous, watch, next];

  function selectConcept(target, direction = 0) {
    const current = (target + entries.length) % entries.length;
    if (index === current) return;
    const step = direction || Math.sign(current - index);
    const active = entries[current];
    sky.style.setProperty('--tint', active.tint);
    linkFilm(watch, active);
    category.textContent = active.name;
    title.textContent = active.film.title;
    choices.querySelectorAll('button').forEach((button, buttonIndex) => {
      button.setAttribute('aria-pressed', String(current === buttonIndex));
    });
    for (const [button, offset] of [[previous, -1], [next, 1]]) {
      button.hidden = entries.length <= (offset === 1 ? 2 : 1);
      if (button.hidden) continue;
      const adjacent = entries[(current + offset + entries.length) % entries.length];
      showCover(button, adjacent);
      button.setAttribute('aria-label', adjacent.name + ' kapağını öne al');
    }

    if (index >= 0 && !motion.matches && watch.animate) {
      // Use independent transform properties so the resting fan remains intact.
      cards.forEach((card, i) => {
        card.getAnimations().filter(a => a.id === 'deal').forEach(a => a.cancel());
        card.animate([
          { translate: (step * (i === 1 ? 38 : 16)) + '% 3%', rotate: step * 9 + 'deg', opacity: .25 },
          { translate: '0 0', rotate: '0deg', opacity: 1 }
        ], { duration: 430, easing: 'cubic-bezier(.18,.82,.2,1)', id: 'deal' });
      });
    }
    index = current;
  }

  function advance(step) { selectConcept(index + step, step); }
  previous.addEventListener('click', () => advance(-1));
  next.addEventListener('click', () => advance(1));
  controls.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => advance(Number(button.dataset.step)));
  });
  document.querySelector('.deck').addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      advance(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  // A vertical gesture still scrolls the page. A swipe never launches the film.
  let start;
  let swiped = false;
  stage.addEventListener('pointerdown', event => {
    swiped = false;
    if (event.isPrimary && event.button === 0) {
      start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    }
  });
  stage.addEventListener('pointercancel', () => { start = null; });
  stage.addEventListener('pointerup', event => {
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swiped = true;
      advance(dx < 0 ? 1 : -1);
    }
  });
  stage.addEventListener('click', event => {
    if (swiped && event.detail) {
      event.preventDefault();
      event.stopPropagation();
    }
    swiped = false;
  }, true);
  stage.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType !== 'mouse') return;
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty('--lean', ((event.clientX - rect.left) / rect.width - .5) * 10 + 'deg');
    stage.style.setProperty('--pitch', (.5 - (event.clientY - rect.top) / rect.height) * 8 + 'deg');
  });
  stage.addEventListener('pointerleave', () => {
    stage.style.removeProperty('--lean');
    stage.style.removeProperty('--pitch');
    start = null;
  });

  entries.forEach((entry, index) => {
    const tile = document.createElement('div');
    tile.className = 'concept-tile';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'concept-choice';
    button.textContent = entry.name;
    button.setAttribute('aria-label', `${entry.name} kapağını öne al`);
    button.setAttribute('aria-controls', 'concept-stage');
    button.addEventListener('click', () => {
      selectConcept(index);
      if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'center' });
    });

    const link = document.createElement('a');
    link.className = 'concept-tile-watch';
    const artwork = document.createElement('span');
    artwork.className = 'concept-tile-art';
    const poster = document.createElement('img');
    poster.alt = '';
    poster.decoding = 'async';
    poster.loading = 'lazy';
    const play = document.createElement('span');
    play.className = 'concept-tile-play';
    play.classList.add('play-shape');
    play.setAttribute('aria-hidden', 'true');
    artwork.append(poster, play);
    const filmTitle = document.createElement('strong');
    filmTitle.className = 'concept-tile-title';
    filmTitle.textContent = entry.film.title;
    link.append(artwork, filmTitle);
    linkFilm(link, entry);

    tile.append(button, link);
    choices.append(tile);
  });
  selectConcept(0);
  controls.hidden = entries.length < 2;
  choices.hidden = false;
  stage.hidden = false;
}

initialiseConceptShowcase();

// A 4 × 4 WebP sheet contains the midpoint of each sixteenth of the film.
// The original poster at stop zero always plays from the beginning.
function addScenePicker(cover, film) {
  if (!['corba', 'pullbear', 'mlona', 'tintin'].includes(film.id) ||
      film.localVideo !== 'featured/' + film.id + '.mp4' || !film.duration) return cover;
  const container = document.createElement('div');
  container.className = 'film-preview';
  const frame = document.createElement('span');
  frame.className = 'scene-frame';
  frame.setAttribute('aria-hidden', 'true');
  cover.insertBefore(frame, cover.querySelector('.featured-kind'));
  const label = document.createElement('label');
  label.className = 'scene-picker';
  label.innerHTML = '<span>Sahne seç</span><input type="range" min="0" max="16" value="0"><span class="scene-clock" aria-hidden="true">0:00</span>';
  const slider = label.querySelector('input');
  const clock = label.querySelector('.scene-clock');
  const sheet = new Image();
  slider.setAttribute('aria-label', film.title + ' için başlangıç sahnesi seç');
  slider.setAttribute('aria-valuetext', 'Filmin başı');
  function loadFrames() {
    if (!sheet.src) sheet.src = '/assets/studio/frames/' + film.id + '.webp';
  }
  sheet.addEventListener('load', () => { frame.style.backgroundImage = 'url("' + sheet.src + '")'; });
  slider.addEventListener('pointerenter', loadFrames);
  slider.addEventListener('focus', loadFrames);
  slider.addEventListener('input', () => {
    loadFrames();
    const stop = slider.valueAsNumber;
    const n = stop - 1;
    const seconds = stop ? (n + .5) * Math.floor(film.duration) / 16 : 0;
    const timecode = Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
    clock.textContent = timecode;
    frame.hidden = !stop;
    frame.style.backgroundPosition = (n % 4 * 100 / 3) + '% ' + (Math.floor(n / 4) * 100 / 3) + '%';
    cover.dataset.start = seconds;
    slider.style.setProperty('--position', stop * 100 / 16 + '%');
    slider.setAttribute('aria-valuetext', stop ? timecode : 'Filmin başı');
    cover.setAttribute('aria-label', film.title + ' videosunu ' + (stop ? timecode + ' konumundan' : 'baştan') + ' izle');
  });
  frame.hidden = true;
  container.append(cover, label);
  return container;
}

const featuredGrid = document.querySelector('.featured-grid');
if (featuredGrid) {
  featuredGrid.replaceChildren();
  films.filter(f => f.featured).forEach(film => {
    const article = document.createElement('article'); article.className = 'featured-card';
    const button = document.createElement('button'); button.className = 'featured-cover'; button.dataset.video = film.id;
    button.setAttribute('aria-label', `${film.title} videosunu izle`);
    if (film.poster) { const img = document.createElement('img'); img.src = `assets/${film.poster}`; img.alt = `${film.title} video kapağı`; img.loading = 'lazy'; img.width = 1280; img.height = 720; button.append(img); }
    const kind = document.createElement('span'); kind.className = 'featured-kind'; kind.textContent = film.label;
    const play = document.createElement('span'); play.className = 'featured-play'; play.textContent = '▶'; play.setAttribute('aria-hidden','true'); button.append(kind, play);
    if (film.duration) { const duration = document.createElement('span'); duration.className = 'featured-duration'; duration.textContent = `${Math.floor(film.duration / 60)}:${String(Math.floor(film.duration % 60)).padStart(2,'0')}`; button.append(duration); }
    const copy = document.createElement('div'); copy.className = 'featured-copy';
    const title = document.createElement('h3'); title.textContent = film.title;
    const role = document.createElement('p'); role.className = 'featured-role'; role.textContent = film.detail;
    const description = document.createElement('p'); description.textContent = film.description || '';
    copy.append(title,role,description); article.append(addScenePicker(button, film),copy); featuredGrid.append(article);
  });
  document.querySelector('#one-cikanlar').hidden = !featuredGrid.children.length;
  if (!featuredGrid.children.length) {
    document.querySelectorAll('a[href="#one-cikanlar"]').forEach(link => { link.hidden = true; });
  }
}

function initialiseStudioReel() {
  const reel = document.querySelector('#studio-reel');
  const still = document.querySelector('#studio-reel-still');
  const control = document.querySelector('#studio-reel-control');
  const action = control.querySelector('.studio-reel-action');
  const rail = document.querySelector('#studio-cues');
  const filmButton = document.querySelector('#studio-cue-film');
  const filmTitle = document.querySelector('#studio-cue-title');
  const playerDialog = document.querySelector('#player');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dataPreference = window.matchMedia('(prefers-reduced-data: reduce)');
  const connection = navigator.connection;

  // Match the actual cut positions in assets/studio/reel.mp4, in seconds.
  const cues = [
    { id: 'mlona', start: 0, still: 'assets/studio/reel.webp' },
    { id: 'pullbear', start: 2.96, still: 'assets/studio/cues/pullbear.webp' },
    { id: 'tintin', start: 5.96, still: 'assets/studio/cues/tintin.webp' },
    { id: 'corba', start: 8.96, still: 'assets/studio/cues/corba.webp' }
  ].map(cue => ({ ...cue, film: films.find(film => film.id === cue.id) }));

  let inView = false;
  let userPreference = null;
  let playbackUnavailable = false;
  let activeCue;
  let pendingSeek = null;

  function showCue(cue) {
    if (activeCue === cue) return;
    activeCue = cue;
    if (still.getAttribute('src') !== cue.still) still.src = cue.still;

    filmButton.hidden = !cue.film;
    if (cue.film) {
      filmButton.dataset.video = cue.id;
      filmTitle.textContent = cue.film.title;
    }
    for (const item of cues) {
      if (!item.button) continue;
      item.button.setAttribute('aria-pressed', String(item === cue));
      item.button.style.removeProperty('--cue-progress');
    }
  }

  function seekPendingCue() {
    if (pendingSeek !== null && reel.readyState > 0) {
      reel.currentTime = pendingSeek;
      pendingSeek = null;
    }
  }

  for (const cue of cues) {
    if (!cue.film) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'studio-cue';
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', `${cue.film.title} ön izleme karesi`);

    const image = document.createElement('img');
    image.src = cue.still;
    image.alt = '';
    image.loading = 'lazy';
    image.width = 1000;
    image.height = 562;
    const copy = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = cue.film.title;
    const kind = document.createElement('small');
    kind.textContent = cue.film.label;
    copy.append(title, kind);
    button.append(image, copy);

    button.addEventListener('click', () => {
      userPreference = false;
      reel.pause();
      reel.classList.remove('has-frame');
      pendingSeek = cue.start + 0.04;
      seekPendingCue();
      showCue(cue);
    });
    cue.button = button;
    rail.append(button);
  }
  rail.hidden = rail.children.length === 0;
  showCue(cues[0]);

  function syncPlayback() {
    const prefersStillImage = motionPreference.matches || dataPreference.matches || connection?.saveData;
    if (!modal.open || playbackUnavailable || !inView || document.hidden || playerDialog?.open || !(userPreference ?? !prefersStillImage)) {
      if (!reel.paused) reel.pause();
      if (prefersStillImage && userPreference !== true) reel.classList.remove('has-frame');
      return;
    }
    if (!reel.paused) return;
    if (!reel.getAttribute('src')) reel.src = reel.dataset.src;
    seekPendingCue();
    reel.play().catch(() => {});
  }

  function updateControl() {
    control.classList.toggle('is-playing', !reel.paused);
    const label = reel.paused ? 'Ön izlemeyi oynat' : 'Ön izlemeyi duraklat';
    action.textContent = label;
    control.setAttribute('aria-label', label);
  }

  function updatePlayingCue() {
    if (reel.paused || reel.seeking || pendingSeek !== null) return;
    const index = cues.findLastIndex(cue => cue.start <= reel.currentTime);
    if (index < 0) return;
    const cue = cues[index];
    showCue(cue);
    const end = cues[index + 1]?.start ?? reel.duration;
    if (cue.button && end > cue.start) {
      const progress = Math.min(100, 100 * (reel.currentTime - cue.start) / (end - cue.start));
      cue.button.style.setProperty('--cue-progress', `${progress}%`);
    }
  }

  const modal = document.querySelector('#film-seckisi');
  document.querySelectorAll('.reel-trigger').forEach(button => {
    button.addEventListener('click', () => {
      modal.showModal();
      userPreference = true;
      inView = true;
      syncPlayback();
    });
  });
  modal.querySelector('.dismiss').addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => {
    inView = false;
    reel.pause();
    if (reel.readyState) reel.currentTime = 0;
    reel.classList.remove('has-frame');
    pendingSeek = null;
    showCue(cues[0]);
  });

  reel.muted = true;
  control.hidden = false;
  control.addEventListener('click', () => {
    userPreference = reel.paused;
    syncPlayback();
  });
  reel.addEventListener('loadedmetadata', seekPendingCue);
  reel.addEventListener('play', updateControl);
  reel.addEventListener('pause', updateControl);
  reel.addEventListener('playing', () => {
    reel.classList.add('has-frame');
    updatePlayingCue();
  });
  reel.addEventListener('timeupdate', updatePlayingCue);
  reel.addEventListener('error', () => {
    playbackUnavailable = true;
    control.hidden = true;
    reel.classList.remove('has-frame');
  });

  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
    syncPlayback();
  }, { threshold: 0.15 }).observe(reel);
  document.addEventListener('visibilitychange', syncPlayback);
  if (playerDialog) new MutationObserver(syncPlayback).observe(playerDialog, { attributeFilter: ['open'] });
  motionPreference.addEventListener('change', syncPlayback);
  dataPreference.addEventListener('change', syncPlayback);
  connection?.addEventListener?.('change', syncPlayback);
}

initialiseStudioReel();

// Older shared archive links still lead to the matching topic on the new page.
const previousArchiveLinks = new Set(['#isler', '#son-eklenenler', '#portal-bolumleri', '#portal']);
function redirectPreviousArchiveLink() {
  if (!previousArchiveLinks.has(location.hash)) return;
  const destination = location.hash === '#portal' ? '#portal-bolumleri' : location.hash;
  location.replace('/icerikler/' + destination);
}
const libraryCount = document.querySelector('#home-library-count');
if (films.length) {
  libraryCount.textContent = films.length + ' video';
  const last = films.map(film => film.addedOn).filter(Boolean).sort().at(-1);
  if (last) {
    const count = films.filter(film => film.addedOn === last).length;
    document.querySelector('#latest-link span').textContent = 'Son eklenen ' + count + ' video';
  }
}

window.addEventListener('hashchange', redirectPreviousArchiveLink);
redirectPreviousArchiveLink();
