/* GitHub credentials stay in memory. Draft media stays in IndexedDB until publication. */
(() => {
  if (window.top !== window.self) { document.documentElement.textContent = 'Paneli doğrudan kendi adresinden aç.'; return; }
  const REPO='emirhanas2/emirhanas2.github.io', OWNER='emirhanas2', STORE='emirhan-studio-draft-v1';
  const categories={oyun:'Oyun hikâyeleri',futbol:'Kayıt Dışı Futbol',finans:'Finans hikâyeleri',olcek:'Ölçek',sinematik:'Sinematik hikâyeler',arsiv:'Denemeler & referanslar',produksiyon:'Film & prodüksiyon'};
  let token='',draft,status={phase:'idle'},busy=false;const urls=new Map();
  let unlock;const ready=new Promise(resolve=>unlock=resolve);
  const decode=value=>new TextDecoder().decode(Uint8Array.from(atob(value.replace(/\s/g,'')),c=>c.charCodeAt(0)));
  const dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('emirhan-studio-media',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(Error('Bu tarayıcı taslak dosyalarını saklayamıyor. Gizli mod yerine normal sekmede dene.'));});
  async function media(action,key,value){const db=await dbPromise;return new Promise((resolve,reject)=>{const t=db.transaction('files',action==='get'?'readonly':'readwrite'),s=t.objectStore('files'),r=action==='get'?s.get(key):s.put(value,key);let result;r.onsuccess=()=>result=r.result;t.oncomplete=()=>resolve(result);t.onerror=()=>reject(Error('Tarayıcı depolaması dolu veya erişilemiyor.'));});}
  async function api(route,method='GET',body){
    const response=await fetch('https://api.github.com/'+route,{method,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'});
    if(!response.ok){const errors={401:'GitHub anahtarı geçersiz veya süresi dolmuş. Çıkış yapıp yeni anahtarla bağlan.',403:'Bu işlem için yetki yok veya GitHub istek sınırına ulaşıldı. Anahtarda bu site için Contents: Read and write yetkisini kontrol et.',404:'Site deposuna erişilemiyor. Anahtarda emirhanas2.github.io deposunu seç.',409:'Site başka bir yerden değiştirildi. Taslağını yedekleyip canlı listeyi yeniden al.',422:'Güncelleme çakıştı veya GitHub veriyi kabul etmedi. Taslağın korunuyor; canlı listeyi kontrol et.'};throw Error(errors[response.status]||'GitHub bağlantısı tamamlanamadı. Taslağın korunuyor; tekrar dene.');}
    return response.status===204?{}:response.json();
  }
  const repo=(route,method,body)=>api(`repos/${REPO}/${route}`,method,body);
  function persist(next){localStorage.setItem(STORE,JSON.stringify(next));draft=next;}
  async function remote(){const r=await repo('git/ref/heads/main');const f=await repo('contents/data/catalog.json?ref='+r.object.sha);return {base:r.object.sha,rows:JSON.parse(decode(f.content)),revision:0,dirty:false,uploads:{}};}
  async function preload(){for(const [relative,key] of Object.entries(draft.uploads)){const file=await media('get',key);if(file){const blob=await (await fetch('data:'+file.type+';base64,'+file.base64)).blob();urls.set(relative,URL.createObjectURL(blob));}}}
  function validate(rows){if(!Array.isArray(rows)||rows.length>1000)throw Error('Video listesi geçersiz.');const ids=new Set();for(const r of rows){if(!r.title?.trim()||r.title.length>160||!categories[r.category]||ids.has(r.id))throw Error('Başlık, kategori veya video kaydı geçersiz.');ids.add(r.id);for(const field of ['poster','localVideo'])if(r[field]&&(!/^[\w./-]+$/.test(r[field])||r[field].includes('..')||r[field].startsWith('/')))throw Error('Dosya yolu geçersiz.');if(!r.poster||(!r.localVideo&&!/^[\w-]{20,100}$/.test(r.driveId||'')))throw Error('Her video için kapak ve video kaynağı gerekli.');}}
  function setStatus(next){status=next;if(draft)persist({...draft,publishStatus:next});}
  async function publish(snapshot){busy=true;try{
    validate(snapshot.rows);setStatus({phase:'uploading',message:'Dosyalar GitHub’a yükleniyor. Bu sekmeyi açık tut…'});
    const current=await repo('git/ref/heads/main');if(current.object.sha!==snapshot.base)throw Error('Site başka bir yerden güncellenmiş. Taslağını yedekleyip “Canlı listeyi al” ile son sürümü aç. Taslağın korunuyor.');
    const base=await repo('git/commits/'+snapshot.base),tree=[];
    for(const [relative,key] of Object.entries(snapshot.uploads)){
      if(!snapshot.rows.some(r=>r.poster===relative||r.localVideo===relative))continue;
      const file=await media('get',key);if(!file)throw Error('Taslak dosyası bu tarayıcıda bulunamadı. İlgili videoyu düzenleyip dosyayı yeniden seç.');
      const blob=await repo('git/blobs','POST',{content:file.base64,encoding:'base64'});tree.push({path:'assets/'+relative,mode:'100644',type:'blob',sha:blob.sha});
    }
    const content=JSON.stringify(snapshot.rows,null,2);tree.push({path:'data/catalog.json',mode:'100644',type:'blob',content:content+'\n'},{path:'catalog.js',mode:'100644',type:'blob',content:'window.PORTFOLIO_FILMS = '+content+';\n'});
    const t=await repo('git/trees','POST',{base_tree:base.tree.sha,tree});const c=await repo('git/commits','POST',{message:'Update portfolio from web studio panel',tree:t.sha,parents:[snapshot.base]});
    // Persist the candidate before moving the branch, so a dropped connection is recoverable.
    persist({...draft,pendingCommit:c.sha});
    await repo('git/refs/heads/main','PATCH',{sha:c.sha,force:false});
    persist({...snapshot,base:c.sha,revision:snapshot.revision+1,dirty:false,uploads:{},pendingCommit:null});
    setStatus({phase:'building',sha:c.sha,message:'Kaydedildi. GitHub siteyi yayına hazırlıyor…'});
  }catch(e){setStatus({phase:'error',message:e.message});}finally{busy=false}}
  window.panelAssetURL=relative=>urls.get(relative)||'https://emirhanas2.github.io/assets/'+relative;
  window.panelRequest=async(route,data)=>{
    await ready;
    if(route==='/api/state')return structuredClone({...draft,categories,status});
    if(route==='/api/status'){
      if(status.phase==='building'){
        // Workflow status is public; no Actions permission is requested from the owner.
        try{const r=await fetch(`https://api.github.com/repos/${REPO}/actions/runs?head_sha=${status.sha}&per_page=5`);if(r.ok){const result=await r.json(),run=result.workflow_runs.find(r=>r.name==='pages-build-deployment');if(run?.status==='completed')setStatus({...status,phase:run.conclusion==='success'?'live':'error',message:run.conclusion==='success'?'Değişikliklerin yayında.':'İçeriğin kaydedildi ancak yayın tamamlanamadı. GitHub yayın durumunu kontrol et.'});}}catch{/* Retry on next poll. */}
      }return status;
    }
    if(busy)throw Error('Yayın sürüyor. Tamamlanmasını bekle.');
    if(route==='/api/save'){const saved=JSON.parse(localStorage.getItem(STORE)||'null');if(data.revision!==draft.revision||saved?.revision!==draft.revision||saved?.base!==draft.base)throw Error('Başka bir sekme değişiklik yaptı. Sayfayı yenile.');validate(data.rows);persist({...draft,rows:data.rows,revision:draft.revision+1,dirty:true});return {revision:draft.revision};}
    if(route==='/api/upload'){
      const size=Math.floor(data.base64.length*3/4),key=crypto.randomUUID();let base64=data.base64,type,ext;
      if(data.kind==='cover'){
        if(size>12*1024*1024)throw Error('Kapak en fazla 12 MB olabilir.');
        const raw=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));const blob=new Blob([raw]);let bitmap;try{bitmap=await createImageBitmap(blob)}catch{throw Error('Geçerli JPG, PNG veya WebP kapak seç.');}
        if(bitmap.width*bitmap.height>40000000){bitmap.close();throw Error('Kapak çözünürlüğü çok yüksek.');}
        const scale=Math.min(1,1200/bitmap.width,1600/bitmap.height),canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const image=canvas.toDataURL('image/webp',.86);type=image.slice(5,image.indexOf(';'));ext=type==='image/webp'?'webp':'png';base64=image.split(',')[1];
      }else if(data.kind==='video'){if(size>90*1024*1024||atob(base64.slice(0,32)).slice(4,8)!=='ftyp')throw Error('90 MB altında MP4 dosyası seç.');type='video/mp4';ext='mp4';}else throw Error('Dosya türü geçersiz.');
      const relative='uploads/'+key+'.'+ext;await media('put',key,{base64,type});persist({...draft,uploads:{...draft.uploads,[relative]:key}});const blob=await (await fetch('data:'+type+';base64,'+base64)).blob();urls.set(relative,URL.createObjectURL(blob));return {path:relative};
    }
    if(route==='/api/reload'){persist(await remote());status={phase:'idle'};return {ok:true};}
    if(route==='/api/publish'){if(!draft.dirty)throw Error('Yayınlanacak değişiklik yok.');void publish(structuredClone(draft));return {ok:true};}
    throw Error('İşlem bulunamadı.');
  };
  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelector('#connect-form').onsubmit=async e=>{e.preventDefault();const button=document.querySelector('#connect'),field=document.querySelector('#access-key'),note=document.querySelector('#connect-error');button.disabled=true;note.textContent='GitHub hesabı doğrulanıyor…';token=field.value.trim();
      try{const user=await api('user');if(user.login.toLowerCase()!==OWNER)throw Error('Bu panel yalnızca emirhanas2 hesabının portfolyosunu yönetir.');const live=await remote();let saved;try{saved=JSON.parse(localStorage.getItem(STORE))}catch{}
        draft=saved?.rows && (saved.dirty || saved.pendingCommit || saved.base===live.base)?saved:live;validate(draft.rows);
        if(draft.pendingCommit&&live.base===draft.pendingCommit){draft={...live,publishStatus:{phase:'building',sha:live.base,message:'Kaydedilen yayın kontrol ediliyor…'}};}
        status=draft.publishStatus||{phase:'idle'};if(status.phase==='uploading')status={phase:'error',message:'Önceki yükleme yarım kalmış. Taslağın duruyor; yeniden yayınlayabilirsin.'};persist(draft);await preload();field.value='';document.querySelector('#login').hidden=true;document.querySelector('main').inert=false;document.querySelector('header').inert=false;document.querySelector('#logout').hidden=false;unlock();
      }catch(err){token='';note.textContent=err.message;}finally{button.disabled=false}
    };
    document.querySelector('#logout').onclick=()=>{if(busy&&!confirm('Dosyalar yükleniyor. Çıkarsan yükleme yarım kalabilir. Çıkılsın mı?'))return;token='';location.reload();};
  });
  window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue='';}});
})();
