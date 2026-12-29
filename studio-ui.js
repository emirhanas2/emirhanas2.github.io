(() => {
  const email = 'emirhaneracar@gmail.com';
  const formURL = 'https://docs.google.com/forms/d/e/1FAIpQLScRuWKkJjIl4CpLeKk3mnFr7ZT8_Qy6hPD3phjR6u_XroDhhw/viewform';
  const masthead = document.querySelector('.masthead');
  const anchors = [...masthead.querySelectorAll('nav a[href^="#"]')];
  const sections = anchors.map(a => document.getElementById(a.hash.slice(1)));
  let pending = false;
  let marked;
  function updateHeader() {
    pending = false;
    masthead.classList.toggle('scrolled', window.scrollY > 32);
    const at = Math.min(window.innerHeight * .33, 260);
    let current = -1;
    sections.forEach((section, i) => { if (section?.getBoundingClientRect().top <= at && !section.hidden) current = i; });
    if (current === marked) return;
    marked = current;
    anchors.forEach((link, index) => {
      if (current === index) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function requestHeader() {
    if (!pending) requestAnimationFrame(updateHeader);
    pending = true;
  }
  window.addEventListener('scroll', requestHeader, { passive: true });
  window.addEventListener('resize', requestHeader);
  updateHeader();
  const modal = document.createElement('dialog');
  modal.id = 'iletisim';
  modal.setAttribute('aria-labelledby', 'contact-heading');
  modal.innerHTML = `
    <header class="dialog-bar">
      <h2 id="contact-heading">Bana <em>ulaşın.</em></h2>
      <button class="dismiss" type="button" aria-label="İletişim penceresini kapat">×</button>
    </header>
    <div class="letter">
      <div class="recipient"><a href="mailto:${email}">${email}</a><button type="button" id="copy-address">Kopyala</button></div>
      <span id="copy-status" role="status"></span>
      <p class="project-context" hidden></p>
      <div class="contact-methods">
        <button class="send-direct" type="button" aria-controls="direct-panel">Siteden mesaj gönder <span aria-hidden="true">→</span></button>
        <button class="send-mail" type="button" aria-controls="mail-panel">E-postayla yaz <span aria-hidden="true">↗</span></button>
      </div>
      <section id="direct-panel" hidden>
        <div class="form-links">
          <button type="button" class="go-back">← Geri</button>
          <a id="open-form" target="_blank" rel="noopener noreferrer">Google Formlar’da aç ↗</a>
        </div>
        <iframe title="E-posta adresin ve mesajın" referrerpolicy="no-referrer"></iframe>
      </section>
      <section id="mail-panel" hidden>
        <button type="button" class="go-back">← Geri</button>
        <label for="letter-subject">Konu</label>
        <input id="letter-subject" maxlength="100" placeholder="Örn. Yeni bir reklam filmi">
        <label for="letter-body">Mesajın</label>
        <textarea rows="4" id="letter-body" maxlength="800" placeholder="Aklındaki projeyi anlat…"></textarea>
        <p>Taslağı açıp e-posta uygulamanda Gönder’e bas.</p>
        <div class="mail-options">
          <a class="primary" id="mail-draft" href="mailto:${email}">E-postada aç <span aria-hidden="true">↗</span></a>
          <a id="gmail-draft" target="_blank" rel="noopener noreferrer">Gmail’de aç <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </div>`;
  const channels = document.querySelector('footer .socials').cloneNode(true);
  const card = document.createElement('a');
  card.href = '/assets/emirhan-eracar.vcf';
  card.download = 'Emirhan Eracar.vcf';
  card.textContent = 'Rehbere ekle ↓';
  channels.append(card);
  modal.querySelector('.contact-methods').append(channels);
  document.body.append(modal);
  const subject = modal.querySelector('#letter-subject');
  const message = modal.querySelector('#letter-body');
  const status = modal.querySelector('#copy-status');
  let projectURL = '';
  let autoSubject = '';

  const methods = modal.querySelector('.contact-methods');
  const direct = modal.querySelector('#direct-panel');
  const mail = modal.querySelector('#mail-panel');
  const frame = direct.querySelector('iframe');
  let selectedProject = '';
  function choose(panel) {
    methods.hidden = Boolean(panel);
    direct.hidden = panel !== direct;
    mail.hidden = panel !== mail;
    modal.scrollTop = 0;
    panel?.querySelector('button').focus({ preventScroll: true });
  }
  // Only the project link is prefilled. Google handles input and confirms delivery inside its form.
  methods.querySelector('.send-direct').addEventListener('click', () => {
    const form = new URL(formURL);
    if (projectURL) form.searchParams.set('entry.1254752528', selectedProject + ' ' + projectURL + '\n\n');
    direct.querySelector('#open-form').href = form.href;
    form.searchParams.set('embedded', 'true');
    if (frame.src !== form.href) frame.src = form.href;
    choose(direct);
  });
  methods.querySelector('.send-mail').addEventListener('click', () => {
    choose(mail);
    subject.focus();
  });
  for (const back of modal.querySelectorAll('.go-back')) {
    back.addEventListener('click', () => {
      choose(null);
      methods.querySelector(back.closest('#mail-panel') ? '.send-mail' : '.send-direct').focus();
    });
  }

  function prepareMail() {
    const title = subject.value.trim() || 'Portfolyo üzerinden iletişim';
    const body = [message.value.trim(), projectURL].filter(Boolean).join('\n\n');
    modal.querySelector('#mail-draft').href = 'mailto:' + email + '?subject=' +
      encodeURIComponent(title) + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
    const params = new URLSearchParams({ view: 'cm', fs: '1', to: email, su: title, body });
    modal.querySelector('#gmail-draft').href = 'https://mail.google.com/mail/?' + params;
  }
  modal.addEventListener('input', prepareMail);
  modal.querySelector('.dismiss').addEventListener('click', () => modal.close());
  document.querySelectorAll('[data-contact]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', modal.id);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const project = link.closest('#player, #work-view, #film-seckisi');
      const reel = project?.id === 'film-seckisi';
      const title = reel ? 'Showreel' : project?.querySelector('h2').textContent;
      selectedProject = title || '';
      choose(null);
      const url = new URL(location.pathname, location.origin);
      url.hash = reel ? 'showreel' : location.hash;
      projectURL = project ? url.href : '';
      const note = modal.querySelector('.project-context');
      note.hidden = !project;
      note.textContent = project ? '“' + title + '” bağlantısı mesajına eklenecek.' : '';
      project?.querySelector('video')?.pause();
      if (!subject.value.trim() || subject.value === autoSubject) {
        autoSubject = title ? 'Proje · ' + title : '';
        subject.value = autoSubject;
      }
      status.textContent = '';
      prepareMail();
      modal.showModal();
      modal.scrollTop = 0;
    });
  });
  function followContactLink() {
    if (location.hash === '#iletisim') {
      if (!modal.open) document.querySelector('.header [data-contact]').click();
    } else if (modal.open) {
      modal.close();
    }
  }
  modal.addEventListener('close', () => {
    frame.removeAttribute('src');
    if (location.hash === '#iletisim') history.replaceState(history.state, '', location.pathname + location.search);
  });
  window.addEventListener('hashchange', followContactLink);
  followContactLink();
  modal.querySelector('#copy-address').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = 'Adres kopyalandı.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(modal.querySelector('.recipient a'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Seçili adresi kopyalayabilirsin.';
    }
  });
  for (const overlay of document.querySelectorAll('#iletisim, #film-seckisi, #work-view')) {
    overlay.addEventListener('click', event => {
      if (event.target !== overlay) return;
      const r = overlay.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) overlay.close();
    });
  }

  // Static, seeded stars. Repaint only on resize, including screen rotation.
  const canvas = document.querySelector('#starlight');
  if (!canvas || !canvas.getContext('2d')) return;
  const ctx = canvas.getContext('2d');
  function drawSky() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    let seed = 1139;
    function random() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    ctx.fillStyle = '#f8f0d5';
    for (let i = 0; i < width * height / 1800; i++) {
      const x = random() * width, y = random() * height;
      ctx.globalAlpha = (.1 + random() * .66) * (width > 760 && x < width * .45 ? .4 : 1);
      ctx.beginPath();
      ctx.arc(x, y, .28 + Math.pow(random(), 5) * 1.12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawSky();
  if ('ResizeObserver' in window) new ResizeObserver(drawSky).observe(canvas);
})();
