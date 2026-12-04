import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { getCollection, render } from "astro:content";

// Hand-written feed: @astrojs/rss wouldn't render the article bodies either, so it would only save the XML template.
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Feed readers have no base URL, so every href and src without a scheme is resolved against the article's URL.
const absolutize = (html, base) =>
  html.replace(/ (href|src)="(?![a-z][a-z\d+.-]*:)([^"]*)"/gi, (_, attr, url) => ` ${attr}="${new URL(url, base)}"`);
// A "]]>" in the HTML would close the CDATA section early, so it is split across two sections.
const cdata = (s) => `<![CDATA[${s.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;

export async function GET({ site }) {
  // Renders the same <Content /> as the article page, so images go through the same optimization.
  const container = await AstroContainer.create();
  const articles = (await getCollection("articles", ({ data }) => !data.draft))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  const items = await Promise.all(articles.map(async (article) => {
    const { id, data } = article;
    const link = new URL(`/articles/${id}/`, site);
    const { Content } = await render(article);
    const html = absolutize(await container.renderToString(Content), link);
    return `<item><title>${esc(data.title)}</title><link>${link}</link><guid>${link}</guid><description>${esc(data.description)}</description><content:encoded>${cdata(html)}</content:encoded><pubDate>${data.pubDate.toUTCString()}</pubDate></item>`;
  }));
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Sara Natour</title><link>${site}</link><atom:link href="${new URL("rss.xml", site)}" rel="self" type="application/rss+xml"/><description>Articles by Sara Natour.</description>${items.join("")}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
