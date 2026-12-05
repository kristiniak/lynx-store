/* LYNX STORE – product page blocks (used by index.html, admin.html and editor.js) */
(function(){
  const css=`
.lb{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,44px);margin-top:clamp(32px,5vw,60px);align-items:start}
.lbi{grid-column:1/-1;min-width:0}
.lbi.half{grid-column:auto}
.lb h2.bh{font:800 clamp(24px,3.2vw,34px)/1.1 Orbitron,sans-serif;color:var(--pink,#ff2bd6);text-shadow:0 0 6px #ff2bd6,0 0 18px #ff2bd699;margin:0}
.lb .bt{color:var(--mute,#b6a3c9);font-size:18px;line-height:1.65;max-width:760px}
.lb .bt p{margin:0 0 12px}
.lb figure{margin:0}
.lb img{display:block;width:100%;height:auto;border-radius:16px;border:2px solid var(--line,#2a1238);background:#07030d}
.lb figcaption{color:var(--mute,#b6a3c9);font-size:15px;text-align:center;margin-top:8px}
.lb .bit{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(18px,3vw,40px);align-items:center}
.lb .bit.right>figure{order:2}
.lb .bg{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px}
.lb .bg img{aspect-ratio:16/10;object-fit:cover}
.lb .bv{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;border:2px solid var(--cyan,#22d3ff);box-shadow:0 0 6px #22d3ff,0 0 18px #22d3ff99}
.lb .bv iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.lb .bq{border-inline-start:4px solid var(--cyan,#22d3ff);padding:6px 0 6px 18px;font:600 22px/1.4 Rajdhani,sans-serif;color:var(--ink,#f6eefe)}
@media(max-width:700px){.lb{grid-template-columns:1fr}.lbi.half{grid-column:1/-1}.lb .bit{grid-template-columns:1fr}.lb .bit.right>figure{order:0}}`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const paras=t=>String(t||"").split(/\n\s*\n/).filter(x=>x.trim()).map(x=>`<p>${esc(x).replace(/\n/g,"<br>")}</p>`).join("");
  const rich=b=>b.html&&window.LynxRTE?LynxRTE.clean(b.html):null;
  const body=(b,ed)=>{const r=rich(b);if(r!=null)return r;return ed?esc(b.text||"").replace(/\n/g,"<br>"):paras(b.text)};
  const yt=u=>{const m=String(u||"").match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);return m&&m[1]};
  /* ed = edit mode: adds editable hooks and empty placeholders */
  function one(b,ed){
    const ce=(f,ph)=>ed?` contenteditable="true" data-f="${f}" data-ph="${esc(ph)}"`:"";
    const im=(src,attr)=>src?`<img src="${esc(src)}" alt="" loading="lazy"${attr||""}>`:(ed?`<div class="ed-noimg"${attr||""}>Klikni a vyber obrázok</div>`:"");
    const show=v=>ed||v;
    switch(b.type){
      case "heading":return show(b.text)?`<h2 class="bh"${ce("text","Nadpis")}>${esc(b.text||"")}</h2>`:"";
      case "text":return show(b.text||b.html)?`<div class="bt"${ce("text","Sem napíš text…")}${ed?" data-rich":""}>${body(b,ed)}</div>`:"";
      case "quote":return show(b.text)?`<div class="bq"${ce("text","Zvýraznený text")}>${esc(b.text||"")}</div>`:"";
      case "image":return show(b.src)?`<figure>${im(b.src,ed?' data-img="src"':"")}${show(b.caption)?`<figcaption${ce("caption","Popisok (nepovinné)")}>${esc(b.caption||"")}</figcaption>`:""}</figure>`:"";
      case "imagetext":return `<div class="bit ${b.side==="right"?"right":""}"><figure>${im(b.src,ed?' data-img="src"':"")}</figure><div class="bt">${show(b.title)?`<h2 class="bh" style="margin-bottom:12px"${ce("title","Nadpis (nepovinné)")}>${esc(b.title||"")}</h2>`:""}${ed?`<div${ce("text","Text…")} data-rich>${body(b,ed)}</div>`:body(b,ed)}</div></div>`;
      case "gallery":{const l=(b.images||[]).filter(Boolean);return show(l.length)?`<div class="bg">${l.map((s,j)=>ed?`<div class="ed-gi"><img src="${esc(s)}" alt=""><button class="ed-x" data-gdel="${j}" title="Odstrániť">✕</button></div>`:`<img src="${esc(s)}" alt="" loading="lazy">`).join("")}${ed?`<button class="ed-noimg" data-gadd>+ Pridať fotky</button>`:""}</div>`:""}
      case "video":{const id=yt(b.url);return show(id)?`${ed?`<input class="ed-url" data-url placeholder="Vlož odkaz na YouTube video" value="${esc(b.url||"")}">`:""}${id?`<div class="bv"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`:""}`:""}
    }
    return "";
  }
  const item=(b,inner)=>inner?`<div class="lbi${b.w==="half"?" half":""}">${inner}</div>`:"";
  window.LynxBlocks={
    v:2,one,
    render:list=>Array.isArray(list)&&list.length?`<div class="lb">${list.map(b=>item(b,one(b))).join("")}</div>`:""
  };
})();
