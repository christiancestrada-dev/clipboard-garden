// Reads a page's real metadata (Open Graph and similar tags) so added items show
// imported details, never guessed ones. Runs as a Vercel serverless function:
//   GET /api/meta?url=https://letterboxd.com/film/aftersun/
// Returns only the parsed fields, never the page itself.

// Some sites (Spotify) only put real tags in the page they serve to link-preview bots,
// others only to browsers, so try a plain preview agent first, then a browser one.
const AGENTS = ['clipboard-link-preview/1.0 (+https://garden-board-phi.vercel.app)',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'];

function blocked(host) {
  host = host.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(':')) return true; // no raw IPs
  return false;
}

const decode = s => String(s || '')
  .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&amp;/g, '&').trim();

function metaTags(html) {
  const out = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const key = (tag.match(/\b(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i) || [])[1];
    const val = (tag.match(/\bcontent\s*=\s*"([^"]*)"/i) || tag.match(/\bcontent\s*=\s*'([^']*)'/i) || [])[1];
    if (key && val != null && !(key.toLowerCase() in out)) out[key.toLowerCase()] = decode(val);
  }
  return out;
}

module.exports = async (req, res) => {
  let target;
  try { target = new URL(String(req.query.url || '')); } catch { return res.status(400).json({ error: 'bad url' }); }
  if (!/^https?:$/.test(target.protocol) || blocked(target.hostname)) return res.status(400).json({ error: 'bad url' });

  let html = '', status = 0;
  for (const ua of AGENTS) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 6000);
    try {
      const r = await fetch(target, { headers: { 'user-agent': ua }, redirect: 'follow', signal: ctl.signal });
      status = r.status;
      if (r.ok) { html = (await r.text()).slice(0, 800000); if (/property=["']og:title["']/i.test(html)) break; }
    } catch { status = status || 0; } finally { clearTimeout(timer); }
  }
  if (!html) return res.status(502).json({ error: 'upstream ' + status });

  const m = metaTags(html);
  const host = target.hostname.replace(/^www\./, '');
  const abs = u => { try { return u ? new URL(u, target).href : ''; } catch { return ''; } };
  const icon = (html.match(/<link\b[^>]*rel=["'](?:apple-touch-icon|icon|shortcut icon)["'][^>]*>/i) || [''])[0];

  const data = {
    title: m['og:title'] || m['twitter:title'] || decode((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1]),
    description: m['og:description'] || m['description'] || m['twitter:description'] || '',
    image: abs(m['og:image'] || m['twitter:image']),
    site: m['og:site_name'] || '',
    author: m['music:musician_description'] || m['author'] || m['article:author'] || '',
    date: m['article:published_time'] || (html.match(/"post_date":"([^"]+)"/) || [])[1] || '',
    logo: abs((icon.match(/href=["']([^"']+)["']/i) || [])[1])
  };
  if (/letterboxd\.com$/.test(host)) data.director = (m['twitter:label1'] || 'Directed by').match(/direct/i) ? (m['twitter:data1'] || '') : '';
  if (/substack\.com$/.test(host) || /"reaction_count":\d+/.test(html) && /substack/i.test(html.slice(0, 20000))) {
    const n = (html.match(/"reaction_count":(\d+)/) || [])[1];
    if (n) data.likes = +n;
    const pub = (html.match(/"publication":\{"id":\d+,"name":"((?:[^"\\]|\\.)+)"/) || [])[1];
    if (pub) data.site = decode(JSON.parse('"' + pub + '"'));
    const logo = (html.match(/"logo_url":"([^"]+)"/) || [])[1];
    if (logo) data.logo = logo;
  }

  res.setHeader('cache-control', 's-maxage=86400, stale-while-revalidate=604800');
  res.status(200).json(data);
};
