/* Arranging pieces (Arrange mode, your own clipboard or boards).
   - Drag a piece anywhere with the mouse; on touch, drag its grip handle.
   - Click a piece to select it, then arrow keys move it: ←/→ one place, ↑/↓ a row.
   On a board the board's own order changes; elsewhere your clipboard order does. */
// selId, dragPieceId live in render.js (render runs before this file loads)

// The list whose order the current view shows, and a way to move within it.
function orderList() {
  const b = V.board && boardById(V.board);
  if (b && b.by == 'you') return {ids: b.items, at: id => b.items.indexOf(id), take: i => b.items.splice(i, 1)[0], put: (i, x) => b.items.splice(i, 0, x)};
  return {ids: S.items, at: id => S.items.findIndex(x => x.id == id), take: i => S.items.splice(i, 1)[0], put: (i, x) => S.items.splice(i, 0, x)};
}
// Put piece `id` where `target` is now (the target shifts one place over).
function moveTo(id, target) {
  const L = orderList(), from = L.at(id), to = L.at(target);
  if (from < 0 || to < 0 || from == to) return false;
  L.put(to, L.take(from));
  return true;
}
// Re-render with every tile gliding from its old spot to its new one.
function glide(fn) {
  const before = new Map();
  els.forEach((el, id) => { if (el.isConnected) before.set(id, el.getBoundingClientRect()) });
  if (fn() === false) return false;
  render();
  els.forEach((el, id) => {
    const a = before.get(id); if (!a || !el.isConnected || id == dragPieceId) return;
    const b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{translate: `${dx}px ${dy}px`}, {translate: '0 0'}], {duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)'});
  });
  if (typeof layoutStickies == 'function') requestAnimationFrame(layoutStickies);
  return true;
}

/* keyboard */
const tilesShown = () => [...grid.querySelectorAll('.w[data-id]')].filter(w => w.offsetParent);
function stepTarget(id, key) {
  const ts = tilesShown(), me = ts.find(w => w.dataset.id == id); if (!me) return null;
  ts.forEach(w => w.getAnimations().forEach(a => a.finish()));  // measure where tiles sit, not mid-glide
  const i = ts.indexOf(me);
  if (key == 'ArrowLeft') return ts[i - 1]?.dataset.id;
  if (key == 'ArrowRight') return ts[i + 1]?.dataset.id;
  // up/down: the nearest piece in the row above/below, closest to this one's middle
  const r = me.getBoundingClientRect(), cx = r.left + r.width / 2, up = key == 'ArrowUp';
  const cand = ts.filter(w => w !== me).map(w => ({w, r: w.getBoundingClientRect()}))
    .filter(o => up ? o.r.bottom <= r.top + 4 : o.r.top >= r.bottom - 4);
  if (!cand.length) return null;
  const edge = up ? Math.max(...cand.map(o => o.r.bottom)) : Math.min(...cand.map(o => o.r.top));
  const row = cand.filter(o => Math.abs((up ? o.r.bottom : o.r.top) - edge) < 40);
  row.sort((a, b) => Math.abs(a.r.left + a.r.width / 2 - cx) - Math.abs(b.r.left + b.r.width / 2 - cx));
  return row[0].w.dataset.id;
}
document.addEventListener('keydown', e => {
  if (!S.edit || !selId || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest?.('input,textarea,select,[contenteditable]') || dlg.open) return;
  if (e.key == 'Escape') { selId = null; render(); return }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  const t = stepTarget(selId, e.key); if (!t) return;
  if (glide(() => moveTo(selId, t))) els.get(selId)?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
});

/* dragging */
let justDragged = false;
grid.addEventListener('pointerdown', e => {
  if (!S.edit || e.button) return;
  const w = e.target.closest('.w[data-id]'); if (!w) return;
  const grip = e.target.closest('[data-act=grip]');
  if (!grip && (e.target.closest('button,select,input,textarea,.sticky,.cpin,.bub') || e.pointerType != 'mouse')) return;
  const id = w.dataset.id;
  if (selId != id) { selId = id; render() }
  const r0 = w.getBoundingClientRect(), gx = e.clientX - r0.left, gy = e.clientY - r0.top, sx = e.clientX, sy = e.clientY;
  let on = false, last = null, raf = 0, pt = null;
  const follow = () => { w.style.translate = ''; const b = w.getBoundingClientRect(); w.style.translate = `${pt.x - gx - b.left}px ${pt.y - gy - b.top}px` };
  const step = () => {
    raf = 0; follow();
    const hit = document.elementsFromPoint(pt.x, pt.y);
    const under = hit.find(x => x.matches?.('.w[data-id]') && x !== w);
    if (!under) {
      // over a section's heading, or an empty section: go to the start of that section
      const sec = hit.find(x => x.matches?.('.day.bsec'))?.querySelector('.grid[data-sec]');
      const mark = sec?.dataset.sec, b = V.board && boardById(V.board);
      if (mark && b && b.by == 'you' && last != mark && (hit.some(x => x.matches?.('.sech')) || ![...sec.children].some(c => c !== w && c.matches('.w')))) {
        last = mark;
        if (glide(() => { const i = b.items.indexOf(id); if (i < 0) return false; b.items.splice(i, 1); b.items.splice(b.items.indexOf(mark) + 1, 0, id) })) follow();
      } else if (!mark) last = null;
      return;
    }
    if (under.dataset.id == last) return;
    last = under.dataset.id;
    if (glide(() => moveTo(id, last))) follow();
  };
  const move = ev => {
    if (!on) {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
      on = true; dragPieceId = id; w.classList.add('lifted'); document.body.classList.add('arranging');
      try { w.setPointerCapture(e.pointerId) } catch {}
    }
    ev.preventDefault();
    pt = {x: ev.clientX, y: ev.clientY};
    if (!raf) raf = requestAnimationFrame(step);
    // scroll the page when dragging near the top or bottom edge
    const m = 70; if (ev.clientY < m) scrollBy(0, -12); else if (ev.clientY > innerHeight - m) scrollBy(0, 12);
  };
  const up = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    if (raf) { cancelAnimationFrame(raf); if (on) step() }
    if (!on) return;
    justDragged = true; setTimeout(() => justDragged = false, 0);
    const t = w.style.translate; w.style.translate = '';
    dragPieceId = null; w.classList.remove('lifted'); document.body.classList.remove('arranging');
    if (t) w.animate([{translate: t}, {translate: '0 0'}], {duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)'});
    render();
  };
  addEventListener('pointermove', move, {passive: false}); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
// a drag ends in a click: don't let it open the piece. In Arrange mode links don't navigate.
grid.addEventListener('click', e => {
  if (justDragged || (S.edit && e.target.closest('.w a[href]') && !e.target.closest('.tools'))) { e.preventDefault(); e.stopPropagation() }
}, true);
