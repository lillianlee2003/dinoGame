const translations43={"教材": "Materials", "古沙錢海膽・動起來": "Fossil Sand Dollars Alive", "複製英文": "Copy prompt", "依參考照拍攝化石，橫式 16:9，長度 8 秒。保持殼緣形狀和五個開孔的相對位置。向中心緩慢推近，讓整件標本留在畫面裡。採柔和側光，不加文字、額外孔洞或旁白。": "Keep the fossil in landscape view for eight seconds. Preserve the outline and all five openings. Move in slowly without cropping the fossil. Use soft side lighting and leave out text and speech.", "學生講義｜古沙錢海膽・動起來": "Fossil Sand Dollars Alive • Slides", "← 回教材首頁": "← Classroom", "← 上一頁": "← Previous", "下一頁 →": "Next →", "重設記號": "Clear marks", "工作坊圖冊選頁": "Atlas reader", "回教材首頁": "Classroom", "← 網頁講義第 6 頁": "← Slide 6", "開啟圖冊中": "Opening atlas", "完整電子書": "Full e-book", "工作坊提示詞": "Workshop prompt", "← 網頁講義第 17 頁": "← Slide 17", "把 WSJE046 拍成 8 秒橫式短片": "Film WSJE046 in eight seconds", "使用曼氏星盾海膽反口面照片。試改第三句，看看運鏡改變後，觀眾還能不能看清殼緣。": "Use the top view of Mann’s sand dollar. Change the third sentence. Can you still see the edge?", "繁體中文對照": "What to check", "交件前請與原照比對，確認沒有多出孔洞或切掉殼緣。": "Compare with the photo. Did any new holes appear? Is the edge intact?", "已複製": "Copied", "已選取，請用裝置的複製功能": "Selected. Choose Copy on your device.", "跳頁": "Select slide", "英文提示詞": "English prompt", "原書選頁": "Atlas page", "祿豐龍論文": "Lufengosaurus paper", "漫畫找錯": "Check the comic", "PMC 備援": "PMC copy", "漫畫原稿": "Comic PDF", "Flow 趣味動畫": "Flow animation", "科學線稿": "Line art film", "學生教室": "Classroom", "複製雙語提示詞": "Copy prompt", "繳交作品": "Submit your work", "圖冊網站": "Fossil atlas", "電子書": "E-book", "最新示範影片 ↗": "Latest demo on YouTube ↗", "。": "."};
(()=>{
const D=translations43,one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],setup=one('#setup'),original=setup?.value;
const walker=document.createTreeWalker(document,NodeFilter.SHOW_TEXT),entries=[],attrs=[];
while(walker.nextNode()){
 const t=walker.currentNode,v=t.data.trim();
 if(Object.hasOwn(D,v)&&!t.parentElement.closest('#links,#languages,script,style,#state'))entries.push([t,t.data,D[v]])
}
for(const a of ['alt','aria-label','title'])for(const el of all('['+a+']'))if(D[el.getAttribute(a)])attrs.push([el,a,el.getAttribute(a)])
let lang='zh';
window.workshopText=t=>lang==='en'&&Object.hasOwn(D,t)?D[t]:t;
function status(){
 if(one('#reader')){try{const app=one('#reader').contentWindow.EBOOK_APP;if(!app)return;app.setLanguage(lang);one('#state').textContent=(lang==='en'?'Atlas p. ':'圖冊選頁 P')+String(app.getState().page).padStart(2,'0')}catch{}}
}
function apply(l,clicked){
 const target=all('section,details,article,h2,p').filter(e=>e.getBoundingClientRect().top<=25&&e.getBoundingClientRect().bottom>25).pop();
 const y=target?.getBoundingClientRect().top;
 lang=l;const en=l==='en';document.documentElement.lang=en?'en':'zh-Hant';
 try{localStorage.setItem('ntu-language',l)}catch{}
 for(const [t,z,e] of entries)t.data=en?' '+e+' ':z;
 for(const [t,k,z] of attrs)t.setAttribute(k,workshopText(z));
 for(const b of all('[data-l]'))b.setAttribute('aria-pressed',String(l===b.dataset.l))
 if(setup){setup.value=en?'Read https://github.com/lillianlee2003/dinoGame/tree/ntu-kit and download only the ntu-kit ZIP. Extract to a new folder. Check Python, FFmpeg, FFprobe, Chinese fonts and speech. Explain sources before installing missing free tools. Run python movie.py --check and python movie.py on CPU. Use --sample if needed. Play the 16:9 MP4 and report PASS or errors and path. No paid tools, uploads or security changes.':original;one('#feedback').textContent=''}
 if(one('#slide'))show()
 status()
 if(target&&clicked)window.scrollBy({top:target.getBoundingClientRect().top-y,behavior:'instant'})
 if(!clicked&&location.hash&&one('#kit'))document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
if(setup)one('#clip').onclick=async()=>{setup.select();try{await navigator.clipboard.writeText(setup.value);one('#feedback').textContent=workshopText('已複製')}catch{one('#feedback').textContent=workshopText('已選取，請用裝置的複製功能')}}
one('#reader')?.addEventListener('load',status)
for(const b of all('[data-l]'))b.onclick=()=>apply(b.dataset.l,true);
try{if(localStorage.getItem('ntu-language')==='en')lang='en'}catch{}
let pref=new URLSearchParams(location.search).get('lang');if(['en','zh'].includes(pref))lang=pref;apply(lang,false)
})();
