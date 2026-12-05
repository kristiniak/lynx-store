/* LYNX STORE – product page blocks (used by index.html, admin.html and editor.js) */
(function(){
  const css=`
.lb{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(18px,3vw,36px);margin-top:clamp(24px,4vw,40px);align-items:start}
.lbi{grid-column:span 12;min-width:0}
.lbi.half{grid-column:span 6}.lbi.third{grid-column:span 4}.lbi.quarter{grid-column:span 3}.lbi.twothird{grid-column:span 8}
.lb figure.fix img,.lb .bg.fix img{object-fit:cover}
.lb .desc-b{color:var(--mute,#b6a3c9);font-size:17px;line-height:1.65}
.lb .desc-b p{margin:0 0 12px}
.lb h2.bh{font:800 clamp(24px,3.2vw,34px)/1.1 Orbitron,sans-serif;color:var(--pink,#ff2bd6);text-shadow:0 0 6px #ff2bd6,0 0 18px #ff2bd699;margin:0}
.lb .bt{color:var(--mute,#b6a3c9);font-size:18px;line-height:1.65}
.lb .bt p{margin:0 0 12px}
.lb figure{margin:0}
.lb img{display:block;width:100%;height:auto;border-radius:16px;border:2px solid var(--line,#2a1238);background:#07030d}
.lb figcaption{color:var(--mute,#b6a3c9);font-size:15px;text-align:center;margin-top:8px}
.lb .bit{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(18px,3vw,40px);align-items:center}
.lb .bit.right>figure{order:2}
.lb .bg{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}
.lb .bg img{height:auto;object-fit:contain}
.lb .bv{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;border:2px solid var(--cyan,#22d3ff);box-shadow:0 0 6px #22d3ff,0 0 18px #22d3ff99}
.lb .bv iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.lb .bq{border-inline-start:4px solid var(--cyan,#22d3ff);padding:6px 0 6px 18px;font:600 22px/1.4 Rajdhani,sans-serif;color:var(--ink,#f6eefe)}
@media(max-width:700px){.lbi.half,.lbi.third,.lbi.twothird{grid-column:span 12}.lbi.quarter{grid-column:span 6}.lb .bit{grid-template-columns:1fr}.lb .bit.right>figure{order:0}}`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const paras=t=>String(t||"").split(/\n\s*\n/).filter(x=>x.trim()).map(x=>`<p>${esc(x).replace(/\n/g,"<br>")}</p>`).join("");
  const rich=b=>b.html&&window.LynxRTE?LynxRTE.clean(b.html):null;
  const wrapP=r=>!r||/^\s*<(p|div|h2|h3|h4|ul|ol|table|blockquote)\b/i.test(r)?r:`<p>${r}</p>`;
  const body=(b,ed)=>{const r=rich(b);if(r!=null)return wrapP(r);return paras(b.text)};
  const RT={"1/1":1,"4/3":1,"3/2":1,"16/9":1,"3/4":1,"16/10":1};
  const rs=b=>RT[b.ratio]?` style="aspect-ratio:${b.ratio}"`:"";
  const yt=u=>{const m=String(u||"").match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);return m&&m[1]};
  /* ed = edit mode: adds editable hooks and empty placeholders */
  function one(b,ed,ctx){
    const ce=(f,ph)=>ed?` contenteditable="true" data-f="${f}" data-ph="${esc(ph)}"`:"";
    const im=(src,attr)=>src?`<img src="${esc(src)}" alt="" loading="lazy"${attr||""}${rs(b)}>`:(ed?`<div class="ed-noimg"${attr||""}>Klikni a vyber obrázok</div>`:"");
    const show=v=>ed||v;
    switch(b.type){
      case "desc":return ed?`<div class="desc-b" contenteditable="true" data-rich data-desc data-ph="Popis produktu… (prázdne = popis z Tebexu)">${wrapP((ctx&&ctx.desc)||"")}</div>`:(ctx&&ctx.desc?`<div class="desc-b">${ctx.desc}</div>`:"");
      case "heading":return show(b.text)?`<h2 class="bh"${ce("text","Nadpis")}>${esc(b.text||"")}</h2>`:"";
      case "text":return show(b.text||b.html)?`<div class="bt"${ce("text","Sem napíš text…")}${ed?" data-rich":""}>${body(b,ed)}</div>`:"";
      case "quote":return show(b.text)?`<div class="bq"${ce("text","Zvýraznený text")}>${esc(b.text||"")}</div>`:"";
      case "image":return show(b.src)?`<figure${RT[b.ratio]?' class="fix"':""}>${im(b.src,ed?' data-img="src"':"")}${show(b.caption)?`<figcaption${ce("caption","Popisok (nepovinné)")}>${esc(b.caption||"")}</figcaption>`:""}</figure>`:"";
      case "imagetext":return `<div class="bit ${b.side==="right"?"right":""}"><figure${RT[b.ratio]?' class="fix"':""}>${im(b.src,ed?' data-img="src"':"")}</figure><div class="bt">${show(b.title)?`<h2 class="bh" style="margin-bottom:12px"${ce("title","Nadpis (nepovinné)")}>${esc(b.title||"")}</h2>`:""}${ed?`<div${ce("text","Text…")} data-rich>${body(b,ed)}</div>`:body(b,ed)}</div></div>`;
      case "gallery":{const l=(b.images||[]).filter(Boolean);return show(l.length)?`<div class="bg${RT[b.ratio]?" fix":""}">${l.map((s,j)=>ed?`<div class="ed-gi"><img src="${esc(s)}" alt=""${rs(b)}><button class="ed-x" data-gdel="${j}" title="Odstrániť">✕</button></div>`:`<img src="${esc(s)}" alt="" loading="lazy"${rs(b)}>`).join("")}${ed?`<button class="ed-noimg" data-gadd>+ Pridať fotky</button>`:""}</div>`:""}
      case "video":{const id=yt(b.url);return show(id)?`${ed?`<input class="ed-url" data-url placeholder="Vlož odkaz na YouTube video" value="${esc(b.url||"")}">`:""}${id?`<div class="bv"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`:""}`:""}
    }
    return "";
  }
  const W={half:"half",third:"third",quarter:"quarter",twothird:"twothird"};
  const wcls=b=>W[b.w]?" "+W[b.w]:"";
  const item=(b,inner)=>inner?`<div class="lbi${wcls(b)}">${inner}</div>`:"";
  const withDesc=list=>{list=Array.isArray(list)?list:[];return list.some(b=>b.type==="desc")?list:[{type:"desc"},...list]};
  window.LynxBlocks={
    v:6,one,wcls,withDesc,
    render:(list,ctx)=>{const l=withDesc(list).map(b=>item(b,one(b,false,ctx))).join("");return l?`<div class="lb">${l}</div>`:""}
  };
})();
