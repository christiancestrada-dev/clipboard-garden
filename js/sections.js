/* Sections on a board: a title (and a line under it) written on the background,
   starting a group of pieces. A section with no words is a plain divider.
   They live in the board's own order as ids 'sec:<id>', with their words in
   b.secs[id] = {title, sub, look}. Pieces after a section, up to the next one,
   are its group. Looks: line (default), panel (a frame around the group),
   series (the group in one row, same height, in order). */

const isSec = id => typeof id == 'string' && id.startsWith('sec:');
const SEC_LOOKS = [['line', 'Line'], ['panel', 'Panel'], ['series', 'Series']];

// Split a board's pieces (already filtered to `list`) into groups at its sections.
function boardGroups(b, list) {
  const byId = new Map(list.map(i => [i.id, i])), groups = [{k: 'top', items: []}];
  for (const id of b.items) {
    if (isSec(id)) groups.push({k: id, sec: (b.secs && b.secs[id.slice(4)]) || {}, items: []});
    else if (byId.has(id)) groups[groups.length - 1].items.push(byId.get(id));
  }
  const filtered = S.filter != 'all' || V.tag;
  return groups.filter((g, i) => g.items.length || (g.sec && !filtered) || (i == 0 && groups.length == 1));
}

function secHead(b, g) {
  const s = g.sec, id = g.k.slice(4), mine = b.by == 'you' && !V.preview;
  if (!mine) return (s.title ? `<span class="sec-t">${esc(s.title)}</span>` : '') + (s.sub ? `<span class="sec-s">${esc(s.sub)}</span>` : '');
  const look = s.look || 'line';
  return `<span class="sec-t" contenteditable="plaintext-only" spellcheck="false" data-sec="${esc(id)}" data-f="title" data-ph="Section title">${esc(s.title || '')}</span>`
    + `<span class="sec-s" contenteditable="plaintext-only" data-sec="${esc(id)}" data-f="sub" data-ph="A line underneath">${esc(s.sub || '')}</span>`
    + `<span class="secb glass">${SEC_LOOKS.map(([k, n]) => `<button type="button" data-sec-act="look" data-v="${k}" data-sec-id="${esc(id)}" class="${look == k ? 'on' : ''}">${n}</button>`).join('')}`
    + `<i></i><button type="button" data-sec-act="up" data-sec-id="${esc(id)}" aria-label="Move section up" title="Move section up">${ico('<path d="M12 19V5M6 11l6-6 6 6"/>', 2)}</button>`
    + `<button type="button" data-sec-act="down" data-sec-id="${esc(id)}" aria-label="Move section down" title="Move section down">${ico('<path d="M12 5v14M6 13l6 6 6-6"/>', 2)}</button>`
    + `<button type="button" data-sec-act="del" data-sec-id="${esc(id)}" aria-label="Remove section (keeps its pieces)" title="Remove section (keeps its pieces)">${ico(I.x)}</button></span>`;
}

// Draw a group's heading into its <h2>; never while someone is typing in it.
function paintSec(sec, h2, gr, b, g) {
  const s = g.sec;
  sec.classList.toggle('bsec', !!s);
  SEC_LOOKS.forEach(([k]) => sec.classList.toggle('look-' + k, !!s && (s.look || 'line') == k));
  sec.classList.toggle('bare', !!s && !s.title && !s.sub && !(b.by == 'you' && !V.preview));
  gr.dataset.sec = g.k;
  gr.style.setProperty('--n', Math.max(1, Math.min(g.items.length, 6)));
  if (!s) { h2.hidden = true; return }
  h2.hidden = false; h2.className = 'dayh sech';
  if (h2.contains(document.activeElement)) return;
  const html = secHead(b, g);
  if (h2._h !== html) { h2.innerHTML = html; h2._h = html }
}

/* editing */
const secBoard = () => { const b = V.board && boardById(V.board); return b && b.by == 'you' ? b : null };
// A section's group: its marker and the pieces up to the next marker.
function secSpan(b, mark) {
  const i = b.items.indexOf(mark); if (i < 0) return null;
  let j = i + 1; while (j < b.items.length && !isSec(b.items[j])) j++;
  return [i, j];
}
function addSection() {
  const b = secBoard(); if (!b) return;
  const id = uid(); b.secs = {...(b.secs || {}), [id]: {title: ''}};
  // above the selected piece while arranging, otherwise at the end
  const at = S.edit && selId ? b.items.indexOf(selId) : -1;
  if (at >= 0) b.items.splice(at, 0, 'sec:' + id); else b.items.push('sec:' + id);
  render();
  const t = document.querySelector(`[data-sec="${id}"][data-f=title]`);
  if (t) { t.scrollIntoView({block: 'center', behavior: 'smooth'}); t.focus() }
}
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-sec-act]'); if (!btn) return;
  e.preventDefault();
  const b = secBoard(); if (!b) return;
  const act = btn.dataset.secAct; if (act == 'add') return addSection();
  const id = btn.dataset.secId, mark = 'sec:' + id, s = b.secs?.[id]; if (!s) return;
  if (act == 'look') { s.look = btn.dataset.v; return render() }
  if (act == 'del') { b.items.splice(b.items.indexOf(mark), 1); const k = {...b.secs}; delete k[id]; b.secs = k; return render() }
  // move the whole group past its neighbour group
  const [i, j] = secSpan(b, mark), grp = b.items.slice(i, j);
  if (act == 'up') {
    let p = i - 1; while (p >= 0 && !isSec(b.items[p])) p--;
    if (p < 0) return;  // only the untitled top group is above: it stays on top
    glide(() => { b.items.splice(i, j - i); b.items.splice(p, 0, ...grp) });
  } else {
    if (j >= b.items.length) return;
    const [, k] = secSpan(b, b.items[j]);
    glide(() => { const after = b.items.slice(j, k); b.items.splice(i, k - i, ...after, ...grp) });
  }
});
let secT = 0;
document.addEventListener('input', e => {
  const f = e.target.closest?.('[data-sec][data-f]'); if (!f) return;
  const b = secBoard(), s = b?.secs?.[f.dataset.sec]; if (!s) return;
  s[f.dataset.f] = f.textContent.replace(/\s+/g, ' ').trim().slice(0, f.dataset.f == 'title' ? 120 : 240);
  clearTimeout(secT); secT = setTimeout(save, 400);
});
document.addEventListener('keydown', e => {
  if (e.key == 'Enter' && e.target.closest?.('[data-sec][data-f]')) { e.preventDefault(); e.target.blur() }
});
document.addEventListener('focusout', e => { if (e.target.closest?.('[data-sec][data-f]')) setTimeout(render) });
