// Sticky notes: placement, dragging, toolbar

/* ---------- stickies ---------- */
const stEls=new Map();
let liftId=null;
function liftFor(id){
  if(id===liftId)return;liftId=id;
  els.forEach((el,k)=>el.classList.toggle('hov',k==id&&!el.matches(':hover')));
  stEls.forEach((el,sid)=>{const s=S.stickies.find(x=>x.id==sid);el.classList.toggle('lift',!!id&&s?.anchor==id&&!el.classList.contains('drag'))});
}
let selSticky=null;
function stickerTools(s){
  const b=(k,t,icon)=>`<button class="t" data-sact="${k}" type="button" title="${t}" aria-label="${t}">${icon}</button>`;
  return `<div class="stools glass">${b('shrink','Smaller','<small style="font-size:11px">−</small>')}${b('grow','Bigger','<span style="font-size:17px">+</span>')}
    <span class="sep"></span>${b('rotl','Turn left',ico('<path d="M4 4v6h6"/><path d="M4.5 10A8 8 0 1 1 6 16"/>'))}${b('rotr','Turn right',ico('<path d="M20 4v6h-6"/><path d="M19.5 10A8 8 0 1 0 18 16"/>'))}${b('flip','Flip',ico('<path d="M12 3v18M8 7l-5 5 5 5M16 7l5 5-5 5"/>'))}
    <span class="sep"></span>${b('keep','Save to your stickers',ico('<path d="M6 4h12v17l-6-4-6 4z"/>'))}${b('del','Remove',ico(I.trash))}</div>`;
}
function stickyTools(s){
  if(s.art)return stickerTools(s);
  return `<div class="stools glass">${Object.entries(STK_COLORS).map(([k,c])=>`<button class="sw2${s.color==k?' on':''}" data-sact="color" data-v="${k}" style="background:${c}" type="button" aria-label="${k}"></button>`).join('')}
    <span class="sep"></span>${[['sans','Aa',''],['serif','Aa','font-family:var(--serif);font-style:italic'],['mono','Aa','font-family:ui-monospace,monospace;font-weight:400'],['hand','Aa','font-family:var(--hand);font-size:18px']].map(([k,l,st])=>`<button class="t${s.font==k?' on':''}" data-sact="font" data-v="${k}" style="${st}" type="button" title="${k}">${l}</button>`).join('')}
    <span class="sep"></span>${['s','m','l'].map(k=>`<button class="t${s.size==k?' on':''}" data-sact="size" data-v="${k}" type="button">${k.toUpperCase()}</button>`).join('')}
    <span class="sep"></span><button class="t" data-sact="fs" data-v="-1" type="button" title="Smaller text" aria-label="Smaller text"><small style="font-size:11px">A</small></button><button class="t" data-sact="fs" data-v="1" type="button" title="Bigger text" aria-label="Bigger text"><span style="font-size:17px">A</span></button>
    <span class="sep"></span><button class="t" data-sact="tilt" type="button" title="Tilt" aria-label="Tilt">${ico(I.tilt)}</button><button class="t" data-sact="del" type="button" title="Remove" aria-label="Remove">${ico(I.trash)}</button></div>`;
}
function renderStickies(){
  const ids=new Set(S.stickies.map(s=>s.id));
  for(const [id,el] of stEls)if(!ids.has(id)){el.remove();stEls.delete(id)}
  S.stickies.forEach(s=>{
    let el=stEls.get(s.id);
    if(!el){el=document.createElement('div');el.dataset.sid=s.id;el.innerHTML=(s.art?'<div class="art"></div>':'<i class="tape"></i><div class="txt"></div>')+'<div class="stw"></div><i class="rsz" aria-hidden="true"></i>'+avatar(s.by||'you');stEls.set(s.id,el);stk.append(el)}
    el.className=`sticky${s.art?' stkr':''} f-${s.font} z-${s.size}${selSticky==s.id?' sel':''}${el.classList.contains('editing')?' editing':''}${(s.by||'you')!='you'?' ro':''}`;
    if(s.art){const k=s.art.t+':'+s.art.v.length+':'+s.art.v.slice(0,40);if(el._art!==k){el.querySelector('.art').innerHTML=artHTML(s.art);el._art=k}el.style.setProperty('--flip',s.flip?-1:1)}
    el.style.setProperty('--sc',STK_COLORS[s.color]||STK_COLORS.yellow);
    el.style.setProperty('--rot',(s.rot||0)+'deg');
    el.style.setProperty('--fs',s.fs||1);
    if(s.w)el.style.setProperty('--w',s.w+'px');else el.style.removeProperty('--w');
    el.style.minHeight=s.h&&!s.art?s.h+'px':'';
    const t=el.querySelector('.txt');if(t&&!el.classList.contains('editing')&&t.textContent!==s.text)t.textContent=s.text||'';
    el.querySelector('.stw').innerHTML=selSticky==s.id?stickyTools(s):'';
    const fa=face(s.by||'you'),av=el.querySelector(':scope>.av');if(av){av.className='av'+fa.cls;av.setAttribute('style',fa.style);av.innerHTML=fa.txt}
  });
  layoutStickies();
}
function tileBox(id){const el=els.get(id);if(!el||!el.isConnected)return null;let x=0,y=0,n=el;while(n&&n!==board){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}return{x,y,w:el.offsetWidth,h:el.offsetHeight}}
function layoutStickies(){
  const bw=board.clientWidth;
  S.stickies.forEach(s=>{
    const el=stEls.get(s.id);if(!el||el.classList.contains('drag'))return;
    let x,y;
    if(s.anchor&&!S.items.some(i=>i.id==s.anchor)){s.anchor=null;s.fx=(el._x||bw/2)/bw;s.fy=el._y||200}
    const b=s.anchor&&tileBox(s.anchor);
    const vis=s.anchor?!!b:(s.by||'you')==V.who;
    el.style.display=vis?'':'none';if(!vis)return;
    if(b){x=b.x+s.fx*b.w;y=b.y+s.fy*b.h}else{x=s.fx*bw;y=s.fy}
    const hw=el.offsetWidth/2;if(hw)x=Math.min(Math.max(x,hw+4),bw-hw-4);
    el._x=x;el._y=y;el.style.left=x+'px';el.style.top=y+'px';
  });
  // keep the open toolbar on screen
  const tb=selSticky&&stEls.get(selSticky)?.querySelector('.stools');
  if(tb){tb.style.marginLeft='0px';const r=tb.getBoundingClientRect();const d=r.left<8?8-r.left:r.right>innerWidth-8?innerWidth-8-r.right:0;if(d)tb.style.marginLeft=d+'px'}
}
function anchorAt(s,x,y){
  const own=s.by||'you';
  for(const [id,el] of els){const it=S.items.find(i=>i.id==id);if(!it||ownerOf(it)!=own)continue;const b=tileBox(id);if(b&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){s.anchor=id;s.fx=(x-b.x)/b.w;s.fy=(y-b.y)/b.h;return}}
  if(V.who!=own)return false;
  s.anchor=null;s.fx=x/board.clientWidth;s.fy=y;
}
function selectSticky(id){selSticky=id;renderStickies()}
function editSticky(el){
  const t=el.querySelector('.txt');el.classList.add('editing');t.contentEditable='true';t.focus();
  const r=document.createRange();r.selectNodeContents(t);r.collapse(false);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);
}
function endEdit(){
  stEls.forEach((el,id)=>{
    if(!el.classList.contains('editing'))return;
    const t=el.querySelector('.txt'),s=S.stickies.find(x=>x.id==id);
    t.contentEditable='false';el.classList.remove('editing');
    if(s){s.text=t.innerText.trim();if(!s.text&&s.fresh){S.stickies=S.stickies.filter(x=>x!==s)}delete s.fresh}
  });
  save();
}
let sdrag=null,srz=null;
stk.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.sticky');if(!el||e.target.closest('.stools')||el.classList.contains('ro'))return;
  if(el.classList.contains('editing')&&e.target.closest('.txt'))return;
  e.preventDefault();endEdit();
  if(e.target.closest('.rsz')){const s=S.stickies.find(x=>x.id==el.dataset.sid),k=parseFloat(getComputedStyle(el).scale)||1;
    srz={el,s,k,sx:e.clientX,sy:e.clientY,w0:el.offsetWidth,h0:el.offsetHeight,x0:el._x,y0:el._y};el.classList.add('rszing');el.setPointerCapture(e.pointerId);return}
  sdrag={el,id:el.dataset.sid,sx:e.clientX,sy:e.clientY,x0:el._x,y0:el._y,moved:false};
  el.setPointerCapture(e.pointerId);
});
stk.addEventListener('pointermove',e=>{
  if(srz&&srz.s.art){const {el,s,k}=srz,d=Math.max(e.clientX-srz.sx,e.clientY-srz.sy)/k,w=Math.round(Math.min(Math.max(srz.w0+d,40),360));
    s.w=w;el.style.setProperty('--w',w+'px');el._x=srz.x0+(w-srz.w0)*k/2;el._y=srz.y0+(w-srz.w0)*k/2;el.style.left=el._x+'px';el.style.top=el._y+'px';return}
  if(srz){const {el,s,k}=srz,w=Math.round(Math.min(Math.max(srz.w0+(e.clientX-srz.sx)/k,96),420)),h=Math.round(Math.min(Math.max(srz.h0+(e.clientY-srz.sy)/k,72),420));
    s.w=w;s.h=h;el.style.setProperty('--w',w+'px');el.style.minHeight=h+'px';
    el._x=srz.x0+(w-srz.w0)*k/2;el._y=srz.y0+(el.offsetHeight-srz.h0)*k/2;el.style.left=el._x+'px';el.style.top=el._y+'px';return}
  if(!sdrag)return;
  const dx=e.clientX-sdrag.sx,dy=e.clientY-sdrag.sy;
  if(!sdrag.moved&&Math.hypot(dx,dy)<4)return;
  if(!sdrag.moved){sdrag.moved=true;sdrag.el.classList.add('drag');selSticky=sdrag.id;renderStickies()}
  sdrag.el._x=sdrag.x0+dx;sdrag.el._y=sdrag.y0+dy;
  sdrag.el.style.left=sdrag.el._x+'px';sdrag.el.style.top=sdrag.el._y+'px';
});
stk.addEventListener('pointerup',()=>{
  if(srz){const {el,s}=srz;srz=null;el.classList.remove('rszing');const b=s.anchor&&tileBox(s.anchor);if(b){s.fx=(el._x-b.x)/b.w;s.fy=(el._y-b.y)/b.h}else anchorAt(s,el._x,el._y);save();renderStickies();return}
  if(!sdrag)return;
  const {el,id,moved}=sdrag;sdrag=null;
  const s=S.stickies.find(x=>x.id==id);if(!s)return;
  if(moved){el.classList.remove('drag');if(anchorAt(s,el._x,el._y)===false){layoutStickies();renderStickies();return}const i=S.stickies.indexOf(s);S.stickies.splice(i,1);S.stickies.push(s);stk.append(el);save();renderStickies()}
  else{selectSticky(id);if(!s.art)editSticky(stEls.get(id))}
});
stk.addEventListener('click',e=>{
  const b=e.target.closest('[data-sact]');if(!b)return;
  const el=b.closest('.sticky'),s=S.stickies.find(x=>x.id==el.dataset.sid);if(!s)return;
  endEdit();
  const v=b.dataset.v;
  switch(b.dataset.sact){
    case 'color':s.color=v;break;
    case 'font':s.font=v;break;
    case 'size':s.size=v;delete s.w;delete s.h;break;
    case 'fs':s.fs=Math.round(Math.min(2.4,Math.max(.6,(s.fs||1)+(+v)*.15))*100)/100;break;
    case 'tilt':s.rot=s.rot>=6?-6:(s.rot||0)+3;break;
    case 'rotl':s.rot=((s.rot||0)-15)%360;break;
    case 'rotr':s.rot=((s.rot||0)+15)%360;break;
    case 'flip':s.flip=!s.flip;break;
    case 'grow':s.w=Math.min(360,Math.round((s.w||110)*1.2));break;
    case 'shrink':s.w=Math.max(40,Math.round((s.w||110)/1.2));break;
    case 'keep':saveStickerArt(s);return;
    case 'del':{const i=S.stickies.indexOf(s);S.stickies.splice(i,1);selSticky=null;toast(s.art?'Sticker removed':'Sticky removed',()=>{S.stickies.splice(i,0,s);renderStickies();save()});break}
  }
  save();renderStickies();
});
stk.addEventListener('keydown',e=>{if(e.key=='Escape'||(e.key=='Enter'&&(e.metaKey||e.ctrlKey))){e.preventDefault();endEdit();renderStickies()}});
function newSticky(){
  const br=board.getBoundingClientRect();
  const x=Math.min(Math.max(innerWidth/2-br.left+(Math.random()*80-40),100),board.clientWidth-100),y=Math.max(innerHeight*.42-br.top+(Math.random()*60-30),90);
  const last=S.stickies[S.stickies.length-1];
  const s={id:uid(),by:'you',text:'',color:last?.color||'yellow',font:last?.font||'sans',size:'m',rot:Math.round(Math.random()*8-4),fresh:true};
  anchorAt(s,x,y);S.stickies.push(s);selSticky=s.id;renderStickies();editSticky(stEls.get(s.id));
}
