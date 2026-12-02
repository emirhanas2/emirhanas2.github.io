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
}
document.querySelectorAll('.hero-poster[data-video]').forEach(button => {
  const film = films.find(f => f.id === button.dataset.video);
  if (!film) { button.hidden = true; return; }
  button.setAttribute('aria-label', `${film.title} videosunu izle`);
  if (film.poster) { const img = button.querySelector('img'); img.src = `assets/${film.poster}`; img.alt = `${film.title} video kapağı`; }
});
const grid = document.querySelector('#video-grid');
const countLabel = document.querySelector('#result-count');
const normalise = value => value.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
let activeFilter = 'all';
const search = document.querySelector('#video-search');

films.forEach(film => {
  const article = document.createElement('article');
  article.className = 'video-card';
  if (film.landscape) article.classList.add('landscape-card');
  article.dataset.category = film.category;
  article.dataset.search = normalise(`${film.title} ${film.label} ${film.filename} ${film.detail}`);
  const button = document.createElement('button');
  button.className = 'video-thumb';
  button.dataset.video = film.id;
  button.setAttribute('aria-label', `${film.title} videosunu izle`);
  if (film.poster) {
    const img = document.createElement('img');
    img.src = `assets/${film.poster}`;
    img.alt = `${film.title} video kapağı`;
    img.loading = 'lazy';
    img.width = 1080; img.height = 1920;
    button.append(img);
  } else {
    button.classList.add('text-poster');
    const mark = document.createElement('span'); mark.className = 'text-poster-mark'; mark.textContent = '✳';
    const title = document.createElement('span'); title.className = 'text-poster-title'; title.textContent = film.title;
    const caption = document.createElement('span'); caption.className = 'text-poster-caption'; caption.textContent = 'VİDEO ARŞİVİ';
    button.append(mark, title, caption);
  }
  const tag = document.createElement('span'); tag.className = 'video-tag'; tag.textContent = film.label.toLocaleUpperCase('tr');
  const play = document.createElement('span'); play.className = 'thumb-play'; play.setAttribute('aria-hidden','true'); play.textContent = '▶';
  button.append(tag, play);
  const info = document.createElement('div'); info.className = 'card-info';
  const copy = document.createElement('div');
  const heading = document.createElement('h3'); heading.textContent = film.title;
  const detail = document.createElement('p'); detail.textContent = film.detail;
  const filename = document.createElement('p'); filename.className = 'source-filename'; filename.textContent = film.filename; filename.title = film.filename;
  copy.append(heading, detail, filename); info.append(copy); article.append(button, info); grid.append(article);
});

function filterGallery() {
  const query = normalise(search.value.trim()); let count = 0;
  grid.querySelectorAll('.video-card').forEach(card => {
    card.hidden = (activeFilter !== 'all' && card.dataset.category !== activeFilter) || !card.dataset.search.includes(query);
    if (!card.hidden) count++;
  });
  countLabel.textContent = `${count} / ${films.length} video`;
  document.querySelector('#empty-gallery').hidden = count > 0;
}

document.querySelectorAll('[data-filter]').forEach(button => {
  const category = button.dataset.filter;
  const count = category === 'all' ? films.length : films.filter(film => film.category === category).length;
  const badge = document.createElement('span'); badge.textContent = count; button.append(badge);
  button.addEventListener('click', () => {
    activeFilter = category;
    document.querySelectorAll('[data-filter]').forEach(item => {
      const selected = item === button; item.classList.toggle('active', selected); item.setAttribute('aria-pressed', String(selected));
    });
    filterGallery();
  });
});
search.addEventListener('input', filterGallery);
filterGallery();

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
