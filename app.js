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
    { category: 'sinematik', name: 'Sinematik hikâyeler', filmId: '1X3IUF30V6XkbZA9lQmMNOsZpdbTrG_cy', cover: 'concepts/gece-benzinligi.webp' },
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
    const selectedLink = document.querySelector('#studio-selected-link');
    selectedLink.hidden = true;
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

const portalFilms = films.filter(film => film.series === 'portal');
const portalShowcase = document.querySelector('#portal');
if (portalFilms.length) {
  const episodes = document.querySelector('#portal-episodes');
  const preferred = ['portal-01', 'portal-04', 'portal-08'];
  const selected = [
    ...preferred.map(id => portalFilms.find(film => film.id === id)).filter(Boolean),
    ...portalFilms.filter(film => !preferred.includes(film.id))
  ].slice(0, 3);
  for (const film of selected) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.video = film.id;
    button.className = 'portal-episode';
    button.setAttribute('aria-label', `${film.title} videosunu izle`);

    const image = document.createElement('img');
    image.src = `assets/${film.poster}`;
    image.alt = '';
    image.loading = 'lazy';
    image.width = 720;
    image.height = 1280;
    const title = document.createElement('span');
    title.textContent = film.title;
    const play = document.createElement('span');
    play.className = 'portal-play';
    play.setAttribute('aria-hidden', 'true');
    play.textContent = '▶';
    button.append(image, title, play);
    episodes.append(button);
  }
  portalShowcase.querySelector('.portal-link').textContent = `Tüm ${portalFilms.length} bölümü keşfet`;
  portalShowcase.hidden = false;
}

const grid = document.querySelector('#video-grid');
const countLabel = document.querySelector('#result-count');
const normalise = value => value.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
const search = document.querySelector('#video-search');
const archiveSort = document.querySelector('#video-sort');
const clearGallery = document.querySelector('#clear-gallery');
const archiveDiscover = document.querySelector('#archive-discover');
let lastDiscovery;
const filterButtons = [...document.querySelectorAll('#isler [data-filter]')];
const archiveDate = film => /^\d{4}-\d{2}-\d{2}$/.test(film.addedOn) ? film.addedOn : '';
const newestArchiveDate = films.map(archiveDate).sort().at(-1) || '';
let activeFilter = 'all';

const archiveCards = films.map(film => {
  const article = document.createElement('article');
  article.className = 'video-card';
  if (film.landscape) article.classList.add('landscape-card');
  const button = document.createElement('button');
  button.className = 'video-thumb';
  button.type = 'button';
  button.dataset.video = film.id;
  button.setAttribute('aria-label', `${film.title} videosunu izle`);
  if (film.poster) {
    const img = document.createElement('img');
    img.src = `assets/${film.poster}`;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = film.landscape ? 1280 : 1080;
    img.height = film.landscape ? 720 : 1920;
    button.append(img);
  } else {
    button.classList.add('text-poster');
    const mark = document.createElement('span'); mark.className = 'text-poster-mark'; mark.textContent = '✳';
    const title = document.createElement('span'); title.className = 'text-poster-title'; title.textContent = film.title;
    const caption = document.createElement('span'); caption.className = 'text-poster-caption'; caption.textContent = 'VİDEO ARŞİVİ';
    button.append(mark, title, caption);
  }
  const tag = document.createElement('span'); tag.className = 'video-tag'; tag.textContent = film.label;
  const play = document.createElement('span'); play.className = 'thumb-play'; play.setAttribute('aria-hidden','true'); play.textContent = '▶';
  button.append(tag, play);
  const info = document.createElement('div'); info.className = 'card-info';
  const copy = document.createElement('div');
  const heading = document.createElement('h3'); heading.textContent = film.title;
  const detail = document.createElement('p'); detail.textContent = film.detail;
  copy.append(heading, detail);
  info.append(copy);
  if (Number.isFinite(film.duration) && film.duration > 0) {
    const seconds = Math.floor(film.duration);
    const duration = document.createElement('span');
    duration.className = 'archive-duration';
    duration.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    duration.setAttribute('aria-label', `${Math.floor(seconds / 60)} dakika ${seconds % 60} saniye`);
    info.append(duration);
  }
  article.append(button, info);
  const date = archiveDate(film);
  if (date && date === newestArchiveDate) {
    const recent = document.createElement('span');
    recent.className = 'archive-recent';
    recent.textContent = 'Son eklenen';
    button.append(recent);
  }
  const searchText = normalise([film.title, film.label, film.filename, film.detail, film.description].join(' '));
  return { film, article, date, searchText };
});

function sortGallery() {
  const comparison = archiveSort.value === 'title'
    ? (a, b) => a.film.title.localeCompare(b.film.title, 'tr', { numeric: true })
    : (a, b) => b.date.localeCompare(a.date);
  grid.replaceChildren(...[...archiveCards].sort(comparison).map(card => card.article));
}

function matchesCategory(card, category) {
  if (category === 'all') return true;
  if (category === 'portal') return card.film.series === category;
  if (category === 'latest') return Boolean(card.date) && card.date === newestArchiveDate;
  return card.film.category === category;
}

function filterGallery() {
  const query = normalise(search.value.trim());
  let count = 0;
  for (const card of archiveCards) {
    card.article.hidden = !matchesCategory(card, activeFilter) || !card.searchText.includes(query);
    if (!card.article.hidden) count++;
  }
  countLabel.textContent = count === films.length ? `${count} video` : `${films.length} videodan ${count} sonuç`;
  document.querySelector('#empty-gallery').hidden = count > 0;
  clearGallery.hidden = activeFilter === 'all' && !query;
  archiveDiscover.hidden = count < 2;
}

function selectGalleryFilter(category) {
  activeFilter = category;
  for (const button of filterButtons) {
    const selected = button.dataset.filter === category;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
  filterGallery();
}

filterButtons.forEach(button => {
  const category = button.dataset.filter;
  const count = archiveCards.filter(card => matchesCategory(card, category)).length;
  button.hidden = count === 0 && category !== 'all';
  if (button.hidden) return;
  const badge = document.createElement('span');
  badge.className = 'filter-count';
  badge.textContent = count;
  button.append(badge);
  button.addEventListener('click', () => selectGalleryFilter(category));
});
const archiveTotal = document.querySelector('#archive-total');
if (films.length) {
  const number = document.createElement('strong');
  number.textContent = new Intl.NumberFormat('tr').format(films.length);
  archiveTotal.replaceChildren(number, ' video');
  archiveTotal.hidden = false;
}
search.addEventListener('input', filterGallery);
archiveSort.addEventListener('change', sortGallery);
clearGallery.addEventListener('click', () => {
  search.value = '';
  search.focus();
  selectGalleryFilter('all');
});
for (const link of document.querySelectorAll('[data-archive-all]')) {
  link.addEventListener('click', () => {
    search.value = '';
    selectGalleryFilter('all');
  });
}
archiveDiscover.addEventListener('click', () => {
  const candidates = archiveCards.filter(card => !card.article.hidden && card.film.id !== lastDiscovery);
  delete archiveDiscover.dataset.video;
  if (!candidates.length) return;
  lastDiscovery = candidates[Math.floor(Math.random() * candidates.length)].film.id;
  archiveDiscover.dataset.video = lastDiscovery;
});
sortGallery();
filterGallery();
const archiveShortcuts = [
  { key: '#son-eklenenler', filter: 'latest', available: Boolean(newestArchiveDate) },
  { key: '#portal-bolumleri', filter: 'portal', available: portalFilms.length > 0 }
];
if (newestArchiveDate) {
  const link = document.querySelector('#studio-archive-link');
  link.href = '#son-eklenenler';
  link.textContent = 'Son eklenenleri izle';
}

function openArchiveShortcut(hash) {
  const shortcut = archiveShortcuts.find(item => item.available && item.key === hash);
  if (!shortcut) return;
  search.value = '';
  selectGalleryFilter(shortcut.filter);
  document.querySelector(shortcut.key).scrollIntoView({ block: 'start' });
}
for (const shortcut of archiveShortcuts.filter(item => item.available)) {
  document.querySelector(`a[href="${shortcut.key}"]`).addEventListener('click', () => openArchiveShortcut(shortcut.key));
}
window.addEventListener('hashchange', event => {
  if (!new URL(event.oldURL).hash.startsWith('#izle/')) openArchiveShortcut(location.hash);
});
openArchiveShortcut(location.hash);

const dialog = document.querySelector('#player');
const video = document.querySelector('#video-player');
let driveFrame = document.querySelector('#drive-player');
const driveLoading = document.querySelector('#screening-drive-loading');
const driveStill = document.querySelector('#screening-drive-still');
const driveLink = document.querySelector('#drive-direct');
const screeningTitle = document.querySelector('#player-title');
const screeningCategory = document.querySelector('#player-category');
const screeningDetail = document.querySelector('#player-detail');
const screeningDescription = document.querySelector('#player-description');
const screeningError = document.querySelector('#video-error');
const screeningRelatedList = document.querySelector('#screening-related-list');
const screeningRelated = screeningRelatedList.closest('section');
const screeningShareStatus = document.querySelector('#screening-share-status');
const screeningShareFallback = document.querySelector('#screening-share-fallback');
const screeningShareUrl = document.querySelector('#screening-share-url');
const screeningFilms = new Map(films.map(film => [film.id, film]));
const screeningPrefix = '#izle/';
let activeScreening = null;
let screeningOpener = null;

function screeningHash(film) {
  return screeningPrefix + encodeURIComponent(film.id);
}

function filmFromScreeningHash(hash) {
  if (!hash.startsWith(screeningPrefix)) return undefined;
  try {
    return screeningFilms.get(decodeURIComponent(hash.slice(screeningPrefix.length)));
  } catch {
    return undefined;
  }
}

function screeningUrl(film) {
  const url = new URL(location.href);
  url.hash = screeningHash(film);
  return url;
}

function renderScreeningRecommendations(film) {
  const series = [];
  const category = [];
  for (const other of films) {
    if (other === film) continue;
    if (film.series && other.series === film.series) series.push(other);
    else if (other.category === film.category) category.push(other);
  }
  const candidates = [...series, ...category].slice(0, 3);
  const tiles = candidates.map(candidate => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = screeningHash(candidate);
    link.dataset.video = candidate.id;
    const cover = document.createElement('span');
    cover.className = 'screening-related-cover';
    if (candidate.poster) {
      const image = document.createElement('img');
      image.src = `assets/${candidate.poster}`;
      image.alt = '';
      image.loading = 'lazy';
      cover.append(image);
    }
    const name = document.createElement('span');
    name.textContent = candidate.title;
    link.append(cover, name);
    item.append(link);
    return item;
  });
  screeningRelatedList.replaceChildren(...tiles);
  screeningRelated.hidden = tiles.length === 0;
}

function releaseScreeningMedia() {
  if (video.hasAttribute('src')) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  driveFrame.removeAttribute('src');
  driveLoading.hidden = true;
}

function openScreening(film, playOnOpen = false) {
  if (activeScreening === film && dialog.open) return;
  releaseScreeningMedia();
  activeScreening = film;
  dialog.classList.toggle('landscape-player', Boolean(film.landscape));
  screeningTitle.textContent = film.title;
  screeningCategory.textContent = film.label;
  screeningDetail.textContent = film.detail;
  screeningDetail.hidden = !film.detail;
  screeningDescription.textContent = film.description || '';
  screeningDescription.hidden = !film.description;
  screeningError.hidden = true;
  screeningShareStatus.textContent = '';
  screeningShareFallback.hidden = true;
  renderScreeningRecommendations(film);
  const local = Boolean(film.localVideo);
  video.hidden = !local;
  driveFrame.hidden = local;
  driveLink.hidden = local;
  if (local) {
    video.poster = film.poster ? `assets/${film.poster}` : '';
    video.src = `assets/${film.localVideo}`;
    document.querySelector('#video-direct').href = video.src;
  } else {
    const driveBase = `https://drive.google.com/file/d/${encodeURIComponent(film.driveId)}`;
    if (film.poster) driveStill.src = `assets/${film.poster}`;
    else driveStill.removeAttribute('src');
    driveLoading.hidden = false;
    const frame = driveFrame.cloneNode(false);
    frame.classList.add('is-loading');
    frame.title = `${film.title} — Google Drive video oynatıcısı`;
    frame.addEventListener('load', () => {
      if (driveFrame !== frame) return;
      frame.classList.remove('is-loading');
      driveLoading.hidden = true;
    }, { once: true });
    frame.src = `${driveBase}/preview`;
    driveFrame.replaceWith(frame);
    driveFrame = frame;
    driveLink.href = `${driveBase}/view`;
  }
  if (!dialog.open) {
    document.body.classList.add('modal-open');
    dialog.showModal();
  }
  dialog.scrollTop = 0;
  screeningTitle.focus({ preventScroll: true });
  if (local && playOnOpen) video.play().catch(() => {});
}

function focusArchive(scroll) {
  const heading = document.querySelector('#works-title');
  heading.tabIndex = -1;
  if (scroll) document.querySelector('#isler').scrollIntoView({ block: 'start' });
  heading.focus({ preventScroll: true });
}

function dismissScreening() {
  if (!dialog.open) return;
  dialog.close();
  releaseScreeningMedia();
  activeScreening = null;
  document.body.classList.remove('modal-open');
  if (screeningOpener?.isConnected && !screeningOpener.closest('[hidden]')) {
    screeningOpener.focus({ preventScroll: true });
  } else {
    focusArchive(false);
  }
}

function closeScreeningRoute() {
  if (!dialog.open) return;
  const openedFromPage = history.state?.screeningFromPage === true;
  dismissScreening();
  if (openedFromPage) {
    history.back();
  } else {
    const url = new URL(location.href);
    url.hash = '#isler';
    history.replaceState(history.state, '', url);
    focusArchive(true);
  }
}

function syncScreeningRoute() {
  const film = filmFromScreeningHash(location.hash);
  if (!film) {
    dismissScreening();
    return;
  }
  if (!history.state?.screeningFromPage) screeningOpener = null;
  openScreening(film);
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const trigger = event.target.closest('button[data-video], a[data-video]');
  const film = trigger && screeningFilms.get(trigger.dataset.video);
  if (!film) return;
  event.preventDefault();
  if (dialog.open) {
    history.replaceState(history.state, '', screeningUrl(film));
  } else {
    screeningOpener = trigger;
    history.pushState({ ...history.state, screeningFromPage: true }, '', screeningUrl(film));
  }
  openScreening(film, true);
});

document.querySelector('#screening-share').addEventListener('click', async () => {
  const film = activeScreening;
  if (!film) return;
  const url = screeningUrl(film).href;
  try {
    await navigator.clipboard.writeText(url);
    if (film !== activeScreening) return;
    screeningShareStatus.textContent = 'Bağlantı kopyalandı.';
    screeningShareFallback.hidden = true;
  } catch {
    if (film !== activeScreening) return;
    screeningShareStatus.textContent = 'Seçili bağlantıyı kopyalayabilirsin.';
    screeningShareFallback.hidden = false;
    screeningShareUrl.value = url;
    screeningShareUrl.focus();
    screeningShareUrl.select();
  }
});

document.querySelector('#close-player').addEventListener('click', closeScreeningRoute);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeScreeningRoute();
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeScreeningRoute();
  }
});
video.addEventListener('error', () => {
  if (activeScreening?.localVideo && video.getAttribute('src')) screeningError.hidden = false;
});
window.addEventListener('hashchange', syncScreeningRoute);
syncScreeningRoute();
