import { getAllPosts } from '../../lib/blog';
import { BLOG_DESCRIPTION, BLOG_TITLE, postPath } from '../../lib/blog-seo';
import { absoluteUrl, COMPANY, SITE_URL } from '../../lib/site';

export const dynamic = 'force-static';

const escapeXml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** RSS 2.0（/blog/feed.xml） */
export function GET() {
  const items = (SITE_URL ? getAllPosts() : []).map((post) => {
    const url = absoluteUrl(postPath(post.slug));
    return `<item><title>${escapeXml(post.title)}</title><link>${url}</link><guid>${url}</guid><description>${escapeXml(post.description)}</description><pubDate>${new Date(`${post.publishedAt}T00:00:00+09:00`).toUTCString()}</pubDate></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${escapeXml(`${BLOG_TITLE} | ${COMPANY.name}`)}</title><link>${absoluteUrl('/blog/')}</link><description>${escapeXml(BLOG_DESCRIPTION)}</description><language>ja</language>
${items.join('\n')}
</channel></rss>
`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
