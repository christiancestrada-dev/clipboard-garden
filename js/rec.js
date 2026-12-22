// Recs: send one piece to someone as a link, with a line on why.
// The link carries the piece itself (#/rec/<data>), so it opens for anyone,
// signed in or not, without touching anyone's clipboard. Opening one shows a
// full-screen page: the cover large over a blurred wash of itself, the note,
// play in place, open in the source, or add it to your own clipboard.

const recEl = document.createElement('div');
recEl.id = 'rec';
recEl.hidden = true;
document.body.append(recEl);
let recData = null;

const REC_KEYS = { k: 'kind', u: 'url', t: 'title', s: 'sub', d: 'desc', i: 'img', y: 'year', c: 'cat', e: 'eid', p: 'stype', n: 'tint' };
const b64u = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

// Optional extras, by kind: a Letterboxd-style diary line for films, a track and a
// moment for music, a start time for video, place and date for photos, a pulled
// line for writing. Each is a short string in the link (x).
const FILM = ['film'], VIDEO = ['youtube', 'vimeo', 'tiktok', 'instagram'], WORDS = ['substack', 'link', 'x'];
const recGroup = k => FILM.includes(k) ? 'film' : k == 'book' ? 'book' : ['spotify', 'applemusic', 'soundcloud'].includes(k) ? 'music' : VIDEO.includes(k) ? 'video' : k == 'image' ? 'photo' : WORDS.includes(k) ? 'words' : '';
const X_KEYS = ['r', 'w', 'lk', 'rw', 'tr', 'at', 'pl', 'dt', 'q'];
const toSec = t => { const m = String(t || '').trim().match(/^(?:(\d+):)?(\d{1,2})(?::(\d{2}))?$/); if (!m) return 0; return m[3] != null ? (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3] : (+m[1] || 0) * 60 + +m[2]; };
const stars = r => [1, 2, 3, 4, 5].map(i => `<i class="${r >= i ? 'f' : r >= i - .5 ? 'h' : ''}">★</i>`).join('');
// films and books share the diary line; only the words differ
const DIARY = { film: { on: 'Watched', re: 'Rewatch', did: 'Rewatched', verb: 'reviewed this' }, book: { on: 'Finished', re: 'Reread', did: 'Reread', verb: 'reviewed this' } };
const diaryG = g => g == 'film' || g == 'book';
const fmtDate = d => { const t = new Date(d + 'T12:00'); return isNaN(t) ? d : t.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); };

function recObj(it, msg, from, x) {
  const o = {};
  const src = { ...it, img: pic(it), desc: (it.desc || '').slice(0, 280) };
  for (const [k, f] of Object.entries(REC_KEYS)) {
    const v = src[f];
    if (v && !(f == 'img' && /^data:/.test(v))) o[k] = String(v);   // uploaded photos are too big for a link
  }
  if (msg) o.m = msg.slice(0, 400);
  if (from) o.f = from.slice(0, 40);
  o.ts = Date.now();
  if (x) { const c = {}; for (const k of X_KEYS) if (x[k]) c[k] = String(x[k]).slice(0, 120); if (Object.keys(c).length) o.x = c; }
  const h = ownerOf(it);
  if (h != 'you' && ORDER.includes(h)) o.h = h;
  return o;
}
// the long form carries everything in the URL; it's the fallback and the preview
const recLink = (it, msg, from, x) => location.origin + location.pathname + '#/rec/' + b64u(JSON.stringify(recObj(it, msg, from, x)));

// Short links: the rec is stored once in Firestore under a random id, and the link
// is just that id. On the live site /r/<id> also unfurls with the cover in chats.
const RECS = 'https://firestore.googleapis.com/v1/projects/clipboard-2a092/databases/(default)/documents/recs';
const RKEY = 'AIzaSyAZ3LmJcdrIWIVQKuGrsNZ64lkn7EFX8n0';  // public web key, as in firebase-config.js
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(7)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const recUrl = id => /\.vercel\.app$/.test(location.hostname) ? `${location.origin}/r/${id}` : `${location.origin}${location.pathname}#/r/${id}`;
async function saveRec(id, o) {
  const r = await fetch(`${RECS}?documentId=${id}&key=${RKEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fields: { d: { stringValue: JSON.stringify(o) } } }), signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('rec ' + r.status);
}
async function shortLink(o) {
  for (let i = 0; i < 3; i++) {
    const id = rid();
    try { await saveRec(id, o); return recUrl(id); } catch (e) { if (e.message != 'rec 409') break; }
  }
  throw new Error('could not save rec');
}
async function fetchRec(id) {
  if (!/^[a-z0-9]{6,12}$/.test(id)) return null;
  const r = await fetch(`${RECS}/${id}?key=${RKEY}`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) return null;
  try { return JSON.parse((await r.json()).fields.d.stringValue); } catch { return null; }
}
function readRec(code) {
  try { return readRecObj(JSON.parse(unb64u(code))); } catch { return null; }
}
function readRecObj(o) {
  try {
    const it = {};
    for (const [k, f] of Object.entries(REC_KEYS)) if (typeof o[k] == 'string') it[f] = o[k];
    if (!KINDS[it.kind] || (it.url && !safe(it.url))) return null;
    Object.assign(it, tidyItem(it));
    const x = {};
    if (o.x && typeof o.x == 'object') for (const k of X_KEYS) if (typeof o.x[k] == 'string') x[k] = o.x[k];
    if (x.r) x.r = String(Math.max(0, Math.min(5, Math.round(+x.r * 2) / 2)) || '');
    if (x.at && it.kind != 'spotify' && toSec(x.at)) it.start = toSec(x.at);
    return { it, msg: o.m || '', from: o.f || '', h: ORDER.includes(o.h) ? o.h : '', x, ts: +o.ts > 0 ? +o.ts : 0 };
  } catch { return null; }
}

/* ---------- sending ---------- */
function openRecDlg(it) {
  const p = pic(it);
  dlg.innerHTML = `<form id="recf" class="recf">
    <div class="recp">${p ? `<img src="${esc(opt(p, 256))}" alt="">` : `<i>${esc((it.title || '?')[0])}</i>`}<div><b>${esc(it.title || KINDS[it.kind].label)}</b><small>${esc(it.sub || KINDS[it.kind].label)}</small></div></div>
    <label for="r-msg">Why you're sending it</label>
    <textarea id="r-msg" rows="3" maxlength="400" placeholder="Play this one loud">${esc(ownerOf(it) == 'you' ? it.note || '' : '')}</textarea>
    ${recFields(it)}
    <label for="r-from">From</label>
    <input id="r-from" maxlength="40" autocomplete="name" placeholder="Your name" value="${esc(S.recFrom || (NAMES.you && NAMES.you != 'you' ? NAMES.you : ''))}">
    <div class="row"><button type="button" data-act="close">Cancel</button><button type="button" id="r-view">Preview</button><button type="submit">Copy link</button></div></form>`;
  dlg.showModal();
  const msg = $('#r-msg');
  // on a phone the keyboard would cover half the sheet before you decide to type
  if (!TOUCH()) { msg.focus(); msg.setSelectionRange(msg.value.length, msg.value.length); }
  else document.activeElement?.blur();   // showModal focuses the first box itself
  const build = () => {
    S.recFrom = $('#r-from').value.trim();
    const x = recExtras();
    if (ownerOf(it) == 'you' && !visitor()) { if (Object.keys(x).length) it.rv = { ...x, by: 'you' }; else delete it.rv; render(); }
    save();
    return recObj(it, msg.value.trim(), S.recFrom, x);
  };
  const longOf = o => location.origin + location.pathname + '#/rec/' + b64u(JSON.stringify(o));
  const st = $('#recf .rstars');
  if (st) st.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.s, cur = +st.dataset.r || 0;
    st.dataset.r = cur == i ? i - .5 : cur == i - .5 ? 0 : i;
    st.innerHTML = starBtns(+st.dataset.r);
  };
  const lk = $('#r-lk');
  if (lk) lk.onclick = () => lk.classList.toggle('on');
  msg.addEventListener('keydown', e => { if (e.key == 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $('#recf').requestSubmit(); } });
  $('#r-view').onclick = () => window.open(longOf(build()), '_blank', 'noopener');
  const share = canShare();
  if (share) $('#recf [type=submit]').textContent = 'Share';
  $('#recf').onsubmit = async e => {
    e.preventDefault();
    const o = build(), btn = $('#recf [type=submit]');
    if (share) {
      // The share sheet only opens straight after a tap, so pick the link's id now
      // and save it alongside instead of waiting for the save first.
      const id = rid(), url = recUrl(id), saved = saveRec(id, o);
      dlg.close();
      try { await navigator.share({ url, title: o.t || 'A rec' }); }
      catch (e) { if (e.name != 'AbortError') showLink(await saved.then(() => url, () => longOf(o))); return; }
      saved.catch(() => toast("That link didn't save. Send it again."));
      return;
    }
    btn.disabled = true; btn.textContent = 'Making link…';
    const made = shortLink(o).catch(() => longOf(o));
    try {
      // Safari only lets a page copy right after a click, so hand it the pending link
      if (window.ClipboardItem && navigator.clipboard.write) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': made.then(t => new Blob([t], { type: 'text/plain' })) })]);
      else await navigator.clipboard.writeText(await made);
      dlg.close(); toast('Link copied');
    } catch {
      // No clipboard access: show the link, selected, so it can be copied by hand.
      showLink(await made);
    }
  };
}

const starBtns = r => [1, 2, 3, 4, 5].map(i => `<button type="button" data-s="${i}" class="${r >= i ? 'f' : r >= i - .5 ? 'h' : ''}" aria-label="${i} star${i > 1 ? 's' : ''}">★</button>`).join('');
function recFields(it) {
  const rv = ownerOf(it) == 'you' && it.rv ? it.rv : null, pv = k => rv?.[k] || '';
  const g = recGroup(it.kind), f = (id, label, ph, type = 'text', v = pv(id)) => `<label for="r-${id}">${label}</label><input id="r-${id}" type="${type}" maxlength="120" placeholder="${ph}" value="${esc(v)}">`;
  const body = {
    book: '',
    film: `<label>Rating</label><div class="rrate"><span class="rstars" data-r="${+pv('r') || 0}">${starBtns(+pv('r') || 0)}</span><button type="button" id="r-lk" class="rlk${pv('lk') ? ' on' : ''}" aria-label="Liked">♥</button></div>
      <div class="rtwo"><div>${f('w', 'Watched', '', 'date', pv('w') || new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10))}</div><label class="rchk"><input id="r-rw" type="checkbox"${pv('rw') ? ' checked' : ''}> Rewatch</label></div>`,
    music: `<div class="rtwo"><div>${f('tr', 'Listen for', 'Self Control')}</div><div>${f('at', 'At', '2:41')}</div></div>`,
    video: f('at', 'Start at', '1:24'),
    photo: `<div class="rtwo"><div>${f('pl', 'Where', 'Kyoto')}</div><div>${f('dt', 'When', 'Summer 2025')}</div></div>`,
    words: `<label for="r-q">A line from it</label><textarea id="r-q" rows="2" maxlength="120" placeholder="The sentence that got you">${esc(pv('q'))}</textarea>`,
  }[g == 'book' ? 'film' : g];
  const bodyB = g == 'book' ? body.replace("'Watched'", "'Finished'").replace('> Rewatch<', '> Reread<').replace(/Watched<\/label>/, 'Finished</label>') + `<label for="r-q">A line from it</label><textarea id="r-q" rows="2" maxlength="120" placeholder="The sentence that got you">${esc(pv('q'))}</textarea>` : body;
  const sum = { book: 'Rating, date, a line', film: 'Rating, date, rewatch', music: 'A track, a moment', video: 'Start time', photo: 'Where and when', words: 'A line from it' }[g];
  return bodyB ? `<details class="rmore"${diaryG(g) || rv ? ' open' : ''}><summary>${sum}</summary>${bodyB}</details>` : '';
}
function recExtras() {
  const v = id => ($('#r-' + id)?.value || '').trim(), x = {};
  const st = $('#recf .rstars');
  if (st && +st.dataset.r) x.r = st.dataset.r;
  if ($('#r-lk.on')) x.lk = '1';
  if ($('#r-rw')?.checked) x.rw = '1';
  if (x.r || x.lk || x.rw || v('tr') || v('q')) { if (v('w')) x.w = v('w'); }  // the watched date counts only with something else
  for (const k of ['tr', 'at', 'pl', 'dt', 'q']) if (v(k)) x[k] = v(k);
  return x;
}
function recExtraHTML(it, x) {
  const g = recGroup(it.kind), out = [];
  if (diaryG(g) && (x.r || x.lk || x.rw || x.w)) out.push(`<p class="rdiary">${x.r ? `<span class="rst">${stars(+x.r)}</span>` : ''}${x.lk ? '<span class="rhrt">♥</span>' : ''}${x.rw ? `<span class="rrw" title="${DIARY[g].re}">↻</span>` : ''}${x.w ? `<span>${x.rw ? DIARY[g].did : DIARY[g].on} ${esc(fmtDate(x.w))}</span>` : ''}</p>`);
  if (g == 'book' && x.q) out.push(`<p class="rq"><mark>${esc(x.q)}</mark></p>`);
  if (g == 'music' && (x.tr || x.at)) out.push(`<p class="rlisten"><span class="rbars"><i></i><i></i><i></i><i></i></span>${x.tr ? `Listen for <b>${esc(x.tr)}</b>` : 'Listen'}${x.at ? ` at <b>${esc(x.at)}</b>` : ''}</p>`);
  if (g == 'video' && x.at && toSec(x.at)) out.push(`<p class="rlisten">Starts at <b>${esc(x.at)}</b></p>`);
  if (g == 'photo' && (x.pl || x.dt)) out.push(`<p class="rwhere">${[x.pl, x.dt].filter(Boolean).map(esc).join(', ')}</p>`);
  if (g == 'words' && x.q) out.push(`<p class="rq"><mark>${esc(x.q)}</mark></p>`);
  return out.join('');
}

// a review saved on a piece, as one line in its caption tag
function rvLine(it) {
  const x = it.rv; if (!x) return '';
  const g = recGroup(it.kind), who = x.by && x.by != 'you' ? `<span class="rvby">${esc(x.by)}</span>` : '';
  let h = '';
  if (diaryG(g) && (x.r || x.lk || x.w)) h = `${x.r ? `<span class="rst">${stars(+x.r)}</span>` : ''}${x.lk ? '<span class="rhrt">♥</span>' : ''}${x.w ? `<span>${x.rw ? DIARY[g].did : DIARY[g].on} ${esc(fmtDate(x.w))}</span>` : ''}`;
  else if (g == 'music' && (x.tr || x.at)) h = `<span>${x.tr ? `Listen for <b>${esc(x.tr)}</b>` : 'Listen'}${x.at ? ` at <b>${esc(x.at)}</b>` : ''}</span>`;
  else if (g == 'video' && x.at) h = `<span>From <b>${esc(x.at)}</b></span>`;
  else if (g == 'photo' && (x.pl || x.dt)) h = `<span>${[x.pl, x.dt].filter(Boolean).map(esc).join(', ')}</span>`;
  else if (g == 'words' && x.q) h = `<span class="rq"><mark>${esc(x.q)}</mark></span>`;
  // the sender's words stay on the piece even where their comment pin can't sync
  const m = x.m && x.by != 'you' && !it.c.some(c => c.text == x.m) ? `<p class="rvm"><b>${esc(x.by)}</b> ${esc(x.m)}</p>` : '';
  return (h ? `<p class="rvl">${h}${who}</p>` : '') + m;
}

// the sender's comment: a plain message card, extras along its foot
function recNote(it, msg, who, x, ts) {
  const extra = recExtraHTML(it, x);
  if (!msg && !extra && !who) return '';
  const film = diaryG(recGroup(it.kind)) && (x.r || x.lk);
  const av = recData.h ? avatar(recData.h, 'rfa') : `<span class="rfa">${esc((who || '?')[0].toUpperCase())}</span>`;
  const when = ts ? new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
  return `<article class="rnote">
    <header>${av}<b>${esc(who || 'Someone')}</b><span>${film ? 'reviewed this' : 'sent you this'}</span>${when ? `<time>${esc(when)}</time>` : ''}</header>
    ${msg ? `<p class="rmsg">${esc(msg)}</p>` : ''}${extra}
  </article>`;
}

/* ---------- the page ---------- */
const MUSIC = ['spotify', 'applemusic', 'soundcloud'];
function recArt(it, playing) {
  const p = safe(it.img), src = embedSrc(it);
  if (playing && src) {
    const src = embedSrc(it, false, true);  // you pressed Play here
    const tall = it.kind == 'spotify' ? 352 : it.kind == 'applemusic' ? 450 : 0;
    return `<div class="rart live${tall ? '' : ' wide'}"${tall ? ` style="--h:${tall}px"` : ''}><iframe src="${esc(src)}" title="${esc(it.title || '')}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
  }
  if (!p) return `<div class="rart type"><span>${esc(it.title || it.desc || '')}</span></div>`;
  const shape = MUSIC.includes(it.kind) ? 'sq' : ['youtube', 'vimeo', 'film', 'substack', 'link'].includes(it.kind) ? 'wide' : 'free';
  return `<div class="rart ${shape}">${MUSIC.includes(it.kind) ? '<i class="disc"></i>' : ''}<img src="${esc(opt(p, 1280))}"${opt(p, 1280) !== p ? ` data-orig="${esc(p)}"` : ''} alt="">${src ? `<button class="rplay" type="button" data-r="play" aria-label="Play">${ico('<path d="M8 5.5v13l10.5-6.5z"/>', 0)}</button>` : ''}</div>`;
}
function renderRec(playing) {
  const { it, msg, from, x } = recData, K = KINDS[it.kind], p = safe(it.img), src = srcName(it);
  const who = from || (recData.h ? NAMES[recData.h] || recData.h : '');
  recEl.className = (p ? 'hasart' : '') + (playing ? ' playing' : '');
  recEl.style.setProperty('--tint', it.tint || '#2a2622');
  recEl.innerHTML = `${p ? `<div class="rwash" style="background-image:url('${esc(opt(p, 256)).replace(/'/g, '%27')}')"></div>` : ''}<div class="rgrain"></div>
    <button class="rx" type="button" data-r="close" aria-label="Close">${ico('<path d="M6 6l12 12M18 6 6 18"/>', 2)}</button>
    <main class="rin">
      ${recArt(it, playing)}
      <section class="rtext">
        <h1>${esc(it.title || K.label)}</h1>
        <p class="rsub">${[it.sub, it.year, it.cat].filter(Boolean).map(esc).join(' · ') || esc(K.label)}</p>
        ${recNote(it, msg, who, x, recData.ts)}
        <div class="racts">
          ${embedSrc(it) && !playing ? `<button type="button" data-r="play">${ico('<path d="M8 5.5v13l10.5-6.5z"/>', 0)}Play here</button>` : ''}
          ${src ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${ico(OPEN_ICO)}Open in ${esc(src)}</a>` : ''}
          <button type="button" data-r="keep">${ico('<path d="M12 5v14M5 12h14"/>', 2)}Add to my clipboard</button>
        </div>
      </section>
    </main>`;
}
async function openShortRec(id) {
  recEl.hidden = false; recEl.className = 'loading'; recEl.innerHTML = '';
  document.body.classList.add('recopen');
  const o = await fetchRec(id).catch(() => null);
  if (!location.hash.startsWith('#/r/' + id)) return;   // moved on while loading
  if (o && typeof o.p == 'string' && /^\/[a-z0-9_]{2,20}(\/all|\/b\/[\w-]{1,60})?$/.test(o.p)) { closeRec(); location.replace('#' + o.p); return; }
  showRec(o && readRecObj(o));
}
function openRec(code) { showRec(readRec(code)); }
function showRec(r) {
  if (!r) { closeRec(); toast('That link is broken'); location.replace('#/home'); return; }
  recData = r;
  renderRec(false);
  recEl.hidden = false;
  document.body.classList.add('recopen');
  document.title = (r.it.title || 'A rec') + ' · Clipboard';
}
function closeRec() {
  if (recEl.hidden) return;
  recEl.hidden = true; recEl.innerHTML = ''; recData = null;
  document.body.classList.remove('recopen');
  document.title = 'Clipboard';
}
recEl.addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b || !recData) return;
  if (b.dataset.r == 'close') location.hash = '#/home';
  else if (b.dataset.r == 'play') renderRec(true);
  else if (b.dataset.r == 'keep') {
    const k = recData.it.kind;
    const it = { ...blank(), id: uid(), ...recData.it, size: KINDS[k].size, style: KINDS[k].styles[0] };
    const by = recData.h || (recData.from || 'friend').toLowerCase().replace(/[^a-z0-9_.]/g, '').slice(0, 20) || 'friend';
    if (Object.keys(recData.x).length || recData.msg) it.rv = { ...recData.x, by, ...(recData.msg ? { m: recData.msg.slice(0, 400) } : {}) };
    if (recData.msg) {
      const c = { id: uid(), by, at: recData.ts || Date.now(), text: recData.msg };
      const t = toSec(recData.x.at);
      if (t && voc(it).timed) c.t = t; else { c.x = .3; c.y = .45; }
      it.c.push(c);
    }
    location.hash = '#/you';
    route();
    insert(it);
    toast('Added to your clipboard');
  }
});
document.addEventListener('keydown', e => {
  if (e.key == 'Escape' && !recEl.hidden && !dlg.open) { e.stopImmediatePropagation(); location.hash = '#/home'; }
}, true);
