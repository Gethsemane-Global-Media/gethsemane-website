/* Serves /sermons.html (see vercel.json) from templates/sermons.html, with every message already in the HTML,
   so search engines and AI assistants can read the library. The answer is kept at Vercel's edge for 15 minutes.
   If Rooted can't be reached, the page goes out without the list and the browser asks Rooted itself, as before. */
const fs = require('fs');
const path = require('path');

const FEED = 'https://rooted.gethsemaneglobal.org/api/v1/sermons?per_page=1000';
const SITE = 'https://gethsemaneglobal.org';
const FIELDS = ['title', 'series_part', 'service_type', 'date_preached', 'speaker', 'duration', 'youtube_video_url', 'telegram_audio_url', 'thumbnail_url'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const https = u => (typeof u === 'string' && /^https:\/\//i.test(u) ? u : '');
const json = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const day = s => (s.date_preached || '').slice(0, 10);
const link = s => https(s.youtube_video_url) || https(s.telegram_audio_url);

/* Only what the page shows goes out; the rest of the feed stays in Rooted. */
function slim(r) {
  const o = {};
  FIELDS.forEach(k => { if (r[k]) o[k] = r[k]; });
  if (r.series && r.series.title) o.series = { title: r.series.title };
  return o;
}

function card(s) {
  const d = day(s).split('-');
  const when = d.length === 3 ? +d[2] + ' ' + MON[+d[1] - 1] + ' ' + d[0] : '';
  const service = String(s.service_type || 'Message').replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const url = link(s);
  const kind = https(s.youtube_video_url) ? 'Watch on YouTube' : url ? 'Listen on Telegram' : '';
  const body = '<span class="sr-im"><span class="tag">' + esc(service) + '</span></span><b>' + esc(s.title || 'Untitled message') + '</b><small>' +
    [when, s.series && s.series.title, s.speaker, kind].filter(Boolean).map(x => '<span>' + esc(x) + '</span>').join(' ') + '</small>';
  return url ? '<a class="sr-card" href="' + esc(url) + '" target="_blank" rel="noopener">' + body + '</a>' : '<div class="sr-card">' + body + '</div>';
}

function listData(list) {
  return {
    '@context': 'https://schema.org', '@type': 'ItemList', '@id': SITE + '/sermons.html#messages', name: 'Gethsemane messages, newest first', numberOfItems: list.length,
    itemListElement: list.slice(0, 50).map((s, i) => {
      const item = { '@type': 'CreativeWork', name: s.title, genre: 'Sermon', publisher: { '@id': SITE + '/#church' } };
      if (day(s)) item.datePublished = day(s);
      if (s.speaker) item.author = { '@type': 'Person', name: s.speaker };
      if (s.series) item.isPartOf = { '@type': 'CreativeWorkSeries', name: s.series.title };
      if (link(s)) item.url = link(s);
      return { '@type': 'ListItem', position: i + 1, item };
    })
  };
}

function render(page, rows) {
  const list = rows.map(slim).sort((a, b) => (day(a) < day(b) ? 1 : day(a) > day(b) ? -1 : 0));
  const put = (html, mark, text) => { if (!html.includes(mark)) throw new Error('Marker missing: ' + mark); return html.replace(mark, () => text); };
  page = put(page, '<!-- sermons:list -->', list.map(card).join('\n'));
  page = put(page, '<!-- sermons:data -->', '<script type="application/json" id="sr-data">' + json({ data: list }) + '</script>\n<script type="application/ld+json">' + json(listData(list)) + '</script>');
  return page.replace('id="sr-loading"', 'id="sr-loading" hidden');
}

module.exports = async (req, res) => {
  let page = fs.readFileSync(path.join(process.cwd(), 'templates', 'sermons.html'), 'utf8');
  let keep = 'max-age=30';
  try {
    const r = await fetch(FEED, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('Rooted answered ' + r.status);
    const rows = (await r.json()).data;
    if (!Array.isArray(rows) || !rows.length) throw new Error('Rooted sent no messages');
    page = render(page, rows);
    keep = 'max-age=900, stale-while-revalidate=86400, stale-if-error=86400';
  } catch (err) {
    console.error('Sermons page sent without its list:', err.message);
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.setHeader('Vercel-CDN-Cache-Control', keep);
  res.status(200).send(page);
};
module.exports.render = render;
