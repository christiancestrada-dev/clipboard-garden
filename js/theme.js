// Theme panel: gradients, grain, profile picture toggle

/* ---------- theme ---------- */
const theme=$('#theme');
// Popovers open under header buttons, beside the sidebar, or above the phone tab bar.
function place(pop,btn){
  const r=btn.getBoundingClientRect();pop.style.right=pop.style.bottom=pop.style.left=pop.style.top='';
  if(!btn.closest('#side')){pop.style.top=r.bottom+8+'px';pop.style.right=Math.max(12,innerWidth-r.right)+'px';return}
  if(innerWidth<=700){pop.style.bottom='74px';pop.style.left=Math.max(8,Math.min(innerWidth-pop.offsetWidth-8,r.left+r.width/2-pop.offsetWidth/2))+'px';return}
  pop.style.left=r.right+12+'px';pop.style.top=Math.max(12,Math.min(r.top-8,innerHeight-pop.offsetHeight-12))+'px';
}
function closePops(){theme.classList.remove('on');$('#spop')?.classList.remove('on');$('#more')?.classList.remove('on');$('#stkrbtn')?.classList.remove('on');$('#morebtn')?.classList.remove('on');$('#bpop')?.classList.remove('on');$('#fpop')?.classList.remove('on');$('#themebtn').classList.remove('on');$('#people')?.classList.remove('on');$('#who')?.classList.remove('on')}
function drawWheel(c){
  const x=c.getContext('2d'),r=c.width/2;
  const g=x.createConicGradient(-Math.PI/2,r,r);
  for(let h=0;h<=360;h+=30)g.addColorStop(h/360,`hsl(${h} 90% 60%)`);
  x.fillStyle=g;x.beginPath();x.arc(r,r,r,0,7);x.fill();
  const w=x.createRadialGradient(r,r,0,r,r,r);w.addColorStop(0,'hsl(0 0% 72%)');w.addColorStop(1,'hsla(0 0% 72% / 0)');
  x.fillStyle=w;x.beginPath();x.arc(r,r,r,0,7);x.fill();
}
function dotPos(d){const a=(d.h-90)*Math.PI/180,rr=Math.min(1,d.s/100)*100;return [100+Math.cos(a)*rr,100+Math.sin(a)*rr]}
const SUN='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',MOON='<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>';
function renderTheme(){
  const t=TH();
  theme.innerHTML=`<div class="sw">${PRESETS.map((p,i)=>`<button data-preset="${i}" title="${p.name}" aria-label="${p.name}" style="background:${bgCSS(p)}" class="${t.name==p.name?'on':''}" type="button"></button>`).join('')}</div>
    <div class="disc"><canvas width="400" height="400"></canvas>${t.dots.map((d,i)=>{const [x,y]=dotPos(d);return `<span class="dot${i==0?' main':''}" data-dot="${i}" style="left:${x}px;top:${y}px;background:${hsl(d,.6)}"></span>`}).join('')}</div>
    <div class="trow"><button class="cnt-b" data-dots="-1" type="button" aria-label="Fewer colors">−</button><span class="sp2" style="text-align:center">${t.dots.length} color${t.dots.length>1?'s':''}</span><button class="cnt-b" data-dots="1" type="button" aria-label="More colors">+</button></div>
    <div class="trow">${ico(MOON)}<input type="range" min="5" max="95" value="${Math.round(t.l*100)}" data-l aria-label="Brightness">${ico(SUN)}</div>
    <div class="trow"><span>Grain</span><input type="range" min="0" max="100" value="${Math.round(t.grain*100)}" data-grain aria-label="Grain"></div>
    <div class="trow"><span>Profile pictures</span><span class="sp2"></span><span class="hgrp seg2"><button type="button" data-pfp="1" class="${S.pfp?'on':''}">on</button><button type="button" data-pfp="0" class="${S.pfp?'':'on'}">off</button></span></div>
    <div class="trow"><a data-act="export">Back up</a><span class="sp2"></span><label>Restore<input type="file" accept="application/json" data-import hidden></label></div>`;
  drawWheel(theme.querySelector('canvas'));
}
$('#themebtn').onclick=e=>{
  const on=!theme.classList.contains('on');closePops();if(!on)return;
  renderTheme();theme.classList.add('on');place(theme,e.currentTarget);e.currentTarget.classList.add('on');
};
theme.addEventListener('click',e=>{
  const pf=e.target.closest('[data-pfp]');
  if(pf){S.pfp=pf.dataset.pfp=='1';renderTheme();render();if(openId)renderDrawer();save();return}
  const p=e.target.closest('[data-preset]');
  if(p){setTH({...structuredClone(PRESETS[+p.dataset.preset]),grain:TH().grain});applyTheme();renderTheme();save();return}
  const n=e.target.closest('[data-dots]');
  if(n){const t=TH(),k=+n.dataset.dots;
    if(k>0&&t.dots.length<3){const b=t.dots[t.dots.length-1];t.dots.push({h:(b.h+120)%360,s:Math.max(30,b.s)})}
    if(k<0&&t.dots.length>1)t.dots.pop();
    t.name='';applyTheme();renderTheme();save()}
});
theme.addEventListener('input',e=>{
  if(e.target.matches('[data-l]')){TH().l=e.target.value/100;TH().name='';applyTheme();save()}
  if(e.target.matches('[data-grain]')){TH().grain=e.target.value/100;applyTheme();save()}
});
let dragDot=null;
theme.addEventListener('pointerdown',e=>{
  const disc=e.target.closest('.disc');if(!disc)return;
  const d=e.target.closest('[data-dot]');
  dragDot=d?+d.dataset.dot:0;disc.setPointerCapture(e.pointerId);moveDot(e,disc);
});
theme.addEventListener('pointermove',e=>{if(dragDot!=null)moveDot(e,theme.querySelector('.disc'))});
theme.addEventListener('pointerup',()=>{if(dragDot!=null){dragDot=null;renderTheme();save()}});
function moveDot(e,disc){
  const r=disc.getBoundingClientRect(),x=e.clientX-r.left-100,y=e.clientY-r.top-100;
  const d=TH().dots[dragDot];
  d.h=(Math.atan2(y,x)*180/Math.PI+90+360)%360;d.s=Math.min(100,Math.hypot(x,y));
  const el=disc.querySelector(`[data-dot="${dragDot}"]`),[px,py]=dotPos(d);
  el.style.left=px+'px';el.style.top=py+'px';el.style.background=hsl(d,.6);
  TH().name='';applyTheme();
}
theme.addEventListener('change',async e=>{
  if(!e.target.matches('[data-import]'))return;
  const f=e.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());if(!Array.isArray(d.items))throw 0;Object.assign(S,d);S.stickies=S.stickies||[];S.items.forEach(i=>{i.c=i.c||[];i.hl=i.hl||[]});els.forEach(el=>el.remove());els.clear();stEls.forEach(el=>el.remove());stEls.clear();applyTheme();render();renderStickies();closePops();toast('Restored')}
  catch{toast("That file isn't a clipboard backup.")}
});
function exportJSON(){
  const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download=`clipboard-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e3);
}
