const $=s=>document.querySelector(s);let state,editing,working=false,previewURL;
const norm=s=>s.toLocaleLowerCase('tr');
function message(text){$('#message').textContent=text;}
async function request(url,data){return window.panelRequest(url,data);}
function assetUrl(relative){return window.panelAssetURL(relative);}
function controls(){const pending=['uploading','building'].includes(state.status?.phase);$('#new').disabled=working||pending;$('#publish').disabled=working||pending||!state.dirty;$('#reload').disabled=working||pending;$('#backup').disabled=working;$('#summary').textContent=`${state.rows.length} video · ${state.dirty?'Yayınlanmamış değişiklikler var':'Kaydedilen liste'}`;$('#publish-note').textContent=pending?state.status.message:'Taslaklar bu tarayıcıda saklanır. Yayınladığında herkes görür.';}
function render(){controls();const q=norm($('#search').value),category=$('#filter').value;const list=$('#list');list.replaceChildren();let count=0;
  for(const row of state.rows){if(category&&row.category!==category||!norm(row.title+' '+row.label).includes(q))continue;count++;
    const card=document.createElement('article');card.className='card';const img=document.createElement('img');img.src=assetUrl(row.poster);img.alt=row.title;img.loading='lazy';
    const copy=document.createElement('div');copy.className='card-body';const tag=document.createElement('span');tag.className='card-tag';tag.textContent=state.categories[row.category]+(row.featured?' · ÖNE ÇIKAN':'');
    const h=document.createElement('h3');h.textContent=row.title;const desc=document.createElement('p');desc.textContent=row.detail||'Video';
    const actions=document.createElement('div');actions.className='card-actions';const edit=document.createElement('button');edit.textContent='Düzenle';edit.disabled=working||['uploading','building'].includes(state.status?.phase);edit.onclick=()=>openEditor(row);
    const remove=document.createElement('button');remove.textContent='Kaldır';remove.className='remove';remove.disabled=edit.disabled;remove.onclick=async()=>{if(!confirm(`“${row.title}” sitedeki listeden kaldırılsın mı? Asıl video dosyan silinmez. Yayınla düğmesine basınca siteye yansır.`))return;working=true;render();try{await saveRows(state.rows.filter(x=>x.id!==row.id));message('Video taslaktan kaldırıldı. Hazır olduğunda yayınlayabilirsin.');}catch(e){message(e.message)}finally{working=false;render()}};
    actions.append(edit,remove);copy.append(tag,h,desc,actions);card.append(img,copy);list.append(card);
  }$('#count').textContent=`${count} video`;$('#empty').hidden=count>0;
}
async function saveRows(rows){const result=await request('/api/save',{rows,revision:state.revision});state.rows=rows;state.revision=result.revision;state.dirty=true;}
function sourceFields(){$('#drive-fields').hidden=$('#source').value!=='drive';$('#upload-fields').hidden=$('#source').value!=='upload';$('#drive').required=$('#source').value==='drive';}
function coverPreview(url){$('#cover-preview').replaceChildren();if(url){const img=document.createElement('img');img.src=url;img.alt='Seçilen kapak';$('#cover-preview').append(img)}else $('#cover-preview').textContent='Kapak önizlemesi';}
function openEditor(row){editing=row?structuredClone(row):null;$('#form').reset();$('#form-error').textContent='';$('#file-status').textContent='';$('#editor-title').textContent=row?'Videoyu düzenle':'Yeni video';$('#title').value=row?.title||'';$('#category').value=row?.category||'sinematik';$('#detail').value=row?.detail||'';$('#description').value=row?.description||'';$('#landscape').checked=!!row?.landscape;$('#featured').checked=!!row?.featured;$('#source option[value=existing]').hidden=!row?.localVideo;$('#source').value=row?.localVideo?'existing':'drive';$('#drive').value=row?.driveId?`https://drive.google.com/file/d/${row.driveId}/view`:'';sourceFields();coverPreview(row?.poster?assetUrl(row.poster):'');$('#editor').showModal();$('#title').focus();}
$('#source').onchange=sourceFields;$('#new').onclick=()=>openEditor();$('#close').onclick=()=>{if(!working)$('#editor').close()};$('#editor').addEventListener('cancel',e=>{if(working)e.preventDefault()});
$('#cover-file').onchange=()=>{if(previewURL)URL.revokeObjectURL(previewURL);const file=$('#cover-file').files[0];if(file){previewURL=URL.createObjectURL(file);coverPreview(previewURL)}};
function base64(file){return new Promise((resolve,reject)=>{const r=new FileReader;r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=()=>reject(Error('Dosya okunamadı.'));r.readAsDataURL(file)})}
async function upload(file,kind){$('#file-status').textContent=kind==='cover'?'Kapak hazırlanıyor…':'Video yükleniyor…';const result=await request('/api/upload',{kind,base64:await base64(file)});state.uploads[result.path]=result.path.split('/').pop();return result.path;}
function parseDrive(value){let url;try{url=new URL(value)}catch{throw Error('Geçerli bir Drive paylaşım bağlantısı gir.')}if(url.hostname!=='drive.google.com'||url.protocol!=='https:')throw Error('Google Drive paylaşım bağlantısı kullan.');const id=url.pathname.match(/\/file\/d\/([\w-]+)/)?.[1]||url.searchParams.get('id');if(!id||!/^[\w-]{20,100}$/.test(id))throw Error('Video bağlantısı geçersiz.');return id;}
$('#form').onsubmit=async e=>{e.preventDefault();if(working)return;$('#form-error').textContent='';working=true;$('#save').disabled=true;$('#close').disabled=true;controls();
  try{
    const dateParts = new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts();
    const parts = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]));
    const row=editing?structuredClone(editing):{
      id:crypto.randomUUID(),filename:'',folder:'Yönetim paneli',
      addedOn:`${parts.year}-${parts.month}-${parts.day}`
    };row.title=$('#title').value.trim();if(!row.title)throw Error('Başlık yaz.');row.category=$('#category').value;row.label=state.categories[row.category];row.detail=$('#detail').value.trim()||'Video kurgu';row.description=$('#description').value.trim();row.featured=$('#featured').checked;row.landscape=$('#landscape').checked;
    const cover=$('#cover-file').files[0],video=$('#video-file').files[0],source=$('#source').value;
    if(!cover&&!row.poster)throw Error('Bir kapak görseli seç.');if(cover&&cover.size>12*1024*1024)throw Error('Kapak en fazla 12 MB olabilir.');
    if(source==='drive'){row.driveId=parseDrive($('#drive').value.trim());delete row.localVideo;delete row.duration;row.filename='Google Drive videosu';}
    if(source==='upload'){if(!video)throw Error('MP4 video seç.');if(video.size>90*1024*1024)throw Error('Video 90 MB sınırını aşıyor. Drive bağlantısı kullan.');row.localVideo=await upload(video,'video');delete row.driveId;delete row.duration;row.filename=video.name;}
    if(cover){row.poster=await upload(cover,'cover');delete row.generatedCover;delete row.thumbnail;}
    const rows=editing?state.rows.map(x=>x.id===row.id?row:x):[row,...state.rows];await saveRows(rows);$('#editor').close();message('Taslak kaydedildi. Siteye aktarmak için “Değişiklikleri yayınla” düğmesine bas.');
  }catch(e){$('#form-error').textContent=e.message}finally{working=false;$('#save').disabled=false;$('#close').disabled=false;$('#file-status').textContent='';render()}
};
$('#search').oninput=render;$('#filter').onchange=render;
$('#backup').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state.rows,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='portfolyo-taslagi.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);message('Liste yedeği indirildi. Yüklediğin dosyalar bu tarayıcıdaki panel klasöründe korunur.');};
$('#reload').onclick=async()=>{if(state.dirty&&!confirm('Yayınlanmamış taslak değişiklikleri bırakılıp canlı liste alınsın mı? Önce taslağını yedekleyebilirsin.'))return;working=true;controls();try{await request('/api/reload',{});await load();message('Canlı liste alındı.')}catch(e){message(e.message)}finally{working=false;render()}};
$('#publish').onclick=async()=>{if(!confirm('Kaydettiğin değişiklikler herkese açık sitede yayınlansın mı?'))return;working=true;controls();try{await request('/api/publish',{});state.status={phase:'uploading',message:'Yayın başlatıldı…'};render();poll()}catch(e){message(e.message)}finally{working=false;controls()}};
async function poll(){try{state.status=await request('/api/status');message(state.status.message||'');if(['uploading','building'].includes(state.status.phase)){render();setTimeout(poll,5000)}else{if(state.status.phase==='live')await load();render()}}catch(e){message(e.message);setTimeout(poll,10000)}}
async function load(){state=await request('/api/state');for(const selector of ['#category','#filter']){const select=$(selector);select.replaceChildren();if(selector==='#filter')select.add(new Option('Tüm kategoriler',''));for(const [key,label]of Object.entries(state.categories))select.add(new Option(label,key));}render();}
load().then(()=>{if(['uploading','building'].includes(state.status?.phase))poll()}).catch(e=>message(e.message+' Sayfayı yenileyerek tekrar deneyebilirsin.'));
