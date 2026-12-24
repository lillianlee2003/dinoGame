// Public catalogue. Private field notes stay in IndexedDB on this device.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const cabinet = $('museum'), room = $('classroom'), popup = $('specimen-window');
const opener = document.documentElement;
const en = () => opener.lang.startsWith('en');
const t = (zh,eng) => en() ? eng : zh;
const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const title = x => en() && !x.mine ? x.english : x.name;
const stageNames = () => [t('野外採集','In the field'),t('清理過程','Preparation'),t('上架展示','On display')];
const address = id => 'https://lillianlee2003.github.io/dinoGame/古海膽圖冊.html#'+id;
const records = [
 ['WSJE083',17,'光棘北紫海膽','Mesocentrotus nudus','高雄大崗山','Dagangshan, Kaohsiung','70 mm',
 '從上方看，找出由中央向外延伸的五個步帶。再從側面觀察殼的高度。','Trace the five ambulacra from the center outwards. Compare the profile of the test in the side view.',
 '怎麼區分步帶和間步帶？','How do the ambulacra differ from the interambulacra?',
 '沿著成對的小孔找一找。管足從步帶孔伸出，相鄰步帶之間的區域就是間步帶。','Follow the pairs of pores where the tube feet emerged. The areas between the ambulacra are the interambulacra.'],
 ['WSJE061',43,'心形布萊恩海膽','Breynia cordata','苗栗龍港','Longgang, Miaoli','89 mm',
 '比較兩面的輪廓，找找心形前端的凹口。','Compare the two views and look for a notch at the front of the heart-shaped test.',
 '怎麼從外形辨認對稱軸？','Where is the axis of symmetry?',
 '試著從前端凹口畫一條線到後端，再觀察兩側的瓣帶如何相互對應。','Draw a line from the anterior notch to the rear and compare the petals on either side.'],
 ['WSJE085',53,'中華釜海膽','Faorina chinensis','臺南玉井','Yujing, Tainan','',
 '標本仍與母岩相連。從兩個角度看，留意化石與岩石交界的紋理。','The fossil is still attached to its rock matrix. Trace the boundary in both views.',
 '哪些地方是化石，哪些是母岩？','Where does the fossil end and the matrix begin?',
 '先找有規律的放射狀構造，再與周圍顆粒和紋理比較。清理前記錄這條界線，有助於保留細節。','Look for a regular radial pattern and compare it with the surrounding grains. Documenting the boundary before preparation helps preserve detail.'],
 ['WSJE048',58,'凹裂星海膽','Schizaster lacunosus','嘉義牛埔','Niupu, Chiayi','57 mm',
 '從兩個角度觀察深凹的溝，分辨原有構造與破裂面。','Study the deep groove from two angles and distinguish it from fractures.',
 '如何判斷一道凹痕是不是裂縫？','How could you tell a groove from a crack?',
 '比較凹痕的位置和方向，留意兩側是否有相應的構造。只看陰影或單一角度，很容易誤判。','Compare the position and direction of the groove and look for matching features on both sides. A shadow in a single view can be misleading.'],
 ['WSJE071',67,'日本盾海膽','Clypeaster japonicus','高雄大岡山','Dagangshan, Kaohsiung','',
 '仔細看反口面的花瓣紋，再把殼緣和側面輪廓連起來看。','Look for the petal pattern on the aboral surface and compare the margin with the side view.',
 '為什麼同一件標本要從不同角度拍照？','Why photograph the same specimen from several angles?',
 '俯視能顯示花瓣的排列，側視能顯示殼高和邊緣厚度。比例尺讓我們可以比較大小。','The top view shows the arrangement of the petals. The side view reveals the height and thickness of the margin. Scale bars let us compare sizes.']
].map(([id,page,name,english,place,where,size,desc,detail,q,ask,a,answer])=>({
 id,page,name,english,place,where,size,desc,detail,q,ask,a,answer,kind:'fossil',photos:[{stage:2,src:'figures/fig_p'+String(page).padStart(3,'0')+'.jpg'}]
}));
records.push({id:'GEODIL686',kind:'mineral',name:'方解石晶簇',english:'Calcite crystals',place:'北達科他大學礦物典藏 #4000',where:'University of North Dakota Mineralogy Collection #4000',size:'≈ 90 mm',
 desc:'礦物對照標本。左側可見具有平坦端面的釘頭狀方解石。',detail:'Reference specimen. Look for the flat termination of the nailhead calcite crystal on the left.',
 q:'方解石晶體和海膽殼有什麼關係？',ask:'What links a calcite crystal to a sea urchin test?',
 a:'活海膽的骨板主要由高鎂方解石構成。這件晶簇展示方解石的晶形，與海膽排列成行的骨板不同。',answer:'The plates of a living sea urchin are made mainly of high-magnesium calcite. Compare the crystal faces here with the rows of plates on the fossils.',
 source:'https://commons.wikimedia.org/wiki/File:Calcite_(GeoDIL_number_-_686).jpg',photos:[{stage:2,src:'assets/museum/calcite.jpg'}]});

let mine=[], filter='all', active=null, lastSelectedId='', study=records[0], stage=0, restoreFocus=null, restoreScrollY=null, dbFail=false, editor=false, busy=false;
const all=()=>[...mine,...records];
const category=r=>r.kind==='fossil'?t('化石','Fossil'):t('礦物','Mineral');
const where=r=>en() && !r.mine?r.where:r.place;
const chapter=(zh,eng)=>'<div class="label-mono">'+t(zh,eng)+'</div>';
const ico=(k)=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+({share:'M12 16V3m-5 5 5-5 5 5M4 13v8h16v-8',plus:'M12 4v16M4 12h16',video:'M3 5h12v14H3zM15 10l6-4v12l-6-4',next:'M4 12h16m-6-6 6 6-6 6',expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',close:'M5 5l14 14M5 19 19 5'}[k])+'"/></svg>';

function persistMuseumState(){
 try{
  if(window.SITE_STATE_V062?.save){
   window.SITE_STATE_V062.save({museumFilter:filter, museumActiveId:lastSelectedId});
  }
 }catch{}
}
function restoreMuseumState(){
 try{
  const saved = window.SITE_STATE_V062?.load?.();
  if(!saved) return;
  if(['all','fossil','mineral','mine'].includes(saved.museumFilter)) filter = saved.museumFilter;
  if(typeof saved.museumActiveId === 'string') lastSelectedId = saved.museumActiveId;
 }catch{}
}
function leaderSvg(flipped){
 // Clean horizontal leader line connecting the specimen frame edge directly to its clickable name
 const dotX = flipped ? 46 : 8;
 const endX = flipped ? 2 : 52;
 return '<svg class="exhibit-leader" viewBox="0 0 54 36" aria-hidden="true" focusable="false">'+
  '<line x1="'+dotX+'" y1="18" x2="'+endX+'" y2="18"/>'+
  '<circle class="dot-outer" cx="'+dotX+'" cy="18" r="5.5"/>'+
  '<circle class="dot-inner" cx="'+dotX+'" cy="18" r="2.4"/>'+
  '</svg>';
}

function cabinetView(){
 const items=all().filter(x=>filter==='all'||(filter==='mine'?x.mine:x.kind===filter));
 cabinet.innerHTML =
  '<div class="case-head">'+
   '<div class="case-head-brand">'+
    '<span class="case-head-kicker">'+t('WSJE FOSSIL HALL · SPECIMEN CABINET','WSJE FOSSIL HALL · SPECIMEN CABINET')+'</span>'+
    '<div class="case-brand-lockup">'+
     '<img src="assets/museum/logo.png" width="144" height="60" alt="玩石家">'+
     '<h2>'+t('博石舘','Fossil Hall')+'</h2>'+
    '</div>'+
    '<p class="case-head-sub">'+t('化石與礦物展示櫃','Fossil and mineral cabinet')+'</p>'+
   '</div>'+
   '<button class="museum-btn gold" id="record-new">'+ico('plus')+t('製作標本卡','Make a specimen card')+'</button>'+
  '</div>'+
  '<div class="case-filter" role="group" aria-label="'+t('展品分類','Filter exhibits')+'">'+
   [['all',t('全部','All')],['fossil',t('化石','Fossils')],['mineral',t('礦物','Minerals')],['mine',t('我的標本','My specimens')]].map(([k,n])=>'<button type="button" data-case-filter="'+k+'" aria-pressed="'+(filter===k)+'">'+n+'</button>').join('')+
  '</div>'+
  '<div class="exhibit-plate">'+
   '<p class="exhibit-guide">'+t('沿著標註引線點選標本名稱（或照片），即可開啟詳細解說視窗','Follow any leader line and select the specimen name (or photo) to read its details')+'</p>'+
   (items.length
    ? '<div class="exhibit-showcase">'+items.map((r,idx)=>{
       const isFlipped = idx % 2 === 1;
       const isActive = r.id === lastSelectedId;
       const refText = (r.mine?t('僅本機','Local')+' · ':r.source?t('對照','Reference')+' · ':'')+(r.code||r.id);
       return '<div class="exhibit-row'+(isFlipped?' is-flipped':'')+(isActive?' is-active':'')+'" data-row-id="'+esc(r.id)+'">'+
        '<button type="button" class="exhibit-photo-trigger" data-id="'+esc(r.id)+'" aria-label="'+esc(title(r)+' · '+refText)+'">'+
         '<img src="'+r.photos.at(-1).src+'" alt="'+esc(title(r))+'" loading="lazy" decoding="async">'+
        '</button>'+
        leaderSvg(isFlipped)+
        '<button type="button" class="exhibit-callout" data-id="'+esc(r.id)+'">'+
         '<span class="exhibit-ref">'+esc(refText)+'</span>'+
         '<strong>'+esc(title(r))+'</strong>'+
         '<span class="exhibit-meta">'+esc(where(r)||category(r))+'</span>'+
        '</button>'+
       '</div>';
      }).join('')+'</div>'
    : '<p class="case-empty">'+t('按「製作標本卡」，加入採集、清理或上架照片。標本卡只保存在目前瀏覽器，可以下載或分享。','Use “Make a specimen card” to add field, preparation or display photos. Cards stay in this browser until you share a copy.')+'</p>')+
   '<div class="case-footer"><span>'+t('化石圖版出自《黃大一博士捐贈海膽化石圖冊》。方解石為另列的教學對照標本。','Fossil plates from the atlas of specimens donated by Dr. Huang. The calcite is a separate teaching specimen.')+'</span><span style="display:flex;gap:1rem;flex-wrap:wrap"><a href="#student-showcase">'+t('學員作品展','Student Showcase')+' →</a><a href="#classroom">'+t('前往遠端教室','Go to class')+' →</a></span></div>'+
  '</div>';
}

function lesson(){
 const memo = $('meet-input')?.value||'';
 room.innerHTML='<div class="chapter-head"><div>'+chapter('LIVE OBSERVATION · ONLINE CLASSROOM','LIVE OBSERVATION · ONLINE CLASSROOM')+'<h2 class="chapter-title">'+t('遠端教室','Online classroom')+'</h2></div></div>'+
 '<div class="class-split"><div class="case-study"><label for="study-pick">'+t('一起觀察','Explore together')+'</label><select id="study-pick">'+records.map(r=>'<option value="'+r.id+'" '+(r===study?'selected':'')+'>'+esc(title(r))+' · '+r.id+'</option>').join('')+'</select>'+
 '<div id="study-detail"></div></div><div class="meet-panel"><h3>'+ico('video')+'Google Meet</h3><p>'+t('輸入老師提供的會議代碼或邀請連結。教室會在新視窗開啟，方便一邊看標本、一邊提問。','Enter the code or invitation link from your teacher. Meet opens separately so you can keep the specimen in view.')+'</p>'+
 '<form id="meet-form" action="https://meet.google.com/" method="get" rel="noopener noreferrer" target="_blank" novalidate><label for="meet-input">'+t('會議代碼或連結','Meeting code or link')+'</label><input id="meet-input" type="text" placeholder="abc-defg-hij" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="512" aria-describedby="meet-error"><p id="meet-error" role="alert"></p>'+
 '<button class="museum-btn dark" type="submit">'+ico('video')+t('加入 Google Meet','Join Google Meet')+'</button></form>'+
 '<p class="meet-safe">'+t('本站不儲存會議代碼。是否能加入由主持人決定。','This site does not save codes. Your host controls admission.')+'</p>'+
 '<details><summary>'+t('老師開課與分享教材','For teachers')+'</summary><p>'+t('在 Google Meet 選「發起新會議」，將邀請連結私下傳給學員。選好標本後，複製觀察題連結貼到課堂聊天室。','Start a new meeting in Google Meet and invite students privately. Choose a specimen and post its observation link in the meeting chat.')+'</p><a class="museum-btn" href="https://meet.google.com/" rel="noopener noreferrer" target="_blank">'+t('開啟 Google Meet ↗','Open Google Meet ↗')+'</a></details></div></div>';
 $('meet-input').value=memo;
 $('study-pick').onchange=e=>{study=records.find(x=>x.id===e.target.value);studyView();if(location.hash.startsWith('#classroom/'))history.replaceState(null,'','#classroom/'+study.id)};
 $('meet-input').oninput=()=>{$('meet-error').textContent='';$('meet-input').removeAttribute('aria-invalid')};
 $('meet-form').onsubmit=e=>{
   const field=$('meet-input');
   let code=field.value.trim().toLowerCase();
   if (/^(?:https:\/\/)?meet\.google\.com\//.test(code)){
     try{
       const u=new URL(code.startsWith('https://')?code:'https://'+code);
       code=u.origin==='https://meet.google.com'&&!u.username&&!u.password?u.pathname.slice(1).replace(/\/$/,''):'';
     }catch{code=''}
   }
   const good=/^([a-z]{3})-([a-z]{4})-([a-z]{3})$/.exec(code)||/^([a-z]{3})([a-z]{4})([a-z]{3})$/.exec(code);
   if(!good){e.preventDefault();field.setAttribute('aria-invalid','true');$('meet-error').textContent=t('請輸入 10 個英文字母的會議代碼，或 meet.google.com 的會議連結。','Enter a 10-letter meeting code or a meet.google.com meeting link.');field.focus();return}
   e.currentTarget.action='https://meet.google.com/'+good.slice(1).join('-');
   $('meet-error').textContent='';
 };
 studyView();
}
function studyView(){
 $('study-detail').innerHTML='<button type="button" class="study-photo" aria-label="'+t('放大標本','Enlarge specimen')+'"><img alt="'+esc(title(study))+'" loading="lazy" src="'+study.photos[0].src+'">'+ico('expand')+'</button><h3>'+esc(t(study.q,study.ask))+'</h3><details><summary>'+t('看觀察提示','Reveal a hint')+'</summary><p>'+esc(t(study.a,study.answer))+'</p></details><button id="copy-lesson" class="museum-btn">'+ico('share')+t('複製觀察題連結','Copy lesson link')+'</button><div role="status" id="lesson-feedback"></div>';
 room.querySelector('.study-photo').onclick=e=>openItem(study,e.currentTarget);
 $('copy-lesson').onclick=()=>copy(address('classroom/'+study.id),$('lesson-feedback'));
}
async function copy(link,box){
 try {await navigator.clipboard.writeText(link);box.textContent=t('連結已複製','Link copied');}
 catch{const input=document.createElement('input');input.readOnly=true;input.value=link;input.setAttribute('aria-label',t('請複製這個連結','Copy this link'));box.replaceChildren(input);input.select()}
}
function show(titleText,html,from){
 restoreFocus=from||restoreFocus;
 if(!popup.open) restoreScrollY=window.scrollY;
 popup.innerHTML='<div class="case-top"><h2 id="case-title">'+esc(titleText)+'</h2><button type="button" id="case-close" aria-label="'+t('關閉解說並回到展示櫃','Close and return to cabinet')+'">'+ico('close')+'<span>'+t('關閉','Close')+'</span></button></div>'+html;
 $('case-close').onclick=()=>popup.close();
 if(!popup.open)popup.showModal();
 popup.scrollTop=0;
}
function openItem(r,from){
 active=r;lastSelectedId=r.id;stage=r.photos.length-1;editor=false;
 persistMuseumState();
 cabinet.querySelectorAll('.exhibit-row').forEach(row=>row.classList.toggle('is-active',row.dataset.rowId===r.id));
 const meta=[[t('編號','Number'),r.code||r.id],[t('分類','Type'),category(r)],[r.source?t('典藏','Collection'):t('產地','Locality'),where(r)],[r.source?t('標本寬','Width'):t('尺寸','Size'),r.size],[t('典藏','Collection'),r.collection],[t('採集日期','Collected'),r.date]];
 show(title(r),'<div class="case-body"><div><div id="photo-wrap" tabindex="0"><img id="case-plate" src="'+r.photos[stage].src+'" alt="'+esc(title(r))+'"></div><div class="case-actions" id="case-tools"><button type="button" class="museum-btn" id="case-zoom">'+ico('expand')+t('放大原圖','Enlarge')+'</button>'+
 (r.mine?r.photos.map((x,i)=>'<button type="button" data-stage="'+i+'" class="museum-btn" aria-pressed="'+(i===stage)+'">'+stageNames()[x.stage]+'</button>').join(''):'')+'</div></div><div>'+
 (!en()&&r.english?'<i>'+esc(r.english)+'</i>':'')+'<dl>'+meta.filter(x=>x[1]).map(x=>'<dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd>').join('')+'</dl><p class="case-note">'+esc(en()&&!r.mine?r.detail:r.desc)+'</p>'+
 (r.page?'<small>'+t('圖冊內頁第 '+(r.page-15)+' 頁 · 電子書第 '+r.page+' 頁','Atlas p. '+(r.page-15)+' · E-book page '+r.page)+'</small>':r.source?'<a href="'+r.source+'" target="_blank" rel="noopener noreferrer">Darla Sondrol · GeoDIL 686 · CC0 ↗</a>':'')+
 '<div class="case-actions"><button type="button" id="send-card" class="museum-btn dark">'+ico('share')+(r.mine?t('分享標本卡','Share card'):t('分享展品','Share exhibit'))+'</button>'+
 (r.mine?'<button type="button" class="museum-btn" id="export-card">'+t('下載標本卡','Download card')+'</button><button type="button" class="museum-btn" id="edit-card">'+t('編輯','Edit')+'</button>':'<button type="button" class="museum-btn" id="lesson-go">'+t('帶到教室','Discuss in class')+'</button>')+'</div><div role="status" id="send-feedback"></div></div></div>',from);
 const zoom=()=>{let large=$('photo-wrap').classList.toggle('large');$('case-zoom').innerHTML=ico('expand')+(large?t('還原尺寸','Fit image'):t('放大原圖','Enlarge'));$('photo-wrap').scrollTo(0,0)};
 $('case-zoom').onclick=zoom;$('case-plate').onclick=zoom;
 popup.querySelectorAll('[data-stage]').forEach(btn=>btn.onclick=()=>{stage=Number(btn.dataset.stage);$('case-plate').src=r.photos[stage].src;popup.querySelectorAll('[data-stage]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));$('photo-wrap').scrollTo(0,0)});
 if(!r.mine){
  $('lesson-go').onclick=()=>{study=r;restoreScrollY=null;popup.close();$('study-pick').value=study.id;studyView();location.hash='classroom/'+r.id;room.scrollIntoView()};
  $('send-card').onclick=async()=>{const url=address('museum/'+r.id);if(navigator.share)try{await navigator.share({title:title(r),url});return}catch(e){if(e.name==='AbortError')return}await copy(url,$('send-feedback'))};
 }else{
  $('export-card').onclick=()=>saveFile(r);
  $('send-card').onclick=async()=>{const file=cardFile(r);if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file],title:r.name});return}catch(e){if(e.name==='AbortError')return}saveFile(r);$('send-feedback').textContent=t('已下載標本卡，可直接傳給朋友。','Card downloaded. Send the file to a friend.')};
  $('edit-card').onclick=()=>edit(r);
 }
}

function storage(action,value){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('wsje-specimens',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('cards',{keyPath:'id'});
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
    const db=req.result,tx=db.transaction('cards',action==='getAll'?'readonly':'readwrite');
    const store=tx.objectStore('cards'),op=action==='getAll'?store.getAll():store[action](value);
    tx.oncomplete=()=>{db.close();resolve(op.result)};
    tx.onabort=()=>{db.close();reject(tx.error)};
  };
 });
}
async function photo(file){
 if(file.size>18*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error(t('請選擇 18 MB 以下的 JPG、PNG 或 WebP 照片。','Choose a JPG, PNG or WebP image up to 18 MB.'));
 const url=URL.createObjectURL(file),im=new Image();im.src=url;
 try{
  await im.decode();
  const scale=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.94);
 }finally{URL.revokeObjectURL(url)}
}
function cardFile(r){
 const html='<!doctype html><html lang="'+(en()?'en':'zh-Hant')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'"><title>'+esc(r.name)+'</title><style>body{margin:4vw auto;max-width:920px;padding:4vw;background:#F0E5CF;color:#25291E;font:18px/1.65 system-ui;overflow-wrap:anywhere}img{display:block;width:100%;max-height:92vh;object-fit:contain;background:white}h1{font:600 2em Georgia,serif}h2{font-size:1.1em;border-top:1px solid #C49758;padding-top:1em}p{white-space:pre-line}</style><small>'+t('玩石家博石舘　／　個人觀察紀錄','WSJE Fossil Hall · Personal field notes')+'</small><h1>'+esc(r.name)+'</h1><p>'+[category(r),r.code, r.place,r.date,r.size,r.collection].filter(Boolean).map(esc).join(' · ')+'</p><p>'+esc(r.desc)+'</p>'+r.photos.map(x=>'<h2>'+stageNames()[x.stage]+'</h2><img alt="'+stageNames()[x.stage]+'" src="'+x.src+'">').join('')+'</html>';
 return new File([html],r.name.replace(/[\\/:*?"<>|]/g,'-').slice(0,50)+'_WSJE.html',{type:'text/html'});
}
function saveFile(r){
 const file=cardFile(r),a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),45000)
}
function edit(r,from){
 editor=true;
 const field=(name,caption,limit=64)=>'<label>'+caption+'<input maxlength="'+limit+'" name="'+name+'" value="'+esc(r?.[name])+'" '+(name==='name'?'required':'')+'></label>';
 show(t('製作標本卡','Make a specimen card'),'<form id="card-form"><p>'+t('只保存在這個瀏覽器。至少加入一張照片，下載的卡片可離線分享。請保留原始照片，分享前確認產地資訊。','Saved only in this browser. Add at least one photo and download a card to share offline. Keep the originals and check location details before sharing.')+'</p><div class="form-fields">'+field('name',t('標本名稱（必填）','Specimen name (required)'))+'<label>'+t('分類','Type')+'<select name="kind"><option value="fossil">'+t('化石','Fossil')+'</option><option value="mineral" '+(r?.kind==='mineral'?'selected':'')+'>'+t('礦物','Mineral')+'</option></select></label>'+
 field('code',t('標本編號','Specimen number'),32)+field('place',t('產地','Locality'))+field('collection',t('典藏','Collection'))+field('size',t('尺寸（含單位）','Size with units'))+
 '<label>'+t('採集日期','Date collected')+'<input type="date" name="date" value="'+esc(r?.date)+'"></label></div><label>'+t('觀察筆記','Observation notes')+'<textarea name="desc" rows="3" maxlength="1400">'+esc(r?.desc)+'</textarea></label><div class="field-photos">'+stageNames().map((s,i)=>'<label>'+s+'<img id="preview-'+i+'" alt="" '+(r?.photos.find(v=>v.stage===i)?'src="'+r.photos.find(v=>v.stage===i).src+'"':'hidden')+'><input type="file" name="shot'+i+'" accept="image/jpeg,image/png,image/webp"></label>').join('')+'</div>'+
 '<div class="case-actions"><button class="museum-btn dark" type="submit">'+t('儲存並預覽','Save and preview')+'</button>'+(r?'<button class="museum-btn" id="erase-card" type="button">'+t('從這台裝置移除','Remove from device')+'</button>':'')+'</div><p role="alert" id="card-error"></p></form>',from);
 const form=$('card-form');
 const urls=[];
 for(const input of form.querySelectorAll('input[type=file]'))input.onchange=()=>{
  const i=Number(input.name.slice(-1)),image=$('preview-'+i),file=input.files[0];
  if(file){const link=URL.createObjectURL(file);urls.push(link);image.src=link;image.hidden=false}
  else{const src=r?.photos.find(x=>x.stage===i)?.src;image.hidden=!src;if(src)image.src=src;else image.removeAttribute('src')}
 };
 popup.addEventListener('close',()=>urls.forEach(u=>URL.revokeObjectURL(u)),{once:true});
 if(r)$('erase-card').onclick=async()=>{
  if(busy||!confirm(t('移除這張本機標本卡？請先確認已下載備份。','Remove this local card? Make sure you have a backup.')))return;
  try{await storage('delete',r.id);mine=mine.filter(x=>x.id!==r.id);cabinetView();popup.close()}catch{$('card-error').textContent=t('無法移除，請再試。','Could not remove the card.')}
 };
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const values=new FormData(form),row={mine:true,id:r?.id||'local-'+(crypto.randomUUID?.()||crypto.getRandomValues(new Uint32Array(4)).join('-')),photos:[],updated:Date.now()};
  for(const k of ['name','kind','code','place','collection','date','size','desc'])row[k]=values.get(k).trim();
  const fail=$('card-error');fail.textContent='';
  if(!row.name){fail.textContent=t('請填寫標本名稱。','Enter a specimen name.');return}
  busy=true;form.querySelector('[type=submit]').disabled=true;$('case-close').disabled=true;
  try{
   for(let i=0;i<3;i++){
    const file=values.get('shot'+i),src=file.size?await photo(file):r?.photos.find(x=>x.stage===i)?.src;
    if(src)row.photos.push({stage:i,src});
   }
   if(!row.photos.length){fail.textContent=t('請至少選擇一張照片。','Please select a photo.');return}
   try{await storage('put',row);dbFail=false}catch{dbFail=true}
   mine=[row,...mine.filter(x=>x.id!==row.id)];filter='mine';persistMuseumState();cabinetView();openItem(row,$('record-new'));
   if(dbFail)$('send-feedback').textContent=t('瀏覽器無法永久儲存，請立即下載標本卡。','Storage unavailable. Download the card before leaving.');
  }catch(err){fail.textContent=err.message||t('請確認照片格式。','Check the image format.')}
  finally{busy=false;form.querySelector('[type=submit]').disabled=false;$('case-close').disabled=false}
 };
}
popup.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
popup.addEventListener('close',()=>{
 active=null;editor=false;
 if(location.hash.startsWith('#museum/'))history.replaceState(null,'','#museum');
 const savedY = restoreScrollY;
 restoreScrollY = null;
 if(savedY !== null && Number.isFinite(savedY)) window.scrollTo({top:savedY,behavior:'instant'});
 if(restoreFocus?.isConnected)restoreFocus.focus({preventScroll:true});
 else $('record-new')?.focus({preventScroll:true});
 popup.replaceChildren();
});
cabinet.onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 if(btn.dataset.caseFilter){
  filter=btn.dataset.caseFilter;
  persistMuseumState();
  cabinetView();
  cabinet.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 }
 else if(btn.dataset.id){
  const item = all().find(r=>r.id===btn.dataset.id);
  if(item) openItem(item,btn);
 }
 else if(btn.id==='record-new')edit(null,btn);
};
function route(){
 const [part,key]=location.hash.slice(1).split('/');
 const r=records.find(x=>x.id===key);
 if(!r)return;
 if(part==='museum'){cabinet.scrollIntoView();openItem(r,cabinet.querySelector('[data-id="'+r.id+'"]'))}
 if(part==='classroom'){study=r;$('study-pick').value=r.id;studyView();room.scrollIntoView()}
}
function render(){
 const mNav = $('museum-nav');
 if(mNav) mNav.textContent = t('博石舘','Fossil Hall');
 const mLink = mNav?.closest('a');
 if(mLink) mLink.setAttribute('aria-label', t('玩石家博石舘','WSJE Fossil Hall'));
 const cNav = $('classroom-nav');
 if(cNav) cNav.textContent = t('遠端教室','Live class');
 cabinetView();lesson();
 if(popup.open&&active&&!editor)openItem(active);
}
document.addEventListener('DOMContentLoaded',()=>{
 restoreMuseumState();
 render();route();
 new MutationObserver(render).observe(opener,{attributes:true,attributeFilter:['lang']});
 window.addEventListener('hashchange',route);
 storage('getAll').then(list=>{
  mine=list.filter(x=>x.mine===true&&/^local-[\da-f-]+$/.test(x.id)&&x.photos?.length&&x.photos.every(p=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.src))).sort((a,b)=>b.updated-a.updated);
  if(mine.length)cabinetView();
 }).catch(()=>{dbFail=true});
});
})();
