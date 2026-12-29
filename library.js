(() => {
  const films = window.PORTFOLIO_FILMS || [];
  const topicDefinitions = [
    ['sinema', 'Sinematik filmler'],
    ['produksiyon', 'Film ve prodüksiyon'],
    ['olcek', 'Ölçek'],
    ['portal-bolumleri', 'Portal'],
    ['oyun', 'Oyun hikâyeleri'],
    ['futbol', 'Kayıt Dışı Futbol'],
    ['finans', 'Finans hikâyeleri'],
    ['sinematik', 'Dikey hikâyeler'],
    ['arsiv', 'Denemeler ve referanslar']
  ];
  const topics = new Map(topicDefinitions.map(([id, label]) => [id, { id, label, cards: [] }]));
  const tools = document.querySelector('.library-tools');
  const topicNav = document.querySelector('#library-topics');
  const topicSelect = document.querySelector('.library-select');
  const groups = document.querySelector('#library-groups');
  const search = document.querySelector('#video-search');
  const sort = document.querySelector('#video-sort');
  const clearSearch = document.querySelector('#clear-gallery');
  const discover = document.querySelector('#archive-discover');
  const summary = document.querySelector('#result-count');
  const empty = document.querySelector('#empty-gallery');
  const total = document.querySelector('#library-total');
  let latestDate = '';
  let route = '';
  let visibleCards = [];
  let lastDiscovery;

  const normalise = text => text.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const formatter = new Intl.NumberFormat('tr');
  const collator = new Intl.Collator('tr', { numeric: true, sensitivity: 'base' });

  function createCard(film, topicLabel, catalogIndex) {
    const tile = document.createElement('article');
    tile.className = 'library-card';
    if (film.landscape) tile.classList.add('library-card-wide');

    const link = document.createElement('a');
    link.dataset.video = film.id;
    link.href = `#izle/${encodeURIComponent(film.id)}`;
    link.className = 'library-card-link';

    const poster = document.createElement('span');
    poster.className = 'library-poster';
    if (film.poster) {
      const image = document.createElement('img');
      image.src = `/assets/${film.thumbnail || film.poster}`;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.width = film.landscape ? 1280 : 720;
      image.height = film.landscape ? 720 : 1280;
      poster.append(image);
    } else {
      poster.classList.add('library-poster-fallback');
      poster.textContent = film.title;
      poster.setAttribute('aria-hidden', 'true');
    }

    const play = document.createElement('span');
    play.className = 'library-play';
    play.setAttribute('aria-hidden', 'true');
    poster.append(play);

    const heading = document.createElement('h3');
    heading.textContent = film.title;
    link.append(poster, heading);
    tile.append(link);

    const detail = document.createElement('p');
    detail.className = 'library-detail';
    detail.textContent = film.label !== topicLabel && film.category === 'produksiyon' ? film.label : film.detail;
    if (Number.isFinite(film.duration) && film.duration > 0) {
      const seconds = Math.floor(film.duration);
      const duration = document.createElement('span');
      duration.className = 'library-duration';
      duration.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      duration.setAttribute('aria-label', `${Math.floor(seconds / 60)} dakika ${seconds % 60} saniye`);
      detail.append(' ', duration);
    }
    tile.append(detail);

    const date = /^\d{4}-\d{2}-\d{2}$/.test(film.addedOn) ? film.addedOn : '';
    if (date > latestDate) latestDate = date;
    return {
      film, tile, date, catalogIndex,
      searchText: normalise([film.title, film.label, film.detail, film.description, topicLabel].join(' '))
    };
  }

  films.forEach((film, index) => {
    const id = film.series === 'portal' ? 'portal-bolumleri'
      : film.category === 'sinematik' && film.landscape ? 'sinema' : film.category;
    if (!topics.has(id)) topics.set(id, { id, label: film.label, cards: [] });
    const topic = topics.get(id);
    topic.cards.push(createCard(film, topic.label, index));
  });

  function createNavLink(id, label) {
    const link = document.createElement('a');
    link.href = `#${id}`;
    link.textContent = label;
    const count = document.createElement('span');
    link.append(' ', count);
    topicNav.append(link);
    const option = new Option(label, link.hash);
    topicSelect.add(option);
    return { link, count, option, label };
  }

  function updateCount(nav, count) {
    nav.count.textContent = formatter.format(count);
    nav.option.textContent = nav.label + ' (' + nav.count.textContent + ')';
  }

  const allLink = createNavLink('isler', 'Tümü');
  const latestLink = latestDate
    ? createNavLink('son-eklenenler', 'Son eklenenler')
    : null;

  for (const [id, topic] of topics) {
    if (!topic.cards.length) {
      topics.delete(id);
      continue;
    }
    topic.nav = createNavLink(id, topic.label);
    const section = document.createElement('section');
    section.id = id;
    section.className = 'library-section';
    section.setAttribute('aria-labelledby', `${id}-title`);
    const header = document.createElement('header');
    header.className = 'library-section-header';
    const title = document.createElement('h2');
    title.id = `${id}-title`;
    title.textContent = topic.label;
    const count = document.createElement('span');
    header.append(title, count);
    const grid = document.createElement('div');
    grid.className = 'library-grid';
    if (topic.cards.every(card => card.film.landscape)) grid.classList.add('library-grid-wide');
    section.append(header, grid);
    groups.append(section);
    Object.assign(topic, { section, grid, count });
  }

  function sortLibrary() {
    const compare = sort.value === 'title'
      ? (a, b) => collator.compare(a.film.title, b.film.title)
      : (a, b) => b.date.localeCompare(a.date) || a.catalogIndex - b.catalogIndex;
    for (const topic of topics.values()) {
      topic.cards.sort(compare);
      topic.grid.replaceChildren(...topic.cards.map(card => card.tile));
    }
  }

  function filterLibrary() {
    const query = normalise(search.value.trim());
    const terms = query.split(/\s+/).filter(Boolean);
    const latestOnly = route === '#son-eklenenler' && latestDate;
    const selectedTopic = topics.get(route.slice(1));
    let totalMatches = 0;
    let latestMatches = 0;
    visibleCards = [];
    for (const topic of topics.values()) {
      let topicMatches = 0;
      let visibleCount = 0;
      for (const card of topic.cards) {
        const matchesSearch = terms.every(term => card.searchText.includes(term));
        const recent = card.date && card.date === latestDate;
        if (matchesSearch) {
          topicMatches++;
          if (recent) latestMatches++;
        }
        const visible = matchesSearch && (!selectedTopic || topic === selectedTopic) && (!latestOnly || recent);
        card.tile.hidden = !visible;
        if (visible) {
          visibleCount++;
          visibleCards.push(card);
        }
      }
      topic.section.hidden = visibleCount === 0;
      updateCount(topic.nav, topicMatches);
      topic.count.textContent = `${formatter.format(visibleCount)} video`;
      totalMatches += topicMatches;
    }
    updateCount(allLink, totalMatches);
    if (latestLink) updateCount(latestLink, latestMatches);

    const count = visibleCards.length;
    const scope = selectedTopic?.label || (latestOnly ? 'Son eklenenler' : '');
    summary.textContent = `${scope ? scope + ' · ' : ''}${formatter.format(count)} ${query ? 'sonuç' : 'video'}`;
    clearSearch.hidden = !query;
    empty.hidden = count > 0;
    if (!count) empty.textContent = scope && totalMatches > 0
      ? 'Bu bölümde sonuç yok. Diğer konulardaki ' + totalMatches + ' eşleşmeyi görmek için Tümü’nü seç.'
      : 'Bu aramayla eşleşen video yok. Başka bir kelime deneyebilirsin.';
    discover.hidden = count < 2;
  }

  function applyLibraryRoute() {
    if (!location.hash.startsWith('#izle/')) {
      const hash = location.hash === '#portal' ? '#portal-bolumleri' : location.hash;
      const valid = (hash === '#son-eklenenler' && latestDate) || topics.has(hash.slice(1));
      route = valid ? hash : '#isler';
    }
    topicSelect.value = route || '#isler';
    for (const link of topicNav.querySelectorAll('a')) {
      const active = link.hash === (route || '#isler');
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    filterLibrary();
  }

  if (!films.length) {
    empty.textContent = 'Video arşivi yüklenemedi. Sayfayı yeniden açmayı deneyebilirsin.';
    empty.hidden = false;
    return;
  }

  total.querySelector('strong').textContent = formatter.format(films.length);
  total.hidden = false;
  tools.hidden = false;
  sortLibrary();
  applyLibraryRoute();
  window.addEventListener('hashchange', applyLibraryRoute);
  topicNav.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    applyLibraryRoute();
  });

  topicSelect.addEventListener('change', () => {
    if (location.hash !== topicSelect.value) history.pushState(null, '', topicSelect.value);
    applyLibraryRoute();
  });

  search.addEventListener('input', filterLibrary);
  sort.addEventListener('change', sortLibrary);
  clearSearch.addEventListener('click', () => {
    search.value = '';
    filterLibrary();
    search.focus();
  });
  discover.addEventListener('click', () => {
    const candidates = visibleCards.filter(card => card.film.id !== lastDiscovery);
    if (!candidates.length) return;
    lastDiscovery = candidates[Math.floor(Math.random() * candidates.length)].film.id;
    discover.dataset.video = lastDiscovery;
  });
})();
