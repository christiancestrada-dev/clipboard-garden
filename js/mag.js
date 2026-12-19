// Sharing polish: visitor view, captions ("why I love this") and tags,
// board colors sampled from covers, and "Open in <source>" links.

// A visitor sees someone else's clipboard, or yours while you preview it as a guest.
// The page then reads like a magazine: no editing tools, quieter header.
V.tag = null; V.preview = false;
const visitor = () => (V.who != 'you' && V.who != 'home') || (V.who == 'you' && V.preview);

/* ---------- captions and tags ---------- */
const tagsOf = it => Array.isArray(it.tags) ? it.tags : [];
const cleanTag = t => String(t || '').toLowerCase().replace(/^#+/, '').replace(/[^a-z0-9\- ]/g, '').trim().replace(/\s+/g, '-').slice(0, 24);
const parseTags = s => [...new Set(String(s || '').split(/[,#\n]/).map(cleanTag).filter(Boolean))].slice(0, 8);
const allTags = () => [...new Set(S.items.filter(i => ownerOf(i) == 'you').flatMap(tagsOf))].sort();

function caption(it) {
  const note = (it.note || '').trim(), tags = tagsOf(it), mine = ownerOf(it) == 'you' && !visitor() && !S.edit;
  if (!note && !tags.length) return mine ? `<button class="capadd" data-act="note" type="button">Add a note</button>` : '';
  return `${note ? `<p class="capn"${mine ? ' data-act="note" title="Edit note"' : ''}>${esc(note)}</p>` : ''}`
    + (tags.length ? `<div class="capt-tags">${tags.map(t => `<button data-tag="${esc(t)}" class="${V.tag == t ? 'on' : ''}" type="button">#${esc(t)}</button>`).join('')}</div>` : '');
}

/* ---------- open in the source ---------- */
function srcName(it) {
  if (!safe(it.url) || !/^https?:/.test(it.url)) return '';
  if (it.kind == 'link' || it.kind == 'image') { try { return new URL(it.url).hostname.replace(/^www\./, ''); } catch { return ''; } }
  return KINDS[it.kind]?.label || '';
}
const OPEN_ICO = '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>';
const openBtn = it => { const n = srcName(it); return n ? `<a class="op" href="${esc(it.url)}" target="_blank" rel="noopener" aria-label="Open in ${esc(n)}" title="Open in ${esc(n)}">${ico(OPEN_ICO)}</a>` : ''; };

/* ---------- board colors from covers ---------- */
// Each board takes its background from its first covers. Cached per board and cover set.
const boardTh = new Map();
const hexHsl = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  let h = 0;
  if (d) h = mx == r ? ((g - b) / d) % 6 : mx == g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0 };
};
function boardTheme(b) {
  if (!b || b.plain) return null;
  const pics = boardItems(b).map(pic).filter(Boolean).slice(0, 3);
  if (!pics.length) return null;
  const key = b.id + '|' + pics.join('|');
  const got = boardTh.get(key);
  if (got) return got === 'wait' ? null : got;
  boardTh.set(key, 'wait');
  Promise.all(pics.map(tintOf)).then(cs => {
    const dots = cs.filter(c => c != '#535353').map(hexHsl).map(d => ({ h: d.h, s: Math.min(46, Math.max(14, d.s * .6)) }));
    boardTh.set(key, dots.length ? { name: '', dots, l: .34, grain: .4 } : 'none');
    if (V.board == b.id) { applyTheme(); render(); }
  });
  return null;
}
const boardThemeReady = b => { const t = boardTheme(b); return t && t !== 'none' ? t : null; };

// Floating way out of the visitor preview.
{
  const b = document.createElement('button');
  b.id = 'pvexit'; b.type = 'button'; b.dataset.act = 'preview';
  b.innerHTML = 'Exit visitor view <span>Esc</span>';
  document.body.append(b);
  document.addEventListener('keydown', e => { if (e.key == 'Escape' && V.preview && !dlg.open && !focusId) { V.preview = false; render(); } });
}
