// Focus: one piece large on screen. Opened from the expand button on a piece;
// arrows step through the pieces in view, Esc closes.

const focusEl=$('#focus');
let focusId=null;
function focusList(){return [...els.keys()].filter(id=>els.get(id).isConnected)}
function openFocus(id){
  const it=S.items.find(x=>x.id==id);if(!it)return;
  stopPv();closePops();
  focusId=id;
  const vw=innerWidth-(innerWidth>700?160:24),vh=innerHeight-(innerWidth>700?150:170);
  const ar={s:1,w:16/9,t:.66,l:1,xl:16/9}[it.size]||1;
  const r=it.kind=='substack'||it.kind=='note'||it.kind=='link'?Math.max(ar,1.25):ar;
  let w=Math.min(vw,vh*r,r>=1?1180:760),h=w/r;
  const list=focusList(),i=list.indexOf(id);
  playing.delete(id);
  focusEl.innerHTML=`<div class="w fw k-${it.kind} s-${it.size} st-${it.style}${it.fx?' fx-'+it.fx:''}" data-id="${esc(it.id)}" style="--fw:${Math.round(w)}px;--fh:${Math.round(h)}px;--r:0deg"><div class="body">${inner(it)}</div></div>
    <div class="fbar"><button type="button" data-f="like" class="${it.liked?'on':''}" aria-label="Like">${ico(I.heart||'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>')}</button><button type="button" data-f="talk" aria-label="Comments">${ico('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>')}${it.c.length||''}</button><button type="button" data-f="save" class="${savedIn(it).length?'on sv':''}" aria-label="Save to a board">${ico('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>')}Save</button>${srcName(it)?`<a class="fopen" href="${esc(it.url)}" target="_blank" rel="noopener">${ico(OPEN_ICO)}Open in ${esc(srcName(it))}</a>`:''}<button type="button" data-f="close" aria-label="Close">${ico(I.x)}</button></div>
    ${i>0?`<button class="fnav fprev" type="button" data-f="prev" aria-label="Previous">${ico('<path d="M15 5l-7 7 7 7"/>')}</button>`:''}
    ${i>=0&&i<list.length-1?`<button class="fnav fnext" type="button" data-f="next" aria-label="Next">${ico('<path d="M9 5l7 7-7 7"/>')}</button>`:''}
    <div class="fcap">${it.note?`<p class="fnote">${esc(it.note)}</p>`:''}<p><b>${esc(NAMES[ownerOf(it)]||ownerOf(it))}</b>${it.title?' · '+esc(it.title):''}${tagsOf(it).length?` · ${tagsOf(it).map(t=>'#'+esc(t)).join(' ')}`:''}</p></div>`;
  focusEl.hidden=false;document.body.style.overflow='hidden';
}
function closeFocus(){if(!focusId)return;if(playing.delete(focusId))render();focusId=null;focusEl.hidden=true;focusEl.innerHTML='';document.body.style.overflow=''}
function stepFocus(d){const l=focusList(),i=l.indexOf(focusId);if(i<0)return;const n=l[i+d];if(n)openFocus(n)}
focusEl.addEventListener('click',e=>{
  const b=e.target.closest('[data-f]');
  if(!b){if(e.target===focusEl)closeFocus();if(e.target.closest('[data-act=play]')){e.preventDefault();e.stopPropagation();const it=S.items.find(x=>x.id==focusId);if(it){it.start=it.start||0;const fw=focusEl.querySelector('.fw .body');playing.add(it.id);fw.innerHTML=inner(it)}}return}
  e.stopPropagation();
  const it=S.items.find(x=>x.id==focusId);
  switch(b.dataset.f){
    case 'close':closeFocus();break;
    case 'prev':stepFocus(-1);break;
    case 'next':stepFocus(1);break;
    case 'like':if(it){toggleLike(it);b.classList.toggle('on',!!it.liked)}break;
    case 'talk':if(it){const id=it.id;closeFocus();openDrawer(id,'comments')}break;
    case 'save':if(it)openSavePicker(it,b);break;
  }
},true);
document.addEventListener('keydown',e=>{
  if(!focusId)return;
  if(e.key=='Escape'){e.stopImmediatePropagation();closeFocus()}
  if(e.key=='ArrowRight')stepFocus(1);
  if(e.key=='ArrowLeft')stepFocus(-1);
},true);
