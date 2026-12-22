// Clicks, keys, paste/drop, routing, startup

/* ---------- events ---------- */
$('#addbtn').onclick=openAdd;
function go(who){location.hash='#/'+who}
// Someone opened a shared profile or board link without an account: say why they
// can't see it and offer sign-in. The link stays, so it opens once they're in.
let askedFor='';
function askSignIn(h){
  if(askedFor==location.hash)return;askedFor=location.hash;
  const open=(n=0)=>{
    if(!window.cloudAuth){if(n<50)setTimeout(()=>open(n+1),100);return}
    window.cloudAuth.open();   // may load the sign-in code first, so wait for the form
    const why=(n=0)=>{const t=dlg.open&&dlg.querySelector('#authf h2');if(t){if(!dlg.querySelector('.authwhy'))t.insertAdjacentHTML('afterend',`<p class="authwhy">Sign in to see @${esc(h)}’s clipboard.</p>`)}else if(n<60)setTimeout(()=>why(n+1),100)};why();
  };open();
}
function route(){
  if(location.hash.startsWith('#/rec/')){openRec(location.hash.slice(6));return}
  if(location.hash.startsWith('#/r/')){openShortRec(location.hash.slice(4));return}
  closeRec();
  const [h,seg,bid]=decodeURIComponent(location.hash.replace(/^#\/?/,'')).split('/');
  const next=h=='home'||ORDER.includes(h)||(h in PEOPLE&&h!='you')?h:'you';
  if(next=='you'&&h&&h!='you'&&/^[a-z0-9_]{2,20}$/.test(h)&&localStorage.getItem('clip-signed-in')!='1')askSignIn(h);
  const b=seg=='b'&&next!='home'?boardById(bid):null;
  const board=b&&b.by==next&&(next=='you'||!b.private)?b.id:null;
  const tab=seg=='friends'&&next=='you'?'friends':null;
  const all=seg=='all'&&next!='home';
  if(next!==V.who||board!==V.board||tab!==V.tab||all!==V.all){V.all=all;if(next!='you')V.preview=false;V.tag=null;V.tab=tab;stopPv();playing.clear();openBub=null;compose=null;selSticky=null;if(openId)closeDrawer();V.who=next;V.board=board;S.filter='all';scrollTo(0,0)}
  closePops();applyTheme();render();
}
addEventListener('hashchange',()=>{if(dlg.open)dlg.close();route()});
// Signed in, boards and people arrive a moment after the page opens. If the address
// named one that wasn't there yet, open it once it is.
function routeIfStale(){
  if(/^#\/r(ec)?\//.test(location.hash))return;
  if(V.board&&!boardById(V.board)){location.replace('#/'+(V.who||'you'));return}   // deleted elsewhere
  const [h,seg,bid]=decodeURIComponent(location.hash.replace(/^#\/?/,'')).split('/');
  const wantBoard=seg=='b'&&bid&&boardById(bid);
  if((wantBoard&&V.board!==bid)||(h&&h!='home'&&h!=V.who&&(ORDER.includes(h)||h in PEOPLE)))route();
}
// A link to where the address already points still goes there (no hashchange fires).
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#/"]');
  if(a&&!e.defaultPrevented&&!S.edit&&a.getAttribute('href')==location.hash)setTimeout(route);
});
{const bg=document.createElement('div');bg.id='drbg';document.body.append(bg);bg.addEventListener('click',()=>closeDrawer())}
$('#homebtn').onclick=()=>go('home');
$('#authbtn').onclick=()=>window.cloudAuth?.open('signin');
document.addEventListener('click',e=>{const b=e.target.closest('[data-cloud]');if(b&&window.cloudAuth){e.stopPropagation();window.cloudAuth[b.dataset.cloud]()}},true);
$('#markbtn').onclick=()=>go('home');
const people=$('#people');
$('#who').onclick=e=>{
  const on=!people.classList.contains('on');closePops();if(!on)return;
  const n=w=>S.items.filter(i=>ownerOf(i)==w).length;
  const today=w=>S.items.some(i=>ownerOf(i)==w&&dayKey(i.at)==dayKey(Date.now()));
  people.innerHTML=`<button data-go="home" class="${V.who=='home'?'on':''}" type="button"><i class="homeic">${ico('<path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z"/>',2)}</i><span>Today’s clipboard</span><small>${S.items.filter(i=>dayKey(i.at)==dayKey(Date.now())).length}</small></button><hr>`+
    ORDER.map(w=>`<button data-go="${w}" class="${V.who==w?'on':''}" type="button">${avatar(w)}<span>${esc(possessive(w))}</span>${demoTag(w)}<small>${today(w)?'● ':''}${n(w)}</small></button>`).join('')+
    (window.cloudAuth?(window.cloudOn?`<hr><button data-cloud="signout" type="button"><span>Sign out</span></button>`:`<hr><button data-cloud="open" type="button"><span>Sign in</span></button>`):'');
  const r=e.currentTarget.getBoundingClientRect();people.style.top=r.bottom+8+'px';people.style.left=Math.max(12,r.left+r.width/2-125)+'px';people.style.right='auto';
  people.classList.add('on');e.currentTarget.classList.add('on');
};
const fpop=$('#fpop');
$('#filters').onclick=e=>{
  const b=e.target.closest('#fbtn');if(!b)return;
  const on=!fpop.classList.contains('on');closePops();if(!on)return;
  const scope=scopeItems(),n=k=>scope.filter(it=>it.kind==k).length;
  fpop.innerHTML=`<button data-filter="all" class="${S.filter=='all'?'on':''}" type="button"><span>Everything</span><small>${scope.length}</small></button><hr>`+
    FORDER.filter(k=>n(k)||S.filter==k).map(k=>`<button data-filter="${k}" class="${S.filter==k?'on':''}" type="button"><i class="fd" style="background:${FCOL[k]}"></i><span>${FLABEL[k]}</span><small>${n(k)}</small></button>`).join('');
  const r=b.getBoundingClientRect();fpop.style.top=r.bottom+8+'px';fpop.style.left=Math.min(innerWidth-242,Math.max(12,r.left+r.width/2-115))+'px';fpop.style.right='auto';
  fpop.classList.add('on');
};
// finishes: one chip per finish, grouped; picking one swaps out others in its group
const fxpop=$('#fxpop');let fxFor=null;
const FX_NAME=Object.fromEntries(FINISHES);
function fxPopHTML(it){
  return FX_GROUPS.map(([g,l])=>`<div class="fxg"><b>${g}</b><div>${l.map(f=>`<button type="button" data-fx="${f}" class="${fxList(it).includes(f)?'on':''}">${FX_NAME[f]}</button>`).join('')}</div></div>`).join('')
    +`<div class="fxg"><b>Background</b><div class="bgs"><button type="button" data-bg="" class="none${it.bg?'':' on'}" aria-label="No background" title="None"></button>${BGS.map(([k,n,c])=>`<button type="button" data-bg="${k}" class="sw mat-${k}${it.bg==k?' on':''}" style="--mat:${c}" aria-label="${n}" title="${n}"></button>`).join('')}<label class="sw pick${/^#/.test(it.bg||'')?' on':''}" title="Pick a color" style="--mat:${/^#/.test(it.bg||'')?it.bg:'#ffffff'}"><input type="color" value="${/^#/.test(it.bg||'')?it.bg:'#e8d9c4'}" aria-label="Pick a color"></label></div></div>`
    +`<button type="button" class="fxclr" data-fx=""${fxList(it).length||it.bg?'':' disabled'}>Clear all</button>`;
}
function openFxPop(it,b){
  const on=fxpop.classList.contains('on')&&fxFor==it.id;closePops();if(on)return;
  fxFor=it.id;fxpop.innerHTML=fxPopHTML(it);
  const r=b.getBoundingClientRect();fxpop.classList.add('on');
  const h=fxpop.offsetHeight,top=r.bottom+8+h>innerHeight?Math.max(12,r.top-8-h):r.bottom+8;
  fxpop.style.top=top+'px';fxpop.style.left=Math.min(innerWidth-fxpop.offsetWidth-12,Math.max(12,r.left+r.width/2-fxpop.offsetWidth/2))+'px';fxpop.style.right='auto';
}
fxpop.onclick=e=>{
  e.stopPropagation();
  const it=S.items.find(i=>i.id==fxFor);if(!it)return;
  const g=e.target.closest('[data-bg]');
  if(g){if(g.dataset.bg)it.bg=g.dataset.bg;else delete it.bg;render();fxpop.innerHTML=fxPopHTML(it);return}
  const b=e.target.closest('[data-fx]');if(!b)return;
  if(b.dataset.fx)toggleFx(it,b.dataset.fx);else{delete it.fx;delete it.bg}
  render();fxpop.innerHTML=fxPopHTML(it);
};
fxpop.addEventListener('input',e=>{
  if(e.target.type!='color')return;
  const it=S.items.find(i=>i.id==fxFor);if(!it)return;
  it.bg=e.target.value;e.target.parentElement.style.setProperty('--mat',it.bg);render();
});
fxpop.addEventListener('change',e=>{if(e.target.type=='color'){const it=S.items.find(i=>i.id==fxFor);if(it)fxpop.innerHTML=fxPopHTML(it)}});
fpop.onclick=e=>{const b=e.target.closest('[data-filter]');if(!b)return;S.filter=b.dataset.filter;openBub=null;closePops();render()};
$('#showseg').onclick=e=>{const b=e.target.closest('[data-show]');if(!b)return;S.show=b.dataset.show;openBub=null;if(S.show=='none'){endEdit();selSticky=null;renderStickies()}render()};
$('#stickybtn').onclick=e=>{e.stopPropagation();if(V.who!='you')return;if(S.show=='none'){S.show='all';render()}newSticky()};
$('#editbtn').onclick=()=>{if(V.who!='you')return;stopPv();S.edit=!S.edit;selId=null;if(S.edit&&openId)closeDrawer();render()};
const itemOf=el=>{const w=el.closest('.w');return w&&S.items.find(x=>x.id==w.dataset.id)};

document.addEventListener('pointerdown',e=>{
  if(selSticky&&!e.target.closest('.sticky')&&!e.target.closest('#stickybtn')){endEdit();selSticky=null;renderStickies()}
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.pop,#themebtn,#who,#fbtn,#morebtn,[data-act=save]'))closePops();
  const g=e.target.closest('[data-go]');if(g){e.preventDefault();e.stopPropagation();go(g.dataset.go);return}
  const tg=e.target.closest('[data-tag]');if(tg){e.preventDefault();e.stopPropagation();V.tag=V.tag==tg.dataset.tag?null:tg.dataset.tag;openBub=null;render();if(V.tag)$('#view').scrollIntoView({behavior:'smooth',block:'start'});return}
  if(compose){
    const w=e.target.closest('.w');
    if(w&&w.dataset.id==compose.item&&!e.target.closest('.bub,.soc')){
      e.preventDefault();e.stopPropagation();const r=w.getBoundingClientRect();
      compose.x=Math.min(.94,Math.max(.04,(e.clientX-r.left)/r.width));compose.y=Math.min(.94,Math.max(.12,(e.clientY-r.top)/r.height));
      const t=w.querySelector('[data-cmp] textarea')?.value||'';render();const ta=w.querySelector('[data-cmp] textarea');if(ta){ta.value=t;ta.focus()}return}
    if(!e.target.closest('[data-cmp],[data-act=compose]')){const ta=document.querySelector('[data-cmp] textarea');if(!ta||!ta.value.trim()){compose=null;render()}}
  }
  const hadBub=!!openBub;
  if(openBub&&!e.target.closest('.bub,[data-act=bub]')){openBub=null;render()}
  const a=e.target.closest('[data-act]');
  // Phones have no hover to show the tools, so tapping the picture opens the piece full screen.
  // A card's own link to its source counts as the picture; the viewer has an open button.
  if(!a&&TOUCH()&&!S.edit&&!compose&&!hadBub){const w=e.target.closest('#view .w[data-id]'),ln=e.target.closest('a');if(w&&(!ln||ln.closest('.body'))&&!e.target.closest('button,input,textarea,select,iframe,.sticky,.bub,.soc,.capt,[contenteditable]')){e.preventDefault();openFocus(w.dataset.id);return}}
  if(!a)return;
  if(e.target.closest('a')&&a.dataset.act=='play')return;
  const cur=()=>S.items.find(x=>x.id==openId);
  const it=itemOf(a)||(a.closest('#dr')?cur():null);
  switch(a.dataset.act){
    case 'play':if(it){e.preventDefault();stopPv();playing.add(it.id);render()}break;
    case 'talk':e.preventDefault();e.stopPropagation();openBub=null;if(it)openId==it.id&&tab=='comments'?closeDrawer():openDrawer(it.id,'comments');break;
    case 'moment':e.preventDefault();e.stopPropagation();if(it)openDrawer(it.id,'moments');break;
    case 'like':e.preventDefault();e.stopPropagation();if(it)toggleLike(it);break;
    case 'rate':{e.preventDefault();e.stopPropagation();if(!it||ownerOf(it)!='you')break;const n=starAt(a,e);if(+it.rating==n)delete it.rating;else it.rating=n;render();break}
    case 'zoom':e.preventDefault();e.stopPropagation();if(it)openFocus(it.id);break;
    case 'seek':{e.preventDefault();e.stopPropagation();if(!it)break;const t=+a.dataset.t;
      if(it.kind=='youtube'||it.kind=='vimeo'){stopPv();it.start=t;playing.add(it.id);if(it.style=='photo')it.style='embed';render();els.get(it.id)?.scrollIntoView({block:'nearest',behavior:'smooth'})}
      else if(!a.closest('#dr'))openDrawer(it.id,'moments');break}
    case 'cdel':{const c=cur();if(!c)break;const arr=a.dataset.kind=='h'?c.hl:c.c;const i=arr.findIndex(x=>x.id==a.dataset.c);if(i<0)break;const [gone]=arr.splice(i,1);render();renderDrawer();toast('Deleted',()=>{arr.splice(i,0,gone);render();renderDrawer()});break}
    case 'compose':{e.preventDefault();e.stopPropagation();if(!it)break;openBub=null;
      if(phone()){compose=null;openDrawer(it.id,'comments');break}
      const Z=zone(it),used=pinsFor(it).filter(p=>p.k=='pin');let x,y,k=0;const h0=hash(uid());
      do{x=Z[0]+((h0>>k)%100)/100*(Z[1]-Z[0]);y=Z[2]+((h0>>(k+5))%100)/100*(Z[3]-Z[2]);k++}while(k<14&&used.some(p=>Math.abs(p.x-x)<.14&&Math.abs(p.y-y)<.18));
      compose={item:it.id,x,y};render();setTimeout(()=>document.querySelector('[data-cmp] textarea')?.focus(),30);break}
    case 'uncompose':e.preventDefault();e.stopPropagation();compose=null;render();break;
    case 'bub':{e.preventDefault();e.stopPropagation();if(!it)break;const id=a.dataset.c;
      if(phone()){const c=it.c.find(x=>x.id==id);openBub=null;flashC=id;openDrawer(it.id,c&&(c.x!=null||c.t!=null)&&hasMoments(it)?'moments':'comments');break}
     openBub=openBub&&openBub.item==it.id&&openBub.c==id?null:{item:it.id,c:id};render();break}
    case 'clike':{e.preventDefault();e.stopPropagation();const c=it?.c.find(x=>x.id==a.dataset.c);if(c){c.l=!c.l;render();if(openId)renderDrawer()}break}
    case 'reply':{e.preventDefault();e.stopPropagation();if(!it)break;const x=it.c.find(y=>y.id==a.dataset.c);if(!x)break;openBub=null;if(openId!=it.id)openDrawer(it.id,'comments');replyTo=x.id;tab='comments';renderDrawer();render();const t=dr.querySelector('form textarea');if(x.by!='you')t.value='@'+x.by+' ';setTimeout(()=>t.focus({preventScroll:true}),300);break}
    case 'unreply':replyTo=null;renderDrawer(true);break;
    case 'dclose':closeDrawer();break;
    case 'export':exportJSON();break;
    case 'size':if(it){it.size=a.dataset.v;render()}break;
    case 'edit':if(it)openEdit(it);break;
    case 'note':e.preventDefault();e.stopPropagation();if(it)openEdit(it,'note');break;
    case 'preview':e.preventDefault();V.preview=!V.preview;S.edit=false;openBub=null;compose=null;render();scrollTo({top:0,behavior:'smooth'});break;
    case 'boardcopy':{e.preventDefault();const b=boardById(a.dataset.b);if(!b)break;const nb={id:'b-'+uid(),by:'you',name:b.name,desc:b.desc||'',private:false,onProfile:true,items:[...b.items],secs:b.secs?structuredClone(b.secs):undefined,from:b.by};S.boards.push(nb);render();toast(`Saved “${b.name}” to your boards`,()=>{S.boards.splice(S.boards.indexOf(nb),1);render()});break}
    case 'del':if(it){const i=S.items.indexOf(it);S.items.splice(i,1);playing.delete(it.id);if(openId==it.id)closeDrawer();render();toast('Removed',()=>{S.items.splice(i,0,it);render()})}break;
    case 'close':dlg.close();break;
    case 'fxmenu':e.preventDefault();e.stopPropagation();if(it)openFxPop(it,a);break;
    case 'rec':e.preventDefault();e.stopPropagation();if(it)openRecDlg(it);break;
    case 'save':e.preventDefault();e.stopPropagation();if(it)openSavePicker(it,a);break;
    case 'boardnew':e.preventDefault();pendingSave=null;openBoardDialog();break;
    case 'sharepage':{const w=a.dataset.who,b=a.dataset.b,bb=b&&b!='all'&&boardById(b);shareUrl(pageUrl(w,b),bb?bb.name:b=='all'?'All pieces':possessive(w));break}
    case 'pickpieces':e.preventDefault();openPiecePicker(boardById(a.dataset.b));break;
    case 'boardedit':e.preventDefault();openBoardDialog(boardById(a.dataset.b));break;
    case 'boarddel':e.preventDefault();deleteBoard(a.dataset.b);break;
  }
});
document.addEventListener('keydown',e=>{
  if(e.key=='Enter'&&!e.shiftKey&&e.target.closest?.('[data-cmp]')&&e.target.tagName=='TEXTAREA'){e.preventDefault();e.target.form.requestSubmit();return}
  if(e.key=='Escape'&&compose){compose=null;render();return}
  if(e.key=='Escape'&&!dlg.open&&!e.target.closest?.('.sticky')){if(openBub){openBub=null;render()}else if(openId)closeDrawer();closePops()}
});
document.addEventListener('change',e=>{
  if(e.target.dataset.act=='style'){const it=itemOf(e.target);if(it){it.style=e.target.value;playing.delete(it.id);render()}}
});
document.addEventListener('submit',async e=>{
  e.preventDefault();
  if(e.target.id=='cf')return submitComment(e.target);
  if(e.target.matches('[data-cmp]')){
    const it=S.items.find(x=>x.id==compose?.item),fd=new FormData(e.target),text=String(fd.get('text')||'').trim();
    if(!it||!text)return e.target.querySelector('textarea').focus();
    const c={id:uid(),by:'you',at:Date.now(),text:text.slice(0,2000)};
    const t=parseClock(fd.get('t')||'');
    if(t!=null&&voc(it).timed)c.t=t;else{
      // on a picture, remember the spot in the picture itself so the pin stays on it at any tile size
      const el=els.get(it.id),o=it.kind=='image'&&imgFrac(it,el,0,0),e1=o&&imgFrac(it,el,1,1);
      if(o&&e1&&e1[0]>o[0]&&e1[1]>o[1]){c.ix=+Math.min(1,Math.max(0,(compose.x-o[0])/(e1[0]-o[0]))).toFixed(3);c.iy=+Math.min(1,Math.max(0,(compose.y-o[1])/(e1[1]-o[1]))).toFixed(3)}
      else{c.x=+compose.x.toFixed(3);c.y=+compose.y.toFixed(3)}
    }
    it.c.push(c);compose=null;openBub={item:it.id,c:c.id};render();if(openId==it.id)renderDrawer();return;
  }
  if(e.target.id=='boardf')return submitBoard(e.target);
  if(e.target.id=='addf'){
    if(!dlg.open)return;   // a second submit of the same form
    const lines=addLines(),files=addSel.slice();addBoard=$('#addto')?.value||null;dlg.close();
    await placeAfter(async()=>{lines.reverse().forEach(s=>addText(s));if(files.length)await addFiles(files)});
    addBoard=undefined;
  }
  if(e.target.id=='editf'){
    const it=S.items.find(x=>x.id==e.target.dataset.id);if(!it)return dlg.close();
    it.edited=it.edited||{};
    for(const k of['title','sub','desc','cat','year']){const f=$('#e-'+k);if(f&&f.value!==String(it[k]??'')){it[k]=f.value.trim();it.edited[k]=1}}
    if(it.kind!='book'){const v=parseFloat($('#e-rating')?.value);if(isNaN(v)||v<=0)delete it.rating;else it.rating=Math.min(5,Math.round(v*2)/2)}
    if(it.kind=='book'){
      const st=$('#e-status')?.value;if(st)it.status=st;else delete it.status;
      const num=(id,lo,hi,step)=>{const v=parseFloat($('#e-'+id)?.value);return isNaN(v)?null:Math.max(lo,Math.min(hi,Math.round(v/step)*step))};
      for(const [k,lo,hi,step] of [['progress',0,100,1],['rating',0,5,.5],['pages',1,9999,1]]){const v=num(k,lo,hi,step);if(v)it[k]=v;else delete it[k]}
    }
    {const n=$('#e-note');if(n){const v=n.value.trim().slice(0,240);if(v)it.note=v;else delete it.note}
     const t=$('#e-tags');if(t){const v=parseTags(t.value);if(v.length)it.tags=v;else delete it.tags}}
    const before=pic(it),u=$('#e-image'),file=$('#e-file')?.files[0];
    if(u&&u.value.trim()!==(it.img||''))it.img=safe(u.value.trim());
    dlg.close();
    if(file){try{it.img=(await shrink(file)).src}catch{toast("Couldn't read that image.")}}
    if(it.kind=='spotify'&&pic(it)!==before)it.tint=pic(it)?await tintOf(pic(it)):'';
    render();
  }
});

const typing=t=>t.closest?.('input,textarea,select,[contenteditable="true"]');
document.addEventListener('paste',e=>{
  if(typing(e.target)||dlg.open)return;addBoard=undefined;
  const files=[...(e.clipboardData?.files||[])].filter(f=>f.type.startsWith('image/'));
  if(files.length){e.preventDefault();return placeAfter(()=>addFiles(files))}
  const s=e.clipboardData?.getData('text');
  if(s){e.preventDefault();placeAfter(()=>addText(s))}
});

/* reorder while arranging, drop-in from outside */
// pieces are moved with arrange.js; native drags inside the grid would fight it
grid.addEventListener('dragstart',e=>{if(S.edit&&e.target.closest?.('.w'))e.preventDefault()});
document.addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('dropping')});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('dropping')});
document.addEventListener('drop',e=>{
  e.preventDefault();document.body.classList.remove('dropping');
  const w=e.target.closest?.('.w'),at=w?S.items.findIndex(x=>x.id==w.dataset.id):0;
  const files=[...e.dataTransfer.files];
  if(files.length)return addFiles(files,at);
  const s=e.dataTransfer.getData('text/uri-list').split('\n').find(l=>l&&!l.startsWith('#'))||e.dataTransfer.getData('text');
  if(s)addText(s,at);
});

/* highlight notes on hover */
const tip=$('#tip');
document.addEventListener('mouseover',e=>{
  const m=e.target.closest?.('[data-hl]');
  if(!m){tip.classList.remove('on');return}
  let h;for(const it of S.items){h=it.hl.find(x=>x.id==m.dataset.hl);if(h)break}
  if(!h)return;
  tip.innerHTML=`${avatar(h.by)}<div><b>${esc(h.by)}</b>${h.note?mention(h.note):'highlighted this'}</div>`;
  const r=m.getClientRects()[0]||m.getBoundingClientRect();
  const x=Math.min(Math.max(8,e.clientX-24),innerWidth-280),below=r.bottom+70<innerHeight;
  tip.style.left=x+'px';tip.style.top=(below?r.bottom+8:r.top-8)+'px';tip.style.transform=below?'':'translateY(-100%)';
  tip.classList.add('on');
});

/* square cells that follow the width */
const ro=new ResizeObserver(()=>{
  const w=grid.clientWidth;if(!w)return;
  const c=w>=1000?4:w>=620?3:w>=480?2:1,gap=w<480?22:18;  // phones get one centered column
  grid.style.setProperty('--cols',c);grid.dataset.cols=c;
  grid.style.setProperty('--cell',Math.floor((w-gap*(c-1))/c)+'px');
  requestAnimationFrame(layoutStickies);
  if(S.items.some(i=>i.c.some(c=>c.ix!=null)))rePin();
});
ro.observe(grid);

applyTheme();
route();
document.fonts?.ready.then(layoutStickies);
S.items.filter(i=>i.loading).forEach(fetchMeta);
{const todo=S.items.filter(i=>i.kind=='spotify'&&!i.tint&&pic(i));if(todo.length)Promise.all(todo.map(async i=>{i.tint=await tintOf(pic(i))})).then(render)}

/* stars: the left half of a star means half a star. Hovering previews the value. */
function starAt(btn,e){const r=btn.getBoundingClientRect(),n=+btn.dataset.n;return e.clientX&&e.clientX<r.left+r.width/2?n-.5:n}
function paintStars(rate,v){rate.querySelectorAll('i').forEach((i,k)=>{i.className=v>=k+1?'f':v>=k+.5?'h':''})}
document.addEventListener('pointermove',e=>{
  const b=e.target.closest?.('.rate button');if(!b)return;
  const rate=b.parentNode;rate.classList.add('prev');paintStars(rate,starAt(b,e));
});
document.addEventListener('pointerout',e=>{
  const rate=e.target.closest?.('.rate.prev');if(!rate||rate.contains(e.relatedTarget))return;
  rate.classList.remove('prev');const it=S.items.find(x=>x.id==rate.closest('[data-id]')?.dataset.id);paintStars(rate,+it?.rating||0);
});
