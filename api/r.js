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
  // The phone shares the link while it's still being saved, and chat apps fetch the
  // preview right away, so give a missing link a moment to land.
  let o = null;
  for (let i = 0; i < 4 && !o; i++) {
    if (i) await new Promise(r => setTimeout(r, 700));
    try {
      const r = await fetch(DOCS + id + '?key=' + KEY);
      if (r.ok) o = JSON.parse((await r.json()).fields?.d?.stringValue || '{}');
    } catch {}
  }
  const found = !!o; o = o || {};
  // A shared board or profile carries its page; anything else opens as a rec.
  const page = typeof o.p == 'string' && /^\/[a-z0-9_]{2,20}(\/all|\/b\/[\w-]{1,60})?$/.test(o.p) ? o.p : '';
  const title = [o.t, o.s].filter(Boolean).join(' · ') || 'A rec';
  const desc = page ? (o.f ? 'Shared by ' + o.f : 'On Clipboard') : o.m ? (o.f ? o.f + ': ' : '') + o.m : o.f ? 'A rec from ' + o.f : 'Sent from Clipboard';
  // Covers from hosts the site's image resizer knows are sent at 1280px: chat apps
  // skip previews that are too large (some originals are several MB).
  const OPT = /(^|\.)((upload|thumb)\.wikimedia\.org|substackcdn\.com|ltrbxd\.com|i\.ytimg\.com|spotifycdn\.com|i\.scdn\.co|mzstatic\.com)$/;
  let img = /^https:\/\//.test(o.i || '') ? o.i : '';
  try { if (img && OPT.test(new URL(img).hostname) && req.headers.host) img = `https://${req.headers.host}/_vercel/image?url=${encodeURIComponent(img)}&w=1280&q=75`; } catch {}
  const to = page ? '/#' + page : '/#/r/' + id;
  res.setHeader('content-type', 'text/html; charset=utf-8');
  // a saved link never changes; a miss must not be cached or the preview stays blank
  res.setHeader('cache-control', found ? 's-maxage=31536000, immutable' : 'no-store');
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
