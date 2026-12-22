// Time labels, widget markup, pins and bubbles, the main render(), YouTube hover preview

/* ---------- time ---------- */
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function when(ms,style){
  const d=new Date(ms),s=(Date.now()-ms)/1e3;
  const short=`${MON[d.getMonth()]} ${d.getDate()}`+(d.getFullYear()!=new Date().getFullYear()?`, ${d.getFullYear()}`:'');
  if(style=='short')return short;
  if(style=='date')return `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  if(style=='compact')return s<60?'now':s<3600?`${s/60|0}m`:s<86400?`${s/3600|0}h`:s<604800?`${s/86400|0}d`:short;
  const u=[[31536e3,'year'],[2592e3,'month'],[604800,'week'],[86400,'day'],[3600,'hour'],[60,'minute']];
  for(const [n,w] of u)if(s>=n){const k=s/n|0;return `${k} ${w}${k>1?'s':''} ago`}
  return 'just now';
}
const clock=t=>{t=Math.max(0,Math.round(t));const h=t/3600|0,m=(t%3600)/60|0,s=t%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};
const parseClock=v=>{v=String(v).trim();if(!v)return null;const p=v.split(':').map(Number);if(p.some(isNaN))return null;return p.reduce((a,b)=>a*60+b,0)};
const num=n=>n>=1e4?(n/1e3).toFixed(0)+'K':Number(n).toLocaleString('en-US');

/* ---------- widgets ---------- */
const ext=it=>it.url?`href="${esc(it.url)}" target="_blank" rel="noopener"`:'';
const img=(src,cls='cover',extra='')=>src?`<img class="${cls}" src="${esc(opt(src,imgW))}"${opt(src,imgW)!==src?` data-orig="${esc(src)}"`:''} alt="" draggable="false" loading="lazy" decoding="async" ${extra}>`:'';
const ytImg=(it,cls='cover')=>it.img?img(safe(it.img),cls):img(ytThumb(it.eid),cls,`data-fb="${esc(ytFallback(it.eid))}"`);
const ytAv=n=>`<span class="av" style="background:hsl(${hash(n)%360} 45% 42%)">${esc((String(n||'?')[0]||'?').toUpperCase())}</span>`;
const ytPlayBtn=`<svg class="ytplay" viewBox="0 0 68 48" aria-hidden="true"><path class="bg" d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55C3.97 2.33 2.27 4.81 1.48 7.74.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z"/><path d="M45 24 27 14v20" fill="#fff"/></svg>`;
// Players may autoplay only after you press play: once you've clicked anywhere, the
// browser would otherwise let any embed that loads next start on its own.
const frame=(it,cls='fill',mini)=>`<iframe class="${cls}" src="${esc(embedSrc(it,mini))}" title="${esc(it.title||KINDS[it.kind].label)}" loading="lazy" allow="${playing.has(it.id)?'autoplay; ':''}clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;

const R={
  youtube(it){
    const on=playing.has(it.id),t=esc(it.title||'YouTube video');
    if(it.style=='feed')return `<div class="yt"><div class="thumb" data-act="play" data-mount>${on?frame(it):ytImg(it)}</div>
      <div class="meta">${ytAv(it.sub)}<div><a ${ext(it)}><h3 class="clamp2">${t}</h3></a><div class="ch">${esc(it.sub||'')}</div></div></div></div>`;
    if(on)return `<div class="yte">${frame(it)}</div>`;
    if(it.style=='photo')return `<div class="yte" data-act="play" data-mount>${ytImg(it)}</div>`;
    return `<div class="yte" data-act="play" data-mount>${ytImg(it)}
      <div class="bar">${ytAv(it.sub)}<div style="min-width:0"><h3>${t}</h3><p>${esc(it.sub||'')}</p></div></div>${ytPlayBtn}</div>`;
  },
  spotify(it){
    if(it.style=='player'||(it.size=='s'&&playing.has(it.id)))return `<div class="emb" style="background:#121212">${frame(it)}</div>`;
    const info=`<div class="si"><div class="ty">${SP_TYPE[it.stype]||''}</div><h3 class="clamp3">${esc(it.title||'')}</h3><p>${it.sub?`<b>${esc(it.sub)}</b>`:''}</p></div>`;
    return `<div class="sp" style="${it.tint?`--tint:${esc(it.tint)}`:''}">${img(pic(it),'cv')}${it.size=='l'?'<i class="fade"></i>':''}${info}
      ${it.size=='s'?`<button class="gp" data-act="play" type="button" aria-label="Play ${esc(it.title)}">${ico('<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>')}</button>`:playing.has(it.id)?frame(it,'mini',true):`<button class="mini spf" data-act="play" type="button" aria-label="Play ${esc(it.title)}"><i>${ico('<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>')}</i><span>Play preview</span></button>`}</div>`;
  },
  substack(it){
    if(it.style=='photo')return `<a class="fill" ${ext(it)}>${img(pic(it))}</a>`;
    const pub=it.cat||'Substack',im=pic(it),h=it.hl[it.hl.length-1];
    const likes=(it.likes||0)+(it.liked?1:0);
    return `<a class="ss${im?'':' noimg'}" ${ext(it)}>
      <div class="pub">${safe(it.logo)?img(safe(it.logo),''):`<span class="lg">${esc(pub[0]||'S')}</span>`}<b>${esc(pub)}</b>${it.date?`<span>· ${esc(when(+new Date(it.date),'short'))}</span>`:''}</div>
      <div class="cvi">${img(im)}</div>
      <div class="tx"><h3 class="clamp2">${esc(it.title||it.url)}</h3>${h?`<p class="subt has clamp3"><mark class="hl" data-hl="${esc(h.id)}" style="--hl:${HL[h.color]}">${esc(h.q)}</mark></p>`:it.desc?`<p class="subt clamp2">${esc(it.desc)}</p>`:''}</div>
      <div class="acts"><span data-act="like" style="${it.liked?'color:#ff6719':''}">${ico(I.heart).replace('<svg',it.liked?'<svg style="fill:#ff6719"':'<svg')}${likes?num(likes):''}</span><span data-act="talk">${ico(I.bubble)}${it.c.length||''}</span><span>${ico(I.restack)}</span><span class="rt">${ico(I.share)}</span></div></a>`;
  },
  film(it){
    if(it.style=='photo')return `<a class="fill" ${ext(it)}>${img(pic(it))}</a>`;
    return `<a class="lb" ${ext(it)}>${pic(it)?`<div class="still">${img(pic(it))}</div>`:''}
      <div class="dots"><i style="background:#ff8000"></i><i style="background:#00e054"></i><i style="background:#40bcf4"></i></div>
      <div class="info"><h3>${esc(it.title||'Film')}${it.year?`<small>${esc(it.year)}</small>`:''}</h3>
      ${it.sub?`<p class="dir">Directed by <b>${esc(it.sub)}</b></p>`:''}${it.desc&&it.size!='s'?`<p class="syn clamp2">${esc(it.desc)}</p>`:''}</div></a>`;
  },
  link(it){
    if(it.style=='photo')return `<a class="fill" ${ext(it)}>${img(pic(it))}</a>`;
    const im=pic(it),host=(()=>{try{return new URL(it.url).hostname.replace(/^www\./,'')}catch{return ''}})();
    return `<a class="lk${im?'':' noimg'}" ${ext(it)}><div class="im">${im?img(im):img(safe(it.logo)||`https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`,'')}</div>
      <div class="ft"><b class="clamp2">${esc(it.title||host)}</b><span>${esc(host)}</span></div></a>`;
  },
  image(it){
    const src=pic(it);
    if(it.style=='print')return `<div class="pr">${img(src)}${it.title?`<span>${esc(it.title)}</span>`:''}</div>`;
    return `<${it.url?'a':'div'} class="fill" ${ext(it)}>${img(src)}${it.title?`<span class="cap">${esc(it.title)}</span>`:''}</${it.url?'a':'div'}>`;
  },
  note(it){
    if(it.style=='quote')return `<div class="qt"><p>${esc(it.desc||it.title)}</p></div>`;
    return `<div class="nt"><p>${esc(it.desc||it.title)}</p></div>`;
  }
};
function inner(it,big){
  imgW=big?1280:it.size=='w'||it.size=='l'?960:640;
  if(R[it.kind])return R[it.kind](it);
  if(it.style=='photo')return `<a class="fill" ${ext(it)}>${img(pic(it))}</a>`;
  return `<div class="emb">${frame(it)}</div>`;
}

/* ---------- social layer on tiles ---------- */
const likeIcon=(v,on)=>v.like=='thumb'?ico(I.thumb):v.like=='save'?(on?ico(I.saved):ico(I.save)):v.like=='star'?ico(I.star):ico(I.heart);
const favCount=it=>(it.fav||0)+(it.liked?1:0);
/* where pins can sit without covering text: [x0,x1,y0,y1] */
function zone(it){
  const k=it.kind,st=it.style,z=it.size,hl=it.hl.length&&k!='substack';
  let r=[.12,.8,.22,.62];
  if(k=='film'&&st=='still')r=z=='s'?[.12,.62,.32,.52]:[.1,.72,.3,.46];
  else if(k=='spotify'&&st=='cover')r=z=='w'?[.08,.36,.14,.86]:z=='t'?[.12,.66,.15,.42]:z=='l'?[.12,.88,.12,.5]:[.15,.85,.2,.72];
  else if(k=='substack'&&st=='post')r=z=='s'?[.15,.85,.4,.6]:z=='w'?[.65,.92,.2,.78]:[.12,.88,.32,.62];
  else if(k=='youtube')r=st=='feed'?(z=='w'?[.08,.5,.32,.6]:[.1,.9,.16,.66]):[.1,.9,.32,.66];
  else if(k=='link')r=[.12,.88,.32,.55];
  else if(k=='image'&&st=='print')r=[.12,.88,.34,.72];
  else if(k=='note')r=[.88,.94,.25,.75];
  if(hl)r=[r[0],r[1],Math.max(r[2],.36),Math.max(r[3],.56)];
  return r;
}
// Where a point of the picture (fractions of the image) sits on a tile right now,
// as fractions of the tile. Follows object-fit, so it holds on any tile shape.
function imgFrac(it,el,ix,iy){
  const im=el&&el.querySelector('.body img');if(!im||!el.offsetWidth)return null;
  const nw=im.naturalWidth||it.iw,nh=im.naturalHeight||it.ih;if(!nw||!nh)return null;
  let x=0,y=0,n=im;while(n&&n!==el){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}
  const bw=im.offsetWidth,bh=im.offsetHeight,s=(getComputedStyle(im).objectFit=='contain'?Math.min:Math.max)(bw/nw,bh/nh);
  const rw=nw*s,rh=nh*s;
  return [(x+(bw-rw)/2+ix*rw)/el.offsetWidth,(y+(bh-rh)/2+iy*rh)/el.offsetHeight];
}
function pinsFor(it,el=els.get(it.id)){
  const v=voc(it),out=[],taken=[];
  const Z=zone(it);
  // the action bar's corner: narrow tiles lose a band across the top, wide ones the top right
  const narrow=it.size=='s'||it.size=='t',under=(x,y)=>narrow?x>.1&&y<(it.size=='t'?.17:.33):x>.5&&y<.34;
  it.c.filter(c=>!c.re).forEach(c=>{
    if(c.ix!=null){const f=imgFrac(it,el,c.ix,c.iy),k=v=>Math.min(.95,Math.max(.05,v));if(f)out.push({c,k:'pin',x:k(f[0]),y:k(f[1])})}
    else if(c.x!=null)out.push({c,k:'pin',x:c.x,y:c.y});
    else if(c.t!=null&&v.timed)out.push({c,k:'time'});
    else if(c.by!=ownerOf(it)){
      const h=hash(it.id+c.id);let x,y,n=0;
      do{x=Z[0]+((h>>n)%100)/100*(Z[1]-Z[0]);y=Z[2]+((h>>(n+7))%100)/100*(Z[3]-Z[2]);n++}
      // retry spots too close to another pin or under the action bar (top right)
      while(n<12&&(taken.some(p=>Math.abs(p[0]-x)<.13&&Math.abs(p[1]-y)<.16)||under(x,y)));
      taken.push([x,y]);out.push({c,k:'pin',x,y});
    }
  });
  return out.slice(0,7);
}
function bubble(it,p,D){
  const v=voc(it),c=p.c,n=(c.likes||0)+(c.l?1:0),reps=it.c.filter(r=>r.re==c.id).length;
  const x=p.k=='time'?c.t/D:p.x,sp=it.kind=='spotify'&&p.k=='time';
  const hz=x<.55?`left:calc(${x*100}% + 14px)`:`right:calc(${(1-x)*100}% + 14px)`;
  const vt=p.k=='time'?(sp?'top:66px':it.style=='feed'?'bottom:110px':'bottom:66px'):p.y<.5?`top:calc(${p.y*100}% - 18px)`:`bottom:calc(${(1-p.y)*100}% + 4px)`;
  return `<div class="bub" style="${hz};${vt}"><div class="bh">${avatar(c.by)}<b>${esc(nameOf(c.by,v))}</b>${esc(when(c.at,'compact'))}</div>
    <p>${c.t!=null?`<button class="tm" data-act="seek" data-t="${c.t}" type="button">${clock(c.t)}</button>`:''}${mention(c.text||'')}</p>
    <div class="ba"><button data-act="clike" data-c="${esc(c.id)}" class="${c.l?'on':''}" type="button">${ico(I.heart)}${n||''}</button><button data-act="reply" data-c="${esc(c.id)}" type="button">Reply</button>${reps?`<button data-act="talk" type="button">${reps} repl${reps>1?'ies':'y'}</button>`:''}</div></div>`;
}
function overlay(it){
  const v=voc(it),c=it.c,n=favCount(it);
  let h=(V.who=='home'||ownerOf(it)!=V.who?`<button class="ownr" data-go="${esc(ownerOf(it))}" type="button">${avatar(ownerOf(it))}${esc(ownerOf(it))}${demoTag(ownerOf(it))}</button>`:'')+`<div class="soc" style="--like:${LIKE_COLOR[v.th]}"><button class="${it.liked?'on':''}" data-act="like" type="button" aria-label="Like">${likeIcon(v,it.liked)}${n?num(n):''}</button><button data-act="talk" type="button" aria-label="Comments">${ico(I.bubble)}${c.length||''}</button><button class="sv${savedIn(it).length?' on':''}" data-act="save" type="button" aria-label="Save to a board">${ico('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>')}</button>${ownerOf(it)=='you'&&!visitor()?`<button class="nb" data-act="note" type="button" aria-label="${it.note?'Edit':'Add a'} note" title="${it.note?'Edit':'Add a'} note">${ico('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>')}</button>`:''}<button class="snd" data-act="rec" type="button" aria-label="Send as a rec" title="Send as a rec">${ico(I.share)}</button><button class="zm" data-act="zoom" type="button" aria-label="Enlarge" title="Enlarge">${ico('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>')}</button>${openBtn(it)}${ownerOf(it)!='you'?`<button class="add" data-act="compose" type="button">${ico('<path d="M12 5v14M5 12h14"/>',2.4)}<span>Comment</span></button>`:''}</div>`;
  const lh=it.hl[it.hl.length-1];
  if(lh&&it.kind!='substack')h+=`<div class="hlr"><span class="clamp3"><mark class="hl" data-hl="${esc(lh.id)}" style="--hl:${HL[lh.color]}">${esc(lh.q)}</mark></span></div>`;
  if(it.kind!='book'&&(+it.rating||ownerOf(it)=='you'))h+=rateHTML(it);
  const P=pinsFor(it),ts=P.filter(p=>p.k=='time'),D=ts.length?Math.max(...ts.map(p=>p.c.t))*1.15+5:1;
  const on=id=>openBub&&openBub.item==it.id&&openBub.c==id;
  if(ts.length)h+=`<div class="mstrip">${ts.map(p=>`<button class="md${on(p.c.id)?' on':''}${p.c.by=='you'?' me':''}${face(p.c.by).cls}" style="left:${p.c.t/D*100}%;${face(p.c.by).style}" data-act="bub" data-c="${esc(p.c.id)}" type="button" aria-label="${esc(p.c.by+' at '+clock(p.c.t))}">${face(p.c.by).txt}</button>`).join('')}</div>`;
  h+=P.filter(p=>p.k=='pin').map((p,i)=>`<button class="cpin${on(p.c.id)?' on':''}${p.c.by=='you'?' me':''}${face(p.c.by).cls}" style="left:${p.x*100}%;top:${p.y*100}%;${face(p.c.by).style};animation-delay:${i*60}ms" data-act="bub" data-c="${esc(p.c.id)}" type="button" aria-label="${esc(p.c.by)}'s comment">${face(p.c.by).txt}</button>`).join('');
  const ob=openBub&&openBub.item==it.id&&P.find(p=>p.c.id==openBub.c);
  if(ob)h+=bubble(it,ob,D);
  if(compose&&compose.item==it.id){
    const {x,y}=compose;
    const hz=x<.55?`left:calc(${x*100}% + 14px)`:`right:calc(${(1-x)*100}% + 14px)`;
    const vt=y<.5?`top:calc(${y*100}% - 18px)`:`bottom:calc(${(1-y)*100}% + 4px)`;
    h+=`<span class="cpin tmp me${face('you').cls}" style="left:${x*100}%;top:${y*100}%;${face('you').style}">${face('you').txt}</span><form class="bub cmp" data-cmp style="${hz};${vt}"><textarea name="text" rows="2" maxlength="2000" placeholder="${esc(voc(it).ph)}"></textarea><div class="crow">${v.timed?`<input name="t" placeholder="0:00" inputmode="numeric" aria-label="Timestamp">`:''}<small>Click to move</small><button class="cx" type="button" data-act="uncompose" aria-label="Cancel">${ico(I.x)}</button><button class="post" type="submit">${esc(v.btn)}</button></div></form>`;
  }
  return h;
}
// Your rating, in stars. The owner can click a star to set it (click it again to clear).
function rateHTML(it){
  const r=+it.rating||0,mine=ownerOf(it)=='you'&&!V.preview;
  const st=n=>{const f=r>=n?1:r>=n-.5?.5:0;return `<i class="${f==1?'f':f?'h':''}">★</i>`};
  if(!mine)return `<div class="rate" aria-label="Rated ${r} of 5">${[1,2,3,4,5].map(st).join('')}</div>`;
  return `<div class="rate${r?'':' unrated'}" role="group" aria-label="Your rating">${[1,2,3,4,5].map(n=>`<button type="button" data-act="rate" data-n="${n}" aria-label="${n} star${n>1?'s':''}">${st(n)}</button>`).join('')}</div>`;
}
function burst(it){
  const el=els.get(it.id);if(!el)return;
  const b=document.createElement('span');b.className='burst';b.innerHTML=ico(I.heart,0);
  el.querySelector('.ov').append(b);setTimeout(()=>b.remove(),800);
}
function toggleLike(it,force){
  const was=it.liked;it.liked=force??!it.liked;
  if(it.liked&&!was)burst(it);
  render();if(openId==it.id)renderDrawer();
}

const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
function tools(it){
  const st=styles(it);
  return SIZES.map(([k,n,p])=>`<button data-act="size" data-v="${k}" class="${it.size==k?'on':''}" title="${n}" aria-label="${n}" type="button">${ico(p)}</button>`).join('')
  +(st.length>1?`<select data-act="style" aria-label="Widget type">${st.map(s=>`<option value="${s}"${it.style==s?' selected':''}>${STYLE_NAMES[s]}</option>`).join('')}</select>`:'')
  +`<button data-act="fxmenu" class="fxb" type="button" aria-label="Finishes" title="Finishes">${ico('<path d="M12 3 3 8l9 5 9-5z"/><path d="M3 12.5l9 5 9-5M3 17l9 5 9-5"/>')}${fxList(it).length?`<small>${fxList(it).length}</small>`:''}</button>`
  +`<button data-act="grip" class="grip" title="Drag to move · arrow keys" aria-label="Move" type="button">${ico('<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',2.4)}</button>`
  +`<button data-act="edit" title="Edit" aria-label="Edit" type="button">${ico('<path d="M5 19l1.2-4.6L15.5 5l3.5 3.5-9.4 9.3z"/>')}</button>`
  +`<button data-act="del" title="Remove" aria-label="Remove" type="button">${ico(I.x)}</button>`;
}

const els=new Map();
let placing=null; // see place.js
let selId=null,dragPieceId=null; // see arrange.js
let pv=null;
const secs=new Map();
// A profile opens on its boards; only the All pieces board (#/who/all) lists everything.
const profOnly=()=>V.who!='home'&&!V.board&&!V.all;
function scopeItems(){if(V.board){const b=boardById(V.board);if(b)return boardItems(b)}if(profOnly())return [];return S.items.filter(it=>V.who=='home'?ORDER.includes(ownerOf(it)):ownerOf(it)==V.who)}
function render(){
  const mine=V.who=='you';
  if(!mine)S.edit=false;
  const bc=document.body.classList;
  bc.toggle('edit',!!S.edit);bc.toggle('show-mine',S.show=='mine');bc.toggle('show-none',S.show=='none');
  bc.toggle('v-home',V.who=='home');bc.toggle('visitor',visitor());bc.toggle('bth',!!(V.board&&boardThemeReady(boardById(V.board))));bc.toggle('v-you',mine);bc.toggle('v-other',!mine&&V.who!='home');bc.toggle('v-friends',V.tab=='friends');bc.toggle('tagged',!!V.tag);bc.toggle('previewing',V.who=='you'&&V.preview);bc.toggle('v-prof',profOnly());
  document.querySelectorAll('[data-show]').forEach(b=>b.classList.toggle('on',b.dataset.show==S.show));
  $('#editbtn').classList.toggle('on',!!S.edit);
  $('#homebtn').classList.toggle('on',V.who=='home');
  renderSide();
  $('#who').innerHTML=`${V.who=='home'?'':avatar(V.who)}<span>${esc(possessive(V.who))}</span>${demoTag(V.who)}${ico('<path d="M6 9l6 6 6-6"/>',2.2)}`;
  document.title=V.who=='home'?'Clipboard':possessive(V.who).replace(/^./,c=>c.toUpperCase());
  {const ph=profilePanel(),pe=$('#prof');if(pe._h!==ph){pe.innerHTML=ph;pe._h=ph}}
  const scope=scopeItems();
  $('#filters').innerHTML=`<button id="fbtn" type="button" aria-haspopup="true">${S.filter=='all'?'All media':`<i class="fd" style="background:${FCOL[S.filter]}"></i>${esc(FLABEL[S.filter])}`}${ico('<path d="M6 9l6 6 6-6"/>',2.2)}</button>${V.tag?`<button class="tagx on" data-tag="${esc(V.tag)}" type="button" aria-label="Clear tag ${esc(V.tag)}">#${esc(V.tag)}${ico(I.x,2.2)}</button>`:''}`;
  const list=scope.filter(it=>(S.filter=='all'||it.kind==S.filter)&&(!V.tag||tagsOf(it).includes(V.tag)));
  const ids=new Set(S.items.map(i=>i.id));
  for(const [id,el] of els)if(!ids.has(id)){el.remove();els.delete(id)}
  // groups
  let groups;
  if(V.who=='home'){
    const m=new Map();
    [...list].sort((a,b)=>b.at-a.at).forEach(it=>{const k=dayKey(it.at);if(!m.has(k))m.set(k,{k,t:it.at,items:[]});m.get(k).items.push(it)});
    groups=[...m.values()];
  }else{const bb=V.board&&boardById(V.board);groups=bb&&!bb.all?boardGroups(bb,list):[{k:'all',items:list}]}
  const shown=new Set(list.map(i=>i.id));
  for(const [id,el] of els)if(!shown.has(id)&&el.isConnected){if(pv&&pv.el===el)stopPv();el.remove()}
  const keep=new Set(groups.map(g=>g.k));
  for(const [k,sec] of secs)if(!keep.has(k)){sec.remove();secs.delete(k)}
  grid.querySelector('.empty')?.remove();
  const nt=notesTile();
  if(!nt)document.querySelector('.ntile')?.remove();
  groups.forEach((g,gi)=>{
    let sec=secs.get(g.k);
    if(!sec){sec=document.createElement('section');sec.className='day';sec.innerHTML='<h2 class="dayh"></h2><div class="grid"></div>';secs.set(g.k,sec)}
    if(grid.children[gi]!==sec)grid.insertBefore(sec,grid.children[gi]||null);
    const h2=sec.firstChild,gr=sec.lastChild;
    if(g.sec||V.board)paintSec(sec,h2,gr,boardById(V.board),g);
    else if(V.who=='home'&&dayLabel(g.t)!='Today'){const who=[...new Set(g.items.map(ownerOf))];h2.hidden=false;h2.innerHTML=`${esc(dayLabel(g.t))}<span class="faces">${who.slice(0,8).map(p=>avatar(p)).join('')}</span>`}
    else h2.hidden=true;
    g.items.forEach((it,i)=>{
      const st=styles(it);if(!st.includes(it.style))it.style=st[0];
      let el=els.get(it.id);
      if(!el){el=document.createElement('div');el.dataset.id=it.id;el.innerHTML='<div class="body"></div><div class="ov"></div><div class="tools glass"></div><div class="capt"></div><i class="fxa"></i>';els.set(it.id,el)}
      const sig=JSON.stringify([it.style,it.size,it.title,it.sub,it.desc,it.cat,it.image,it.img,it.logo,it.url,it.tint,it.date,it.year,it.start,playing.has(it.id),it.kind=='substack'?[it.liked,it.c.length,it.hl]:0]);
      if(el._sig!==sig){if(pv&&pv.el===el)stopPv();el.children[0].innerHTML=inner(it);el._sig=sig}
      const anch=it.c.some(c=>c.ix!=null),im=anch&&el.querySelector('.body img');
      const osig=JSON.stringify([S.pfp,it.c,it.hl,it.liked,it.fav,it.rating,V.preview,anch?[el.offsetWidth,el.offsetHeight,im?.naturalWidth]:0,openBub?.item==it.id?openBub.c:0,V.who=='home'||ownerOf(it)!=V.who,savedIn(it).length>0,compose?.item==it.id?[compose.x,compose.y]:0]);
      if(el._osig!==osig){const kb=[...el.children[1].querySelectorAll('.burst')];el.children[1].innerHTML=overlay(it);kb.forEach(b=>el.children[1].append(b));el._osig=osig}
      el.children[2].innerHTML=S.edit?tools(it):'';
      {const c=caption(it);if(el.children[3]._h!==c){el.children[3].innerHTML=c;el.children[3]._h=c}}
      el.className=`w${el.children[3]._h?' hascap':''} k-${it.kind} s-${it.size} st-${it.style}${fxClass(it)}${openId==it.id?' open':''}${openBub?.item==it.id?' bubo':''}${compose?.item==it.id?' composing':''}${placing?.ids.includes(it.id)?' placing':''}${S.edit&&selId==it.id?' sel':''}${dragPieceId==it.id?' lifted':''}`;
      el.style.setProperty('--r',((hash(it.id)%25)-12)/10+'deg');
      {const bg=bgOf(it);if(bg){el.style.setProperty('--mat',bg.color);el.classList.add('has-mat');if(bg.key)el.classList.add('mat-'+bg.key);if(bg.color=='#1b1a19'||(!bg.key&&lum(bg.color)<.45))el.classList.add('mat-dark')}else el.style.removeProperty('--mat')}
      if(gr.children[i]!==el)gr.insertBefore(el,gr.children[i]||null);
    });
    const keepNt=nt&&gi==(nt._end?groups.length-1:0);
    [...gr.children].slice(g.items.length).forEach(c=>{if(!(keepNt&&c===nt))c.remove()});
    if(keepNt&&nt.parentNode!==gr)gr.append(nt);
  });
  if(!list.length&&!profOnly())grid.insertAdjacentHTML('beforeend',`<p class="empty">${mine&&S.filter=='all'?'⌘V':'—'}</p>`);
  save();
  renderStickies();
}

/* image fallbacks */
document.addEventListener('load',e=>{const i=e.target;if(i.tagName=='IMG'&&i.dataset.fb&&i.naturalWidth<=120&&i.src!=i.dataset.fb)i.src=i.dataset.fb},true);
document.addEventListener('error',e=>{const i=e.target;if(i.tagName!='IMG')return;if(i.dataset.orig&&i.src!=i.dataset.orig){i.src=i.dataset.orig;return}if(i.dataset.fb&&i.src!=i.dataset.fb)i.src=i.dataset.fb;else i.classList.add('broken')},true);

/* ---------- YouTube hover preview ---------- */
function startPv(w,it){
  const m=w.querySelector('[data-mount]');if(!m||!pv)return;
  const W=m.clientWidth,Hh=m.clientHeight,k=1.14;
  let fw,fh;if(W/Hh>16/9){fw=W;fh=W*9/16}else{fh=Hh;fw=Hh*16/9}
  fw*=k;fh*=k;
  const f=document.createElement('iframe');
  f.className='pvf';f.title='Preview';f.allow='autoplay; encrypted-media';f.tabIndex=-1;
  f.style.cssText=`width:${fw}px;height:${fh}px;left:${(W-fw)/2}px;top:${(Hh-fh)/2}px`;
  const id=encodeURIComponent(it.eid);
  f.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&rel=0&playsinline=1&disablekb=1&iv_load_policy=3&fs=0&loop=1&playlist=${id}`;
  f.onload=()=>setTimeout(()=>f.classList.add('on'),650);
  m.append(f);
  m.insertAdjacentHTML('beforeend',`<span class="mute">${ico('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#fff" stroke="#fff"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="#fff"/>',2)}</span>`);
  w.classList.add('pv');pv.frame=f;
}
function stopPv(){
  if(!pv)return;clearTimeout(pv.t);pv.frame?.remove();pv.el.querySelector('.mute')?.remove();pv.el.classList.remove('pv');pv=null;
}
grid.addEventListener('pointerover',e=>{
  if(S.edit||e.pointerType=='touch')return;
  const w=e.target.closest('.w.k-youtube');if(!w||pv?.el===w)return;
  stopPv();
  const it=S.items.find(x=>x.id==w.dataset.id);
  if(!it||!it.eid||playing.has(it.id))return;
  pv={el:w,t:setTimeout(()=>startPv(w,it),550)};  // a pause, so sweeping across the board doesn't spin up players
});
grid.addEventListener('pointerout',e=>{if(pv&&!pv.el.contains(e.relatedTarget))stopPv()});
document.addEventListener('pointerover',e=>{
  if(S.edit||sdrag){liftFor(null);return}
  const st=e.target.closest?.('.sticky'),w=e.target.closest?.('.w');
  liftFor(st?S.stickies.find(x=>x.id==st.dataset.sid)?.anchor||null:w?w.dataset.id:null);
});
grid.addEventListener('dblclick',e=>{
  if(S.edit||e.target.closest('button,iframe,.bub'))return;
  const it=itemOf(e.target);if(!it)return;
  e.preventDefault();getSelection()?.removeAllRanges();toggleLike(it,true);
});

/* pins anchored to a picture move with it: once it loads, and when tiles resize */
let pinT=0;
const rePin=()=>{clearTimeout(pinT);pinT=setTimeout(()=>{render();if(typeof focusId!='undefined'&&focusId)focusEl.querySelectorAll('.rs').forEach(s=>refresh(s.dataset.id,{rail:false,pins:true}))},60)};
document.addEventListener('load',e=>{const i=e.target;if(i.tagName!='IMG')return;const w=i.closest('.w');const it=w&&S.items.find(x=>x.id==w.dataset.id);if(it&&it.c.some(c=>c.ix!=null))rePin()},true);
