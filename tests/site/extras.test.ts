import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';

const dist = new URL('../../dist/', import.meta.url).pathname;
if (!existsSync(dist)) throw new Error('dist/ missing — run `bun run build` before test:site');

describe('llms.txt', () => {
  test('exists and describes Jeroen from resume data', async () => {
    const txt = await Bun.file(`${dist}llms.txt`).text();
    expect(txt).toContain('# Jeroen Wever');
    expect(txt).toContain('Freelance staff-level full-stack engineer');
    expect(txt).toContain('/resume_jeroenwever.pdf');
    expect(txt).toContain('/cv_jeroenwever.pdf');
    expect(txt).toContain('Sugar Rush Development');
    expect(txt).toContain('jeroen@sugarrush.dev');
  });
});

describe('404 page', () => {
  test('404.html exists in build output (Workers serves it with 404 status via not_found_handling)', async () => {
    const html = await Bun.file(`${dist}404.html`).text();
    expect(html).toContain('<html lang="en"');
    expect(html).toContain('melted');
    expect(html).toContain('noindex');
    expect(html).toContain('href="/nl/"');
  });

  test('404 sits in the site frame: header, menu sheet, footer, one h1, both home links', async () => {
    const html = await Bun.file(`${dist}404.html`).text();
    expect(html).toContain('<meta name="robots" content="noindex"');
    expect(html).toMatch(/<header[^>]*class="topbar/);
    expect(html).toContain('data-menu-open');
    expect(html).toContain('<dialog id="menu-sheet"');
    expect(html).toMatch(/<footer[^>]*class="shell/);
    expect((html.match(/<h1/g) ?? []).length).toBe(1);

    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    expect(main).toMatch(/<a href="\/"[^>]*>Back to the resume/);
    expect(main).toMatch(/<a href="\/nl\/" hreflang="nl" lang="nl"[^>]*>Naar het Nederlandse cv/);

    // No language is current on a page that has none, and no "this page in Dutch" link.
    expect(html).not.toContain('aria-current');
    expect(html).not.toContain('Deze pagina is er ook');
  });

  test('404 is not in the sitemap', async () => {
    const sitemapIndex = await Bun.file(`${dist}sitemap-index.xml`).text();
    const match = sitemapIndex.match(/<loc>([^<]+)<\/loc>/);
    const sitemapFile = match![1]!.replace('https://jeroenwever.com/', '');
    const sitemap = await Bun.file(dist + sitemapFile).text();
    expect(sitemap).not.toContain('/404');
  });
});
