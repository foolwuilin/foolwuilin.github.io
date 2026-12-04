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

// IndexNow: when the site is built by GitHub Actions for a push, tell IndexNow
// (Bing, Yandex, Seznam, Naver…) which pages changed in that push. The changed
// files come from the push event payload; only URLs that exist in the built
// sitemap are sent. Never fails the build, and does nothing on local builds.
const INDEXNOW_KEY = '95bd2d4710697aebef457370af129732';
const CONTENT_URLS = { 'scratch-the-world': 'scratch-the-world', tutorials: 'tutorials', gear: 'gear', zh: 'zh-tw' };
function indexNow() {
  return {
    name: 'indexnow',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        try {
          if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_EVENT_NAME !== 'push') return;
          const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
          const files = new Set((event.commits || []).flatMap((c) => [...(c.added || []), ...(c.modified || [])]));
          const urls = new Set();
          let codeChanged = false;
          for (const f of files) {
            const m = f.match(/^src\/content\/([^/]+)\/(.+)\.mdx?$/);
            if (m && CONTENT_URLS[m[1]]) urls.add(`${SITE_URL}/${CONTENT_URLS[m[1]]}/${m[2]}/`);
            else if (/^src\/(pages|components|layouts|lib|data)\//.test(f) || f === 'astro.config.mjs') codeChanged = true;
          }
          if (codeChanged) ['/', '/scratch-the-world/', '/zh-tw/', '/gear/', '/tutorials/', '/about/'].forEach((p) => urls.add(SITE_URL + p));
          const sm = path.join(dir.pathname, 'sitemap-0.xml');
          if (fs.existsSync(sm)) {
            const known = new Set([...fs.readFileSync(sm, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]));
            for (const u of [...urls]) if (!known.has(u)) urls.delete(u);
          }
          if (!urls.size) return;
          const res = await fetch('https://api.indexnow.org/indexnow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({ host: new URL(SITE_URL).host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: [...urls] }),
          });
          console.log(`[indexnow] submitted ${urls.size} URL(s): HTTP ${res.status}`);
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
