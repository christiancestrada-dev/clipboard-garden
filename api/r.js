// Short rec links: /r/<id> (rewritten here by vercel.json).
// Reads the rec from Firestore so the link unfurls with the piece's cover, title
// and the sender's note in iMessage, Slack and the like, then hands the browser
// to the app at /#/r/<id>.

const DOCS = 'https://firestore.googleapis.com/v1/projects/clipboard-2a092/databases/(default)/documents/recs/';
const KEY = 'AIzaSyAZ3LmJcdrIWIVQKuGrsNZ64lkn7EFX8n0';  // public web key; recs/{id} is world-readable by rule
const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

module.exports = async (req, res) => {
  const id = String(req.query.id || '');
  if (!/^[a-z0-9]{6,12}$/.test(id)) { res.statusCode = 302; res.setHeader('location', '/'); return res.end(); }
  let o = {};
  try {
    const r = await fetch(DOCS + id + '?key=' + KEY);
    if (r.ok) o = JSON.parse((await r.json()).fields?.d?.stringValue || '{}');
  } catch {}
  const title = [o.t, o.s].filter(Boolean).join(' · ') || 'A rec';
  const desc = o.m ? (o.f ? o.f + ': ' : '') + o.m : o.f ? 'A rec from ' + o.f : 'Sent from Clipboard';
  const img = /^https:\/\//.test(o.i || '') ? o.i : '';
  const to = '/#/r/' + id;
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 's-maxage=31536000, immutable');   // a rec never changes
  res.end(`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="description" content="${esc(desc)}">
${img ? `<meta property="og:image" content="${esc(img)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(img)}">` : ''}
<meta property="og:site_name" content="Clipboard">
<meta http-equiv="refresh" content="0;url=${esc(to)}">
</head><body><script>location.replace(${JSON.stringify(to)})</script><a href="${esc(to)}">Open</a></body></html>`);
};
