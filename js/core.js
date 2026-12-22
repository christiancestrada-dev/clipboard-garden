// Small helpers (DOM, escaping, hashing) and the icon set

const $=s=>document.querySelector(s),grid=$('#view'),board=$('#board'),stk=$('#stk');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>/^(https?:|data:image\/)/.test(String(u||''))?String(u):'';
const uid=()=>Math.random().toString(36).slice(2,10);
const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const ico=(p,w=1.8)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={
  bubble:'<path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1-4.4A8.5 8.5 0 1 1 20.5 12z"/>',
  heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z"/>',
  thumb:'<path d="M7 10.5V20H4v-9.5zM7 10.5 11 3c1.6 0 2.6 1.1 2.3 2.7L12.7 9.5H19a2 2 0 0 1 2 2.3l-1.2 6.5a2 2 0 0 1-2 1.7H7"/>',
  thumbd:'<path d="M17 13.5V4h3v9.5zM17 13.5 13 21c-1.6 0-2.6-1.1-2.3-2.7l.6-3.8H5a2 2 0 0 1-2-2.3l1.2-6.5A2 2 0 0 1 6.2 4H17"/>',
  save:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  saved:'<circle cx="12" cy="12" r="9.5" fill="#1ed760" stroke="none"/><path d="M7.8 12.3l2.8 2.8 5.6-5.8" stroke="#000" stroke-width="2.2"/>',
  star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  restack:'<path d="M4 10h13l-3.5-3.5M20 14H7l3.5 3.5"/>',
  share:'<path d="M12 3.5v11M7.5 8 12 3.5 16.5 8M5 13.5v6h14v-6"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  trash:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
  tilt:'<path d="M4 12a8 8 0 0 1 13.7-5.6L20 9M20 4v5h-5"/>'
};

// Page grain: one 200px noise tile drawn once (cheaper than an SVG filter per paint).
{const c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d'),d=x.createImageData(200,200);
 for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()-.5)*36|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
 x.putImageData(d,0,0);document.documentElement.style.setProperty('--noise',`url(${c.toDataURL()})`)}

// Remote images go through Vercel's image resizer on the live site: the right width
// for the card, as WebP/AVIF, instead of 1–3 MB originals. Anywhere else (local, tests)
// and for hosts not listed in vercel.json, the original URL is used as is.
const OPT_HOSTS=/(^|\.)((upload|thumb)\.wikimedia\.org|substackcdn\.com|ltrbxd\.com|i\.ytimg\.com|spotifycdn\.com|i\.scdn\.co|mzstatic\.com)$/;
const OPT_ON=/\.vercel\.app$/.test(location.hostname);
function opt(src,w){
  if(!OPT_ON||!src||!/^https:\/\//.test(src))return src;
  try{if(!OPT_HOSTS.test(new URL(src).hostname))return src}catch{return src}
  return `/_vercel/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}
let imgW=960;

/* ---------- sharing ---------- */
const TOUCH=()=>matchMedia('(hover:none)').matches;
const canShare=()=>!!navigator.share&&TOUCH();
// Phones get the share sheet; elsewhere the link is copied. If neither works the
// link is shown, selected, so it can be copied by hand. Call straight from a tap.
async function shareUrl(url,title){
  if(canShare()){try{await navigator.share({url,title})}catch(e){if(e.name!='AbortError')showLink(url)}return}
  try{await navigator.clipboard.writeText(url);toast('Link copied')}catch{showLink(url)}
}
function showLink(url){
  if(dlg.open)dlg.close();
  dlg.className='linkd';
  dlg.innerHTML=`<div class="linkf"><label for="l-url">Link</label><input id="l-url" readonly value="${esc(url)}"><div class="row"><button type="button" data-act="close">Done</button></div></div>`;
  dlg.showModal();const i=$('#l-url');i.focus();i.select();
}
