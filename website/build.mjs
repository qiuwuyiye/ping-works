import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { landscape } from './landscape.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = path => readFileSync(path, 'utf8');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const projects = JSON.parse(read('../projects.json'));
const preview = process.argv.includes('--preview');
const local = process.argv.includes('--local');
const tunnel = process.argv.includes('--tunnel');
if ([local, preview, tunnel].filter(Boolean).length > 1) throw Error('Choose just one build mode');
const out = local ? '.local' : tunnel ? '.tunnel' : 'dist';
const slugs = new Set();
const assets = new Set(['mark.svg', 'magic.svg', 'site.css', 'site.js']);
for (const { slug, cover, url } of projects) {
  if (!/^[a-z0-9-]+$/.test(slug) || slugs.has(slug) || slug === 'assets')
    throw Error(`Invalid or duplicate project: ${slug}`);
  if (!/^[\w-]+\.(svg|webp|png|jpg)$/.test(cover)) throw Error(`Invalid cover: ${cover}`);
  if (url !== `/${slug}/` && new URL(url).protocol !== 'https:') throw Error(`Invalid URL: ${url}`);
  slugs.add(slug);
  assets.add(cover);
}

const template = read('src/layout.html');
function render(path, title, description, content) {
  const homeUrl = local || tunnel || preview || !path ? '/' : 'https://abracadabra.wang/';
  const data = { title: escape(title), description: escape(description), content, homeUrl,
    nav: path ? `<a href="${homeUrl}">← 返回作品集</a>` : '<a href="#works">作品</a>' };
  mkdirSync(`${out}/${path}`, { recursive: true });
  writeFileSync(`${out}/${path}index.html`, template.replace(/\{\{(\w+)\}\}/g, (_, key) => data[key]));
}

// Only publish the explicit public assets and pages, never the parent workspace.
rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/assets`, { recursive: true });
for (const file of assets) {
  if (file === 'landscape.svg') writeFileSync(`${out}/assets/landscape.svg`, landscape());
  else copyFileSync(`src/${file}`, `${out}/assets/${file}`);
}
const cards = projects.map(({ slug, title, description, category, cover, url, localUrl, hasPreview }) => {
  const sample = `/${slug}/`;
  if (hasPreview || url === sample) render(`${slug}/`, `${title} · abracadabra`, description, read(`src/${slug}.html`));
  let href = preview && hasPreview ? sample : url;
  if ((local || tunnel) && localUrl) {
    const target = new URL(localUrl);
    if (tunnel) target.port = String(Number(target.port) + 10000);
    href = target.href;
  }
  return `<a class="project" href="${escape(href)}">
    <div class="art"><img width="960" height="540" src="/assets/${cover}" alt=""></div>
    <div class="caption">
      <div><h3>${escape(title)}</h3><span>${escape(category)}</span></div>
      <p>${escape(description)}</p>
    </div>
    <svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>
  </a>`;
});
const home = read('src/home.html').replace('{{count}}', String(cards.length).padStart(2, '0'))
  .replace('{{projects}}', () => cards.join('\n'));
render('', 'abracadabra · 个人作品集', '从诗词地图到论文手记，为自己的好奇心写一些小工具。', home);
console.log(`Built ${cards.length} projects → ${out}/`);
