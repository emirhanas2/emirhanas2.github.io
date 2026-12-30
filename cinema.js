(() => {
  const stage = document.querySelector('.premiere');
  const tray = stage.querySelector('.frames');
  const stills = [...stage.querySelectorAll('.negative img')];
  const jump = stage.querySelector('.jump');
  const cycle = stage.querySelector('.cycle');
  const desk = stage.querySelector('.film-desk');
  const smallMenu = matchMedia('(max-width:980px)');
  const compact = matchMedia('(max-width:620px)');
  const scenesToggle = stage.querySelector('.scene-toggle');
  const tools = desk.querySelector('.frame-tools');
  const menuToggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('site-menu');
  const contact = document.querySelector('.header .contact-open');
  let hovering = false, focused = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Target the middle of each opening frame, away from the 24 fps edit boundary.
  const frameTime = frame => Number(((frame + .5)/24).toFixed(6));
  const scenes = [
    ['Son bakış', frameTime(826), 69, 68],
    ['Kelebek', 0, 29, 46],
    ['Karşılaşma', frameTime(52), 19, 50],
    ['Takip', frameTime(470), 9, 39],
    ['Şövalye', frameTime(676), 44, 50]
  ];
  let active = 0, playing = !reduced.matches, visible = true, elapsed = 0;
  let request = 0, queued = false, tickID, last;
  const sceneQuery = i => i === 4 ? '?v=atelier-30a' : '';
  const buttons = scenes.map(([name], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<img src="assets/yanki/thumb-' + i + '.webp' + sceneQuery(i) + '" alt="" width="260" height="140"><i></i>';
    b.setAttribute('aria-label',name + ' sahnesini seç');
    b.addEventListener('click', () => select(i, true));
    b.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const n = e.key === 'Home' ? 0 : e.key === 'End' ? scenes.length-1
        : (i + (e.key === 'ArrowLeft' ? -1 : 1) + scenes.length) % scenes.length;
      buttons[n].focus({preventScroll:true});
      select(n, true);
    });
    tray.append(b);
    return b;
  });
  function display(i, img) {
    const [name,time,focus,mobile] = scenes[i];
    img.style.setProperty('--focus',focus + '%');
    img.style.setProperty('--mobile',mobile + '%');
    stills.forEach(v => v.classList.toggle('exposed', v === img));
    active = i;
    stage.dataset.scene = i;
    stage.querySelector('.scene-name span').textContent = '0' + (i+1);
    stage.querySelector('.scene-name b').textContent = name;
    jump.dataset.start = time;
    jump.setAttribute('aria-label', name + ' sahnesinden izle');
    buttons.forEach((b,n) => b.setAttribute('aria-pressed', String(i === n)));
    elapsed = 0;
    tray.style.setProperty('--elapsed',0);
    queued = false;
  }
  async function select(i,manual) {
    if (manual) pause(true);
    const token = ++request;
    if (i === active) { queued = false; return; }
    queued = true;
    const img = stills.find(v => !v.classList.contains('exposed'));
    img.src = 'assets/yanki/still-' + i + '.webp' + sceneQuery(i);
    try { await img.decode(); }
    catch { if(token === request) { queued = false; pause(true); } return; }
    if(token === request) display(i,img);
  }
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const drops = Array.from({length:100}, () => ({
    x:Math.random(), y:Math.random(), z:.2+.8*Math.random()
  }));
  let wind = 0;
  stage.addEventListener('pointermove', e => {
    if(e.pointerType === 'mouse') wind = (e.clientX / innerWidth - .5) * .14;
  });
  function rainfall(dt) {
    if (!ctx) return;
    if(canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    }
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);
    if (active !== 0 || reduced.matches) return;
    ctx.strokeStyle = '#cee8fb';
    for (const d of drops) {
      const length = 10 + d.z*34, angle = -.16 + wind;
      d.y += dt * (.00029 + d.z*.00077);
      d.x += dt * (.00029 + d.z*.00077) * angle * h/w;
      if(d.y>1.1) { d.y = -.08;d.x = Math.random()*1.25; }
      ctx.lineWidth = .32 + d.z*.84;
      ctx.globalAlpha = .21*d.z;
      ctx.beginPath();
      ctx.moveTo(d.x*w,d.y*h);
      ctx.lineTo(d.x*w+angle*length,d.y*h+length);
      ctx.stroke();
    }
  }
  function tick(t) {
    const dt = Math.min(t - (last || t), 100);
    if(dt >= 32 || !last) {
      last=t;
      rainfall(dt);
      if(!queued) {
        elapsed+=dt;
        tray.style.setProperty('--elapsed',Math.min(elapsed/9000,1).toFixed(3));
        if(elapsed>=9000) select((active+1)%scenes.length,false);
      }
    }
    tickID = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(tickID);
    last=0;
    if (visible && !desk.hidden && playing && !hovering && !focused && !document.hidden && !document.querySelector('dialog[open]'))
      tickID=requestAnimationFrame(tick);
    else ctx?.clearRect(0,0,canvas.width,canvas.height);
  }
  function pause(stop) {
    playing = !stop;
    cycle.setAttribute('aria-label',stop?'Sahne geçişlerini oynat':'Sahne geçişlerini duraklat');
    cycle.querySelector('span').textContent=stop?'Otomatik geçiş':'Duraklat';
    cycle.querySelector('path').setAttribute('d',stop?'M2 5a5.3 5.3 0 1 1 .2 4M2 1v4h4':'M4.5 2v10M9.5 2v10');
    sync();
  }
  cycle.hidden=false;
  display(0,stills[0]);
  function showMenu(open) {
    menu.hidden = smallMenu.matches && !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.querySelector('path').setAttribute('d',open ? 'M4 4l16 16M4 20 20 4' : 'M1 8h22M1 16h22');
  }
  function showScenes(open) {
    desk.hidden = compact.matches && !open;
    scenesToggle.setAttribute('aria-expanded', String(open));
    if (desk.hidden) {
      hovering = focused = false;
      if (queued && playing) { request++; queued=false; }
    }
    sync();
  }
  function layout() {
    // Match keyboard order to the visual order, including after rotation.
    const small = compact.matches;
    const current = document.activeElement;
    menuToggle.hidden = !smallMenu.matches;
    scenesToggle.hidden = !small;
    if (smallMenu.matches) menuToggle.before(contact);
    else menu.after(contact);
    if (small) desk.append(jump);
    else tools.append(jump);
    showMenu(false);
    showScenes(false);
    if (smallMenu.matches && menu.contains(current)) menuToggle.focus({preventScroll:true});
    else if (small && desk.contains(current)) scenesToggle.focus({preventScroll:true});
    else if (current === jump || current === contact) current.focus({preventScroll:true});
  }
  layout();
  pause(!playing);
  compact.addEventListener('change',layout);
  smallMenu.addEventListener('change',layout);
  menuToggle.addEventListener('click',()=>showMenu(menu.hidden));
  menu.addEventListener('click',e=>{ if (e.target.closest('a')) showMenu(false); });
  function dismissMenu(e) {
    if (smallMenu.matches && !menu.hidden && !menu.contains(e.target) && !menuToggle.contains(e.target)) showMenu(false);
  }
  document.addEventListener('pointerdown',dismissMenu);
  document.addEventListener('focusin',dismissMenu);
  scenesToggle.addEventListener('click',()=>{
    showScenes(desk.hidden);
    if (!desk.hidden) desk.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
  });
  document.addEventListener('keydown',e=>{
    if (e.key !== 'Escape' || !smallMenu.matches || document.querySelector('dialog[open]')) return;
    if (!menu.hidden) {
      showMenu(false);
      menuToggle.focus();
    } else if (compact.matches && !desk.hidden && stage.contains(document.activeElement)) {
      showScenes(false);
      scenesToggle.focus();
    }
  });
  cycle.addEventListener('click',()=>{
    // An explicit resume takes priority until the next hover or focus change.
    if(!playing) { hovering=false; focused=false; }
    else if(queued) { request++; queued=false; }
    pause(playing);
  });
  // Touch input can synthesize a pointerenter with no matching leave.
  function hold() {
    if ((hovering || focused) && playing && queued) {
      request++;
      queued = false;
    }
    sync();
  }
  desk.addEventListener('pointerenter', e => {
    if(e.pointerType === 'mouse') { hovering = true; hold(); }
  });
  desk.addEventListener('pointerleave', () => { hovering = false; sync(); });
  desk.addEventListener('focusin', e => {
    focused = e.target.matches(':focus-visible');
    hold();
  });
  desk.addEventListener('focusout', e => {
    if (!desk.contains(e.relatedTarget)) { focused = false; sync(); }
  });
  reduced.addEventListener('change',()=>pause(reduced.matches));
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();}).observe(stage);
  const observer=new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
  let start;
  stage.addEventListener('touchstart',e=>{
    start=desk.hidden || e.target.closest('button,a')?null:e.touches[0];
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>60 && Math.abs(dx)>1.7*Math.abs(dy))
      select((active+(dx<0?1:-1)+scenes.length)%scenes.length,true);
    start=null;
  });
  const films = window.PORTFOLIO_FILMS || [];
  const strip = document.querySelector('.new-films');
  const gallery = document.querySelector('.perde-rail');
  const leads = ['perde-son-duello','perde-gul','perde-kizil'];
  const cinematic = films.filter(f => f.category === 'sinematik' && f.landscape);
  const ordered = [...leads.map(id => cinematic.find(f => f.id === id)).filter(Boolean),
    ...cinematic.filter(f => !leads.includes(f.id))];
  const shorts = ['zelda','solvay','hgs','hitman','apollo','skyrim']
    .map(slug => films.find(f => f.id === 'film-'+slug+'-26')).filter(Boolean);
  for (const film of [...ordered, ...shorts]) {
    const wide = ordered.includes(film);
    const item=document.createElement('a');
    item.href='#izle/'+film.id;
    item.dataset.video=film.id;
    const art=document.createElement('span');
    art.className='fresh-art';
    const im=new Image();
    im.loading='lazy';im.alt='';im.src='/assets/'+film.poster;
    const marker=document.createElement('small');
    const s=Math.floor(film.duration);
    if (Number.isFinite(s) && s > 0) marker.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
    else marker.hidden = true;
    art.append(im,marker);
    const title=document.createElement('strong');
    title.textContent=film.title;
    const topic=document.createElement('span');
    topic.className='topic';
    topic.textContent=wide?film.detail:film.series==='portal'?'Portal':film.label;
    item.append(art,title,topic);
    (wide?gallery:strip).append(item);
  }
  const toggle = document.querySelector('.more-films');
  const count = gallery.children.length;
  document.querySelector('.film-total').textContent = count + ' film';
  const extra = Array.from(gallery.children).slice(3);
  if (extra.length) {
    toggle.hidden = false;
    const showAll = expanded => {
      for (const card of extra) card.hidden = !expanded;
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? 'Daha az göster ↑' : extra.length + ' film daha göster ↓';
    };
    showAll(false);
    toggle.addEventListener('click', () => {
      const expand = toggle.getAttribute('aria-expanded') !== 'true';
      showAll(expand);
      if (expand) {
        extra[0].focus({preventScroll:true});
        extra[0].scrollIntoView({block:'center'});
      } else {
        toggle.focus({preventScroll:true});
        toggle.scrollIntoView({block:'end'});
      }
    });
  }
  if(!gallery.children.length) gallery.closest('section').hidden=true;
  const selection = strip.closest('details');
  selection.hidden = !shorts.length;
  if (shorts.length !== 6) selection.querySelector('summary span:nth-child(2)').textContent = shorts.length + ' kısa öykü daha';
  for (const film of shorts.slice(0,3)) {
    const poster = new Image();
    poster.loading = 'lazy';
    poster.alt = '';
    poster.src = '/assets/' + film.poster;
    selection.querySelector('.stack').append(poster);
  }
})();
