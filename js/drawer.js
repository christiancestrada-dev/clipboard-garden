// Comment panel: tabs, comments, moments, highlights

/* ---------- drawer ---------- */
const dr=$('#dr');
const phone=()=>matchMedia('(max-width:700px)').matches;
let flashC=null;
function openDrawer(id,t){
  if(openId!=id){replyTo=null;pendingPin=null}
  openId=id;const it=S.items.find(x=>x.id==id);
  tab=t||(tab=='moments'&&!hasMoments(it)?'comments':tab=='highlights'&&!it?'comments':tab);
  renderDrawer(true);render();
}
function closeDrawer(){openId=null;flashC=null;dr.classList.remove('on');document.body.classList.remove('dr-open');render()}
const hasMoments=it=>it&&(voc(it).timed||it.kind=='image');
const delBtn=(c,kind='c')=>c.by=='you'?`<button class="del" data-act="cdel" data-kind="${kind}" data-c="${esc(c.id)}" type="button" aria-label="Delete">${ico(I.x)}</button>`:'';
const mention=s=>esc(s).replace(/(^|\s)(@\w+)/g,'$1<span class="at">$2</span>');
function commentRow(it,v,x,rep){
  const n=(x.likes||0)+(x.l?1:0);
  const lk=icon=>`<button data-act="clike" data-c="${x.id}" class="${x.l?'on':''}" type="button" aria-label="Like">${ico(icon)}${n||''}</button>`;
  const acts=v.th=='yt'?`${lk(I.thumb)}<button type="button" aria-label="Dislike">${ico(I.thumbd)}</button><button type="button" data-act="reply" data-c="${x.id}">Reply</button>`
    :v.th=='lb'?`<button data-act="clike" data-c="${x.id}" class="${x.l?'on':''}" type="button">${ico(I.heart)}${n?n+' ':''}Like</button><button type="button" data-act="reply" data-c="${x.id}">Reply</button>`
    :v.th=='x'?`<button type="button" data-act="reply" data-c="${x.id}">${ico(I.bubble)}</button><button type="button">${ico(I.restack)}</button>${lk(I.heart)}`
    :`${lk(v.like=='star'?I.star:I.heart)}<button type="button" data-act="reply" data-c="${x.id}">Reply</button>`;
  const ts=x.t!=null?`<button class="tm" data-act="seek" data-t="${x.t}" type="button">${clock(x.t)}</button>`:'';
  return `<div class="cm${rep?' rep':''}" data-cid="${esc(x.id)}">${avatar(x.by)}<div style="flex:1;min-width:0;padding-right:22px"><div class="hd"><b>${esc(nameOf(x.by,v))}</b>${esc(when(x.at,v.time))}</div><p>${ts}${mention(x.text||'')}</p><div class="ac">${acts}</div></div>${delBtn(x)}</div>`;
}
function listFor(it,v){
  if(tab=='moments'){
    if(it.kind=='image'){
      const pins=it.c.filter(x=>x.x!=null);
      return `<div class="pinbox" data-pinbox>${img(pic(it),'')}${pins.map(x=>`<span class="pin" style="left:${x.x*100}%;top:${x.y*100}%;background:${PEOPLE[x.by]}" data-tip="${esc(x.text)}">${esc(x.by[0].toUpperCase())}</span>`).join('')}${pendingPin?`<span class="pin tmp" style="left:${pendingPin.x*100}%;top:${pendingPin.y*100}%">+</span>`:''}</div>`
        +pins.map(x=>`<div class="row2" data-cid="${esc(x.id)}">${avatar(x.by)}<p><b>${esc(nameOf(x.by,v))}</b> ${mention(x.text)}</p>${delBtn(x)}</div>`).join('');
    }
    const ts=it.c.filter(x=>x.t!=null).sort((a,b)=>a.t-b.t);
    return ts.length?ts.map(x=>`<div class="row2" data-cid="${esc(x.id)}">${avatar(x.by)}<button class="tm" data-act="seek" data-t="${x.t}" type="button">${clock(x.t)}</button><p>${mention(x.text)}</p>${delBtn(x)}</div>`).join(''):'<p class="empty2">No moments yet</p>';
  }
  if(tab=='highlights'){
    return it.hl.length?it.hl.map(h=>`<div class="hlb"><div class="q"><mark class="hl" data-hl="${esc(h.id)}" style="--hl:${HL[h.color]||HL.yellow}">${esc(h.q)}</mark></div><div class="hby">${avatar(h.by)}<b>${esc(nameOf(h.by,v))}</b>${esc(when(h.at,v.time))}</div>${h.note?`<p>${mention(h.note)}</p>`:''}${delBtn(h,'h')}</div>`).join(''):'<p class="empty2">No highlights yet</p>';
  }
  const top=it.c.filter(x=>!x.re&&(x.x==null||it.kind!='image')&&(x.t==null||x.text));
  if(!it.c.length)return '<p class="empty2">No comments yet</p>';
  return top.map(x=>commentRow(it,v,x)+it.c.filter(r=>r.re==x.id).map(r=>commentRow(it,v,r,true)).join('')).join('');
}
function composer(it,v){
  const send=label=>`<button class="send" type="submit">${esc(label||v.btn)}</button>`;
  if(tab=='moments'&&it.kind=='image')return `<textarea name="text" rows="2" maxlength="2000" placeholder="${pendingPin?esc(v.ph):'Click the image to drop a pin'}"></textarea><div class="frow">${send()}</div>`;
  if(tab=='moments')return `<div class="frow"><input class="tin" type="text" name="t" placeholder="0:00" inputmode="numeric" aria-label="Timestamp">${send()}</div><textarea name="text" rows="2" maxlength="2000" placeholder="${esc(v.ph)}"></textarea>`;
  if(tab=='highlights')return `<textarea name="q" rows="2" maxlength="600" placeholder="Paste a line to highlight"></textarea><div class="frow"><div class="hlsw">${Object.entries(HL).map(([k,c],i)=>`<input type="radio" name="color" value="${k}" id="hl-${k}"${i==0?' checked':''}><label for="hl-${k}" style="background:${c}" title="${k}"></label>`).join('')}</div>${send('Highlight')}</div><input type="text" name="note" placeholder="Note (optional)">`;
  const r=replyTo&&it.c.find(x=>x.id==replyTo);
  return `${r?`<div class="rto">Replying to <b>${esc(nameOf(r.by,v))}</b><button type="button" data-act="unreply" aria-label="Cancel reply">${ico(I.x)}</button></div>`:''}<textarea name="text" rows="2" maxlength="2000" placeholder="${esc(v.ph)}"></textarea><div class="frow">${send()}</div>`;
}
function renderDrawer(focus){
  const it=S.items.find(x=>x.id==openId);
  if(!it){dr.classList.remove('on');return}
  const v=voc(it),n=favCount(it);
  if(tab=='moments'&&!hasMoments(it))tab='comments';
  dr.className=`on pf-${v.th}`;
  dr.style.setProperty('--like',LIKE_COLOR[v.th]=='#fff'?'#0f0f0f':LIKE_COLOR[v.th]);
  const by=[...(it.liked?['you']:[]),...(it.favBy||[])];
  const likers=by.length?`Liked by <b>${esc(by[0])}</b>${n>1?` and <b>${num(n-1)} other${n>2?'s':''}</b>`:''}`:'Be the first to like this';
  const moments=it.c.filter(x=>x.t!=null||x.x!=null).length;
  dr.innerHTML=`<div class="dh">${img(pic(it),'')}<div class="t"><b>${esc(it.title||(it.desc||'').slice(0,60)||KINDS[it.kind].label)}</b><span>${esc([it.sub,KINDS[it.kind].label].filter(Boolean).join(' · '))}</span></div><button class="x" data-act="dclose" type="button" aria-label="Close">${ico(I.x)}</button></div>
    <div class="lkr"><button class="${it.liked?'on':''}" data-act="like" type="button" aria-label="Like">${likeIcon(v,it.liked)}</button><span class="faces">${by.slice(0,3).map(p=>avatar(p)).join('')}</span><span>${likers}</span></div>
    <div class="tabs"><button class="${tab=='comments'?'on':''}" data-tab="comments" type="button">${v.th=='lb'?'Reviews':v.th=='sp'?'Notes':'Comments'}<small>${it.c.filter(x=>x.x==null&&!(x.t!=null&&!x.text)).length-0||''}</small></button>${hasMoments(it)?`<button class="${tab=='moments'?'on':''}" data-tab="moments" type="button">${it.kind=='image'?'Pins':'Moments'}<small>${moments||''}</small></button>`:''}<button class="${tab=='highlights'?'on':''}" data-tab="highlights" type="button">Highlights<small>${it.hl.length||''}</small></button></div>
    <div class="dl">${listFor(it,v)}</div><form id="cf">${composer(it,v)}</form>`;
  document.body.classList.add('dr-open');
  if(flashC){const row=dr.querySelector(`[data-cid="${CSS.escape(flashC)}"]`);if(row){row.classList.add('flash');setTimeout(()=>row.scrollIntoView({block:'center',behavior:'smooth'}),300)}flashC=null;focus=false}
  if(focus)setTimeout(()=>dr.querySelector('form textarea,form input[name=t]')?.focus({preventScroll:true}),280);
}
dr.addEventListener('click',e=>{
  const tb=e.target.closest('[data-tab]');
  if(tb){tab=tb.dataset.tab;replyTo=null;renderDrawer(true);return}
  const box=e.target.closest('[data-pinbox]');
  if(box){const r=box.getBoundingClientRect();pendingPin={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};const keep=dr.querySelector('textarea')?.value||'';renderDrawer();const t=dr.querySelector('textarea');t.value=keep;t.focus()}
});
dr.addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.metaKey||e.ctrlKey||(!e.shiftKey&&e.target.tagName=='TEXTAREA'&&tab=='comments'))){e.preventDefault();dr.querySelector('form').requestSubmit()}});
function submitComment(form){
  const it=S.items.find(x=>x.id==openId);if(!it)return;
  const fd=new FormData(form);
  const text=String(fd.get('text')||'').trim();
  if(tab=='highlights'){
    const q=String(fd.get('q')||'').trim();if(!q)return form.querySelector('[name=q]').focus();
    it.hl.push({id:uid(),by:'you',at:Date.now(),q:q.slice(0,600),color:fd.get('color')||'yellow',note:String(fd.get('note')||'').trim().slice(0,300)||undefined});
  }else{
    if(!text)return;
    const c={id:uid(),by:'you',at:Date.now(),text:text.slice(0,2000)};
    if(tab=='moments'&&it.kind=='image'){const p=pendingPin||{x:.5,y:.5};c.x=+p.x.toFixed(3);c.y=+p.y.toFixed(3);pendingPin=null}
    else if(tab=='moments'){const t=parseClock(fd.get('t')||'');if(t==null)return form.querySelector('[name=t]').focus();c.t=t}
    else if(replyTo){const p=it.c.find(x=>x.id==replyTo);if(p)c.re=p.re||p.id;replyTo=null}
    it.c.push(c);
  }
  render();renderDrawer(true);
  const l=dr.querySelector('.dl');l.scrollTop=l.scrollHeight;
}
