// Viewer: a Reels-style vertical feed of the pieces in view. Opened from the
// enlarge button on a piece. Scroll (or arrow keys, j/k) moves one piece at a
// time. Each piece has an action rail (profile, like, comments, save, pins,
// open in source) and a comments sheet. Pins can be hidden; the choice sticks.
// Esc closes the sheet first, then the viewer.

const focusEl=$('#focus');
let focusId=null,sheetOn=false,rReply=null,rBub=null,reelIO=null,liveIO=null;
const FI={
  heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  bubble:'<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>',
  save:'<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',
  pinOn:'<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  pinOff:'<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><path d="M4 4l16 16"/>',
  up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>'
};
const reelItem=id=>S.items.find(x=>x.id==id);
const slideOf=id=>focusEl.querySelector(`.rs[data-id="${CSS.escape(id)}"]`);
const pinsShown=()=>S.reelPins!==false;
// The viewer follows the page as you read it: section by section, and within
// each one row by row, left to right (the grid can fill gaps out of list order).
function focusList(){
  grid.querySelectorAll('.w[data-id]').forEach(w=>w.getAnimations().forEach(a=>a.finish()));  // where tiles land, not mid-glide
  return [...grid.querySelectorAll('.day')].flatMap(sec=>[...sec.querySelectorAll('.w[data-id]')]
    .map(w=>({id:w.dataset.id,r:w.getBoundingClientRect()})).filter(o=>o.r.width)
    .sort((a,b)=>Math.abs(a.r.top-b.r.top)>8?a.r.top-b.r.top:a.r.left-b.r.left).map(o=>o.id));
}

/* sizes: fit each piece beside the rail (and the sheet, on wide screens) */
function fitSize(it){
  const phone=innerWidth<=700,side=!phone&&sheetOn?380:0;
  const shrunk=phone&&sheetOn;
  // phone: the piece spans the screen; actions and caption sit under it as one centered block
  const vw=innerWidth-side-(shrunk?24:phone?16:220),vh=shrunk?innerHeight*.32-20:innerHeight-(phone?260:130);
  const ar={s:1,w:16/9,t:.66,l:1,xl:16/9}[it.size]||1;
  const r=['substack','note','link'].includes(it.kind)?Math.max(ar,1.25):ar;
  const w=Math.min(vw,vh*r,r>=1?1080:700);
  return [Math.round(w),Math.round(w/r)];
}
function sizeAll(){
  focusEl.querySelectorAll('.rs').forEach(s=>{
    const it=reelItem(s.dataset.id);if(!it)return;
    const [w,h]=fitSize(it),fw=s.querySelector('.fw');
    fw.style.setProperty('--fw',w+'px');fw.style.setProperty('--fh',h+'px');
  });
}

/* one slide */
function railHTML(it){
  const o=ownerOf(it),n=favCount(it),src=srcName(it);
  return `<button class="rav" type="button" data-f="owner" aria-label="${esc(o)}'s clipboard">${avatar(o)}</button>
    <button type="button" data-f="like" class="${it.liked?'on':''}" aria-label="Like">${ico(FI.heart)}<small>${n?num(n):''}</small></button>
    <button type="button" data-f="talk" class="${sheetOn?'on':''}" aria-label="Comments">${ico(FI.bubble)}<small>${it.c.length||''}</small></button>
    <button type="button" data-f="save" class="${savedIn(it).length?'on':''}" aria-label="Save to a board">${ico(FI.save)}<small>Save</small></button>
    <button type="button" data-f="rec" aria-label="Send as a rec">${ico(I.share)}<small>Send</small></button>
    <button type="button" data-f="pins" class="${pinsShown()?'':'off'}" aria-label="${pinsShown()?'Hide':'Show'} pins">${ico(pinsShown()?FI.pinOn:FI.pinOff)}<small>Pins</small></button>
    ${src?`<a href="${esc(it.url)}" target="_blank" rel="noopener" aria-label="Open in ${esc(src)}">${ico(OPEN_ICO)}<small>${esc(src)}</small></a>`:''}`;
}
function pinsHTML(it){
  return pinsFor(it,slideOf(it.id)?.querySelector('.fw')).filter(p=>p.k=='pin').map(p=>{
    const f=face(p.c.by),on=rBub==p.c.id,left=p.x<.55;
    const bub=on?`<div class="rbub" style="${left?'left':'right'}:${(left?p.x:1-p.x)*100}%;top:calc(${p.y*100}% + 6px)"><b>${esc(nameOf(p.c.by,{}))}</b><p>${mention(p.c.text||'')}</p></div>`:'';
    return `<button class="cpin${on?' on':''}${f.cls}" style="left:${p.x*100}%;top:${p.y*100}%;${f.style}" data-f="pin" data-c="${esc(p.c.id)}" type="button" aria-label="${esc(p.c.by)}'s comment">${f.txt}</button>${bub}`;
  }).join('');
}
function capHTML(it){
  const tags=tagsOf(it);
  return `${it.note?`<p class="fnote">${esc(it.note)}</p>`:''}<p><b>${esc(NAMES[ownerOf(it)]||ownerOf(it))}</b>${it.title?' · '+esc(it.title):''}${tags.length?' · '+tags.map(t=>'#'+esc(t)).join(' '):''}</p>`;
}
function slideHTML(it){
  return `<section class="rs" data-id="${esc(it.id)}"><div class="rstage">
    <div class="w fw k-${it.kind} s-${it.size} st-${it.style}${fxClass(it)}${bgOf(it)?' has-mat'+(bgOf(it).key?' mat-'+bgOf(it).key:''):''}" style="${bgOf(it)?'--mat:'+bgOf(it).color+';':''}--r:0deg" data-id="${esc(it.id)}"><div class="body"></div><div class="rpins"></div></div>
    <div class="rail">${railHTML(it)}</div></div><div class="rcap">${capHTML(it)}</div></section>`;
}
// Only slides near the screen hold their embed; far ones are emptied.
function fill(s,on){
  const it=reelItem(s.dataset.id);if(!it)return;
  const body=s.querySelector('.body');
  if(on&&!body.firstChild){body.innerHTML=inner(it,true);s.querySelector('.rpins').innerHTML=pinsHTML(it)}
  if(!on&&body.firstChild&&!playing.has(it.id)){body.innerHTML='';s.querySelector('.rpins').innerHTML=''}
}
function refresh(id,{rail=true,pins=false,body=false}={}){
  const s=slideOf(id),it=reelItem(id);if(!s||!it)return;
  if(rail)s.querySelector('.rail').innerHTML=railHTML(it);
  if(pins&&s.querySelector('.body').firstChild)s.querySelector('.rpins').innerHTML=pinsHTML(it);
  if(body)s.querySelector('.body').innerHTML=inner(it,true);
}

/* comments sheet */
function sheetHTML(it){
  const v=voc(it),top=it.c.filter(c=>!c.re),kids=id=>it.c.filter(c=>c.re==id);
  const row=(c,rep)=>`<div class="rc${rep?' rep':''}">${avatar(c.by)}<div class="rcb"><div class="rch"><b>${esc(nameOf(c.by,{}))}</b><span>${esc(when(c.at,v.time))}</span></div>
    <p>${c.t!=null?`<span class="tm">${clock(c.t)}</span>`:''}${mention(c.text||'')}</p>
    <div class="rca"><button type="button" data-f="clike" data-c="${esc(c.id)}" class="${c.l?'on':''}" aria-label="Like comment">${ico(FI.heart)}</button><button type="button" data-f="reply" data-c="${esc(c.id)}">Reply</button>${c.by=='you'?`<button type="button" data-f="cdel" data-c="${esc(c.id)}">Delete</button>`:''}</div></div></div>`;
  const rto=rReply&&it.c.find(c=>c.id==rReply);
  return `<div class="shd"><b>Comments</b><span>${it.c.length||''}</span><button type="button" data-f="sheet" aria-label="Close comments">${ico(I.x)}</button></div>
    <div class="sl">${top.length?top.map(c=>row(c)+kids(c.id).map(k=>row(k,true)).join('')).join(''):'<p class="sempty">No comments yet.</p>'}</div>
    <form class="sf" data-f="post">${rto?`<div class="sre">Replying to ${esc(nameOf(rto.by,{}))}<button type="button" data-f="unreply" aria-label="Cancel reply">${ico(I.x)}</button></div>`:''}<div class="sfr">${avatar('you')}<input name="text" autocomplete="off" placeholder="Add a comment…" aria-label="Add a comment"><button type="submit">Post</button></div></form>`;
}
function renderSheet(keepInput){
  const sh=focusEl.querySelector('.sheet');if(!sh)return;
  const it=reelItem(focusId);if(!sheetOn||!it){sh.innerHTML='';return}
  const val=keepInput?sh.querySelector('input')?.value:'';
  sh.innerHTML=sheetHTML(it);
  if(val)sh.querySelector('input').value=val;
}
function setSheet(on){
  sheetOn=on;focusEl.classList.toggle('sheet-on',on);renderSheet();sizeAll();
  if(focusId){refresh(focusId);slideOf(focusId)?.scrollIntoView({block:'start'})}
  if(on&&innerWidth>700)setTimeout(()=>focusEl.querySelector('.sheet input')?.focus({preventScroll:true}),60);
}

/* open, move, close */
function setActive(id){
  if(id==focusId)return;
  const prev=focusId;focusId=id;rBub=null;rReply=null;
  if(prev&&playing.delete(prev))refresh(prev,{rail:false,body:true});
  if(prev)refresh(prev,{rail:false,pins:true});
  if(sheetOn){renderSheet();refresh(id)}
}
function openFocus(id){
  const it=reelItem(id);if(!it)return;
  stopPv();closePops();
  let ids=focusList();if(!ids.includes(id))ids=[id];
  focusId=id;rBub=null;rReply=null;
  if(playing.size){playing.clear();render()}  // nothing keeps playing behind the viewer
  focusEl.className=(pinsShown()?'':'nopins')+(sheetOn?' sheet-on':'');
  focusEl.innerHTML=`<div class="reel">${ids.map(x=>slideHTML(reelItem(x))).join('')}</div>
    <div class="rtop"><button type="button" data-f="close" aria-label="Close">${ico(I.x)}</button></div>
    <div class="rnav"><button type="button" data-f="prev" aria-label="Previous">${ico(FI.up)}</button><button type="button" data-f="next" aria-label="Next">${ico(FI.down)}</button></div>
    <aside class="sheet" aria-label="Comments"></aside>`;
  focusEl.hidden=false;document.body.style.overflow='hidden';
  sizeAll();
  const reel=focusEl.querySelector('.reel');
  reelIO=new IntersectionObserver(es=>es.forEach(e=>fill(e.target,e.isIntersecting)),{root:reel,rootMargin:'100% 0px'});
  liveIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)setActive(e.target.dataset.id)}),{root:reel,threshold:.6});
  reel.querySelectorAll('.rs').forEach(s=>{reelIO.observe(s);liveIO.observe(s)});
  const s=slideOf(id);fill(s,true);s.scrollIntoView({block:'start'});
  renderSheet();
}
function closeFocus(){
  if(!focusId)return;
  reelIO?.disconnect();liveIO?.disconnect();
  if(playing.delete(focusId))render();
  focusId=null;rBub=null;rReply=null;
  focusEl.hidden=true;focusEl.innerHTML='';focusEl.className='';document.body.style.overflow='';
}
function stepFocus(d){
  const all=[...focusEl.querySelectorAll('.rs')],i=all.findIndex(s=>s.dataset.id==focusId),n=all[i+d];
  if(!n)return;
  fill(n,true);n.scrollIntoView({block:'start'});setActive(n.dataset.id);
}

focusEl.addEventListener('click',e=>{
  const b=e.target.closest('[data-f]');
  if(!b){
    if(e.target.closest('[data-act=play]')){
      e.preventDefault();e.stopPropagation();
      const s=e.target.closest('.rs'),it=s&&reelItem(s.dataset.id);
      if(it){it.start=it.start||0;playing.add(it.id);s.querySelector('.body').innerHTML=inner(it,true)}
    }else if(rBub&&!e.target.closest('.rbub')){rBub=null;refresh(focusId,{rail:false,pins:true})}
    else if(e.target.matches('.rs,.rstage'))closeFocus();
    return;
  }
  if(b.dataset.f=='post')return;
  e.preventDefault();e.stopPropagation();
  const s=b.closest('.rs'),it=reelItem(s?s.dataset.id:focusId);
  switch(b.dataset.f){
    case 'close':closeFocus();break;
    case 'prev':stepFocus(-1);break;
    case 'next':stepFocus(1);break;
    case 'owner':if(it){const o=ownerOf(it);closeFocus();go(o)}break;
    case 'like':if(it){toggleLike(it);refresh(it.id)}break;
    case 'talk':if(it){if(it.id!=focusId)setActive(it.id);setSheet(!sheetOn)}break;
    case 'sheet':setSheet(false);break;
    case 'save':if(it)openSavePicker(it,b);break;
    case 'rec':if(it)openRecDlg(it);break;
    case 'pins':
      S.reelPins=!pinsShown();rBub=null;focusEl.classList.toggle('nopins',!pinsShown());
      focusEl.querySelectorAll('.rs').forEach(x=>refresh(x.dataset.id));save();break;
    case 'pin':if(it){rBub=rBub==b.dataset.c?null:b.dataset.c;refresh(it.id,{rail:false,pins:true})}break;
    case 'clike':{const c=it?.c.find(x=>x.id==b.dataset.c);if(c){c.l=!c.l;render();renderSheet(true)}break}
    case 'reply':rReply=b.dataset.c;renderSheet(true);focusEl.querySelector('.sheet input')?.focus();break;
    case 'unreply':rReply=null;renderSheet(true);break;
    case 'cdel':{
      if(!it)break;const i=it.c.findIndex(x=>x.id==b.dataset.c);if(i<0||it.c[i].by!='you')break;
      const [gone]=it.c.splice(i,1),redo=()=>{render();renderSheet(true);refresh(it.id,{pins:true})};redo();
      toast('Deleted',()=>{it.c.splice(i,0,gone);redo()});break}
  }
},true);
focusEl.addEventListener('submit',e=>{
  if(!e.target.matches('[data-f=post]'))return;
  e.preventDefault();e.stopPropagation();
  const it=reelItem(focusId),inp=e.target.querySelector('input'),text=inp.value.trim();
  if(!it||!text)return inp.focus();
  const c={id:uid(),by:'you',at:Date.now(),text:text.slice(0,2000)};
  const p=rReply&&it.c.find(x=>x.id==rReply);if(p)c.re=p.re||p.id;
  it.c.push(c);rReply=null;render();renderSheet();refresh(it.id);
  const l=focusEl.querySelector('.sheet .sl');if(l)l.scrollTop=l.scrollHeight;
  focusEl.querySelector('.sheet input')?.focus();
},true);
document.addEventListener('keydown',e=>{
  if(!focusId)return;
  if(e.key=='Escape'){e.stopImmediatePropagation();if(sheetOn)setSheet(false);else closeFocus();return}
  if(e.target.closest?.('input,textarea'))return;
  if(['ArrowDown','ArrowRight','j'].includes(e.key)){e.preventDefault();stepFocus(1)}
  if(['ArrowUp','ArrowLeft','k'].includes(e.key)){e.preventDefault();stepFocus(-1)}
},true);
addEventListener('resize',()=>{if(focusId)sizeAll()});
