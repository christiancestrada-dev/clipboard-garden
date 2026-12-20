// Placing new pieces: after you add something, it rides along with the pointer
// through the grid so you can see the layout reflow, and a click sets it down.
// Esc, Enter or Done keeps it where it is. Arrow keys nudge it one spot.

let added = null;
const placeBar = document.createElement('div');
placeBar.id = 'placebar'; placeBar.className = 'glass';
document.body.append(placeBar);

// The order the current view is drawn from: a board's ids, or the clipboard itself.
function placeOrder() {
  const b = V.board && boardById(V.board);
  if (b && b.by == 'you') return {ids: b.items, get: id => id, set: a => b.items.splice(0, b.items.length, ...a)};
  return {ids: S.items, get: it => it.id, set: a => S.items.splice(0, S.items.length, ...a)};
}
function startPlace(ids) {
  ids = ids.filter(id => els.get(id)?.isConnected);
  if (!ids.length || V.who != 'you') return;
  placing = {ids, key: ''};
  placeBar.innerHTML = `<span>Click where ${ids.length > 1 ? 'they go' : 'it goes'}</span><button type="button" data-place="done">Done</button>`;
  document.body.classList.add('placing');
  markPlacing();
}
function markPlacing() { if (placing) placing.ids.forEach(id => els.get(id)?.classList.add('placing')); }
function endPlace() {
  if (!placing) return;
  placing.ids.forEach(id => els.get(id)?.classList.remove('placing'));
  placing = null; document.body.classList.remove('placing'); save();
}
// Move the placing block next to `target`, before or after it.
function placeNear(targetId, after) {
  const o = placeOrder(), set = new Set(placing.ids);
  const block = o.ids.filter(x => set.has(o.get(x))), rest = o.ids.filter(x => !set.has(o.get(x)));
  let i = rest.findIndex(x => o.get(x) == targetId); if (i < 0) return;
  if (after) i++;
  const next = [...rest.slice(0, i), ...block, ...rest.slice(i)];
  if (next.every((x, k) => x === o.ids[k])) return;
  o.set(next); render(); markPlacing();
}
function nudge(d) {
  const o = placeOrder(), shown = new Set([...els.entries()].filter(([, el]) => el.isConnected).map(([id]) => id));
  const vis = o.ids.map(o.get).filter(id => shown.has(id) && !placing.ids.includes(id));
  const first = o.ids.map(o.get).filter(id => shown.has(id)).indexOf(placing.ids[0]);
  if (d < 0 && first > 0) placeNear(vis[first - 1], false);
  if (d > 0 && first < vis.length) placeNear(vis[first], true);
}
document.addEventListener('pointermove', e => {
  if (!placing) return;
  const w = e.target.closest?.('#view .w'); if (!w || placing.ids.includes(w.dataset.id)) return;
  const r = w.getBoundingClientRect(), after = e.clientX > r.left + r.width / 2;
  const key = w.dataset.id + (after ? '>' : '<'); if (key == placing.key) return;
  placing.key = key; placeNear(w.dataset.id, after);
});
document.addEventListener('click', e => {
  if (!placing) return;
  if (e.target.closest('[data-place]')) { e.stopPropagation(); return endPlace(); }
  const w = e.target.closest('#view .w');
  if (!w && !e.target.closest('#view')) return endPlace(); // clicking elsewhere keeps the spot
  e.preventDefault(); e.stopPropagation();
  if (w && !placing.ids.includes(w.dataset.id)) { const r = w.getBoundingClientRect(); placeNear(w.dataset.id, e.clientX > r.left + r.width / 2); }
  endPlace();
}, true);
document.addEventListener('keydown', e => {
  if (!placing || typing(e.target)) return;
  if (e.key == 'Escape' || e.key == 'Enter') { e.preventDefault(); e.stopPropagation(); endPlace(); }
  else if (e.key == 'ArrowLeft' || e.key == 'ArrowRight') { e.preventDefault(); nudge(e.key == 'ArrowLeft' ? -1 : 1); }
}, true);
// Wrap an add so every piece it creates gets placed afterwards.
async function placeAfter(fn) {
  endPlace(); added = [];
  try { await fn(); } finally { const ids = added; added = null; startPlace(ids); }
}
addEventListener('hashchange', endPlace);
