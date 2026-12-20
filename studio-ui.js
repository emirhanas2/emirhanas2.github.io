(() => {
  const email = 'emirhaneracar@gmail.com';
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
      <label for="letter-subject">Konu</label>
      <input id="letter-subject" maxlength="100" placeholder="Örn. Yeni bir reklam filmi">
      <label for="letter-body">Mesajın</label>
      <textarea rows="4" id="letter-body" maxlength="800" placeholder="Aklındaki projeyi anlat…"></textarea>
      <p class="film-note" hidden></p>
      <p>Taslağı açıp e-posta uygulamanda Gönder’e bas.</p>
      <div class="mail-options">
        <a class="primary" id="mail-draft" href="mailto:${email}">E-postada aç <span aria-hidden="true">↗</span></a>
        <a id="gmail-draft" target="_blank" rel="noopener noreferrer">Gmail’de aç <span aria-hidden="true">↗</span></a>
      </div>
    </div>`;
  document.body.append(modal);
  const subject = modal.querySelector('#letter-subject');
  const message = modal.querySelector('#letter-body');
  const status = modal.querySelector('#copy-status');
  let filmURL = '';
  let autoSubject = '';

  // Only the visitor's explicit choice opens a mail composer. No storage or submission API.
  function prepareMail() {
    const title = subject.value.trim() || 'Portfolyo üzerinden iletişim';
    const body = [message.value.trim(), filmURL].filter(Boolean).join('\n\n');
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
      const film = link.closest('#player');
      const title = film?.querySelector('#player-title').textContent;
      filmURL = film ? location.origin + location.pathname + location.hash : '';
      const note = modal.querySelector('.film-note');
      note.hidden = !film;
      note.textContent = film ? 'Taslağa “' + title + '” videosunun bağlantısı eklenecek.' : '';
      if (film) film.querySelector('video').pause();
      if (!subject.value.trim() || subject.value === autoSubject) {
        autoSubject = title ? 'Proje · ' + title : '';
        subject.value = autoSubject;
      }
      status.textContent = '';
      prepareMail();
      modal.showModal();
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
  for (const overlay of document.querySelectorAll('#iletisim, #film-seckisi')) {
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
