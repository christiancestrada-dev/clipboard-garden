// Link metadata lookup, adding items, dialogs

/* ---------- metadata ---------- */
async function getJSON(u){const r=await fetch(u,{signal:AbortSignal.timeout(8000)});if(!r.ok)throw 0;return r.json()}
const microlink=(u,extra='')=>getJSON('https://api.microlink.io/?url='+encodeURIComponent(u)+extra).then(j=>j.status=='success'?j.data:null).catch(()=>null);
function tintOf(url){
  return new Promise(res=>{
    const im=new Image();im.crossOrigin='anonymous';
    im.onload=()=>{try{
      const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(im,0,0,24,24);
      const d=x.getImageData(0,0,24,24).data;let r=0,g=0,b=0,n=0;
      for(let i=0;i<d.length;i+=4){const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]);if(mx<28)continue;const w=Math.pow((mx-mn)/255,1.5)+.04;r+=d[i]*w;g+=d[i+1]*w;b+=d[i+2]*w;n+=w}
      if(!n)return res('#535353');
      r/=n;g/=n;b/=n;const L=.2126*r+.7152*g+.0722*b,k=L>135?135/L:L<60?60/Math.max(L,1):1;
      res('#'+[r,g,b].map(v=>Math.min(255,Math.round(v*k)).toString(16).padStart(2,'0')).join(''));
    }catch{res('#535353')}};
    im.onerror=()=>res('#535353');im.src=opt(url,256);  // a small same-origin copy on the live site
  });
}
function artistFrom(desc){
  return String(desc||'').split(/\s+·\s+/).map(s=>s.trim()).find(s=>s&&!/listen|spotify|^(song|album|single|ep|playlist|podcast)$|^\d{4}$|\d+ songs?|episode/i.test(s))||'';
}
// Real page details. Our own /api/meta reads the page's tags on the server; when the
// site runs from a file or that fails, fall back to microlink (50 free lookups a day).
async function pageMeta(u){
  if(/^https?:$/.test(location.protocol)){
    try{const j=await getJSON('/api/meta?url='+encodeURIComponent(u));if(j&&j.title)return j}catch{}
  }
  const lb=/letterboxd\.com/.test(u);
  const x=await microlink(u,lb?'&data.director.selector='+encodeURIComponent('meta[name="twitter:data1"]')+'&data.director.attr=content':'');
  return x&&{title:x.title,description:x.description,image:x.image?.url,logo:x.logo?.url,date:x.date,site:x.publisher,author:x.author&&!/spotify/i.test(x.author)?x.author:'',director:x.director};
}
async function fetchMeta(it){
  const d={};
  try{
    if(['youtube','vimeo','soundcloud'].includes(it.kind)){
      const j=await getJSON('https://noembed.com/embed?url='+encodeURIComponent(it.url));
      if(!j.error)Object.assign(d,{title:j.title,sub:j.author_name,image:it.kind=='youtube'?'':j.thumbnail_url});
    }else if(it.kind=='spotify'){
      const j=await getJSON('https://open.spotify.com/oembed?url='+encodeURIComponent(it.url));
      Object.assign(d,{title:j.title,image:String(j.thumbnail_url||'').replace('00001e02','0000b273')});
      if(['track','album','episode'].includes(it.stype)){const x=await pageMeta(it.url);if(x)d.sub=x.author||artistFrom(x.description)}
    }else if(['substack','film','link','applemusic'].includes(it.kind)){
      const x=await pageMeta(it.url);
      if(x)Object.assign(d,{title:x.title,desc:x.description,image:x.image,logo:x.logo,date:x.date});
      if(x&&it.kind=='substack')Object.assign(d,{cat:x.site,sub:x.author,likes:x.likes});
      if(x&&(it.kind=='link'||it.kind=='applemusic'))d.sub=x.site;
      if(x&&it.kind=='film')d.sub=String(x.director||'').replace(/^Directed by\s*/i,'');
    }else if(it.kind=='book')Object.assign(d,await bookMeta(it.url));
  }catch{}
  const cur=S.items.find(x=>x.id==it.id);if(!cur)return;
  if(cur.kind=='substack'&&d.title)d.title=d.title.replace(/\s*[|\-–]\s*[^|]*Substack$/,'').replace(/\s*\|\s*by .*$/,'');
  if(cur.kind=='film'&&d.title){
    d.title=d.title.replace(/\s*[⭐|•\-–]\s*(IMDb|Letterboxd).*$/,'').replace(/\s*⭐.*$/,'');
    const m=d.title.match(/^(.*?)\s*\((\d{4})\)/);if(m){d.title=m[1];d.year=m[2]}
    delete d.date;
  }
  for(const k of['title','sub','desc','image','logo','date','cat','year','pages'])if(d[k]&&!(cur.edited||{})[k])cur[k]=String(d[k]).slice(0,500);
  if(typeof d.likes=='number'&&!cur.likes)cur.likes=d.likes;
  cur.loading=false;
  if((cur.kind=='spotify'||cur.kind=='book')&&pic(cur)&&!cur.tint)cur.tint=await tintOf(pic(cur));
  render();
}

/* ---------- adding ---------- */
function insert(it,at=0){
  it.by='you';it.at=Date.now();
  if(V.who!='you'&&V.who!='home')toast('Added to your clipboard');
  if(S.filter!='all'&&S.filter!=it.kind)S.filter='all';
  if(V.tag)V.tag=null;
  // adding from your profile opens All pieces so the new piece is in view
  if(V.who=='you'&&!V.board&&!V.all){V.all=true;V.tab=null;location.hash='#/you/all'}
  if(added)added.push(it.id);
  S.items.splice(Math.max(0,Math.min(at,S.items.length)),0,it);
  {const id=addBoard!==undefined?addBoard:V.board,b=id&&boardById(id);if(b&&b.by=='you'&&!b.items.includes(it.id))b.items.unshift(it.id)}
  render();
  const el=els.get(it.id);
  if(el){el.classList.add('flash');el.scrollIntoView({block:'nearest',behavior:'smooth'});setTimeout(()=>el.classList.remove('flash'),1300)}
}
const blank=()=>({c:[],hl:[],fav:0,favBy:[]});
function addText(raw,at){
  const s=String(raw||'').trim();if(!s)return;
  const p=parse(s.split(/\s+/)[0]);
  if(!p){
    const long=s.length>90;
    return insert({id:uid(),kind:'note',size:long?'w':'s',style:long?'quote':'note',title:'',desc:s.slice(0,1500),...blank()},at);
  }
  const K=KINDS[p.kind];
  const it={id:uid(),kind:p.kind,url:p.url,eid:p.id,stype:p.stype,size:K.size,style:K.styles[0],title:'',sub:'',desc:'',...blank(),loading:!['image','instagram','x','tiktok'].includes(p.kind)};
  if(p.kind=='image')it.img=p.url;
  if(p.kind=='spotify'&&['track','episode'].includes(p.stype))it.size='w';
  insert(it,at);
  if(it.loading)fetchMeta(it);
}
function shrink(file){
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res({src:c.toDataURL('image/jpeg',.82),ratio:im.width/im.height})};im.onerror=rej;im.src=r.result};
    r.onerror=rej;r.readAsDataURL(file);
  });
}
async function addFiles(files,at=0){
  for(const f of files){
    if(!f.type.startsWith('image/'))continue;
    try{const {src,ratio}=await shrink(f);
      insert({id:uid(),kind:'image',img:src,size:ratio>1.6?'w':ratio<.7?'t':'s',style:'photo',title:'',...blank()},at);
    }catch{toast("Couldn't read that image.")}
  }
}

/* ---------- dialogs ---------- */
const dlg=$('#dlg');
let addSel=[],addBoard;
function openAdd(){
  if(dlg.open)dlg.close();
  addSel=[];
  const boards=S.boards.filter(b=>b.by=='you');
  const cur=V.board&&boardById(V.board)?.by=='you'?V.board:'';
  dlg.className='addd';
  dlg.innerHTML=`<form id="addf" class="addp">
    <div class="ahd"><h2>Add to your clipboard</h2><button type="button" data-act="close" aria-label="Close">${ico(I.x)}</button></div>
    <div class="abody">
      <div class="drop" id="adrop">
        <textarea id="addurl" rows="3" placeholder="Paste links or write a note" aria-label="Links or text"></textarea>
        <div class="dfoot"><span id="ahint">One per line</span><label>${ico('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M20 16l-5-5-8 8.5"/>')}Photos<input id="addfile" type="file" accept="image/*" multiple></label></div>
      </div>
      <div class="apv" id="apv"></div>
    </div>
    <div class="afoot">${boards.length?`<select id="addto" aria-label="Add to"><option value="">Clipboard only</option>${boards.map(b=>`<option value="${esc(b.id)}"${b.id==cur?' selected':''}>Also on “${esc(b.name)}”</option>`).join('')}</select>`:''}<span class="afsp"></span><button type="button" data-act="close">Cancel</button><button type="submit" id="addgo" disabled>Add</button></div>
  </form>`;
  dlg.showModal();$('#addurl').focus();
  const ta=$('#addurl'),drop=$('#adrop');
  ta.addEventListener('input',addPreview);
  $('#addfile').addEventListener('change',e=>{addSel.push(...[...e.target.files].filter(f=>f.type.startsWith('image/')));e.target.value='';addPreview()});
  drop.addEventListener('dragover',e=>{e.preventDefault();e.stopPropagation();drop.classList.add('over')});
  drop.addEventListener('dragleave',()=>drop.classList.remove('over'));
  drop.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();drop.classList.remove('over');
    const f=[...e.dataTransfer.files].filter(f=>f.type.startsWith('image/'));
    if(f.length){addSel.push(...f);return addPreview()}
    const s=e.dataTransfer.getData('text/uri-list').split('\n').find(l=>l&&!l.startsWith('#'))||e.dataTransfer.getData('text');
    if(s){ta.value=(ta.value.trim()?ta.value.trim()+'\n':'')+s.trim();addPreview()}});
  ta.addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])].filter(f=>f.type.startsWith('image/'));if(f.length){e.preventDefault();addSel.push(...f);addPreview()}});
  ta.addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();$('#addf').requestSubmit()}});
}
function addLines(){return $('#addurl').value.split(/\n+/).map(s=>s.trim()).filter(Boolean)}
function addPreview(){
  const pv=$('#apv');if(!pv)return;
  const rows=addLines().map(s=>{
    const p=parse(s.split(/\s+/)[0]);
    if(!p)return `<div class="apr"><i style="background:#c9b458">Aa</i><span>${esc(s)}</span><small>${s.length>90?'Quote':'Note'}</small></div>`;
    const lab=FLABEL[p.kind]||KINDS[p.kind]?.label||'Link',tail=p.stype?` · ${p.stype}`:'';
    return `<div class="apr"><i style="background:${FCOL[p.kind]||'#777'}">${esc(lab[0])}</i><span>${esc(p.url.replace(/^https?:\/\/(www\.)?/,''))}</span><small>${esc(lab+tail)}</small></div>`;
  }).concat(addSel.map((f,i)=>`<div class="apr"><i style="background-image:url('${URL.createObjectURL(f)}')"></i><span>${esc(f.name)}</span><small>Photo <button type="button" data-rmf="${i}" aria-label="Remove" style="border:0;background:none;cursor:pointer;color:inherit">✕</button></small></div>`));
  pv.innerHTML=rows.join('');
  const n=rows.length;$('#addgo').disabled=!n;$('#addgo').textContent=n>1?`Add ${n}`:'Add';
}
dlg.addEventListener('click',e=>{const b=e.target.closest('[data-rmf]');if(b){addSel.splice(+b.dataset.rmf,1);addPreview()}});
dlg.addEventListener('close',()=>{dlg.className=''});
function openEdit(it,focus){
  const K=KINDS[it.kind],note=it.kind=='note',photo=it.kind=='image';
  const f=(id,label,v,area)=>`<label for="e-${id}">${label}</label>${area?`<textarea id="e-${id}" rows="3">${esc(v)}</textarea>`:`<input id="e-${id}" value="${esc(v)}">`}`;
  dlg.innerHTML=`<form id="editf" data-id="${esc(it.id)}">
  ${note?f('desc','Text',it.desc||it.title,1):f('title',photo?'Caption':'Title',it.title)}
  ${K.who?f('sub',K.who,it.sub):''}
  ${it.kind=='substack'?f('cat','Publication',it.cat):''}
  ${it.kind=='film'||it.kind=='book'?f('year','Year',it.year):''}
  ${it.kind=='book'?`<label for="e-status">Status</label><select id="e-status"><option value="">None</option>${Object.entries(BOOK_STATUS).map(([k,n])=>`<option value="${k}"${it.status==k?' selected':''}>${n}</option>`).join('')}</select>
  <div class="rtwo"><div>${f('progress','Progress %',it.progress||'')}</div><div>${f('rating','Stars (0–5)',it.rating||'')}</div><div>${f('pages','Pages',it.pages||'')}</div></div>`:''}
  ${it.kind=='book'?'':f('rating','Your rating (0–5)',it.rating||'')}
  ${note||photo||['spotify','youtube','book'].includes(it.kind)?'':f('desc','Description',it.desc,1)}
  ${note?'':f('image',it.kind=='spotify'||it.kind=='book'?'Cover image URL':'Image URL',it.img||'')+`<input id="e-file" type="file" accept="image/*" style="margin-top:6px">`}
  <label for="e-note">Why I love it</label><textarea id="e-note" rows="2" maxlength="240" placeholder="A line for whoever opens this">${esc(it.note||'')}</textarea>
  <label for="e-tags">Tags</label><input id="e-tags" list="e-taglist" autocomplete="off" placeholder="rainy-day, comfort, 2026" value="${esc(tagsOf(it).join(', '))}"><datalist id="e-taglist">${allTags().map(t=>`<option value="${esc(t)}">`).join('')}</datalist>
  <div class="row"><button type="button" data-act="close">Cancel</button><button type="submit">Save</button></div></form>`;
  dlg.showModal();
  if(focus=='note'){const n=$('#e-note');n.focus();n.setSelectionRange(n.value.length,n.value.length)}
}

let tt;
function toast(msg,undo){
  const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button type="button" id="undo">Undo</button>':''}`;
  t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),undo?6000:2600);
  if(undo)$('#undo').onclick=()=>{undo();t.classList.remove('on')};
}

// A refresh in the middle of a lookup saved the piece as still loading; finish it now.
S.items.filter(i=>i.loading&&ownerOf(i)=='you').forEach(i=>fetchMeta(i));
