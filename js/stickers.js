// Stickers: art you stick on top of pieces. A sticker is a sticky with `art`:
// {t:'pack',v:key} (drawn below), {t:'emoji',v:'🌸'} or {t:'img',v:dataURL}.
// Your own uploads and saved stickers live in S.stickerLib.

const SV=(b,vb='0 0 100 100')=>`<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
const PACK={
  star:SV('<path d="M50 6l12.6 28.2 30.7 3.2-23 20.6 6.5 30.2L50 72.6 23.2 88.2l6.5-30.2-23-20.6 30.7-3.2z" fill="#ffd23f" stroke="#1b1a19" stroke-width="4" stroke-linejoin="round"/><circle cx="41" cy="48" r="3.5" fill="#1b1a19"/><circle cx="59" cy="48" r="3.5" fill="#1b1a19"/><path d="M43 58q7 6 14 0" fill="none" stroke="#1b1a19" stroke-width="3.5" stroke-linecap="round"/>'),
  heart:SV('<path d="M50 88S10 62 10 36c0-14 10-24 22-24 8 0 14 4 18 11 4-7 10-11 18-11 12 0 22 10 22 24 0 26-40 52-40 52z" fill="#ff4d6a" stroke="#1b1a19" stroke-width="4" stroke-linejoin="round"/><path d="M24 34q2-10 11-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'),
  flower:SV('<g stroke="#1b1a19" stroke-width="3.5">'+[0,72,144,216,288].map(a=>`<ellipse cx="50" cy="27" rx="15" ry="21" fill="#ff9ec7" transform="rotate(${a} 50 50)"/>`).join('')+'<circle cx="50" cy="50" r="13" fill="#ffd23f"/></g>'),
  sparkle:SV('<path d="M50 4c4 26 20 42 46 46-26 4-42 20-46 46-4-26-20-42-46-46 26-4 42-20 46-46z" fill="#9be7ff" stroke="#1b1a19" stroke-width="4" stroke-linejoin="round"/><path d="M80 8c1.5 7 5 10.5 12 12-7 1.5-10.5 5-12 12-1.5-7-5-10.5-12-12 7-1.5 10.5-5 12-12z" fill="#fff" stroke="#1b1a19" stroke-width="3"/>'),
  smile:SV('<circle cx="50" cy="50" r="42" fill="#ffe14d" stroke="#1b1a19" stroke-width="4"/><ellipse cx="36" cy="40" rx="5" ry="8" fill="#1b1a19"/><ellipse cx="64" cy="40" rx="5" ry="8" fill="#1b1a19"/><path d="M27 58q23 24 46 0" fill="none" stroke="#1b1a19" stroke-width="5" stroke-linecap="round"/>'),
  bolt:SV('<path d="M58 4L18 56h26l-8 40 46-56H54z" fill="#ffd23f" stroke="#1b1a19" stroke-width="4" stroke-linejoin="round"/>'),
  moon:SV('<path d="M64 8a42 42 0 1 0 28 64A34 34 0 0 1 64 8z" fill="#f6e7a8" stroke="#1b1a19" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="62" r="5" fill="#e3cf7d"/><circle cx="30" cy="40" r="3.5" fill="#e3cf7d"/>'),
  sun:SV('<g stroke="#1b1a19" stroke-width="4" stroke-linecap="round">'+[0,45,90,135,180,225,270,315].map(a=>`<path d="M50 4v14" transform="rotate(${a} 50 50)"/>`).join('')+'<circle cx="50" cy="50" r="24" fill="#ff9f1c"/></g>'),
  cherry:SV('<path d="M38 66C40 40 52 22 72 12M64 70c-2-22 0-40 8-58" fill="none" stroke="#3a7d2c" stroke-width="4" stroke-linecap="round"/><path d="M72 12c10 2 18 8 18 16-10 0-16-6-18-16z" fill="#5bbf4a" stroke="#1b1a19" stroke-width="3"/><circle cx="34" cy="72" r="18" fill="#e63946" stroke="#1b1a19" stroke-width="4"/><circle cx="66" cy="74" r="18" fill="#e63946" stroke="#1b1a19" stroke-width="4"/><circle cx="28" cy="66" r="4" fill="#fff" opacity=".7"/><circle cx="60" cy="68" r="4" fill="#fff" opacity=".7"/>'),
  crown:SV('<path d="M10 74L6 26l24 20 20-34 20 34 24-20-4 48z" fill="#ffd23f" stroke="#1b1a19" stroke-width="4" stroke-linejoin="round"/><rect x="10" y="74" width="80" height="14" rx="3" fill="#ffb703" stroke="#1b1a19" stroke-width="4"/><circle cx="50" cy="58" r="6" fill="#ff4d6a" stroke="#1b1a19" stroke-width="3"/>'),
  eye:SV('<path d="M4 50s18-30 46-30 46 30 46 30-18 30-46 30S4 50 4 50z" fill="#fff" stroke="#1b1a19" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="50" r="17" fill="#4d7cff" stroke="#1b1a19" stroke-width="4"/><circle cx="50" cy="50" r="7" fill="#1b1a19"/><circle cx="55" cy="44" r="3.5" fill="#fff"/>'),
  rainbow:SV('<g fill="none" stroke-width="9" stroke-linecap="round"><path d="M10 74a40 40 0 0 1 80 0" stroke="#ff4d6a"/><path d="M20 74a30 30 0 0 1 60 0" stroke="#ffb703"/><path d="M30 74a20 20 0 0 1 40 0" stroke="#4cc46b"/><path d="M40 74a10 10 0 0 1 20 0" stroke="#4d7cff"/></g><g fill="#fff" stroke="#1b1a19" stroke-width="3.5"><ellipse cx="16" cy="78" rx="14" ry="9"/><ellipse cx="84" cy="78" rx="14" ry="9"/></g>'),
  wow:SV('<path d="M50 2l9 16 17-8 1 19 19 2-9 16 13 13-18 6 4 18-18-4-6 18-13-13-16 9-2-19-19-1 8-17L4 48l16-9-8-17 19 1 2-19 13 13z" fill="#ff5ab4" stroke="#1b1a19" stroke-width="3.5" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="23" fill="#fff" stroke="#1b1a19" stroke-width="1.5" transform="rotate(-8 50 50)">WOW</text>'),
  ten:SV('<circle cx="50" cy="50" r="42" fill="#1b1a19"/><circle cx="50" cy="50" r="35" fill="none" stroke="#ffd23f" stroke-width="2.5" stroke-dasharray="4 4"/><text x="50" y="62" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="34" fill="#ffd23f">10/10</text>'),
  arrow:SV('<path d="M10 70C26 34 56 22 80 30" fill="none" stroke="#1b1a19" stroke-width="7" stroke-linecap="round"/><path d="M66 16l18 15-20 11" fill="none" stroke="#1b1a19" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
  fav:SV('<rect x="8" y="26" width="84" height="48" rx="8" fill="#fff4c2" stroke="#1b1a19" stroke-width="4" transform="rotate(-7 50 50)"/><text x="50" y="58" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="19" fill="#c1121f" transform="rotate(-7 50 50)">fave ♥</text>'),
  disc:SV('<circle cx="50" cy="50" r="44" fill="#1b1a19"/><circle cx="50" cy="50" r="34" fill="none" stroke="#3a3a3a" stroke-width="2"/><circle cx="50" cy="50" r="26" fill="none" stroke="#3a3a3a" stroke-width="2"/><circle cx="50" cy="50" r="15" fill="#ff6b4a"/><circle cx="50" cy="50" r="3" fill="#1b1a19"/><path d="M24 30q10-10 24-12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>'),
  film:SV('<rect x="6" y="22" width="88" height="56" rx="6" fill="#1b1a19"/>'+[14,30,46,62,78].map(x=>`<rect x="${x}" y="27" width="8" height="7" rx="1.5" fill="#fff"/><rect x="${x}" y="66" width="8" height="7" rx="1.5" fill="#fff"/>`).join('')+'<rect x="14" y="38" width="72" height="24" rx="2" fill="#7fd1ff"/><circle cx="34" cy="50" r="6" fill="#ffd23f"/>'),
};
const EMOJI='🌸 🌙 ✨ 🔥 💿 🎧 🎬 📼 🍒 🫧 🦋 🌊 🍓 🧃 👀 💌 🪩 🎞️ 🌻 ⭐️ 💫 🫶 😭 🤍'.split(' ');

function artHTML(a){
  if(!a)return '';
  if(a.t=='pack')return PACK[a.v]||'';
  if(a.t=='emoji')return `<span class="em">${esc(a.v)}</span>`;
  if(a.t=='img'&&/^data:image\/|^https:\/\//.test(a.v))return `<img src="${esc(a.v)}" alt="">`;
  return '';
}
// Keep the library small enough to sync with your account.
function trimLib(lib){while(lib.length>1&&JSON.stringify(lib).length>700000)lib.pop()}
const sameArt=(a,b)=>a&&b&&a.t==b.t&&a.v==b.v;

/* picker */
const spop=$('#spop');
function renderSpop(){
  const lib=S.stickerLib||[];
  spop.innerHTML=`<h3>Your stickers<button type="button" data-sk="upload">+ Upload</button></h3>
    <div class="sgrid big">${lib.map((a,i)=>`<button type="button" data-sk="lib" data-i="${i}" title="Stick">${artHTML(a)}<i class="rm" data-sk="rm" data-i="${i}" title="Remove from your stickers">✕</i></button>`).join('')}<button type="button" class="up" data-sk="upload" title="Upload a picture">+</button></div>
    ${lib.length?'':'<p class="sempty">Upload a PNG with a clear background, or save any sticker from the board.</p>'}
    <h3>Pack</h3><div class="sgrid big">${Object.keys(PACK).map(k=>`<button type="button" data-sk="pack" data-v="${k}" title="${k}">${PACK[k]}</button>`).join('')}</div>
    <h3>Emoji</h3><div class="sgrid">${EMOJI.map(e=>`<button type="button" data-sk="emoji" data-v="${e}">${e}</button>`).join('')}</div>
    <input type="file" accept="image/*" id="skfile" hidden>`;
}
$('#stkrbtn').onclick=e=>{
  const on=!spop.classList.contains('on');closePops();if(!on)return;
  if(V.who!='you')return go('you');
  renderSpop();spop.classList.add('on');place(spop,e.currentTarget);e.currentTarget.classList.add('on');
};
spop.addEventListener('click',async e=>{
  const b=e.target.closest('[data-sk]');if(!b)return;
  e.stopPropagation();
  const k=b.dataset.sk,lib=S.stickerLib=S.stickerLib||[];
  if(k=='rm'){lib.splice(+b.dataset.i,1);save();return renderSpop()}
  if(k=='upload')return $('#skfile').click();
  const art=k=='lib'?lib[+b.dataset.i]:{t:k,v:b.dataset.v};
  if(art)placeSticker(art);
});
spop.addEventListener('change',async e=>{
  if(e.target.id!='skfile')return;
  const f=e.target.files[0];if(!f)return;
  try{
    const src=await stickerImage(f);
    (S.stickerLib=S.stickerLib||[]).unshift({t:'img',v:src});trimLib(S.stickerLib);save();renderSpop();placeSticker({t:'img',v:src});
  }catch{toast("Couldn't read that image.")}
});
// Small PNG so it keeps transparency and stays light enough to sync.
function stickerImage(file){
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,320/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);let u=c.toDataURL('image/png');if(u.length>180000)u=c.toDataURL('image/webp',.85);res(u)};im.onerror=rej;im.src=r.result};
    r.onerror=rej;r.readAsDataURL(file);
  });
}
function placeSticker(art){
  if(V.who!='you')go('you');
  if(S.show=='none'){S.show='all';render()}
  const br=board.getBoundingClientRect(),cx=innerWidth/2-br.left,cy=innerHeight*.5-br.top;
  const s={id:uid(),by:'you',art:{...art},w:110,rot:Math.round(Math.random()*24-12)};
  // land on the piece of yours nearest the middle of the screen
  let best=null,bd=1e9;
  for(const [id] of els){const it=S.items.find(i=>i.id==id);if(!it||ownerOf(it)!='you')continue;const b=tileBox(id);if(!b)continue;
    const d=Math.hypot(b.x+b.w/2-cx,b.y+b.h/2-cy);if(d<bd){bd=d;best=id}}
  if(best){s.anchor=best;s.fx=+(.62+Math.random()*.28).toFixed(3);s.fy=+(.3+Math.random()*.3).toFixed(3)}
  else anchorAt(s,Math.min(Math.max(cx,80),board.clientWidth-80),Math.max(cy,90));S.stickies.push(s);selSticky=s.id;save();renderStickies();
}
function saveStickerArt(s){
  const lib=S.stickerLib=S.stickerLib||[];
  if(lib.some(a=>sameArt(a,s.art)))return toast('Already in your stickers');
  lib.unshift({...s.art});trimLib(lib);save();toast('Saved to your stickers');
}
