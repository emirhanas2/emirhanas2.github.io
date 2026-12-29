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
    { series: 'portal', detail: 'Fotoğraf hikâyesi', name: 'Fotoğraf', filmId: 'film-skyscraper-26', tint: '#64808f' },
    { category: 'futbol', name: 'Futbol', filmId: 'ridvan-dilmen', tint: '#4266b0' }
  ].map(entry => {
    const selectedFilm = films.find(film => film.id === entry.filmId && film.poster);
    const alternative = selectedFilm ? null : films.find(film => film.poster && (
      entry.series ? film.series === entry.series && (!entry.detail || film.detail === entry.detail) : film.category === entry.category && !film.series && !film.landscape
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
  const archive = document.createElement('a');
  archive.className = 'last-tile';
  archive.href = '/icerikler/';
  archive.innerHTML = '<span>Arşive git ↗</span><strong>' + films.length + '</strong> video';
  choices.append(archive);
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
  const panel = document.querySelector('#film-seckisi');
  const reel = panel.querySelector('video');
  const rail = panel.querySelector('.cut-list');
  const watch = panel.querySelector('.cut-watch');
  const chapters = [
    { id: 'pullbear', name: 'Pull&Bear', start: 0, still: 1 },
    { id: 'mlona', name: 'MLONA', start: 6, still: 7 },
    { id: 'tintin', name: 'TinTin', start: 12, still: 13 },
    { id: 'corba', name: 'Çabuk Çorba', start: 18, still: 20 },
    { name: 'Shorts', start: 24, still: 25 }
  ];

  function playAt(time) {
    reel.currentTime = time;
    // The browser's own controls remain available in low-power mode.
    reel.play().catch(() => {});
  }

  for (const chapter of chapters) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', chapter.name + ' bölümüne git');
    const frame = document.createElement('img');
    frame.alt = '';
    frame.loading = 'lazy';
    frame.src = 'assets/studio/cues/scene-' + chapter.still + '.webp';
    const label = document.createElement('span');
    label.textContent = chapter.name;
    button.append(frame, label);
    button.addEventListener('click', () => playAt(chapter.start));
    chapter.button = button;
    rail.append(button);
  }

  let current;
  function updateChapter() {
    const active = chapters.filter(c => c.start <= reel.currentTime).at(-1);
    if (!active || current === active) return;
    current = active;
    for (const chapter of chapters) {
      chapter.button.setAttribute('aria-pressed', String(chapter === active));
    }
    if (active.id && films.some(f => f.id === active.id)) {
      watch.dataset.video = active.id;
      watch.href = '#izle/' + active.id;
      watch.textContent = active.name + ' · Tamamını izle →';
    } else {
      delete watch.dataset.video;
      watch.href = '#konseptler';
      watch.textContent = 'Konsept seçkisine git →';
    }
  }

  document.querySelectorAll('.reel-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      panel.showModal();
      if (!reel.hasAttribute('src')) reel.src = reel.dataset.src;
      playAt(0);
      updateChapter();
    });
  });
  for (const event of ['timeupdate', 'seeking', 'loadedmetadata']) {
    reel.addEventListener(event, updateChapter);
  }
  panel.querySelector('.dismiss').addEventListener('click', () => panel.close());
  panel.querySelector('.cut-links').addEventListener('click', event => {
    if (!event.target.closest('.cut-watch') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    reel.pause();
    panel.close();
  });
  // Shared showreel links open on the poster. Sound starts with a user gesture.
  function followReelLink() {
    if (location.hash !== '#showreel') {
      if (panel.open) panel.close();
      return;
    }
    if (!panel.open) panel.showModal();
    if (!reel.hasAttribute('src')) reel.src = reel.dataset.src;
    updateChapter();
  }
  window.addEventListener('hashchange', followReelLink);
  followReelLink();
  panel.addEventListener('close', () => {
    reel.pause();
    if (location.hash === '#showreel') history.replaceState(null, '', location.pathname + location.search);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) reel.pause(); });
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

function initialiseDesignGallery() {
  const works = Array.from(document.querySelectorAll('.print'));
  const viewer = document.querySelector('#work-view');
  const strip = viewer.querySelector('.print-strip');
  const large = viewer.querySelector('.full-print img');
  const status = viewer.querySelector('.copy-feedback');
  const fallback = viewer.querySelector('.copy-fallback');
  const name = work => work.querySelector('h3').firstChild.textContent.trim();
  const route = work => '#afis/' + work.dataset.slug;
  let selected = 0;

  function show(index) {
    selected = (index + works.length) % works.length;
    const work = works[selected];
    viewer.querySelector('.work-index').textContent = 'AFİŞ  /  ' + String(selected + 1).padStart(2, '0') + ' — ' + String(works.length).padStart(2, '0');
    viewer.querySelector('#work-type').textContent = work.querySelector('p').textContent;
    viewer.querySelector('#work-name').textContent = name(work);
    viewer.querySelector('#work-note').textContent = work.dataset.note;
    viewer.querySelector('.full-print').href = viewer.querySelector('.full-size').href = work.href;
    large.src = work.href;
    large.alt = work.querySelector('img').alt;
    status.textContent = '';
    fallback.hidden = true;
    Array.from(strip.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
    if (!viewer.open) viewer.showModal();
    viewer.scrollTop = 0;
  }

  function select(index) {
    show(index);
    history.replaceState(history.state, '', route(works[selected]));
  }
  function sync() {
    const index = works.findIndex(work => route(work) === location.hash);
    if (index >= 0) show(index);
    else if (viewer.open) viewer.close();
  }
  works.forEach((work, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', name(work) + ' afişini göster');
    const image = work.querySelector('img').cloneNode();
    image.alt = '';
    button.append(image);
    button.addEventListener('click', () => select(i));
    strip.append(button);
    work.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({ fromGallery: true }, '', route(work));
      show(i);
    });
  });
  viewer.querySelector('.copy-work').addEventListener('click', async () => {
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      if (location.href === url) status.textContent = 'Afiş bağlantısı kopyalandı.';
    } catch {
      if (location.href !== url) return;
      fallback.value = url;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
    }
  });
  viewer.querySelector('.dismiss').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    if (!location.hash.startsWith('#afis/')) return;
    if (history.state?.fromGallery) history.back();
    else {
      history.replaceState(null, '', '#tasarim');
      works[selected].focus({ preventScroll: true });
      document.getElementById('tasarim').scrollIntoView({ behavior: 'instant' });
    }
  });
  viewer.addEventListener('click', event => {
    const step = event.target.closest('button[data-direction]');
    if (step) select(selected + Number(step.dataset.direction));
  });
  viewer.addEventListener('keydown', event => {
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key) || event.target === fallback) return;
    event.preventDefault();
    select(selected + (event.key === 'ArrowRight' ? 1 : -1));
  });
  window.addEventListener('hashchange', sync);
  sync();
}
initialiseDesignGallery();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      entry.target.animate([{ opacity: .55, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
        { duration: 480, easing: 'cubic-bezier(.18,.75,.24,1)' });
    }
  });
  document.querySelectorAll('.featured-card, .print, .about-grid').forEach(item => observer.observe(item));
}
