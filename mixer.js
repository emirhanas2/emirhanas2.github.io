(() => {
  const panel = document.querySelector('.mixer');
  const media = panel.querySelector('video');
  const play = panel.querySelector('.listen');
  const screen = panel.querySelector('.monitor');
  const range = panel.querySelector('input');
  const status = panel.querySelector('.mix-note');
  const time = panel.querySelector('.time');
  const layers = Array.from(panel.querySelectorAll('[data-layer]'),button=>({button}));
  const cues = [...panel.querySelectorAll('[data-at]')];
  const pins = panel.querySelector('.cue-pins');
  const start = 22, length = 8;
  function mark(selected) {
    cues.forEach((button,i) => {
      if (button===selected) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
      pins.children[i].classList.toggle('selected', button===selected);
    });
  }
  for (const button of cues) {
    const pin = document.createElement('span');
    const at = Number(button.dataset.at) - start;
    pin.style.left = (100*at/length)+'%';
    pins.append(pin);
    button.addEventListener('click', () => {
      // Let the attack arrive after a quarter second of lead-in.
      mark(button);
      silence();
      media.currentTime = Math.max(0,at-.25);
      if(!playing && !starting) toggle();
    });
  }
  let context, load, playing = false, starting = false, animation, anchor, token = 0;
  async function prepare() {
    context ||= new AudioContext();
    await context.resume();
    load ||= Promise.all(layers.map(async layer=>{
      const response = await fetch('assets/yanki/'+layer.button.dataset.layer+'.m4a');
      if(!response.ok) throw new Error('audio');
      layer.buffer = await context.decodeAudioData(await response.arrayBuffer());
      layer.gain ||= context.createGain();
      layer.gain.connect(context.destination);
      layer.gain.gain.value = Number(layer.button.ariaPressed==='true');
    }));
    await load;
  }
  for(const layer of layers) {
    layer.button.addEventListener('click',()=>{
      const enabled = layer.button.ariaPressed!=='true';
      layer.button.ariaPressed=String(enabled);
      if(layer.gain) layer.gain.gain.setTargetAtTime(Number(enabled),context.currentTime,.012);
    });
  }
  function silence() {
    for(const layer of layers) {
      layer.node?.stop();
      layer.node?.disconnect();
      layer.node=null;
    }
    anchor=null;
  }
  function align() {
    silence();
    if(!playing || media.paused || media.seeking || media.readyState<2) return;
    anchor=context.currentTime-media.currentTime;
    for(const layer of layers) {
      layer.node=context.createBufferSource();
      layer.node.buffer=layer.buffer;
      layer.node.connect(layer.gain);
      layer.node.start(0,media.currentTime);
    }
  }
  function tick() {
    range.value=media.currentTime;
    panel.style.setProperty('--at', (100*media.currentTime/length)+'%');
    time.textContent='00:'+(start+media.currentTime).toFixed(2);
    range.setAttribute('aria-valuetext',(start+media.currentTime).toFixed(2)+' saniye');
    if(playing && !media.paused) {
      if(anchor!==null && Math.abs(context.currentTime-anchor-media.currentTime)>.09)align();
      animation=requestAnimationFrame(tick);
    }
  }
  function stop() {
    token++;
    starting=playing=false;
    media.pause();
    cancelAnimationFrame(animation);
    silence();
    screen.setAttribute('aria-label','Sahneyi oynat');
    play.textContent=media.ended?'↻ Tekrar':'▶ Oynat';
    panel.classList.remove('playing');
    tick();
  }
  async function toggle() {
    if(starting||playing) {stop();return;}
    const key=++token;
    starting=true;
    status.textContent='';
    play.textContent='Açılıyor…';
    try {
      if(media.ended || media.currentTime>=length-.01) {
        mark(null);
        media.currentTime=0;
      }
      // A load() here would discard a cue chosen before metadata arrived.
      media.preload='auto';
      await prepare();
      if(key!==token)return;
      await media.play();
      if(key!==token){media.pause();return;}
      starting=false;
      playing=true;
      panel.classList.add('playing');
      screen.setAttribute('aria-label','Sahneyi duraklat');
      play.textContent='Ⅱ Duraklat';
      align();
      tick();
    } catch {
      if(key!==token) return;
      stop();load=null;
      status.textContent='Kesit yüklenemedi. Tekrar dene veya filmin tamamını aç.';
    }
  }
  screen.addEventListener('click',toggle);
  play.addEventListener('click',toggle);
  media.addEventListener('ended',stop);
  media.addEventListener('waiting',silence);
  media.addEventListener('playing',align);
  media.addEventListener('seeking',silence);
  media.addEventListener('seeked',align);
  media.addEventListener('pause',()=>{if(playing)stop();});
  range.addEventListener('input',()=>{
    mark(null);
    media.currentTime=Number(range.value);
    if(!playing) tick();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting && (playing||starting))stop();}).observe(panel);
  const dialogs=new MutationObserver(()=>{if(document.querySelector('dialog[open]')) stop();});
  document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
})();
