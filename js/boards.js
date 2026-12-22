// Boards: named collections on each profile, like Pinterest boards. A board holds
// item ids from anyone's clipboard, so saving a friend's piece doesn't copy it.
// Routes: #/maya is the profile (boards strip + all pieces), #/maya/b/<id> is one board.

const SEED_BOARDS = [
  {id:'b-you-repeat', by:'you', name:'on repeat', items:['blonde','damn','rainbows','tinydesk','star']},
  {id:'b-you-rewatch', by:'you', name:'rewatch', desc:'quiet films', items:['perfectdays','pastlives','mood','aftersun']},
  {id:'b-you-paint', by:'you', name:'paintings', items:['wave','starry','lilies','wanderer','almond','fuji','kiss']},
  {id:'b-you-someday', by:'you', name:'someday', private:true, items:['interstellar','br2049','lostin']},
  {id:'b-maya-city', by:'maya', name:'lonely city films', items:['lostin','her','chungking','spirited']},
  {id:'b-maya-sad', by:'maya', name:'sad girl hours', items:['melodrama','sos']},
  {id:'b-maya-gold', by:'maya', name:'gold', items:['kiss','terrace']},
  {id:'b-theo-canon', by:'theo', name:'rap canon', items:['tpab','mbdtf','miseducation','humble','america']},
  {id:'b-theo-systems', by:'theo', name:'how systems work', items:['nn','rulers','algo']},
  {id:'b-jules-craft', by:'jules', name:'craft', desc:'how the good ones do it', items:['comedy','kon','whiplash','eternal']},
  {id:'b-jules-tyler', by:'jules', name:'tyler', items:['igor','flowerboy']},
  {id:'b-jules-live', by:'jules', name:'live', items:['paak','feelgood','swimming']},
  {id:'b-ana-impress', by:'ana', name:'impressionists', items:['parasol','rainyday','pearl']},
  {id:'b-ana-summer', by:'ana', name:'summer romance', items:['cmbyn','sunrise','portrait']},
  {id:'b-ana-songs', by:'ana', name:'songwriters', items:['nfr','punisher','orange']},
  {id:'b-sam-french', by:'sam', name:'french touch', items:['ram','discovery']},
  {id:'b-sam-space', by:'sam', name:'space', items:['interstellar','egg','currents','tlikt']},
  {id:'b-sam-slow', by:'sam', name:'slow', items:['primitive','columbus','loneliness','aftersun']},
  {id:'b-priya-think', by:'priya', name:'think', items:['vectors','red','jobs','secrets','metaphors']},
  {id:'b-priya-coming', by:'priya', name:'coming of age', items:['ladybird','worst','ctrl','freudian']},
  {id:'b-priya-flowers', by:'priya', name:'flowers', items:['sunflowers','impression']},
  {id:'b-leo-neon', by:'leo', name:'neon', items:['br2049','fallen','moonlight']},
  {id:'b-leo-radiohead', by:'leo', name:'radiohead', items:['okc','karma']},
  {id:'b-leo-masters', by:'leo', name:'old masters', items:['temeraire','shower','seurat']},
  {id:'b-leo-rock', by:'leo', name:'classic rock', items:['rumours','dsotm']}
];
{
  if (!Array.isArray(S.boards)) S.boards = structuredClone(SEED_BOARDS);
  else { const have = new Set(S.boards.map(b => b.id)); SEED_BOARDS.forEach(b => { if (!have.has(b.id)) S.boards.push(structuredClone(b)); }); }
  S.boards.forEach(b => { b.items = b.items || []; if (b.onProfile == null) b.onProfile = true; });
}

const boardById = id => S.boards.find(b => b.id == id);
// What a viewer sees: everything on your own profile, only public on-profile boards on friends'.
const boardsOf = who => S.boards.filter(b => b.by == who && ((who == 'you' && !V.preview) || (!b.private && b.onProfile)));
const boardItems = b => b.items.map(id => S.items.find(i => i.id == id)).filter(Boolean);
// The built-in board every profile has: everything they've put on their clipboard.
const allBoard = who => ({id: '', all: true, by: who, name: 'All pieces', items: S.items.filter(i => ownerOf(i) == who).map(i => i.id)});
const savedIn = it => S.boards.filter(b => b.by == 'you' && b.items.includes(it.id));

function boardCover(b) {
  const pics = boardItems(b).map(pic).filter(Boolean).slice(0, 3);
  const cell = (src, cls) => `<div class="bc ${cls}">${src ? `<img src="${esc(opt(src, 640))}"${opt(src, 640) !== src ? ` data-orig="${esc(src)}"` : ''} alt="" loading="lazy" decoding="async" draggable="false">` : ''}</div>`;
  // one, two or three pictures: full bleed, side by side, or one big plus two small
  return `<div class="bcov n${Math.max(1, pics.length)}">${pics.length ? pics.map((p, i) => cell(p, 'abc'[i])).join('') : cell('', 'a')}</div>`;
}
const lockIco = ico('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 2);

// A board's notes: free text the owner writes (what they know, why these belong
// together); others read it. Off until the owner adds it with "+ Notes". It sits inside
// the grid as a tile with the board's pieces around it; the owner picks its look, font,
// text size, tile size and place from the gear menu. One element, kept across renders,
// so typing is never interrupted.
const NOTE_OPTS = {
  look: [['paper', 'Paper'], ['ink', 'Ink'], ['sticky', 'Sticky'], ['glass', 'Glass'], ['clear', 'Clear']],
  font: [['serif', 'Serif'], ['sans', 'Sans'], ['mono', 'Mono'], ['hand', 'Hand']],
  fs:   [['s', 'S'], ['m', 'M'], ['l', 'L'], ['xl', 'XL']],
  size: [['s', 'Small'], ['wide', 'Wide'], ['tall', 'Tall'], ['big', 'Big'], ['full', 'Full row']],
  at:   [['left', 'Left'], ['center', 'Center'], ['right', 'Right'], ['end', 'End']],
};
const NOTE_LABEL = { look: 'Look', font: 'Font', fs: 'Text', size: 'Size', at: 'Place' };
const NOTE_DEF = { look: 'paper', font: 'serif', fs: 'm', size: 'big', at: 'center', title: '' };
// Boards from before notes were optional show theirs if they have text.
const noteOn = b => b.note ? !!b.note.on : !!b.notes;
const noteCfg = b => ({ ...NOTE_DEF, ...(b.note || {}) });
let ntEl = null;
function notesTile() {
  const b = V.board && boardById(V.board);
  if (!b || b.all || V.tag || S.filter != 'all' || !noteOn(b)) return null;
  const edit = b.by == 'you' && !V.preview;
  if (!edit && !b.notes) return null;
  const c = noteCfg(b), key = b.id + (edit ? ':e' : ':r');
  if (!ntEl || ntEl._k != key) {
    ntEl = document.createElement('div'); ntEl._k = key;
    ntEl.innerHTML = edit
      ? `<div class="nhead"><input class="ntitle" data-bnt="${esc(b.id)}" maxlength="80" placeholder="Notes" aria-label="Notes title"><button class="nset" type="button" data-nt="menu" aria-label="Notes settings" title="Notes settings">${ico('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', 1.8)}</button></div><div class="npop glass" hidden></div><textarea id="bn-${esc(b.id)}" data-bn="${esc(b.id)}" maxlength="8000" aria-label="Notes" placeholder="What you know about what’s on this board"></textarea>`
      : `<span class="lbl"></span><p></p>`;
  }
  ntEl.className = `ntile nl-${c.look} nf-${c.font} nfs-${c.fs} nsz-${c.size} nat-${c.at}${ntEl.querySelector('.npop:not([hidden])') ? ' popen' : ''}`;
  ntEl._end = c.at == 'end';
  const ta = ntEl.querySelector('textarea');
  if (ta) {
    if (document.activeElement !== ta && ta.value !== (b.notes || '')) ta.value = b.notes || '';
    const ti = ntEl.querySelector('.ntitle');
    if (document.activeElement !== ti && ti.value !== c.title) ti.value = c.title;
    ntEl.querySelector('.npop').innerHTML = Object.entries(NOTE_OPTS).map(([f, opts]) =>
      `<div class="nrow"><span>${NOTE_LABEL[f]}</span><div>${opts.map(([v, n]) => `<button type="button" data-nt="set" data-f="${f}" data-v="${v}" class="${c[f] == v ? 'on' : ''}">${n}</button>`).join('')}</div></div>`).join('')
      + `<button type="button" class="nrm" data-nt="remove">Remove notes</button>`;
  } else {
    const p = ntEl.querySelector('p'); if (p.textContent !== b.notes) p.textContent = b.notes;
    ntEl.querySelector('.lbl').textContent = c.title || 'Notes';
  }
  return ntEl;
}
function setNote(b, patch) { b.note = { ...noteCfg(b), on: true, ...patch }; }
function closeNotePop() { const p = ntEl?.querySelector('.npop'); if (p && !p.hidden) { p.hidden = true; ntEl.classList.remove('popen'); } }
let notesT = 0;
document.addEventListener('input', e => {
  const t = e.target.closest?.('textarea[data-bn],input[data-bnt]'); if (!t) return;
  const b = boardById(t.dataset.bn || t.dataset.bnt); if (!b || b.by != 'you') return;
  if (t.dataset.bn) b.notes = t.value.slice(0, 8000); else setNote(b, { title: t.value.slice(0, 80) });
  clearTimeout(notesT); notesT = setTimeout(save, 500);
});
document.addEventListener('click', e => {
  const a = e.target.closest?.('[data-nt]');
  if (!a) { if (!e.target.closest?.('.npop')) closeNotePop(); return; }
  const b = V.board && boardById(V.board); if (!b || b.by != 'you') return;
  e.preventDefault();
  const act = a.dataset.nt;
  if (act == 'add') { setNote(b, { on: true }); render(); setTimeout(() => ntEl?.querySelector('textarea')?.focus(), 0); return; }
  if (act == 'menu') { const p = ntEl.querySelector('.npop'); p.hidden = !p.hidden; ntEl.classList.toggle('popen', !p.hidden); return; }
  if (act == 'set') { setNote(b, { [a.dataset.f]: a.dataset.v }); render(); return; }
  if (act == 'remove') { setNote(b, { on: false }); closeNotePop(); render(); toast('Notes removed', () => { setNote(b, { on: true }); render(); }); }
});
document.addEventListener('keydown', e => {
  if (e.key == 'Escape' && ntEl?.classList.contains('popen')) { e.stopPropagation(); closeNotePop(); ntEl.querySelector('.nset')?.focus(); }
  if (e.key == 'Enter' && e.target.matches?.('input[data-bnt]')) { e.preventDefault(); ntEl?.querySelector('textarea')?.focus(); }
}, true);

function profilePanel() {
  if (V.who == 'home') return '';
  const who = V.who, mine = who == 'you';
  if (V.board || V.all) {
    const b = V.board ? boardById(V.board) : allBoard(who);
    const sh = !b.private ? pageShareBtn(who, V.board ? b.id : 'all', 'bedit') : '';
    const n = boardItems(b).length;
    return `<div class="bhead">
      <button class="bback" data-go="${esc(who)}" type="button">${ico('<path d="M15 18l-6-6 6-6"/>', 2.2)}${avatar(who)}<span>${esc(possessive(who))}</span>${demoTag(who)}</button>
      <h1>${esc(b.name)}</h1>${b.desc ? `<p class="bdesc">${esc(b.desc)}</p>` : ''}
      <div class="bmeta"><span>${n} piece${n == 1 ? '' : 's'}</span>${b.private ? `<span class="lk">${lockIco}private</span>` : !b.onProfile && !b.all ? '<span class="lk">Hidden from profile</span>' : ''}${mine && !V.preview && V.board ? `<button class="bedit" data-act="boardedit" data-b="${esc(b.id)}" type="button">Edit</button><button class="bedit" data-sec-act="add" type="button">+ Section</button><button class="bedit" data-act="pickpieces" data-b="${esc(b.id)}" type="button">+ Pieces</button>${noteOn(b) ? '' : '<button class="bedit" data-nt="add" type="button">+ Notes</button>'}` : ''}${!mine && V.board ? `<button class="bedit" data-act="boardcopy" data-b="${esc(b.id)}" type="button">${ico('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>', 2)}Save board</button>` : ''}${sh}${mine ? `<button class="pvbtn" data-act="preview" type="button">${V.preview ? 'Exit visitor view' : 'View as visitor'}</button>` : ''}</div>
    </div>`;
  }
  const bs = boardsOf(who), n = S.items.filter(i => ownerOf(i) == who).length;
  const card = (b, w = who) => b.all ? `<a class="bcard ball" href="#/${esc(w)}/all">${boardCover(b)}<b>All pieces</b><small>${boardItems(b).length}</small></a>` : `<a class="bcard" href="#/${esc(w)}/b/${esc(b.id)}">${boardCover(b)}<b>${b.private ? lockIco : ''}${esc(b.name)}</b><small>${boardItems(b).length}</small></a>`;
  const friends = ORDER.filter(w => w != 'you');
  const pl = (k, s) => `${k} ${s}${k == 1 ? '' : 's'}`;
  const head = `<div class="phead">${avatar(who)}<div><h1>${esc(NAMES[who] || who)}${demoTag(who)}</h1><p>${NAMES[who] ? `@${esc(HANDLES[who] || who)} · ` : ''}${pl(n, 'piece')} · ${pl(bs.length, 'board')}${mine && !V.preview ? ` · <a class="flink" href="#/you/friends">${pl(friends.length, 'friend')}</a>` : ''}</p></div>${pageShareBtn(who, '', 'pvbtn sharebtn')}${mine ? `<button class="pvbtn" data-act="preview" type="button">${V.preview ? 'Exit visitor view' : 'View as visitor'}</button>` : ''}${!mine ? friendBtn(who) : ''}</div>`
    + (mine && !V.preview ? `<nav class="ptabs"><a href="#/you" class="${V.tab ? '' : 'on'}">Boards</a><a href="#/you/friends" class="${V.tab == 'friends' ? 'on' : ''}">Friends</a></nav>` : '');
  if (mine && !V.preview && V.tab == 'friends') {
    return head + findPeople() + `<div class="frl">${friends.map(w => {
      const fb = boardsOf(w), fn = S.items.filter(i => ownerOf(i) == w).length;
      return `<section class="frr"><div class="frrow"><a class="frh" href="#/${esc(w)}">${avatar(w)}<div><b>${esc(NAMES[w] || w)}${demoTag(w)}</b><small>${pl(fn, 'piece')} · ${pl(fb.length, 'board')}</small></div></a>${friendBtn(w)}</div>
        ${fb.length ? `<div class="bstrip sm">${fb.map(b => card(b, w)).join('')}</div>` : '<p class="frnone">no boards yet</p>'}</section>`;
    }).join('') || '<p class="frnone">no friends yet</p>'}</div>`;
  }
  return head + `
    ${`<div class="bstrip bmain">${[allBoard(who), ...bs].map(b => card(b)).join('')}${mine && !V.preview ? `<button class="bcard bnew" data-act="boardnew" type="button"><div class="bcov">${ico('<path d="M12 5v14M5 12h14"/>', 2)}</div><b>New board</b><small>&nbsp;</small></button>` : ''}</div>`}`;
}

function openBoardDialog(b) {
  const isNew = !b;
  b = b || {name: '', desc: '', private: false, onProfile: true};
  dlg.innerHTML = `<form id="boardf" data-b="${esc(b.id || '')}">
    <label for="b-name">Name</label><input id="b-name" maxlength="60" value="${esc(b.name)}" required>
    <label for="b-desc">Description</label><textarea id="b-desc" rows="2" maxlength="200">${esc(b.desc || '')}</textarea>
    <div class="bopts"><span class="hgrp seg2"><button type="button" data-priv="0" class="${b.private ? '' : 'on'}">Public</button><button type="button" data-priv="1" class="${b.private ? 'on' : ''}">Private</button></span>
    <label class="chk"><input type="checkbox" id="b-prof" ${b.onProfile && !b.private ? 'checked' : ''} ${b.private ? 'disabled' : ''}> Show on profile</label>
    <label class="chk"><input type="checkbox" id="b-tint" ${b.plain ? '' : 'checked'}> Color the page from its covers</label></div>
    <div class="row">${isNew ? '' : `<button type="button" class="danger" data-act="boarddel" data-b="${esc(b.id)}">Delete</button><span style="flex:1"></span>`}<button type="button" data-act="close">Cancel</button><button type="submit">${isNew ? 'Create' : 'Save'}</button></div></form>`;
  dlg.dataset.priv = b.private ? '1' : '0';
  dlg.showModal(); $('#b-name').focus();
}
dlg.addEventListener('click', e => {
  const p = e.target.closest('button[data-priv]'); if (!p) return;
  dlg.dataset.priv = p.dataset.priv;
  dlg.querySelectorAll('[data-priv]').forEach(x => x.classList.toggle('on', x === p));
  const cb = $('#b-prof'); cb.disabled = p.dataset.priv == '1'; if (cb.disabled) cb.checked = false; else cb.checked = true;
});
function submitBoard(form) {
  const name = $('#b-name').value.trim(); if (!name) return $('#b-name').focus();
  const fields = {name, desc: $('#b-desc').value.trim(), private: dlg.dataset.priv == '1', onProfile: $('#b-prof').checked, plain: !$('#b-tint').checked};
  let b = boardById(form.dataset.b);
  if (b) { Object.assign(b, fields); applyTheme(); }
  else { b = {id: 'b-' + uid(), by: 'you', items: pendingSave ? [pendingSave] : [], ...fields}; S.boards.push(b); pendingSave = null; }
  dlg.close(); render();
  if (!form.dataset.b && !V.board && V.who == 'you') location.hash = '#/you/b/' + b.id;
}
function deleteBoard(id) {
  const i = S.boards.findIndex(b => b.id == id); if (i < 0) return;
  const [gone] = S.boards.splice(i, 1); dlg.close();
  if (V.board == id) location.hash = '#/you'; else render();
  toast('Board deleted', () => { S.boards.splice(i, 0, gone); render(); });
}

// "Save" picker: which of your boards hold this piece.
let pendingSave = null;
const bpop = document.createElement('div'); bpop.className = 'pop glass'; bpop.id = 'bpop'; document.body.append(bpop);
function openSavePicker(it, btn) {
  const on = !(bpop.classList.contains('on') && bpop.dataset.item == it.id); closePops(); if (!on) return;
  bpop.dataset.item = it.id;
  const mine = S.boards.filter(b => b.by == 'you');
  bpop.innerHTML = `<small class="bph">Save to</small>${mine.map(b => `<button data-bsave="${esc(b.id)}" class="${b.items.includes(it.id) ? 'on' : ''}" type="button">${boardCover(b)}<span>${esc(b.name)}</span>${b.private ? lockIco : ''}<i class="ck">${ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.4)}</i></button>`).join('')}<hr><button data-bsave="new" type="button"><span class="plus">${ico('<path d="M12 5v14M5 12h14"/>', 2)}</span><span>New board</span></button>`;
  const r = btn.getBoundingClientRect();
  bpop.style.top = Math.min(innerHeight - 20 - Math.min(380, 60 + mine.length * 52), r.bottom + 8) + 'px';
  bpop.style.left = Math.min(innerWidth - 252, Math.max(12, r.left + r.width / 2 - 120)) + 'px'; bpop.style.right = 'auto';
  bpop.classList.add('on');
}
bpop.addEventListener('click', e => {
  const b = e.target.closest('[data-bsave]'); if (!b) return; e.stopPropagation();
  const id = bpop.dataset.item;
  if (b.dataset.bsave == 'new') { pendingSave = id; closePops(); return openBoardDialog(); }
  const bd = boardById(b.dataset.bsave); if (!bd) return;
  const i = bd.items.indexOf(id);
  if (i < 0) bd.items.unshift(id); else bd.items.splice(i, 1);
  b.classList.toggle('on', i < 0);
  render();
});

// Add pieces to a board from anywhere: everything you've posted, or any of your other
// boards (which can hold friends' pieces you saved). Tapping a piece adds it to the end
// of this board, or takes it off again.
function openPiecePicker(b, src = 'all', q = '') {
  const others = S.boards.filter(x => x.by == 'you' && x.id != b.id);
  const pool = src == 'all' ? S.items.filter(i => ownerOf(i) == 'you') : boardItems(boardById(src) || {items: []});
  const ql = q.trim().toLowerCase();
  const list = ql ? pool.filter(i => [i.title, i.artist, i.author, i.sub, i.kind].join(' ').toLowerCase().includes(ql)) : pool;
  const tab = (id, name) => `<button type="button" data-pk-src="${esc(id)}" class="${src == id ? 'on' : ''}">${esc(name)}</button>`;
  const cell = it => { const p = pic(it), on = b.items.includes(it.id);
    return `<button type="button" class="pk${on ? ' on' : ''}" data-pk="${esc(it.id)}" aria-pressed="${on}" title="${esc(it.title || it.kind)}">${p ? `<img src="${esc(opt(p, 320))}" alt="" loading="lazy" decoding="async" draggable="false">` : `<span>${esc(it.title || it.text || it.kind)}</span>`}<i>${ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6)}</i></button>`; };
  dlg.className = 'pickd';
  dlg.innerHTML = `<div class="pkform">
    <div class="pkh"><b>Add to ${esc(b.name)}</b><button class="x" type="button" data-pk-done aria-label="Done">${ico('<path d="M6 6l12 12M18 6L6 18"/>', 2)}</button></div>
    <input type="search" id="pkq" placeholder="Search" value="${esc(q)}" autocomplete="off">
    <div class="pktabs">${tab('all', 'All your pieces')}${others.map(x => tab(x.id, x.name)).join('')}</div>
    <div class="pkg">${list.map(cell).join('') || '<p class="pk0">Nothing here</p>'}</div>
    <div class="pkf"><span>${boardItems(b).length} on this board</span><button type="button" data-pk-done class="pkdone">Done</button></div></div>`;
  dlg._pk = {b: b.id, src};
  if (!dlg.open) dlg.showModal();
}
dlg.addEventListener('click', e => {
  if (!dlg._pk) return;
  if (e.target.closest('[data-pk-done]')) { e.preventDefault(); return dlg.close(); }
  const b = boardById(dlg._pk.b); if (!b) return;
  const s = e.target.closest('[data-pk-src]');
  if (s) { e.preventDefault(); return openPiecePicker(b, s.dataset.pkSrc, $('#pkq').value); }
  const c = e.target.closest('[data-pk]'); if (!c) return;
  e.preventDefault();
  const id = c.dataset.pk, i = b.items.indexOf(id);
  if (i < 0) b.items.push(id); else b.items.splice(i, 1);
  c.classList.toggle('on', i < 0); c.setAttribute('aria-pressed', i < 0);
  dlg.querySelector('.pkf span').textContent = `${boardItems(b).length} on this board`;
  render();
});
dlg.addEventListener('input', e => {
  if (e.target.id != 'pkq' || !dlg._pk) return;
  const pos = e.target.selectionStart;
  openPiecePicker(boardById(dlg._pk.b), dlg._pk.src, e.target.value);
  const q = $('#pkq'); q.focus(); q.setSelectionRange(pos, pos);
});
dlg.addEventListener('close', () => { dlg._pk = null; });

// Friends. Signed in, you add people by name or @handle; anyone you add shows in your
// switcher, your Friends tab and home. It's one-way, like following: they see that you
// added them ("Added you") and can add you back. Signed out, the demo friends are fixed.
function friendBtn(w) {
  const F = window.cloudFriends; if (!F || DEMO.has(w) || w == 'you') return '';
  const p = F.people().find(x => x.h == w); if (!p) return '';
  return p.friend
    ? `<button class="frbtn on" type="button" data-fr="off" data-h="${esc(w)}" aria-label="Remove ${esc(p.name)} from friends"><span>Friends</span></button>`
    : `<button class="frbtn" type="button" data-fr="on" data-h="${esc(w)}">${p.addedMe ? 'Add back' : 'Add friend'}</button>`;
}
function findPeople() {
  if (!window.cloudFriends) return window.cloudAuth
    ? `<div class="frfind"><button class="frbtn" data-cloud="open" type="button">Sign in to add friends</button></div>` : '';
  return `<div class="frfind"><input id="frq" type="search" placeholder="Find people by name or @handle" autocomplete="off" aria-label="Find people"><div id="frres">${frResults('')}</div></div>`;
}
function frResults(q) {
  const ql = q.trim().toLowerCase().replace(/^@/, '');
  const ps = window.cloudFriends.people().filter(p => !p.friend);
  const row = p => `<div class="frrow sm"><a class="frh" href="#/${esc(p.h)}">${avatar(p.h)}<div><b>${esc(p.name)}</b><small>@${esc(p.h)}${p.addedMe ? ' · added you' : ''}</small></div></a>${friendBtn(p.h)}</div>`;
  if (ql) {
    const m = ps.filter(p => p.h.includes(ql) || p.name.toLowerCase().includes(ql));
    return m.length ? m.map(row).join('') : `<p class="frnone">No one called “${esc(q.trim())}” yet</p>`;
  }
  const back = ps.filter(p => p.addedMe), rest = ps.filter(p => !p.addedMe);
  return (back.length ? `<h3>Added you</h3>${back.map(row).join('')}` : '')
    + (rest.length ? `<h3>People on Clipboard</h3>${rest.map(row).join('')}` : '');
}
document.addEventListener('input', e => {
  if (e.target.id == 'frq') $('#frres').innerHTML = frResults(e.target.value);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fr]'); if (!b || !window.cloudFriends) return;
  e.preventDefault(); e.stopPropagation();
  const h = b.dataset.h, on = b.dataset.fr == 'on', q = $('#frq')?.value || '', name = NAMES[h] || h;
  window.cloudFriends.set(h, on);
  const fq = $('#frq'); if (fq) { fq.value = q; $('#frres').innerHTML = frResults(q); }
  if (!on) toast(`Removed ${name}`, () => { window.cloudFriends.set(h, true); });
  else toast(`Added ${name}`);
}, true);

// A profile or board link that works for someone else: your own pages need your
// handle (you're signed in), demo pages work for anyone.
function pageUrl(who, board) {
  const h = who == 'you' ? (document.body.classList.contains('signed-in') && HANDLES.you != 'you' ? HANDLES.you : '') : who;
  if (!h) return '';
  return location.origin + location.pathname + '#/' + encodeURIComponent(h) + (board == 'all' ? '/all' : board ? '/b/' + encodeURIComponent(board) : '');
}
function pageShareBtn(who, board, cls) {
  if (V.preview || !pageUrl(who, board)) return '';
  return `<button class="${cls}" data-act="sharepage" data-who="${esc(who)}" data-b="${esc(board)}" type="button" aria-label="Share" title="Share">${ico(I.share, 2)}<span>Share</span></button>`;
}

// Board and profile links go out as short /r/ links so chats show a preview (name,
// cover, who sent it); the link opens the page itself. Like rec links, the id is
// picked first so the share sheet opens straight from the tap.
function sharePage(who, board) {
  const url = pageUrl(who, board); if (!url) return;
  const bb = board && board != 'all' && boardById(board);
  const items = bb ? boardItems(bb) : S.items.filter(i => ownerOf(i) == who);
  const cover = items.map(pic).find(p => /^https:\/\//.test(p || '')) || (PFP[who] && /^https:\/\//.test(PFP[who][0]) ? PFP[who][0] : '');
  const name = NAMES[who] && NAMES[who] != 'you' ? NAMES[who] : HANDLES[who] || who;
  const o = { p: url.slice(url.indexOf('#') + 1), t: bb ? bb.name : board == 'all' ? `${possessive(who).replace(/^Your/, name + '’s')} · all pieces` : possessive(who).replace(/^Your clipboard$/, name + '’s clipboard'), ts: Date.now() };
  if (cover) o.i = cover;
  if (NAMES.you && NAMES.you != 'you') o.f = NAMES.you;
  const id = rid();
  saveRec(id, o).catch(() => toast("That link didn't save. Share it again."));
  shareUrl(recUrl(id), o.t);
}
