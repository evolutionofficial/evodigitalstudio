// Unduhan langsung: /dl/mac dan /dl/windows menarik file dari Google Drive
// (melewati halaman "tidak bisa scan virus") lalu mengalirkannya ke browser.
const FILES = {
  mac: { id: '1Dxcn0zGIJ5zOeKC0wHZH8l_cP_s04iSV', name: 'Evo Studio v.1 Mac.dmg' },
  windows: { id: '1m4vb2WB94qMwTXdFpFM3bP_DM1jWv5Ha', name: 'Evo Studio v.1 Windows.zip' },
};
const PASS = ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified'];

function jar(res, cookies) {
  const list = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  for (const c of list) { const kv = c.split(';')[0]; cookies.set(kv.split('=')[0], kv); }
}

export async function fetchFromDrive(id, range, base = 'https://drive.usercontent.google.com') {
  const cookies = new Map();
  const headers = (extra = {}) => ({ 'user-agent': 'Mozilla/5.0', ...(cookies.size ? { cookie: [...cookies.values()].join('; ') } : {}), ...extra });
  const first = await fetch(`${base}/download?id=${id}&export=download`, { headers: headers(range ? { range } : {}), redirect: 'follow' });
  jar(first, cookies);
  const type = first.headers.get('content-type') || '';
  if (!type.includes('text/html')) return first; // file kecil: langsung berkas
  const html = await first.text();
  const params = new URLSearchParams();
  for (const m of html.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    const n = /name="([^"]+)"/.exec(m[0]), v = /value="([^"]*)"/.exec(m[0]);
    if (n) params.set(n[1], (v ? v[1] : '').replace(/&amp;/g, '&'));
  }
  if (!params.has('id')) params.set('id', id);
  if (!params.has('export')) params.set('export', 'download');
  if (!params.has('confirm')) params.set('confirm', 't');
  const second = await fetch(`${base}/download?${params}`, { headers: headers(range ? { range } : {}), redirect: 'follow' });
  return second;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const key = url.pathname.replace(/^\/dl\//, '').replace(/\/$/, '');
    const f = FILES[key];
    if (!f) return env.ASSETS.fetch(request);
    const fallback = `https://drive.usercontent.google.com/download?id=${f.id}&export=download&confirm=t`;
    try {
      const up = await fetchFromDrive(f.id, request.headers.get('range'), env.DRIVE_BASE);
      const ok = up.status === 200 || up.status === 206;
      if (!ok || (up.headers.get('content-type') || '').includes('text/html')) return Response.redirect(fallback, 302);
      const h = new Headers();
      for (const k of PASS) if (up.headers.has(k)) h.set(k, up.headers.get(k));
      h.set('content-disposition', `attachment; filename="${f.name}"; filename*=UTF-8''${encodeURIComponent(f.name)}`);
      h.set('cache-control', 'no-store');
      h.set('accept-ranges', 'bytes');
      return new Response(request.method === 'HEAD' ? null : up.body, { status: up.status, headers: h });
    } catch (e) {
      return Response.redirect(fallback, 302);
    }
  },
};
