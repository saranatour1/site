import { appendFile, readdir, readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from "@tailwindcss/vite";
import TurndownService from 'turndown';

// Sitemap <lastmod> for each published article: updatedDate, else pubDate.
// The config can't call getCollection, so this reads the frontmatter keys directly.
const articlesDir = new URL('./src/content/articles/', import.meta.url);
const articleDates = new Map();
for (const file of (await readdir(articlesDir)).filter((name) => name.endsWith('.md'))) {
  const source = (await readFile(new URL(file, articlesDir), 'utf8')).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const frontmatter = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const field = (key) => frontmatter.match(new RegExp(`^${key}:\\s*["']?([^"'\\n]+)`, 'm'))?.[1].trim();
  if (field('draft') === 'true') continue;
  const date = new Date(field('updatedDate') ?? field('pubDate') ?? NaN);
  if (Number.isNaN(date.getTime())) continue;
  articleDates.set(`/articles/${file.slice(0, -'.md'.length)}/`, date);
}
// The homepage and /articles/ list the newest articles, so they change when one is published.
if (articleDates.size > 0) {
  const newestArticle = new Date(Math.max(...articleDates.values()));
  articleDates.set('/', newestArticle);
  articleDates.set('/articles/', newestArticle);
}

let site;
// Writes a .md twin next to each built page; worker.ts serves it for Accept: text/markdown.
const markdownPages = {
  name: 'markdown-pages',
  hooks: {
    'astro:config:done': ({ config }) => {
      site = config.site;
    },
    'astro:build:done': async ({ dir, pages }) => {
      // Search engines can crawl the .md twins too; a canonical header points them at the HTML page instead.
      const canonicalHeaders = [];
      const turndown = new TurndownService({ headingStyle: 'atx' }).remove(['svg', 'style', 'script']);
      turndown.remove((node) => node.classList?.contains('sr-only'));
      // Every img is a decorative icon. A rule, because remove() loses to turndown's built-in img rule.
      turndown.addRule('noImages', { filter: 'img', replacement: () => '' });
      // Project cards wrap a whole heading in <a>; [### x](url) isn't valid markdown, ### [x](url) is.
      turndown.addRule('cardLink', {
        filter: (node) => node.nodeName === 'A' && node.querySelector('h1,h2,h3,h4,h5,h6'),
        replacement: (content, node) => `\n\n${content.trim().replace(/^(#+ )(.*)$/m, `$1[$2](${node.getAttribute('href')})`)}\n\n`,
      });
      for (const { pathname } of pages) {
        const html = await readFile(new URL(`${pathname}index.html`, dir), 'utf8');
        const main = html.match(/<main[\s\S]*<\/main>/)?.[0];
        if (!main) throw new Error(`markdown-pages: no <main> in /${pathname}`);
        // Through turndown to decode entities like &#39;.
        const title = turndown.turndown(html.match(/<title>(.*?)<\/title>/)?.[1] ?? '');
        const description = turndown.turndown(html.match(/<meta name="description" content="(.*?)"/)?.[1] ?? '');
        // JSON strings are valid YAML, so titles with colons or quotes stay safe.
        const frontmatter = `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n---`;
        const file = `${pathname.replace(/\/$/, '') || 'index'}.md`;
        // Flexbox spaces the contact links in HTML; in text they'd run together.
        const body = turndown.turndown(main).replaceAll(')[', ') [');
        await writeFile(new URL(file, dir), `${frontmatter}\n\n${body}\n`);
        canonicalHeaders.push(`/${file}\n  Link: <${new URL(pathname, site)}>; rel="canonical"`);
      }
      await appendFile(new URL('_headers', dir), `\n${canonicalHeaders.join('\n\n')}\n`);
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://saranatour.dev/',
  // Cloudflare serves pages at /path/ and 307-redirects /path to it, so links and canonicals use the slash form.
  trailingSlash: 'always',
  integrations: [
    sitemap({
      serialize(item) {
        const date = articleDates.get(new URL(item.url).pathname);
        if (date) item.lastmod = date.toISOString();
        return item;
      },
    }),
    markdownPages,
  ],

  vite: {
    plugins: [tailwindcss()]
  }
});
