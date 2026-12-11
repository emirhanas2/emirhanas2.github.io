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
  const entries = [
    { category: 'oyun', name: 'Oyun hikâyeleri', filmId: 'gta', cover: 'concepts/gta.webp' },
    { category: 'futbol', name: 'Kayıt Dışı Futbol', filmId: 'futbol', cover: 'concepts/futbol.webp' },
    { series: 'portal', name: 'Portal', filmId: 'portal-01' },
    { category: 'finans', name: 'Finans hikâyeleri', filmId: '16d7xFfs8SBTR3pTMK05PBEs3UQ2WKUWj', cover: 'concepts/demirbank.webp' },
    { category: 'sinematik', name: 'Sinematik hikâyeler', filmId: '1SDu0qaeOG7DoYMbkqJ9R0iQ_vSIHuW6z', cover: 'concepts/gece-metrosu.webp' },
    { category: 'produksiyon', name: 'Film & prodüksiyon', filmId: 'corba' }
  ].map(entry => {
    const selectedFilm = films.find(film => film.id === entry.filmId && film.poster);
    const alternative = selectedFilm ? null : films.find(film => film.poster && (
      entry.series ? film.series === entry.series : film.category === entry.category && !film.series
    ));
    const film = selectedFilm || alternative;
    return film ? { name: entry.name, film, cover: selectedFilm && entry.cover ? entry.cover : film.poster } : null;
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

  function selectConcept(index) {
    const active = entries[index];
    linkFilm(watch, active);
    category.textContent = active.name;
    title.textContent = active.film.title;
    choices.querySelectorAll('button').forEach((button, buttonIndex) => {
      button.setAttribute('aria-pressed', String(index === buttonIndex));
    });
    for (const [button, step] of [[previous, -1], [next, 1]]) {
      button.hidden = entries.length <= (step === 1 ? 2 : 1);
      if (button.hidden) continue;
      const adjacentIndex = (index + step + entries.length) % entries.length;
      const adjacent = entries[adjacentIndex];
      showCover(button, adjacent);
      button.setAttribute('aria-label', `${adjacent.name} kapağını öne al`);
      button.onclick = () => selectConcept(adjacentIndex);
    }
  }

  entries.forEach((entry, index) => {
    const tile = document.createElement('div');
    tile.className = 'concept-tile';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'concept-choice';
    button.textContent = entry.name;
    button.setAttribute('aria-label', `${entry.name} kapağını öne al`);
    button.setAttribute('aria-controls', 'concept-stage');
    button.addEventListener('click', () => selectConcept(index));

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
    play.textContent = '▶';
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
  const initial = entries.findIndex(entry => entry.film.id === 'futbol');
  selectConcept(Math.max(0, initial));
  choices.hidden = false;
  stage.hidden = false;
}

initialiseConceptShowcase();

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
    copy.append(title,role,description); article.append(button,copy); featuredGrid.append(article);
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
    if (playbackUnavailable || !inView || document.hidden || playerDialog?.open || !(userPreference ?? !prefersStillImage)) {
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

  if (!('IntersectionObserver' in window)) return;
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

  new IntersectionObserver(([entry]) => {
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
if (films.length) libraryCount.textContent = `${films.length} video`;

window.addEventListener('hashchange', redirectPreviousArchiveLink);
redirectPreviousArchiveLink();
