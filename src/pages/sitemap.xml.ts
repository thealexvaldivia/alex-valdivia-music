import { sitePaths } from '../lib/seo';

/** The list of pages for search engines, each with its twin in the other language. */
export async function GET() {
  const pages = await sitePaths();
  const entries = pages.flatMap(({ en, es }) =>
    [en, es].map(
      (loc) =>
        `<url><loc>${loc}</loc><xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="es" href="${es}"/><xhtml:link rel="alternate" hreflang="x-default" href="${en}"/></url>`,
    ),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
