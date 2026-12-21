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
// together); others read it. It sits inside the grid as a big tile, with the board's pieces around it.
// One element, kept across renders, so typing is never interrupted.
let ntEl = null;
function notesTile() {
  const b = V.board && boardById(V.board);
  if (!b || b.all || V.tag || S.filter != 'all') return null;
  const edit = b.by == 'you' && !V.preview;
  if (!edit && !b.notes) return null;
  const key = b.id + (edit ? ':e' : ':r');
  if (!ntEl || ntEl._k != key) {
    ntEl = document.createElement('div'); ntEl.className = 'ntile'; ntEl._k = key;
    ntEl.innerHTML = edit
      ? `<label for="bn-${esc(b.id)}">Notes</label><textarea id="bn-${esc(b.id)}" data-bn="${esc(b.id)}" maxlength="8000" placeholder="What you know about what’s on this board"></textarea>`
      : `<span class="lbl">Notes</span><p></p>`;
  }
  const ta = ntEl.querySelector('textarea');
  if (ta) { if (document.activeElement !== ta && ta.value !== (b.notes || '')) ta.value = b.notes || ''; }
  else { const p = ntEl.querySelector('p'); if (p.textContent !== b.notes) p.textContent = b.notes; }
  return ntEl;
}
let notesT = 0;
document.addEventListener('input', e => {
  const ta = e.target.closest?.('textarea[data-bn]'); if (!ta) return;
  const b = boardById(ta.dataset.bn); if (!b || b.by != 'you') return;
  b.notes = ta.value.slice(0, 8000);
  clearTimeout(notesT); notesT = setTimeout(save, 500);
});

function profilePanel() {
  if (V.who == 'home') return '';
  const who = V.who, mine = who == 'you';
  if (V.board || V.all) {
    const b = V.board ? boardById(V.board) : allBoard(who);
    const n = boardItems(b).length;
    return `<div class="bhead">
      <button class="bback" data-go="${esc(who)}" type="button">${ico('<path d="M15 18l-6-6 6-6"/>', 2.2)}${avatar(who)}<span>${esc(possessive(who))}</span>${demoTag(who)}</button>
      <h1>${esc(b.name)}</h1>${b.desc ? `<p class="bdesc">${esc(b.desc)}</p>` : ''}
      <div class="bmeta"><span>${n} piece${n == 1 ? '' : 's'}</span>${b.private ? `<span class="lk">${lockIco}private</span>` : !b.onProfile && !b.all ? '<span class="lk">Hidden from profile</span>' : ''}${mine && !V.preview && V.board ? `<button class="bedit" data-act="boardedit" data-b="${esc(b.id)}" type="button">Edit</button><button class="bedit" data-sec-act="add" type="button">+ Section</button>` : ''}${!mine && V.board ? `<button class="bedit" data-act="boardcopy" data-b="${esc(b.id)}" type="button">${ico('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>', 2)}Save board</button>` : ''}${mine ? `<button class="pvbtn" data-act="preview" type="button">${V.preview ? 'Exit visitor view' : 'View as visitor'}</button>` : ''}</div>
    </div>`;
  }
  const bs = boardsOf(who), n = S.items.filter(i => ownerOf(i) == who).length;
  const card = (b, w = who) => b.all ? `<a class="bcard ball" href="#/${esc(w)}/all">${boardCover(b)}<b>All pieces</b><small>${boardItems(b).length}</small></a>` : `<a class="bcard" href="#/${esc(w)}/b/${esc(b.id)}">${boardCover(b)}<b>${b.private ? lockIco : ''}${esc(b.name)}</b><small>${boardItems(b).length}</small></a>`;
  const friends = ORDER.filter(w => w != 'you');
  const pl = (k, s) => `${k} ${s}${k == 1 ? '' : 's'}`;
  const head = `<div class="phead">${avatar(who)}<div><h1>${esc(NAMES[who] || who)}${demoTag(who)}</h1><p>${NAMES[who] ? `@${esc(HANDLES[who] || who)} · ` : ''}${pl(n, 'piece')} · ${pl(bs.length, 'board')}${mine && !V.preview ? ` · <a class="flink" href="#/you/friends">${pl(friends.length, 'friend')}</a>` : ''}</p></div>${mine ? `<button class="pvbtn" data-act="preview" type="button">${V.preview ? 'Exit visitor view' : 'View as visitor'}</button>` : ''}</div>`
    + (mine && !V.preview ? `<nav class="ptabs"><a href="#/you" class="${V.tab ? '' : 'on'}">Boards</a><a href="#/you/friends" class="${V.tab == 'friends' ? 'on' : ''}">Friends</a></nav>` : '');
  if (mine && !V.preview && V.tab == 'friends') {
    return head + `<div class="frl">${friends.map(w => {
      const fb = boardsOf(w), fn = S.items.filter(i => ownerOf(i) == w).length;
      return `<section class="frr"><a class="frh" href="#/${esc(w)}">${avatar(w)}<div><b>${esc(NAMES[w] || w)}${demoTag(w)}</b><small>${pl(fn, 'piece')} · ${pl(fb.length, 'board')}</small></div></a>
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
  const p = e.target.closest('[data-priv]'); if (!p) return;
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
