/* LYNX STORE – visual product page editor. Opens with ?edit on the web. Needs the admin login (GitHub token). */
(function(){
const OWNER="kristiniak",REPO="lynx-store",BRANCH="main",LS="lynx_admin";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const EMBED=new URLSearchParams(location.search).has("embed")&&window.parent!==window;
// v náhľade v admine sa nedá odísť z produktu (inak by sa neuložené zmeny stratili)
if(EMBED)document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href],[data-v],.back");if(!a||a.closest("[contenteditable]"))return;e.preventDefault();e.stopPropagation()},true);
const toParent=m=>{if(EMBED)try{parent.postMessage(m,location.origin)}catch(e){}};
const token=(()=>{try{return localStorage.getItem(LS)||sessionStorage.getItem(LS)}catch(e){return null}})();
const NAMES={desc:"Popis produktu",heading:"Nadpis",text:"Text",quote:"Zvýraznený text",image:"Obrázok",imagetext:"Obrázok s textom",gallery:"Galéria",video:"YouTube video"};
const ICONS={heading:"H",text:"¶",quote:"❝",image:"🖼",imagetext:"▣",gallery:"▦",video:"▶"};

document.head.insertAdjacentHTML("beforeend",`<style>
body.editing{padding-bottom:90px}
body.embed .ed-bar b{display:none}
.ed-bar{position:fixed;left:0;right:0;bottom:0;z-index:90;background:#0d0616f2;backdrop-filter:blur(10px);border-top:2px solid var(--cyan);box-shadow:0 0 24px #22d3ff55;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px max(3vw,14px);font:600 16px Rajdhani,sans-serif}
.ed-bar b{color:var(--cyan);font-family:Orbitron,sans-serif;font-size:14px;letter-spacing:.06em}
.ed-st{color:var(--mute);margin-inline-end:auto}
.ed-st.err{color:#ff6b8b}.ed-st.ok{color:var(--cyan)}
.ed-bar button,.ed-bar a{font:700 15px Rajdhani,sans-serif;min-height:40px;padding:0 16px;border-radius:10px;border:2px solid var(--line);background:transparent;color:var(--ink);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.ed-bar .save{border-color:var(--pink);box-shadow:var(--glowP)}
.ed-bar button:disabled{opacity:.45;cursor:default}
.ed-pal{position:fixed;right:14px;top:90px;z-index:80;width:170px;background:#0d0616f2;border:2px solid var(--line);border-radius:14px;padding:10px;display:grid;gap:6px}
.ed-pal h4{margin:0 0 4px;font:700 13px Orbitron,sans-serif;color:var(--cyan)}
.ed-pal small{color:var(--mute);font-size:12px;line-height:1.3}
.ed-pi{display:flex;gap:8px;align-items:center;padding:8px 10px;border:1px dashed var(--line);border-radius:10px;cursor:grab;background:var(--bg);color:var(--ink);font:600 15px Rajdhani,sans-serif;text-align:start;width:100%}
.ed-pi:hover{border-color:var(--cyan)}
.ed-pi span{width:20px;text-align:center;color:var(--pink)}
@media(max-width:1640px){.ed-pal{top:auto;bottom:78px;right:10px;width:auto;max-width:calc(100vw - 20px);grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.ed-pal h4,.ed-pal small{grid-column:1/-1}}
.ed-canvas{min-height:120px;position:relative;outline:2px dashed #22d3ff44;outline-offset:14px;border-radius:6px}
.ed-b{position:relative;border-radius:10px;outline:1px dashed transparent;outline-offset:8px;transition:outline-color .15s}
.ed-b:hover,.ed-b:focus-within{outline-color:#22d3ff99}
.ed-chrome{position:absolute;top:-38px;left:0;display:flex;gap:4px;opacity:0;transition:.15s;z-index:3}
.ed-b:hover .ed-chrome,.ed-b:focus-within .ed-chrome{opacity:1}
.ed-chrome>*{font:700 13px Rajdhani,sans-serif;min-height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--cyan);background:#0d0616;color:var(--ink);cursor:pointer;display:inline-flex;align-items:center}
.ed-h{cursor:grab;letter-spacing:-2px;font-size:16px}
.ed-chrome select{font:700 13px Rajdhani,sans-serif;min-height:30px;border-radius:8px;border:1px solid var(--cyan);background:#0d0616;color:var(--ink)}
.ed-chrome .ed-del{border-color:#ff6b8b;color:#ff6b8b}
[contenteditable]{outline:none;cursor:text;min-height:1.2em}
[contenteditable]:focus{background:#22d3ff0d;border-radius:6px}
[contenteditable]:empty::before{content:attr(data-ph);color:#b6a3c977;font-style:italic}
.ed-noimg{display:grid;place-items:center;min-height:180px;border:2px dashed var(--line);border-radius:16px;color:var(--mute);cursor:pointer;background:#07030d;font:600 16px Rajdhani,sans-serif;width:100%}
.ed-noimg:hover{border-color:var(--cyan);color:var(--ink)}
.ed-b img[data-img]{cursor:pointer}
.ed-b img[data-img]:hover{outline:2px solid var(--cyan)}
.ed-gi{position:relative}
.ed-x{position:absolute;top:6px;right:6px;width:30px;height:30px;border-radius:50%;border:0;background:#000c;color:#fff;cursor:pointer}
.ed-url{width:100%;font:16px Rajdhani,sans-serif;padding:10px 12px;border-radius:10px;border:1px solid var(--cyan);background:var(--bg);color:var(--ink);margin-bottom:10px}
.ed-ind{position:absolute;z-index:5;background:var(--pink);box-shadow:var(--glowP);border-radius:3px;pointer-events:none}
.ed-end{margin-top:26px;padding:22px;border:2px dashed var(--line);border-radius:14px;text-align:center;color:var(--mute)}
.ed-end.over{border-color:var(--pink);color:var(--ink)}
.ed-b.dragging{opacity:.35}
.ed-rte{position:fixed;left:10px;top:10px;z-index:95;max-width:calc(100vw - 20px);box-shadow:0 0 18px #22d3ff55;display:none}
.ed-rte.on{display:flex}
@media(min-width:801px){
body.editing:not(.rte-out):not(.embed){padding-left:max(0px,calc(1660px - 100vw))}
.ed-rte{left:12px!important;top:84px!important;width:196px;max-width:196px;max-height:calc(100vh - 180px);overflow-y:auto;align-content:flex-start}
.ed-rte select{flex:1 1 100%;max-width:none}
.ed-rte .sep{width:100%;height:1px;margin:3px 0}
.ed-rte button[data-t]{flex:1 1 40%}
}
</style>`);

let pid=null,pname="",blocks=[],dirty=false,drag=null,saving=false,desc=null,descTouched=false,descBase="";
const pending=new Map(); // blob url -> File
const preview=new Map(); // nahraná cesta -> blob url (kým GitHub Pages nezverejní súbor)
const pv=u=>preview.get(u)||u;
const disp=b=>{const c={...b};if(c.src)c.src=pv(c.src);if(c.images)c.images=c.images.map(pv);return c};

function bar(){
  if($(".ed-bar"))return;
  document.body.classList.add("editing");
  document.body.insertAdjacentHTML("beforeend",`<div class="ed-bar"><b>✎ REŽIM ÚPRAV</b><span class="ed-st" id="edSt"></span>
    <button id="edUndo" disabled>Zahodiť zmeny</button><button class="save" id="edSave" disabled>Uložiť</button><button id="edExit">Ukončiť úpravy</button></div>`);
  $("#edSave").onclick=save;
  $("#edUndo").onclick=()=>{if(!dirty||!confirm("Naozaj zahodiť všetky neuložené zmeny?"))return;loadBlocks();render();setDirty(false);status("Zmeny zahodené.")};
  $("#edExit").onclick=()=>{if(dirty&&!confirm("Máš neuložené zmeny. Naozaj odísť?"))return;dirty=false;location.href=location.pathname+location.hash};
  if(EMBED){$("#edSave").hidden=true;$("#edExit").hidden=true;document.body.classList.add("embed")}
  else window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});
}
function status(t,cls=""){const s=$("#edSt");if(s){s.textContent=t;s.className="ed-st "+cls}}
function setDirty(v){dirty=v;toParent({type:"lynx-dirty",v});$("#edSave").disabled=!v||saving;$("#edUndo").disabled=!v;if(v)status("Neuložené zmeny")}

function rteBar(){
  if($(".ed-rte")||!window.LynxRTE)return;const t=LynxRTE.toolbar();
  // v admine ide lišta von z náhľadu, do prázdneho miesta vľavo
  if(EMBED){try{if(parent.lynxRteMount&&parent.lynxRteMount(t)){document.body.classList.add("rte-out");return}}catch(e){}}
  t.classList.add("ed-rte");document.body.appendChild(t);
  let el=null;
  // na PC je lišta pevne vľavo na boku (CSS); na mobile tesne nad textom, ktorý upravuješ; pri dlhom texte sa drží hore na obrazovke, kým je text vidno
  const place=()=>{if(!el||!t.classList.contains("on")||window.innerWidth>800)return;if(!document.body.contains(el)){el=document.activeElement&&document.activeElement.closest&&document.activeElement.closest("[data-rich]");if(!el)return}
    const r=el.getBoundingClientRect(),h=t.offsetHeight,w=Math.min(t.scrollWidth,window.innerWidth-20);
    let top=r.top-h-8;const minTop=window.innerWidth>800?72:8;if(top<minTop)top=Math.min(minTop,r.bottom-h);
    t.style.top=Math.max(4,top)+"px";t.style.left=Math.max(10,Math.min(r.left,window.innerWidth-w-10))+"px"};
  document.addEventListener("focusin",e=>{const a=e.target.closest("[data-rich]");if(a){el=a;t.classList.add("on");place()}else if(!e.target.closest(".ed-rte"))t.classList.remove("on")});
  window.addEventListener("scroll",place,{passive:true});window.addEventListener("resize",place);document.addEventListener("input",place);
}
function palette(show){
  let p=$(".ed-pal");
  if(!show){if(p)p.remove();return}
  if(p)return;
  document.body.insertAdjacentHTML("beforeend",`<div class="ed-pal"><h4>PRIDAŤ BLOK</h4><small>Potiahni na stránku alebo klikni. Fotku vložíš aj cez Ctrl+V.</small>${Object.keys(NAMES).filter(t=>t!=="desc").map(t=>`<button class="ed-pi" draggable="true" data-add="${t}"><span>${ICONS[t]}</span>${NAMES[t]}</button>`).join("")}</div>`);
  p=$(".ed-pal");
  p.addEventListener("dragstart",e=>{const b=e.target.closest("[data-add]");if(!b)return;drag={add:b.dataset.add};e.dataTransfer.setData("text/plain","add");e.dataTransfer.effectAllowed="copy"});
  p.addEventListener("dragend",clearInd);
  p.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;blocks.push(newBlock(b.dataset.add));render();setDirty(true);
    setTimeout(()=>{const l=document.querySelectorAll(".ed-b");const el=l[l.length-1];if(el){el.scrollIntoView({block:"center",behavior:"smooth"});el.querySelector("[contenteditable]")?.focus()}},60)});
}
const newBlock=t=>t==="gallery"?{type:t,images:[]}:t==="imagetext"?{type:t,side:"left"}:{type:t};

function loadBlocks(){const o=(window.LYNX&&LYNX.ovr()[String(pid)])||(window.LYNX&&LYNX.ovr()[pname])||{};blocks=JSON.parse(JSON.stringify(LynxBlocks.withDesc(o.blocks||[])));
  desc=o.description&&window.LynxRTE?LynxRTE.toHtml(o.description):null;descTouched=false}


function render(){
  const w=$("#lbWrap");if(!w)return;
  w.innerHTML=`<div class="lb ed-canvas" id="edCanvas">${blocks.map((b,i)=>`<div class="lbi ed-b${LynxBlocks.wcls(b)}" data-i="${i}">
    <div class="ed-chrome"><span class="ed-h" draggable="true" title="Chyť a potiahni">⠿⠿</span><span>${NAMES[b.type]||b.type}</span>
    <select data-wsel title="Šírka bloku">${[["","Celá šírka"],["twothird","2/3 šírky"],["half","1/2 šírky"],["third","1/3 šírky"],["quarter","1/4 šírky"]].map(([v,t])=>`<option value="${v}"${(b.w||"")===v?" selected":""}>${t}</option>`).join("")}</select>
    ${b.type==="imagetext"?`<button data-side title="Prehodiť stranu">⇄ Obrázok ${b.side==="right"?"vľavo":"vpravo"}</button>`:""}
    ${/^(image|imagetext|gallery)$/.test(b.type)?`<select data-rsel title="Formát fotky – rovnaký formát = rovnako vysoké fotky">${[["","Formát: pôvodný"],["1/1","1:1"],["4/3","4:3"],["3/2","3:2"],["16/9","16:9"],["3/4","3:4"]].map(([v,t])=>`<option value="${v}"${(b.ratio||"")===v?" selected":""}>${t}</option>`).join("")}</select>`:""}
    ${b.type==="image"&&b.caption===undefined?`<button data-cap>+ Popisok</button>`:""}
    ${b.type==="desc"?"":`<button class="ed-del" data-del title="Zmazať">✕</button>`}</div>
    ${LynxBlocks.one(disp(b),true,{desc:desc!=null?desc:descBase})}</div>`).join("")}</div>
    <div class="ed-end" id="edEnd">${blocks.length?"Sem pretiahni blok, aby bol na konci":"Stránka je prázdna – pretiahni sem blok z panela „Pridať blok“"}</div>`;
}

let selB=-1;
// Ctrl+V obrázka: do vybraného obrázkového bloku, inak nový blok Obrázok na koniec
function pasteImg(e){
  const fs=[...((e.clipboardData||{}).files||[])].filter(f=>f.type.startsWith("image/"));if(!fs.length||!pid)return false;
  e.preventDefault();const b=blocks[selB];
  if(b&&b.type==="gallery")fs.forEach(f=>(b.images=b.images||[]).push(blob(f)));
  else if(b&&(b.type==="image"||b.type==="imagetext")&&!b.src)b.src=blob(fs[0]);
  else fs.forEach(f=>blocks.push({type:"image",src:blob(f)}));
  render();setDirty(true);status("Fotka vložená zo schránky – nezabudni Uložiť.");return true}
document.addEventListener("paste",e=>{if(!document.body.classList.contains("editing")||(e.target.closest&&e.target.closest("[contenteditable],input,textarea")))return;pasteImg(e)});
function pick(multi){return new Promise(res=>{const i=document.createElement("input");i.type="file";i.accept="image/*";i.multiple=multi;i.onchange=()=>res([...i.files].filter(f=>f.type.startsWith("image/")));i.click()})}
const blob=f=>{const u=URL.createObjectURL(f);pending.set(u,f);return u};

function bind(){
  const w=$("#lbWrap");if(!w||w.dataset.bound)return;w.dataset.bound="1";
  w.addEventListener("input",e=>{const t=e.target,el=t.closest(".ed-b");if(!el)return;const b=blocks[el.dataset.i];
    if(t.dataset.desc!==undefined){desc=t.innerHTML;descTouched=true}
    else if(t.dataset.rich!==undefined){b.html=LynxRTE.empty(t.innerHTML)?"":t.innerHTML;b.text=t.innerText.trim()}
    else if(t.dataset.f)b[t.dataset.f]=t.innerText.replace(/ /g," ").replace(/\n{3,}/g,"\n\n").replace(/\s+$/,"");
    if(t.dataset.url!==undefined)b.url=t.value;
    setDirty(true)});
  w.addEventListener("change",e=>{const t=e.target;if(t.dataset.url!==undefined){render()}
    if(t.dataset.rsel!==undefined){const el=t.closest(".ed-b");const bb=blocks[el.dataset.i];if(t.value)bb.ratio=t.value;else delete bb.ratio;render();setDirty(true)}
    if(t.dataset.wsel!==undefined){const el=t.closest(".ed-b");blocks[el.dataset.i].w=t.value;render();setDirty(true)}});
  w.addEventListener("pointerdown",e=>{const el=e.target.closest(".ed-b");if(el)selB=+el.dataset.i},true);
  w.addEventListener("paste",e=>{if(!e.target.closest("[contenteditable]"))return;if(pasteImg(e))return;e.preventDefault();document.execCommand("insertText",false,(e.clipboardData||window.clipboardData).getData("text/plain"))});
  w.addEventListener("keydown",e=>{const t=e.target;if(t.matches("h2[contenteditable],.bq[contenteditable],figcaption[contenteditable]")&&e.key==="Enter"){e.preventDefault();t.blur()}});
  w.addEventListener("click",async e=>{const el=e.target.closest(".ed-b");if(!el)return;const i=+el.dataset.i,b=blocks[i];
    const t=e.target.closest("[data-img],[data-gadd],[data-gdel],[data-side],[data-del],[data-cap]");if(!t)return;
    if(t.dataset.del!==undefined){blocks.splice(i,1)}
    else if(t.dataset.side!==undefined){b.side=b.side==="right"?"left":"right"}
    else if(t.dataset.cap!==undefined){b.caption=""}
    else if(t.dataset.gdel!==undefined){b.images.splice(+t.dataset.gdel,1)}
    else if(t.dataset.gadd!==undefined){const fs=await pick(true);if(!fs.length)return;fs.forEach(f=>(b.images=b.images||[]).push(blob(f)))}
    else if(t.dataset.img!==undefined){const fs=await pick(false);if(!fs.length)return;b[t.dataset.img]=blob(fs[0])}
    render();setDirty(true)});
  // drag & drop
  w.addEventListener("dragstart",e=>{const h=e.target.closest&&e.target.closest(".ed-h"),el=h&&h.closest(".ed-b");if(!el){if(!e.target.closest||!e.target.closest(".ed-pi"))e.preventDefault();return}
    try{const r=el.getBoundingClientRect();e.dataTransfer.setDragImage(el,Math.min(60,r.width/2),20)}catch(x){}drag={from:+el.dataset.i};el.classList.add("dragging");e.dataTransfer.setData("text/plain","move");e.dataTransfer.effectAllowed="move"});
  w.addEventListener("dragend",e=>{document.querySelectorAll(".ed-b").forEach(x=>x.classList.remove("dragging"));clearInd();drag=null});
  w.addEventListener("dragover",e=>{if(!drag)return;e.preventDefault();showInd(target(e))});
  w.addEventListener("dragleave",e=>{if(!w.contains(e.relatedTarget))clearInd()});
  w.addEventListener("drop",e=>{if(!drag)return;e.preventDefault();doDrop(target(e));clearInd();drag=null});
}
function target(e){
  if(e.target.closest("#edEnd"))return{end:true};
  const el=e.target.closest(".ed-b");
  if(!el)return{end:true};
  const r=el.getBoundingClientRect(),rx=(e.clientX-r.left)/r.width,i=+el.dataset.i;
  if(window.innerWidth>700&&(rx<.18||rx>.82))return{i,pos:rx<.5?"left":"right",r};
  return{i,pos:e.clientY<r.top+r.height/2?"before":"after",r};
}
function showInd(t){
  clearInd(false);
  if(t.end){$("#edEnd")?.classList.add("over");return}
  const c=$("#edCanvas"),cr=c.getBoundingClientRect(),r=t.r,d=document.createElement("div");d.className="ed-ind";
  if(t.pos==="before"||t.pos==="after"){d.style.left=(r.left-cr.left)+"px";d.style.width=r.width+"px";d.style.height="4px";d.style.top=((t.pos==="before"?r.top-cr.top-14:r.bottom-cr.top+10))+"px"}
  else{d.style.top=(r.top-cr.top)+"px";d.style.height=r.height+"px";d.style.width="4px";d.style.left=((t.pos==="left"?r.left-cr.left-12:r.right-cr.left+8))+"px"}
  c.appendChild(d);
}
function clearInd(all=true){document.querySelectorAll(".ed-ind").forEach(x=>x.remove());$("#edEnd")?.classList.remove("over")}
function doDrop(t){
  let item,ref=t.end?null:blocks[t.i];
  if(drag.add)item=newBlock(drag.add);
  else{if(!t.end&&drag.from===t.i)return;item=blocks.splice(drag.from,1)[0]}
  if(t.end){blocks.push(item)}
  else{
    let idx=blocks.indexOf(ref);
    if(t.pos==="left"||t.pos==="right"){const rw=ref.w&&ref.w!=="full"?ref.w:"half";ref.w=rw;item.w=rw;blocks.splice(t.pos==="left"?idx:idx+1,0,item)}
    else blocks.splice(t.pos==="before"?idx:idx+1,0,item);
  }
  render();setDirty(true);
}

// ----- save to GitHub -----
const gh=(path,opts={})=>fetch(`https://api.github.com/repos/${OWNER}/${REPO}${path?"/"+path:""}`,{...opts,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json",...(opts.headers||{})}});
const b64enc=str=>{const b=new TextEncoder().encode(str);let s="";b.forEach(x=>s+=String.fromCharCode(x));return btoa(s)};
const b64dec=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g,"")),c=>c.charCodeAt(0)));
const errText=s=>s===401?"Prihlásenie vypršalo – prihlás sa znova v admine.":s===403?"Token nemá právo zapisovať.":"Chyba GitHubu ("+s+").";
async function putFile(path,b64,sha,message){const r=await gh(`contents/${path}`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,content:b64,branch:BRANCH,...(sha?{sha}:{})})});if(!r.ok)throw new Error(r.status===409?"Súbor sa medzitým zmenil, skús uložiť znova.":errText(r.status));return r.json()}
const slug=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"foto";
async function fileB64(file){
  if(file.type==="image/gif"){const d=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(file)});return{b64:d.split(",")[1],ext:"gif"}}
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)});
  const k=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");
  c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
  const g=c.getContext("2d");g.fillStyle="#07030d";g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
  return{b64:c.toDataURL("image/jpeg",.88).split(",")[1],ext:"jpg"};
}
async function up(u){if(!String(u).startsWith("blob:"))return u;const f=pending.get(u);if(!f)return"";status("Nahrávam obrázky…");const{b64,ext}=await fileB64(f);const path=`assets/packages/${slug(pname)}-${Date.now()}-${Math.random().toString(36).slice(2,6)}.${ext}`;await putFile(path,b64,null,"Fotka: "+pname);preview.set(path,u);return path}
async function collect(){
  if(!pid)return{skip:true};
  const out=[];
  for(const b of blocks){const c={...b};if(c.src)c.src=await up(c.src);if(c.type==="gallery"){const l=[];for(const u of c.images||[]){const p=await up(u);if(p)l.push(p)}c.images=l}if(!c.w)delete c.w;out.push(c)}
  const r={blocks:out};if(descTouched)r.description=LynxRTE.empty(desc)?"":LynxRTE.clean(desc);return r;
}
// vložené v admine: admin si vyžiada bloky, uloží všetko naraz a potvrdí
window.addEventListener("message",async e=>{if(e.origin!==location.origin||!e.data)return;const m=e.data;
  if(m.type==="lynx-collect"){try{toParent({type:"lynx-collected",data:await collect()})}catch(x){toParent({type:"lynx-collected",error:x.message})}}
  if(m.type==="lynx-saved"){blocks=JSON.parse(JSON.stringify(m.entry.blocks||blocks));descTouched=false;if(window.LYNX)LYNX.ovr()[String(pid)]=m.entry;render();setDirty(false);status("Uložené ✔","ok")}
  if(m.type==="lynx-preview"&&window.LYNX)LYNX.preview(m.id,m.data);
});
async function save(){
  if(saving)return;saving=true;$("#edSave").disabled=true;
  try{
    const {blocks:out,description}=await collect();
    status("Ukladám…");
    const r=await gh(`contents/packages.json?ref=${BRANCH}&t=${Date.now()}`);if(!r.ok&&r.status!==404)throw new Error(errText(r.status));
    const j=r.ok?await r.json():null,d=j?JSON.parse(b64dec(j.content)):{};
    const prev=d[String(pid)]||d[pname]||{};delete d[pname];
    d[String(pid)]={_nazov:pname,...prev,blocks:out};
    if(description!==undefined)d[String(pid)].description=description;
    await putFile("packages.json",b64enc(JSON.stringify(d,null,2)+"\n"),j&&j.sha,"Stránka produktu: "+pname);
    blocks=out;descTouched=false;if(window.LYNX)LYNX.ovr()[String(pid)]=d[String(pid)];
    render();saving=false;setDirty(false);status("Uložené ✔ Pre návštevníkov sa zmena ukáže o 1–2 minúty.","ok");
  }catch(e){saving=false;setDirty(true);status(e.message,"err")}
}

window.LynxEditor={
  mount(p){
    bar();
    if(!token){status("Na úpravy sa najprv prihlás v admine (admin.html).","err");return}
    if(pid!==p.id){descBase=p._tebexDesc!=null?p._tebexDesc:(p.description||"");if(dirty&&!confirm("Máš neuložené zmeny. Zahodiť ich?"))return;pid=p.id;pname=p.name;loadBlocks();setDirty(false);status("Klikni do textu a píš. Bloky ťahaj za ⠿⠿, vedľa seba ich dáš potiahnutím k ľavému alebo pravému okraju bloku.")}
    palette(true);rteBar();render();bind();
  },
  idle(){bar();palette(false);pid=null;status(token?"Otvor produkt, ktorého stránku chceš upraviť.":"Na úpravy sa najprv prihlás v admine (admin.html).",token?"":"err")}
};
// načítaj čerstvé skripty a aktuálne packages.json priamo z GitHubu (nie zo starej cache webu)
const load=src=>new Promise(r=>{const s=document.createElement("script");s.src=src+"?v="+Date.now();s.onload=s.onerror=r;document.head.appendChild(s)});
(async()=>{
  if(!window.LynxRTE)await load("rte.js");
  if(!(window.LynxBlocks&&LynxBlocks.v>=6))await load("blocks.js");
  if(token&&window.LYNX){try{const r=await gh(`contents/packages.json?ref=${BRANCH}&t=${Date.now()}`);if(r.ok){const j=await r.json(),d=JSON.parse(b64dec(j.content)),o=LYNX.ovr();Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,d)}}catch(e){}}
  if(window.LYNX)LYNX.rerender();
})();
})();
