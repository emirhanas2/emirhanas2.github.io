const films = window.PORTFOLIO_FILMS || [];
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
  const control = document.querySelector('#studio-reel-control');
  if (!reel || !control || !('IntersectionObserver' in window)) return;

  const action = control.querySelector('.studio-reel-action');
  const playerDialog = document.querySelector('#player');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dataPreference = window.matchMedia('(prefers-reduced-data: reduce)');
  const connection = navigator.connection;
  let inView = false;
  let userPreference = null;
  let unavailable = false;

  function syncPlayback() {
    const prefersStillImage = motionPreference.matches || dataPreference.matches || connection?.saveData;
    const mayPlay = userPreference ?? !prefersStillImage;
    if (unavailable || !inView || document.hidden || playerDialog?.open || !mayPlay) {
      if (!reel.paused) reel.pause();
      return;
    }
    if (!reel.paused) return;
    if (!reel.getAttribute('src')) reel.src = reel.dataset.src;
    reel.play().catch(() => {});
  }

  function updateControl() {
    control.classList.toggle('is-playing', !reel.paused);
    action.textContent = reel.paused ? 'Ön izlemeyi oynat' : 'Ön izlemeyi duraklat';
  }

  reel.muted = true;
  control.hidden = false;
  control.addEventListener('click', () => {
    userPreference = reel.paused;
    syncPlayback();
  });
  reel.addEventListener('play', updateControl);
  reel.addEventListener('pause', updateControl);
  reel.addEventListener('playing', () => reel.classList.add('has-frame'));
  reel.addEventListener('error', () => {
    unavailable = true;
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
window.addEventListener('hashchange', () => openArchiveShortcut(location.hash));
openArchiveShortcut(location.hash);

const dialog = document.querySelector('#player');
const video = document.querySelector('#video-player');
const driveFrame = document.querySelector('#drive-player');
const driveLink = document.querySelector('#drive-direct');
const hint = document.querySelector('.player-hint');
let opener;
document.querySelectorAll('[data-video]').forEach(button => button.addEventListener('click', () => {
  const film = films.find(item => item.id === button.dataset.video); if (!film) return;
  opener = button;
  dialog.classList.toggle('landscape-player', Boolean(film.landscape));
  document.querySelector('#player-title').textContent = film.title;
  document.querySelector('#player-category').textContent = `${film.label} · ${film.detail}`;
  document.querySelector('#player-description').textContent = film.description || '';
  document.querySelector('#player-description').hidden = !film.description;
  document.querySelector('#video-error').hidden = true;
  const local = Boolean(film.localVideo);
  video.hidden = !local; driveFrame.hidden = local; driveLink.hidden = local;
  driveLink.href = `https://drive.google.com/file/d/${film.driveId}/view`;
  if (local) {
    video.poster = film.poster ? `assets/${film.poster}` : '';
    video.src = `assets/${film.localVideo}`;
    document.querySelector('#video-direct').href = video.src;
    hint.textContent = 'Ses ve tam ekran için oynatıcı kontrollerini kullanabilirsin.';
  } else {
    driveFrame.title = `${film.title} — Google Drive video oynatıcısı`;
    driveFrame.src = `https://drive.google.com/file/d/${film.driveId}/preview`;
    hint.textContent = 'Google hesabına giriş yapmadan izleyebilirsin. Oynatıcı açılmazsa “Drive’da aç” bağlantısını kullan.';
  }
  dialog.showModal(); document.body.classList.add('modal-open');
  if (local) video.play().catch(() => {});
}));
document.querySelector('#close-player').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }
});
dialog.addEventListener('close', () => {
  video.pause(); video.removeAttribute('src'); video.load();
  driveFrame.removeAttribute('src'); document.body.classList.remove('modal-open'); opener?.focus();
});
video.addEventListener('error', () => { if (video.getAttribute('src')) document.querySelector('#video-error').hidden = false; });
