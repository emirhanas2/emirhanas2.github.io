const screeningCatalog = window.PORTFOLIO_FILMS || [];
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
const momentShare = document.querySelector('#screening-moment');
const screeningFilms = new Map(screeningCatalog.map(film => [film.id, film]));
const screeningPrefix = '#izle/';
let activeScreening = null;
let screeningOpener = null;

const steps = dialog.querySelector('.screening-step');
let queue = [];
function syncQueue(film) {
  if (!dialog.open || !queue.includes(film)) {
    const selectors = document.querySelector('.library-page')
      ? ['.library-card:not([hidden]) .library-card-link']
      : ['.concept-tile-watch', '.perde-rail a[data-video]', '.new-films a[data-video]', '.featured-cover'];
    if (screeningOpener?.matches('.featured-cover, .reel-trigger') || (!screeningOpener && film.featured)) selectors.reverse();
    const groups = selectors.map(selector => Array.from(document.querySelectorAll(selector),
      link => screeningFilms.get(link.dataset.video)).filter(Boolean));
    queue = groups.find(group => group.includes(film)) ||
      screeningCatalog.filter(item => film.series ? item.series === film.series : item.category === film.category);
  }
  steps.hidden = queue.length < 2;
  steps.querySelector('.step-count').textContent = (queue.indexOf(film) + 1) + ' / ' + queue.length;
}

function stepScreening(direction) {
  if (!dialog.open || queue.length < 2) return;
  const index = (queue.indexOf(activeScreening) + direction + queue.length) % queue.length;
  const film = queue[index];
  history.replaceState(history.state, '', screeningUrl(film));
  openScreening(film, true);
}

steps.addEventListener('click', event => {
  const button = event.target.closest('[data-jump]');
  if (button) {
    stepScreening(Number(button.dataset.jump));
    button.focus({ preventScroll: true });
  }
});
dialog.addEventListener('keydown', event => {
  if (event.target.closest('video, iframe, input, textarea, select') ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || steps.hidden) return;
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  stepScreening(event.key === 'ArrowLeft' ? -1 : 1);
});

// Keep native scrubbing and the embedded Drive controls free of overlays.
let gesture;
dialog.addEventListener('pointerdown', event => {
  gesture = null;
  if (event.pointerType === 'mouse' || !event.isPrimary || steps.hidden ||
      event.target.closest('button, a, input, iframe')) return;
  if (event.target === video && event.clientY > video.getBoundingClientRect().bottom - 70) return;
  gesture = { x: event.clientX, y: event.clientY, id: event.pointerId };
});
dialog.addEventListener('pointercancel', () => { gesture = null; });
dialog.addEventListener('pointerup', event => {
  if (!gesture || gesture.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  gesture = null;
  if (Math.abs(dx) > Math.max(52, Math.abs(dy) * 1.7)) {
    event.preventDefault();
    stepScreening(dx < 0 ? 1 : -1);
  }
});

function screeningHash(film) {
  return screeningPrefix + encodeURIComponent(film.id);
}

function filmFromScreeningHash(hash) {
  if (!hash.startsWith(screeningPrefix)) return undefined;
  try {
    return screeningFilms.get(decodeURIComponent(hash.slice(screeningPrefix.length).split('?')[0]));
  } catch {
    return undefined;
  }
}

function checkedStart(film, seconds) {
  return film.localVideo && Number.isFinite(seconds) && seconds > 0 &&
    seconds < (film.duration || 86400) ? seconds : 0;
}

const yankiId = 'video-753c0857ae62488a';
function screeningUrl(film, seconds) {
  const url = new URL(location.href);
  const start = checkedStart(film, seconds);
  // A selected opening scene has its own still, unlike a film opened from the catalog.
  const openingScene = film.id === yankiId && seconds === 0;
  url.hash = screeningHash(film) + (start || openingScene ? '?t=' + start : '');
  return url;
}

function renderScreeningRecommendations(film) {
  const series = [];
  const category = [];
  for (const other of screeningCatalog) {
    if (other === film) continue;
    if (film.series && other.series === film.series) series.push(other);
    else if (other.category === film.category) category.push(other);
  }
  const candidates = [...series, ...category].slice(0, 3);
  const tiles = candidates.map(candidate => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = screeningUrl(candidate);
    link.dataset.video = candidate.id;
    const cover = document.createElement('span');
    cover.className = 'screening-related-cover';
    if (candidate.poster) {
      const image = document.createElement('img');
      image.src = `/assets/${candidate.thumbnail || candidate.poster}`;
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

function openScreening(film, playOnOpen = false, start = 0) {
  start = checkedStart(film, start);
  if (activeScreening === film && dialog.open) {
    if (film.localVideo) video.currentTime = start;
    return;
  }
  releaseScreeningMedia();
  syncQueue(film);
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
  momentShare.hidden = !local;
  video.hidden = !local;
  driveFrame.hidden = local;
  driveLink.hidden = local;
  if (local) {
    const butterfly = film.id === yankiId && location.hash === screeningHash(film) + '?t=0';
    video.poster = butterfly ? '/assets/yanki/still-1.webp' : film.poster && !start ? `/assets/${film.poster}` : '';
    video.preload = 'metadata';
    video.dataset.retried = '0';
    video.dataset.startAt = String(start);
    video.src = `/assets/${film.localVideo}`;
    video.load();
    if (start) video.currentTime = start;
    document.querySelector('#video-direct').href = film.driveId
      ? 'https://drive.google.com/file/d/' + encodeURIComponent(film.driveId) + '/view'
      : video.src;
  } else {
    const driveBase = `https://drive.google.com/file/d/${encodeURIComponent(film.driveId)}`;
    if (film.poster) driveStill.src = `/assets/${film.poster}`;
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
  video.dataset.pendingPlay = local && playOnOpen ? '1' : '0';
  if (local && playOnOpen) video.play().catch(() => {});
}

function focusPageHeading(scroll) {
  const heading = document.querySelector('main h1');
  if (!heading) return;
  heading.tabIndex = -1;
  if (scroll) heading.scrollIntoView({ block: 'start' });
  heading.focus({ preventScroll: true });
}

function restoreScreeningFocus() {
  if (screeningOpener?.isConnected && !screeningOpener.closest('[hidden]')) {
    screeningOpener.focus({ preventScroll: true });
  } else {
    focusPageHeading(false);
  }
}

function dismissScreening() {
  if (!dialog.open) return;
  dialog.close();
  releaseScreeningMedia();
  activeScreening = null;
  document.body.classList.remove('modal-open');
  restoreScreeningFocus();
}

function closeScreeningRoute() {
  if (!dialog.open) return;
  const openedFromPage = history.state?.screeningFromPage === true;
  dismissScreening();
  if (openedFromPage) {
    history.back();
  } else {
    const url = new URL(location.href);
    url.hash = '';
    history.replaceState(history.state, '', url);
    focusPageHeading(true);
  }
}

function syncScreeningRoute() {
  const film = filmFromScreeningHash(location.hash);
  if (!film) {
    dismissScreening();
    return;
  }
  if (!history.state?.screeningFromPage) screeningOpener = null;
  const params = new URLSearchParams(location.hash.split('?')[1]);
  openScreening(film, false, Number(params.get('t')));
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const trigger = event.target.closest('button[data-video], a[data-video]');
  const film = trigger && screeningFilms.get(trigger.dataset.video);
  if (!film) return;
  event.preventDefault();
  const start=Number(trigger.dataset.start);
  if (dialog.open) {
    history.replaceState(history.state, '', screeningUrl(film,start));
  } else {
    screeningOpener = trigger.matches('.cut-watch') ? document.activeElement : trigger;
    if (location.hash === '#showreel') history.replaceState(null, '', location.pathname + location.search);
    history.pushState({ ...history.state, screeningFromPage: true }, '', screeningUrl(film,start));
  }
  openScreening(film, true, start);
});

async function copyScreening(atMoment) {
  const film = activeScreening;
  if (!film) return;
  const end = video.duration || film.duration || Infinity;
  const seconds = atMoment ? Math.max(0, Number(Math.min(video.currentTime,end-.001).toFixed(6))) : 0;
  const url = screeningUrl(film, atMoment ? seconds : undefined).href;
  const hundredths = Math.round(seconds*100);
  const stamp = String(Math.floor(hundredths/6000)).padStart(2,'0')+':'+
    ((hundredths%6000)/100).toFixed(2).padStart(5,'0');
  try {
    await navigator.clipboard.writeText(url);
    if (film !== activeScreening) return;
    screeningShareStatus.textContent = atMoment ? stamp + ' bağlantısı kopyalandı.' : 'Bağlantı kopyalandı.';
    screeningShareFallback.hidden = true;
  } catch {
    if (film !== activeScreening) return;
    screeningShareStatus.textContent = 'Seçili bağlantıyı kopyalayabilirsin.';
    screeningShareFallback.hidden = false;
    screeningShareUrl.value = url;
    screeningShareUrl.focus();
    screeningShareUrl.select();
  }
}
document.querySelector('#screening-share').addEventListener('click', () => copyScreening(false));
momentShare.addEventListener('click', () => copyScreening(true));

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
video.addEventListener('play', () => { video.dataset.pendingPlay = '1'; });
video.addEventListener('playing', () => { video.dataset.pendingPlay = '0'; });
video.addEventListener('error', () => {
  if (!activeScreening?.localVideo || !video.getAttribute('src') || !video.error) return;
  if (video.dataset.retried !== '1' && [2, 4].includes(video.error.code)) {
    video.dataset.retried = '1';
    const seek = video.currentTime || Number(video.dataset.startAt) || 0;
    const resume = !video.paused || video.dataset.pendingPlay === '1';
    video.src = '/assets/' + activeScreening.localVideo + '?retry=1';
    video.load();
    if (seek) video.currentTime = seek;
    if (resume) video.play().catch(() => {});
    return;
  }
  screeningError.hidden = false;
});
window.addEventListener('hashchange', event => {
  syncScreeningRoute();
  // Fragment navigation can move focus after the dialog closes.
  if (!dialog.open && new URL(event.oldURL).hash.startsWith(screeningPrefix)) {
    requestAnimationFrame(() => {
      if (!dialog.open) restoreScreeningFocus();
    });
  }
});
syncScreeningRoute();
