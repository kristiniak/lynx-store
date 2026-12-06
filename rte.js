/* LYNX STORE – rich text toolbar (admin.html + editor.js). LynxRTE.toolbar() -> element; LynxRTE.clean(html) -> safe HTML */
(function(){
if(window.LynxRTE)return;
const css=`
.rte-bar{display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:6px;background:#0d0616f2;border:1px solid var(--line,#2a1238);border-radius:10px;font:600 14px Rajdhani,sans-serif}
.rte-bar button,.rte-bar select{font:700 14px Rajdhani,sans-serif;min-height:32px;min-width:32px;padding:0 8px;border-radius:7px;border:1px solid var(--line,#2a1238);background:#07030d;color:var(--ink,#f6eefe);cursor:pointer}
.rte-bar select{padding:0 4px;max-width:130px}
.rte-bar button:hover,.rte-bar select:hover{border-color:var(--cyan,#22d3ff)}
.rte-bar .sep{width:1px;height:24px;background:var(--line,#2a1238);margin:0 3px}
.rte-bar .sw{width:22px;height:22px;min-width:22px;min-height:22px;padding:0;border-radius:50%}
.rte-bar input[type=color]{width:32px;height:32px;padding:0;border:1px solid var(--line,#2a1238);border-radius:7px;background:#07030d;cursor:pointer}
.rte-area{min-height:160px;padding:12px;border-radius:10px;border:1px solid var(--line,#2a1238);background:var(--bg,#07030d);color:var(--ink,#f6eefe);font:16px/1.6 Rajdhani,sans-serif;overflow:auto}
.rte-area:focus{outline:2px solid var(--cyan,#22d3ff)}
.rte-area:empty::before{content:attr(data-ph);color:#b6a3c977;font-style:italic}
.rte-area p,.rte-area h2,.rte-area h3,.rte-area blockquote{margin:0 0 10px}
.rte-area a,.lb a,.desc a{color:var(--cyan,#22d3ff)}
.rte-area table,.lb table,.desc table{border-collapse:collapse;width:100%;margin:10px 0}
.rte-area td,.rte-area th,.lb td,.lb th,.desc td,.desc th{border:1px solid var(--line,#2a1238);padding:6px 10px;text-align:start;min-width:40px}
.rte-area th,.lb th,.desc th{color:var(--cyan,#22d3ff)}
.rte-area blockquote,.lb .bt blockquote,.desc blockquote{border-inline-start:4px solid var(--cyan,#22d3ff);padding-inline-start:14px;color:var(--ink,#f6eefe)}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const FONTS=[["","Písmo"],["Rajdhani","Rajdhani"],["Orbitron","Orbitron"],["Arial","Arial"],["Georgia","Georgia"],["Courier New","Courier New"]];
const SIZES=[["","Veľkosť"],["13","Malé"],["16","Normálne"],["20","Väčšie"],["26","Veľké"],["34","Obrovské"]];
const BLOCKS=[["","Odsek / nadpis"],["p","Odsek"],["h2","Nadpis 1"],["h3","Nadpis 2"],["blockquote","Citát"]];
const SW=["#ff2bd6","#22d3ff","#f6eefe","#b6a3c9","#ffd84d"];

let range=null,area=null;
const isArea=n=>{const e=n&&(n.nodeType===1?n:n.parentElement);return e&&e.closest("[data-rich]")};
document.addEventListener("selectionchange",()=>{const s=getSelection();if(!s.rangeCount)return;const a=isArea(s.anchorNode);if(a){area=a;range=s.getRangeAt(0).cloneRange()}});

function restore(){if(!area||!range)return false;area.focus();const s=getSelection();s.removeAllRanges();s.addRange(range);return true}
function fontsToSpans(root){
  const out=[];
  root.querySelectorAll("font").forEach(f=>{const s=document.createElement("span");
    if(f.color)s.style.color=f.color;if(f.face)s.style.fontFamily=f.face;if(f.dataset.px)s.style.fontSize=f.dataset.px+"px";
    while(f.firstChild)s.appendChild(f.firstChild);f.replaceWith(s);out.push(s)});
  if(out.length){const r=document.createRange();r.setStart(out[0],0);const l=out[out.length-1];r.setEnd(l,l.childNodes.length);const sel=getSelection();sel.removeAllRanges();sel.addRange(r)}
}
const BLK=/^(P|DIV|H2|H3|H4|BLOCKQUOTE|UL|OL|TABLE|HR)$/;
// text priamo v editore zabaľ do odsekov, aby zarovnanie a formát sedeli na odsek (nie na celý editor)
function ensureBlocks(a){
  let p=null;[...a.childNodes].forEach(n=>{
    if(n.nodeType===1&&BLK.test(n.tagName)){p=null;return}
    if(n.nodeType===3&&!n.textContent.trim()&&!p){n.remove();return}
    if(n.nodeType===1&&n.tagName==="BR"&&p){p.appendChild(n);p=null;return}
    if(!p){p=document.createElement("p");a.insertBefore(p,n)}p.appendChild(n)});
}
function fixAlign(a){
  a.querySelectorAll("[align]").forEach(n=>{n.style.textAlign=n.getAttribute("align");n.removeAttribute("align")});
  if(a.style.textAlign){const t=a.style.textAlign;a.style.textAlign="";ensureBlocks(a);[...a.children].forEach(c=>c.style.textAlign=t)}
}
// nový riadok začne bez farby/veľkosti/písma z riadku nad ním
document.addEventListener("keydown",e=>{if(e.key!=="Enter"||e.shiftKey)return;const a=e.target.closest&&e.target.closest("[data-rich]");if(!a)return;
  setTimeout(()=>{const s=getSelection();if(!s.rangeCount)return;let n=s.anchorNode;n=n&&(n.nodeType===1?n:n.parentElement);const b=n&&n.closest("p,div,h2,h3,h4,blockquote,li");
    if(!b||!a.contains(b)||b===a||b.textContent.replace(/\u200b/g,"").trim())return;
    b.innerHTML="<br>";["color","font-size","font-family","font-weight","font-style","text-decoration"].forEach(p=>b.style.removeProperty(p));if(!b.getAttribute("style"))b.removeAttribute("style");
    const r=document.createRange();r.setStart(b,0);r.collapse(true);s.removeAllRanges();s.addRange(r);a.dispatchEvent(new Event("input",{bubbles:true}))},0)});
function done(){if(!area)return;fontsToSpans(area);fixAlign(area);area.querySelectorAll("a").forEach(a=>{a.target="_blank";a.rel="noopener"});
  const s=getSelection();if(s.rangeCount)range=s.getRangeAt(0).cloneRange();area.dispatchEvent(new Event("input",{bubbles:true}))}
function cmd(c,v){if(/^justify/.test(c)&&area){const hadText=[...area.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()||n.nodeType===1&&!BLK.test(n.tagName)&&n.tagName!=="BR");if(hadText){
    // zapamätaj si, kde je kurzor, lebo zabalenie do odseku by ho posunulo inam (a zarovnal by sa zlý riadok)
    const k=range&&area.contains(range.startContainer)&&range.startContainer!==area&&area.contains(range.endContainer)&&range.endContainer!==area?[range.startContainer,range.startOffset,range.endContainer,range.endOffset]:null;
    ensureBlocks(area);range=null;
    if(k&&area.contains(k[0])&&area.contains(k[2])){try{const r=document.createRange();r.setStart(k[0],k[1]);r.setEnd(k[2],k[3]);range=r}catch(e){}}
    if(!range){const r=document.createRange();r.selectNodeContents(area);range=r}}}
  if(!restore())return;document.execCommand("styleWithCSS",false,false);document.execCommand("defaultParagraphSeparator",false,"p");document.execCommand(c,false,v);done()}

function size(px){if(!restore()||!px)return;document.execCommand("styleWithCSS",false,false);document.execCommand("fontSize",false,"7");
  area.querySelectorAll('font[size="7"]').forEach(f=>{f.removeAttribute("size");f.dataset.px=px;f.querySelectorAll("span,font").forEach(x=>{x.style&&(x.style.fontSize="");x.removeAttribute&&x.removeAttribute("size")})});done()}

function link(){if(!area||!range)return;const u=prompt("Odkaz (URL):","https://");if(!u||u==="https://")return;
  const url=/^(https?:|mailto:|#)/i.test(u.trim())?u.trim():"https://"+u.trim();
  if(range.collapsed){restore();document.execCommand("insertHTML",false,`<a href="${url.replace(/"/g,"&quot;")}" target="_blank" rel="noopener">${url.replace(/</g,"&lt;")}</a>`);done()}
  else cmd("createLink",url)}

function table(){if(!area||!range)return;const a=prompt("Tabuľka – riadky x stĺpce:","3x2");if(!a)return;
  const m=a.match(/(\d+)\D+(\d+)/);if(!m)return;const r=Math.min(30,Math.max(1,+m[1])),c=Math.min(10,Math.max(1,+m[2]));
  let h="<table><tbody>";for(let i=0;i<r;i++){h+="<tr>";for(let j=0;j<c;j++)h+=i?"<td><br></td>":"<th><br></th>";h+="</tr>"}h+="</tbody></table><p><br></p>";
  restore();document.execCommand("insertHTML",false,h);done()}

function tableEdit(kind){if(!area||!range)return;const n=range.startContainer,cell=(n.nodeType===1?n:n.parentElement).closest("td,th");
  if(!cell||!area.contains(cell))return alert("Najprv klikni do bunky tabuľky.");
  const tr=cell.parentElement,tb=tr.closest("table"),idx=[...tr.children].indexOf(cell);
  if(kind==="row"){const n2=tr.cloneNode(true);n2.querySelectorAll("th").forEach(th=>{const td=document.createElement("td");th.replaceWith(td)});n2.querySelectorAll("td").forEach(td=>td.innerHTML="<br>");tr.after(n2)}
  if(kind==="col")tb.querySelectorAll("tr").forEach(r=>{const ref=r.children[idx];const x=document.createElement(ref&&ref.tagName==="TH"?"th":"td");x.innerHTML="<br>";ref?ref.after(x):r.appendChild(x)});
  if(kind==="delrow"){tr.remove();if(!tb.querySelector("tr"))tb.remove()}
  if(kind==="delcol"){tb.querySelectorAll("tr").forEach(r=>r.children[idx]&&r.children[idx].remove());if(!tb.querySelector("td,th"))tb.remove()}
  done()}

function toolbar(){
  const b=document.createElement("div");b.className="rte-bar";b.setAttribute("role","toolbar");
  const opt=l=>l.map(([v,t])=>`<option value="${v}">${t}</option>`).join("");
  b.innerHTML=`<select data-s="block" title="Odsek / nadpis">${opt(BLOCKS)}</select><select data-s="font" title="Písmo">${opt(FONTS)}</select><select data-s="size" title="Veľkosť">${opt(SIZES)}</select><span class="sep"></span>
<button data-c="bold" title="Tučné"><b>B</b></button><button data-c="italic" title="Kurzíva"><i>I</i></button><button data-c="underline" title="Podčiarknuté"><u>U</u></button><button data-c="strikeThrough" title="Prečiarknuté"><s>S</s></button><span class="sep"></span>
${SW.map(c=>`<button class="sw" data-col="${c}" title="Farba ${c}" style="background:${c}"></button>`).join("")}<input type="color" data-s="color" title="Vlastná farba" value="#ff2bd6"><span class="sep"></span>
<button data-c="justifyLeft" title="Zarovnať vľavo">⯇≡</button><button data-c="justifyCenter" title="Na stred">≡</button><button data-c="justifyRight" title="Zarovnať vpravo">≡⯈</button><button data-c="justifyFull" title="Do bloku">☰</button><span class="sep"></span>
<button data-c="insertUnorderedList" title="Odrážky">• ≡</button><button data-c="insertOrderedList" title="Číslovanie">1. ≡</button><span class="sep"></span>
<button data-x="link" title="Vložiť odkaz">🔗</button><button data-c="unlink" title="Zrušiť odkaz">⛓✕</button><button data-x="table" title="Vložiť tabuľku">▦</button>
<button data-t="row" title="Pridať riadok pod">+riadok</button><button data-t="col" title="Pridať stĺpec vpravo">+stĺpec</button><button data-t="delrow" title="Zmazať riadok">−riadok</button><button data-t="delcol" title="Zmazať stĺpec">−stĺpec</button><span class="sep"></span>
<button data-c="removeFormat" title="Zrušiť formátovanie">⌫ formát</button>`;
  b.addEventListener("mousedown",e=>{if(e.target.closest("button"))e.preventDefault()});
  b.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;
    if(t.dataset.c)cmd(t.dataset.c);else if(t.dataset.col)cmd("foreColor",t.dataset.col);
    else if(t.dataset.x==="link")link();else if(t.dataset.x==="table")table();else if(t.dataset.t)tableEdit(t.dataset.t)});
  b.addEventListener("change",e=>{const s=e.target;if(!s.dataset.s)return;const v=s.value;
    if(s.dataset.s==="block"&&v)cmd("formatBlock",v);if(s.dataset.s==="font"&&v)cmd("fontName",v);if(s.dataset.s==="size")size(v);if(s.dataset.s==="color")cmd("foreColor",v);
    if(s.tagName==="SELECT")s.value=""});
  return b;
}

const ALLOWED=/^(P|BR|B|STRONG|I|EM|U|S|STRIKE|SPAN|DIV|H2|H3|H4|BLOCKQUOTE|UL|OL|LI|A|TABLE|THEAD|TBODY|TR|TD|TH|HR)$/;
function clean(html){
  const d=new DOMParser().parseFromString(`<div>${String(html||"")}</div>`,"text/html"),root=d.body.firstChild;
  root.querySelectorAll("font").forEach(f=>{const s=d.createElement("span");if(f.color)s.style.color=f.color;if(f.face)s.style.fontFamily=f.face;while(f.firstChild)s.appendChild(f.firstChild);f.replaceWith(s)});
  root.querySelectorAll("[align]").forEach(n=>{n.style.textAlign=n.getAttribute("align");n.removeAttribute("align")});
  [...root.querySelectorAll("*")].reverse().forEach(n=>{
    if(!ALLOWED.test(n.tagName)){if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|LINK|META)$/.test(n.tagName))n.remove();else n.replaceWith(...n.childNodes);return}
    [...n.attributes].forEach(a=>{const k=a.name.toLowerCase();
      if(k==="style"){const keep=[];["color","font-family","font-size","text-align","font-weight","font-style","text-decoration"].forEach(p=>{const v=n.style.getPropertyValue(p);if(v&&!/url\(|expression/i.test(v))keep.push(p+":"+v)});keep.length?n.setAttribute("style",keep.join(";")):n.removeAttribute("style")}
      else if(k==="href"&&n.tagName==="A"){if(!/^(https?:|mailto:|#)/i.test(a.value.trim()))n.removeAttribute("href")}
      else if(!(n.tagName==="A"&&(k==="target"||k==="rel"))&&!((n.tagName==="TD"||n.tagName==="TH")&&(k==="colspan"||k==="rowspan")))n.removeAttribute(a.name)});
    if(n.tagName==="A"){n.target="_blank";n.rel="noopener"}
  });
  // voľný text medzi nadpismi zabaľ do odsekov (inak sa zarovnanie nedá uložiť) a zahoď úplne prázdne odseky
  let pp=null;[...root.childNodes].forEach(n=>{
    if(n.nodeType===1&&/^(P|DIV|H2|H3|H4|BLOCKQUOTE|UL|OL|TABLE|HR)$/.test(n.tagName)){pp=null;return}
    if(n.nodeType===3&&!n.textContent.trim()&&!pp){n.remove();return}
    if(n.nodeType===1&&n.tagName==="BR"&&pp){pp.appendChild(n);pp=null;return}
    if(!pp){pp=d.createElement("p");root.insertBefore(pp,n)}pp.appendChild(n)});
  root.querySelectorAll("p").forEach(x=>{if(!x.childNodes.length)x.remove()});
  return root.innerHTML.trim();
}
const isHtml=t=>/<\/?(p|br|b|strong|i|em|u|s|span|div|h2|h3|blockquote|ul|ol|li|a|table)\b/i.test(String(t||""));
const fromText=t=>String(t||"").split(/\n\s*\n/).filter(x=>x.trim()).map(x=>`<p>${x.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c])).replace(/\n/g,"<br>")}</p>`).join("");
const empty=html=>!String(html||"").replace(/<(br|p|div|span)[^>]*>|<\/(p|div|span)>|&nbsp;|\s/gi,"");
window.LynxRTE={toolbar,clean,isHtml,fromText,empty,toHtml:t=>isHtml(t)?clean(t):fromText(t)};
})();
