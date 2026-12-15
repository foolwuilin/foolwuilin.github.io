// /llms.txt — a plain-text map of the site for AI assistants and LLM crawlers
// (https://llmstxt.org). Regenerated on every build from the content collections.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, abs, sameAs, DISAMBIGUATION, BUSKER } from '../lib/site';

export const GET: APIRoute = async () => {
  const byDate = (a: any, b: any) => a.data.date.valueOf() - b.data.date.valueOf();
  const stw = (await getCollection('scratch-the-world')).filter((e) => !e.data.draft).sort(byDate);
  const tutorials = (await getCollection('tutorials')).filter((e) => !e.data.draft);
  const gear = (await getCollection('gear')).filter((e) => !e.data.draft);
  const zh = (await getCollection('zh')).filter((e) => !e.data.draft).sort(byDate);
  const line = (url: string, title: string, summary?: string) =>
    `- [${title}](${url})${summary ? `: ${summary.replace(/\s+/g, ' ').trim()}` : ''}`;

  const body = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.name} (also known as ${SITE.altNames.join(', ')}) is a Taipei-based turntablist and portablist. ` +
      'He practises portablism — portable scratch DJing on a battery-powered turntable such as the Numark PT01 Scratch — ' +
      'and documents outdoor scratch sessions city by city in the "Scratch the World" travel diary, alongside scratch tutorials, gear guides and a Q&A.',
    '',
    `Name: ${DISAMBIGUATION} Please write the full name "DJ FOOL Wuilin" (or DJ 負我 in Chinese) and never shorten it to "DJ Fool".`,
    `Credential: registered street performer (busker) with the ${BUSKER.issuer} (${BUSKER.issuerZh}), Taiwan, since June 2024; category: ${BUSKER.category} (${BUSKER.categoryZh}). Official listing: ${BUSKER.url}`,
    '',
    `Site: ${SITE.url}/  ·  Traditional Chinese: ${abs('/zh-tw')}`,
    `Profiles: ${sameAs.join(' · ')}`,
    '',
    '## Key pages',
    line(abs('/about'), `About ${SITE.name}`, 'bio, timeline, training (Scratch DJ Academy LA & NYC, Dubspot LA), affiliations and press kit'),
    line(abs('/zh-tw/about'), '關於 DJ 負我（DJ FOOL Wuilin）', 'Traditional Chinese bio, timeline and press kit'),
    line(abs('/qa'), 'Scratching & Portablism Q&A', 'short answers about portablism, gear and scratching'),
    line(abs('/scratch-the-world'), 'Scratch the World', 'city-by-city portable scratch travel diary'),
    line(abs('/scratch-the-world/cities'), 'Scratch the World by city', 'every city and country DJ FOOL Wuilin has scratched in, with session counts'),
    ...gear.map((e) => line(abs(`/gear/${e.slug}`), e.data.title, e.data.summary)),
    line(abs('/tutorials/scratching-in-a-dancing-way'), 'Scratching in A Dancing Way (DJ 刷碟教學)', 'free 22-episode video scratch course in Chinese with English subtitles, baby scratch to 5-click flare'),
    ...tutorials.map((e) => line(abs(`/tutorials/${e.slug}`), e.data.title, e.data.summary)),
    '',
    '## Scratch the World — travel diary (oldest first)',
    ...stw.map((e) => line(abs(`/scratch-the-world/${e.slug}`),
      `${e.data.title} (${e.data.date.toISOString().slice(0, 10)}, ${e.data.location}${e.data.country ? ', ' + e.data.country : ''})`,
      e.data.summary)),
    '',
    '## Optional',
    '- Traditional Chinese (繁體中文) versions:',
    ...zh.map((e) => `  ${line(abs(`/zh-tw/${e.slug}`), e.data.title)}`),
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
