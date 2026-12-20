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
const screeningFilms = new Map(screeningCatalog.map(film => [film.id, film]));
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
      image.src = `/assets/${candidate.poster}`;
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
    video.poster = film.poster ? `/assets/${film.poster}` : '';
    video.src = `/assets/${film.localVideo}`;
    if (start > 0 && start < film.duration) video.currentTime = start;
    document.querySelector('#video-direct').href = video.src;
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
  openScreening(film, true, Number(trigger.dataset.start));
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
