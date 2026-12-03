// Builds FAQPage structured data from an article's own Markdown FAQ section,
// so every post's visible FAQ is also machine-readable for search and AI engines.
// Looks for "## Frequently asked questions" / "## FAQ" / "## 常見問題",
// then treats each "### ..." heading inside it as a question and the text
// under it (up to the next heading) as the answer.
const FAQ_HEADING = /^##\s+(frequently asked questions|faqs?|常見問題|常見問答|常见问题|常见问答)\s*$/i;

function plain(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')          // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')        // links → text
    .replace(/[*_`>]/g, '')                         // emphasis, code, quotes
    .replace(/\s+/g, ' ')
    .trim();
}

export function faqLd(body: string | undefined) {
  if (!body) return null;
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((l) => FAQ_HEADING.test(l.trim()));
  if (start === -1) return null;
  const qa: { q: string; a: string[] }[] = [];
  for (let i = start + 1; i < lines.length; i++) {
    const l = lines[i];
    if (/^##\s/.test(l)) break;                     // next H2 ends the FAQ
    const m = l.match(/^###\s+(.+)$/);
    if (m) { qa.push({ q: plain(m[1]), a: [] }); continue; }
    if (qa.length) qa[qa.length - 1].a.push(l);
  }
  const items = qa
    .map(({ q, a }) => ({ q, a: plain(a.join(' ')) }))
    .filter(({ q, a }) => q && a);
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}
