import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';

// Public site URL. For MVP this is the GitHub Pages URL.
// When foolwuilin.com is connected, change this one line.
const SITE_URL = 'https://foolwuilin.github.io';

// Map each page URL → its content date, so the sitemap carries <lastmod>.
// Reads the `date:` line from each Markdown entry's frontmatter at build time.
function contentDates() {
  const map = new Map();
  const sections = { 'scratch-the-world': 'scratch-the-world', tutorials: 'tutorials', gear: 'gear', zh: 'zh-tw' };
  for (const [dir, urlBase] of Object.entries(sections)) {
    const full = path.resolve('src/content', dir);
    if (!fs.existsSync(full)) continue;
    for (const file of fs.readdirSync(full)) {
      if (!/\.mdx?$/.test(file)) continue;
      const text = fs.readFileSync(path.join(full, file), 'utf8');
      const m = text.match(/^date:\s*['"]?([0-9]{4}-[0-9]{2}-[0-9]{2}[^'"\n]*)/m);
      const slugLine = text.match(/^slug:\s*['"]?([^'"\n]+)/m);
      const slug = slugLine ? slugLine[1].trim() : file.replace(/\.mdx?$/, '');
      const d = m ? new Date(m[1].trim()) : null;
      if (d && !isNaN(d)) map.set(`${SITE_URL}/${urlBase}/${slug}/`, d.toISOString());
    }
  }
  return map;
}
const dates = contentDates();

// IndexNow: when the site is built by GitHub Actions for a push, find which
// pages are new or changed by comparing each freshly built page with the one
// currently live, then tell IndexNow (Bing, Yandex, Seznam, Naver…) about them.
// Never fails the build, and does nothing on local builds.
const INDEXNOW_KEY = '95bd2d4710697aebef457370af129732';
function indexNow() {
  return {
    name: 'indexnow',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        try {
          if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_EVENT_NAME !== 'push') return;
          const root = dir.pathname;
          const sm = path.join(root, 'sitemap-0.xml');
          if (!fs.existsSync(sm)) return console.log('[indexnow] no sitemap; skipped');
          const locs = [...fs.readFileSync(sm, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]);
          const changed = [];
          const queue = [...locs];
          const worker = async () => {
            for (let u = queue.shift(); u; u = queue.shift()) {
              const rel = new URL(u).pathname.replace(/^\//, '');
              const file = path.join(root, rel, 'index.html');
              if (!fs.existsSync(file)) continue;
              const built = fs.readFileSync(file, 'utf8');
              // 404 = a new page; a network error or other status = unknown, so skip it.
              const live = await fetch(u, { cache: 'no-store' })
                .then((r) => (r.status === 404 ? '' : r.ok ? r.text() : undefined))
                .catch(() => undefined);
              if (live !== undefined && live !== built) changed.push(u);
            }
          };
          await Promise.all(Array.from({ length: 8 }, worker));
          console.log(`[indexnow] ${changed.length} of ${locs.length} page(s) new or changed`);
          if (!changed.length) return;
          const res = await fetch('https://api.indexnow.org/indexnow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({ host: new URL(SITE_URL).host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: changed.slice(0, 10000) }),
          });
          console.log(`[indexnow] submitted ${Math.min(changed.length, 10000)} URL(s): HTTP ${res.status}`);
        } catch (err) {
          console.warn('[indexnow] skipped:', err.message);
        }
      },
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      serialize(item) {
        const d = dates.get(item.url);
        if (d) item.lastmod = d;
        return item;
      },
    }),
    indexNow(),
  ],
  build: { format: 'directory' },
  // Retired pages → forward to their replacement (preserves links + SEO).
  redirects: {
    '/tutorials/baby-scratch': '/tutorials/how-to-baby-scratch',
  },
});
