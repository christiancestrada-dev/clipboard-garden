// Books: a piece for a book from Goodreads, StoryGraph, Open Library, Bookshop or
// Google Books, or a bare ISBN. Details come from Open Library (title, author, year,
// pages, cover); a page's own tags fill in when Open Library has no match.
// Two looks: "cover", the book itself standing on its own color, and "shelf", a
// reading-log card with status, progress and your stars.

const OL = 'https://openlibrary.org';
const BOOK_STATUS = { want: 'Want to read', reading: 'Currently reading', read: 'Read' };
const olCover = id => `https://covers.openlibrary.org/b/id/${id}-L.jpg`;

// "The Remains of the Day by Kazuo Ishiguro | Goodreads" -> title, author
function bookTitle(t) {
  t = String(t || '').replace(/\s*[|\-–]\s*(Goodreads|The StoryGraph|Bookshop.*|Google Books|Open Library)\s*$/i, '').trim();
  const m = t.match(/^(.*?)\s+by\s+([^|:]+)$/i);
  return m ? { title: m[1].trim(), sub: m[2].trim() } : { title: t };
}
// the slug in a Goodreads or StoryGraph URL, as a last resort
function slugTitle(u) {
  const m = u.match(/goodreads\.com\/book\/show\/\d+[.-]([^/?#]+)/) || u.match(/bookshop\.org\/p\/books\/([^/?#]+)/);
  return m ? decodeURIComponent(m[1]).replace(/[_-]+/g, ' ').replace(/\s\d{6,}.*$/, '').trim() : '';
}
async function olSearch(q) {
  const j = await getJSON(`${OL}/search.json?${q}&limit=1&fields=title,author_name,first_publish_year,cover_i,number_of_pages_median,key`);
  const d = j.docs && j.docs[0]; if (!d) return {};
  return { title: d.title, sub: (d.author_name || [])[0], year: d.first_publish_year, pages: d.number_of_pages_median, image: d.cover_i ? olCover(d.cover_i) : '', olkey: d.key };
}
async function bookMeta(u) {
  let m;
  if ((m = u.match(/openlibrary\.org\/isbn\/([\dXx]+)/))) return olSearch('isbn=' + m[1]);
  if ((m = u.match(/openlibrary\.org\/works\/(OL\w+W)/))) return olSearch('q=' + encodeURIComponent('key:/works/' + m[1]));
  if ((m = u.match(/[?&]isbn=([\dXx-]{10,17})/i) || u.match(/\/(97[89]\d{10})(?:[/?#]|$)/))) return olSearch('isbn=' + m[1].replace(/-/g, ''));
  const page = await pageMeta(u).catch(() => null);
  const t = page && page.title ? bookTitle(page.title) : { title: slugTitle(u) };
  if (!t.title) return {};
  const ol = await olSearch(`title=${encodeURIComponent(t.title)}${t.sub ? '&author=' + encodeURIComponent(t.sub) : ''}`).catch(() => ({}));
  return { ...ol, title: ol.title || t.title, sub: ol.sub || t.sub, image: ol.image || (page && page.image) || '', desc: page && page.description || '' };
}

/* ---------- the piece ---------- */
const bookStars = r => [1, 2, 3, 4, 5].map(i => `<i class="${r >= i ? 'f' : r >= i - .5 ? 'h' : ''}">★</i>`).join('');
R.book = it => {
  const p = pic(it), st = BOOK_STATUS[it.status], pr = Math.max(0, Math.min(100, +it.progress || 0));
  const cover = p ? img(p, 'bc') : `<div class="bc blank"><b>${esc(it.title || 'Book')}</b><span>${esc(it.sub || '')}</span></div>`;
  if (it.style == 'shelf') return `<a class="gr" ${ext(it)}>
    <div class="grc">${cover}</div>
    <div class="grt"><h3 class="clamp3">${esc(it.title || 'Book')}</h3>${it.sub ? `<p class="by">by <b>${esc(it.sub)}</b></p>` : ''}
      ${+it.rating ? `<p class="grs">${bookStars(+it.rating)}</p>` : ''}
      ${st ? `<span class="grst ${esc(it.status)}">${esc(st)}</span>` : ''}
      ${it.status == 'reading' && pr ? `<div class="grp"><i style="width:${pr}%"></i></div><small>${pr}% done</small>` : ''}
      <small class="grm">${[it.pages ? it.pages + ' pages' : '', it.year ? 'first published ' + it.year : ''].filter(Boolean).map(esc).join(' · ')}</small></div></a>`;
  return `<a class="bk" ${ext(it)} style="${it.tint ? `--tint:${esc(it.tint)}` : ''}">
    <div class="bobj">${cover}<i class="bsp"></i><i class="bpg"></i></div>
    <div class="bkt">${st ? `<span class="bkst">${esc(it.status == 'reading' && pr ? `Reading · ${pr}%` : st)}</span>` : ''}<b>${esc(it.title || '')}</b><span>${esc([it.sub, it.year].filter(Boolean).join(' · '))}</span>${+it.rating ? `<span class="bks">${bookStars(+it.rating)}</span>` : ''}</div></a>`;
};

// covers set the color the book stands on; worked out once, after the first paint
setTimeout(async () => {
  const todo = S.items.filter(i => i.kind == 'book' && !i.tint && pic(i));
  if (!todo.length) return;
  await Promise.all(todo.map(async i => { i.tint = await tintOf(pic(i)); }));
  render();
}, 800);
