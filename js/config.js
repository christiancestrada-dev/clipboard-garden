// People, profile pictures, media kinds, how each site talks, theme presets

/* ---------- people ---------- */
// Display names and handles; filled in from accounts when signed in.
const NAMES={},HANDLES={you:'you'};
const PEOPLE={you:'#1b1a19',maya:'#e0684b',jules:'#4f7fe0',theo:'#2f9a6f',ana:'#b45cc6',sam:'#d29a2c',priya:'#d94f80',leo:'#3aa3bb'};
const PFP={
  you:['https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Tsunami_by_hokusai_19th_century.jpg/1280px-Tsunami_by_hokusai_19th_century.jpg','30% 38%','300%'],
  maya:['https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Vincent-van-gogh-cafe-terrace-on-the-place-du-forum-arles-at-night-the.jpg/960px-Vincent-van-gogh-cafe-terrace-on-the-place-du-forum-arles-at-night-the.jpg','40% 30%','190%'],
  theo:['https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Pieter_Bruegel_the_Elder_-_Hunters_in_the_Snow_%28Winter%29_-_Google_Art_Project.jpg/960px-Pieter_Bruegel_the_Elder_-_Hunters_in_the_Snow_%28Winter%29_-_Google_Art_Project.jpg','22% 40%','320%'],
  jules:['https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e028940ac99f49e44f59e6f7fb3','50% 40%','cover'],
  ana:['https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg','52% 20%','260%'],
  sam:['https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e021e81bff9807a9e629fce5ade','50% 50%','cover'],
  priya:['https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg/960px-Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg','50% 30%','170%'],
  leo:['https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Hiroshige%2C_Sudden_shower_over_Shin-%C5%8Chashi_bridge_and_Atake%2C_1857.jpg/960px-Hiroshige%2C_Sudden_shower_over_Shin-%C5%8Chashi_bridge_and_Atake%2C_1857.jpg','50% 22%','200%']
};
const usePfp=by=>S?.pfp!==false&&PFP[by];
const face=by=>{const c=PEOPLE[by]||`hsl(${hash(by)%360} 45% 42%)`,p=usePfp(by);return p?{style:`--pc:${c};background:${c} url('${opt(p[0],256)}') ${p[1]}/${p[2]} no-repeat`,txt:'',cls:' pfp'}:{style:`background:${c}`,txt:esc(String(by||'?').replace(/^@/,'')[0].toUpperCase()),cls:''}};
const avatar=(by,cls='av')=>{const f=face(by);return `<span class="${cls}${f.cls}" style="${f.style}">${f.txt}</span>`};

/* ---------- media kinds ---------- */
const KINDS={
  youtube:{label:'YouTube',size:'w',styles:['embed','feed','photo'],who:'Channel'},
  spotify:{label:'Spotify',size:'t',styles:['cover','player'],who:'Artist'},
  substack:{label:'Substack',size:'w',styles:['post','photo'],who:'Author'},
  film:{label:'Letterboxd',size:'w',styles:['still','photo'],who:'Director'},
  vimeo:{label:'Vimeo',size:'w',styles:['player','photo']},
  applemusic:{label:'Apple Music',size:'t',styles:['player','photo']},
  soundcloud:{label:'SoundCloud',size:'w',styles:['player','photo']},
  instagram:{label:'Instagram',size:'t',styles:['player']},
  x:{label:'X',size:'t',styles:['player']},
  tiktok:{label:'TikTok',size:'t',styles:['player']},
  book:{label:'Book',size:'t',styles:['cover','shelf'],who:'Author'},
  link:{label:'Link',size:'s',styles:['card','photo']},
  image:{label:'Photo',size:'s',styles:['photo','print']},
  note:{label:'Note',size:'s',styles:['note','quote']}
};
// Finishes stack, one from each group: a frame, a way it hangs, a tone, a texture.
// it.fx is a space-separated list, e.g. "polaroid taped vintage grain".
const FX_GROUPS=[['Frame',['polaroid','stamp','torn','sticker','arch','cutout']],['Hang',['taped','pinned']],['Tone',['riso','vintage','mono']],['Texture',['grain']]];
const fxList=it=>String(it.fx||'').split(/\s+/).filter(f=>FX_GROUPS.some(([,g])=>g.includes(f)));
const fxClass=it=>fxList(it).map(f=>' fx-'+f).join('');
function toggleFx(it,f){
  const g=FX_GROUPS.find(([,l])=>l.includes(f))?.[1];if(!g)return;
  const had=fxList(it).includes(f),next=fxList(it).filter(x=>!g.includes(x));
  if(!had)next.push(f);
  if(next.length)it.fx=next.join(' ');else delete it.fx;
}
// A background behind a piece: shows as a mat around it, or recolors its frame
// (polaroid, stamp, sticker). it.bg is a key here or a #hex from the color picker.
const BGS=[['cream','Cream','#f6f1e7'],['white','White','#ffffff'],['ink','Ink','#1b1a19'],['kraft','Kraft','#c4a27a'],['blush','Blush','#f1c6bd'],['butter','Butter','#f3df9a'],['sage','Sage','#b7c6a8'],['sky','Sky','#b9d0e4'],['grid','Grid','#f7f4ec'],['dots','Dots','#efe9dc'],['lined','Lined','#fbf8f0']];
const bgOf=it=>{const b=it.bg;if(!b)return null;if(/^#[0-9a-f]{6}$/i.test(b))return {key:'',color:b};const x=BGS.find(g=>g[0]==b);return x?{key:x[0],color:x[2]}:null};
const FINISHES=[['','Plain'],['polaroid','Polaroid'],['stamp','Stamp'],['torn','Torn'],['taped','Taped'],['pinned','Pinned'],['sticker','Sticker'],['arch','Arch'],['cutout','Cutout'],['riso','Riso'],['grain','Grain'],['vintage','Vintage'],['mono','Mono']];
const STYLE_NAMES={embed:'Embed',feed:'Feed',photo:'Photo',player:'Player',cover:'Cover',post:'Post',still:'Still',card:'Card',print:'Print',note:'Note',quote:'Quote'};
const SP_TYPE={track:'Song',album:'Album',playlist:'Playlist',episode:'Episode',show:'Podcast',artist:'Artist'};
const SIZES=[['s','Small square','<rect x="8" y="8" width="8" height="8" rx="1.5"/>'],['w','Wide','<rect x="3" y="8" width="18" height="8" rx="1.5"/>'],['t','Tall','<rect x="8" y="3" width="8" height="18" rx="1.5"/>'],['l','Large','<rect x="3" y="3" width="18" height="18" rx="1.5"/>'],['xl','Full width','<rect x="2" y="4" width="20" height="16" rx="2"/>']];

/* how each site talks */
const BASE={th:'gen',like:'heart',head:n=>n==1?'1 comment':`${n} comments`,ph:'Add a comment…',btn:'Post',at:0,time:'ago',acc:'#e5484d'};
const VOC={
  youtube:{th:'yt',like:'thumb',head:n=>`${n} Comments`,btn:'Comment',at:1,timed:1,acc:'#f00'},
  spotify:{th:'sp',like:'save',head:n=>n==1?'1 note':`${n} notes`,ph:'Add a note…',timed:1,acc:'#1ed760'},
  applemusic:{th:'am',like:'star',head:()=>'Notes',ph:'Add a note',btn:'Done',timed:1,acc:'#fa2d48'},
  soundcloud:{th:'sc',ph:'Write a comment',timed:1,acc:'#ff5500'},
  vimeo:{th:'vm',timed:1,acc:'#17a5e6'},
  substack:{th:'ss',head:n=>`${n} Comments`,ph:'Write a comment…',time:'short',acc:'#ff6719'},
  film:{th:'lb',head:n=>n==1?'1 review':`${n} reviews`,ph:'Add a review…',btn:'Save',time:'date',acc:'#00c030'},
  instagram:{th:'ig',head:()=>'Comments',time:'compact',acc:'#ff3040'},
  x:{th:'x',head:()=>'Replies',ph:'Post your reply',btn:'Reply',at:1,time:'compact',acc:'#1d9bf0'},
  tiktok:{th:'tt',ph:'Add comment...',time:'compact',at:1,timed:1,acc:'#fe2c55'}
};
const voc=it=>({...BASE,...VOC[it.kind]});
const nameOf=(by,v)=>by=='you'?(v.at?'@you':'you'):(v.at?'@'+by:by);
const LIKE_COLOR={yt:'#0f0f0f',sp:'#1ed760',am:'#fa2d48',sc:'#ff5500',ss:'#ff6719',lb:'#ff8000',ig:'#ff3040',x:'#f91880',tt:'#fe2c55',vm:'#ff4d5e',gen:'#ff4d5e'};
const HL={yellow:'#ffe86b',pink:'#ffb8d9',green:'#bff3a8',blue:'#b4dcff',orange:'#ffcf9e'};
const STK_COLORS={yellow:'#fff27a',pink:'#ffc6de',blue:'#c3e3ff',green:'#cdf2b6',orange:'#ffd3a5',lilac:'#e2d4ff',white:'#fbfbf6'};

function parse(raw){
  const isbn=String(raw).trim().replace(/^isbn:?\s*/i,'').replace(/-/g,'');
  if(/^(97[89]\d{10}|\d{9}[\dXx])$/.test(isbn))return{url:'https://openlibrary.org/isbn/'+isbn,host:'openlibrary.org',kind:'book'};
  let u;try{u=new URL(String(raw).trim())}catch{return null}
  if(!/^https?:$/.test(u.protocol))return null;
  const h=u.hostname.replace(/^(www|m|mobile)\./,''),path=u.pathname;
  const seg=path.split('/').filter(Boolean);
  const o={url:u.href,host:h};
  let m;
  if(h=='youtu.be')return{...o,kind:'youtube',id:seg[0]};
  if(h.endsWith('youtube.com')){const id=u.searchParams.get('v')||((path.match(/\/(shorts|embed|live)\/([\w-]+)/)||[])[2]);if(id)return{...o,kind:'youtube',id}}
  if(h=='vimeo.com'&&(m=path.match(/\/(\d+)/)))return{...o,kind:'vimeo',id:m[1]};
  if(h=='open.spotify.com'&&(m=path.match(/\/(track|album|playlist|episode|show|artist)\/(\w+)/)))return{...o,kind:'spotify',stype:m[1],id:m[2]};
  if(h=='music.apple.com')return{...o,kind:'applemusic'};
  if(h.endsWith('soundcloud.com'))return{...o,kind:'soundcloud'};
  if(h=='instagram.com'&&(m=path.match(/\/(p|reel|tv)\/([\w-]+)/)))return{...o,kind:'instagram',stype:m[1]=='tv'?'p':m[1],id:m[2]};
  if((h=='x.com'||h=='twitter.com')&&(m=path.match(/\/status\/(\d+)/)))return{...o,kind:'x',id:m[1]};
  if(h.endsWith('tiktok.com')&&(m=path.match(/\/video\/(\d+)/)))return{...o,kind:'tiktok',id:m[1]};
  if(h.endsWith('substack.com')||path.startsWith('/p/'))return{...o,kind:'substack'};
  if(h.endsWith('letterboxd.com')||h.endsWith('imdb.com'))return{...o,kind:'film'};
  if(h.endsWith('goodreads.com')&&path.includes('/book/')||h.endsWith('thestorygraph.com')&&path.includes('/books/')||h=='openlibrary.org'&&/^\/(works|books|isbn)\//.test(path)||h=='bookshop.org'&&path.includes('/books/')||h.startsWith('books.google.'))return{...o,kind:'book'};
  if(/\.(png|jpe?g|gif|webp|avif)$/i.test(path))return{...o,kind:'image'};
  return{...o,kind:'link'};
}

const ytThumb=id=>`https://i.ytimg.com/vi/${encodeURIComponent(id)}/maxresdefault.jpg`;
const ytFallback=id=>`https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
function embedSrc(it,mini,play=playing.has(it.id)){
  const id=encodeURIComponent(it.eid||''),auto=play?1:0;
  switch(it.kind){
    case 'youtube':return `https://www.youtube-nocookie.com/embed/${id}?autoplay=${auto}&rel=0&playsinline=1${it.start?`&start=${it.start|0}`:''}`;
    case 'vimeo':return `https://player.vimeo.com/video/${id}?autoplay=${auto}${it.start?`#t=${it.start|0}s`:''}`;
    case 'spotify':return `https://open.spotify.com/embed/${encodeURIComponent(it.stype||'track')}/${id}${mini?'?theme=0':''}`;
    case 'applemusic':return /^https:\/\/music\.apple\.com\//.test(it.url||'')?it.url.replace('://music.apple.com','://embed.music.apple.com'):'about:blank';
    case 'soundcloud':return `https://w.soundcloud.com/player/?url=${encodeURIComponent(it.url||'')}&visual=true&hide_related=true&show_comments=false`;
    case 'instagram':return `https://www.instagram.com/${encodeURIComponent(it.stype||'p')}/${id}/embed/`;
    case 'x':return `https://platform.twitter.com/embed/Tweet.html?id=${id}&dnt=true`;
    case 'tiktok':return `https://www.tiktok.com/embed/v2/${id}`;
  }
  return '';
}
const pic=it=>safe(it.img||it.image)||(it.kind=='youtube'&&it.eid?ytFallback(it.eid):'');
const styles=it=>KINDS[it.kind].styles.filter(s=>s!='photo'&&s!='print'||it.kind=='image'||pic(it));

/* ---------- themes ---------- */
const PRESETS=[
  {name:'Desktop',dots:[{h:333,s:43},{h:10,s:50},{h:228,s:32}],l:.58},
  {name:'Navy',dots:[{h:216,s:58},{h:232,s:42}],l:.15},
  {name:'Paper',dots:[{h:42,s:22}],l:.9},
  {name:'Peach',dots:[{h:24,s:58},{h:345,s:40}],l:.8},
  {name:'Mint',dots:[{h:158,s:38},{h:192,s:45}],l:.76},
  {name:'Dusk',dots:[{h:268,s:28},{h:18,s:42},{h:330,s:26}],l:.42},
  {name:'Night',dots:[{h:240,s:32},{h:280,s:26},{h:200,s:34}],l:.11}
];
const hsl=(d,l)=>`hsl(${Math.round(d.h)} ${Math.round(d.s)}% ${Math.round(l*100)}%)`;
function bgCSS(t){
  const c=t.dots.map(d=>hsl(d,t.l)),hi=t.dots.map(d=>hsl(d,Math.min(.97,t.l+.08))),lo=t.dots.map(d=>hsl(d,Math.max(.04,t.l-.1)));
  if(c.length==1)return `radial-gradient(130% 110% at 15% 0%,${hi[0]},${c[0]} 45%,${lo[0]})`;
  if(c.length==2)return `radial-gradient(95% 95% at 0% 0%,${c[0]},transparent 72%),radial-gradient(95% 95% at 100% 100%,${c[1]},transparent 72%),color-mix(in oklab,${c[0]},${c[1]})`;
  return `radial-gradient(70% 95% at 0% 72%,${c[0]},transparent 72%),radial-gradient(75% 85% at 42% 0%,${hi[1]},transparent 70%),radial-gradient(75% 95% at 100% 100%,${c[2]},transparent 72%),color-mix(in oklab,color-mix(in oklab,${c[0]},${c[1]}),${c[2]} 35%)`;
}
const FRIEND_THEMES={
  maya:{dots:[{h:12,s:30},{h:345,s:20}],l:.8,grain:.35},
  theo:{dots:[{h:356,s:40},{h:18,s:30}],l:.24,grain:.5},
  jules:{dots:[{h:96,s:16},{h:140,s:14}],l:.74,grain:.35},
  ana:{dots:[{h:18,s:44},{h:34,s:38}],l:.6,grain:.4},
  sam:{dots:[{h:150,s:22},{h:190,s:20}],l:.28,grain:.45},
  priya:{dots:[{h:214,s:24},{h:232,s:18}],l:.72,grain:.35},
  leo:{dots:[{h:225,s:20},{h:250,s:14}],l:.12,grain:.55}
};
const HOME_THEME={name:'',dots:[{h:40,s:26},{h:28,s:18}],l:.9,grain:.3};
function TH(){if(V.board&&typeof boardThemeReady=='function'){const t=boardThemeReady(boardById(V.board));if(t)return t}return V.who=='home'?(S.themes.home||=structuredClone(HOME_THEME)):V.who=='you'?S.theme:FRIEND_THEMES[V.who]||S.theme}
function setTH(t){if(V.who=='home')S.themes.home=t;else if(V.who=='you')S.theme=t}
function applyTheme(){
  const t=TH(),root=document.documentElement;
  root.style.setProperty('--bgimg',bgCSS(t));
  root.style.setProperty('--grain',t.grain);
  const lite=t.l>.66;
  root.classList.toggle('lite',lite);
  root.style.setProperty('--inkop',lite?'#fff':'#141414');
  let m=document.querySelector('meta[name=theme-color]');
  if(!m){m=document.createElement('meta');m.name='theme-color';document.head.append(m)}
  m.content=hsl(t.dots[0],t.l);
}

/* ---------- other people's data ---------- */
// Anything from the database or a shared link was written by someone else, so it
// is cleaned once on the way in. Free text keeps every character (it is escaped when
// drawn). Links must be http(s) or an inline image, with quotes and brackets encoded
// so they can sit inside url(''). Every other string is a key, id or color and keeps
// only characters that can't close an attribute or start a new style rule.
const FREE_TEXT=new Set(['title','sub','desc','note','notes','text','name','q','cat','tags','status','pages','year','date','m','f','msg','from']);
const LINK_KEYS=new Set(['url','img','image','logo','photo']);
function tidy(v,k=''){
  if(Array.isArray(v))return v.slice(0,2000).map(x=>tidy(x,k)).filter(x=>x!==undefined);
  if(v&&typeof v=='object'){
    if(typeof v.toDate=='function')return v.toMillis?.()??undefined;
    const o={};
    for(const [kk,x] of Object.entries(v)){if(!/^[\w-]{1,60}$/.test(kk)||kk=='__proto__')continue;const t=tidy(x,kk);if(t!==undefined)o[kk]=t}
    return o;
  }
  if(typeof v=='number')return Number.isFinite(v)?v:undefined;
  if(typeof v=='boolean'||v===null)return v;
  if(typeof v!='string')return undefined;
  if(FREE_TEXT.has(k))return v.slice(0,20000);
  if(LINK_KEYS.has(k))return safe(v)?v.replace(/["'()\\<>\s`]/g,c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0')):undefined;
  return v.replace(/[^\w#.,%\/:+ -]/g,'').slice(0,300);
}
// A piece must also name a kind, look and size the app knows, or drawing it throws.
function tidyItem(d){
  const it=tidy(d);
  if(!KINDS[it.kind])it.kind='link';
  if(it.style&&!KINDS[it.kind].styles.includes(it.style))delete it.style;
  if(it.size&&!SIZES.some(s=>s[0]==it.size))delete it.size;
  for(const k of ['c','hl'])if(!Array.isArray(it[k]))it[k]=[];
  return it;
}
function tidyTheme(t){
  t=tidy(t);
  if(!t||!Array.isArray(t.dots)||!t.dots.length)return null;
  const n=(x,lo,hi,d)=>Number.isFinite(+x)?Math.min(hi,Math.max(lo,+x)):d;
  return {...t,dots:t.dots.slice(0,4).map(d=>({h:n(d&&d.h,0,360,0),s:n(d&&d.s,0,1,.4)})),l:n(t.l,.04,.97,.5)};
}
function tidyUser(u){
  const x=tidy(u);
  if(x.color&&!/^(#[0-9a-f]{3,8}|hsl\([\d.]+,? [\d.]+%,? [\d.]+%\))$/i.test(x.color))delete x.color;
  if(x.theme){const t=tidyTheme(x.theme);if(t)x.theme=t;else delete x.theme}
  if(typeof x.handle!='string'||!/^[a-z0-9_]{2,20}$/.test(x.handle))x.handle='someone';
  return x;
}
