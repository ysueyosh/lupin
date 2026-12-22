import type { MetadataRoute } from 'next';
import { getAllPosts } from './lib/blog';
import { categoryPath, PAGES, postPath } from './lib/seo';
import { absoluteUrl, SITE_URL } from './lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE_URL) return [];
  const posts = getAllPosts();
  const categories = [...new Set(posts.map((p) => p.category.slug))];
  return [
    ...Object.values(PAGES).map(({ path }) => ({ url: absoluteUrl(path) })),
    { url: absoluteUrl('/blog/') },
    ...categories.map((slug) => ({ url: absoluteUrl(categoryPath(slug)) })),
    ...posts.map((p) => ({
      url: absoluteUrl(postPath(p.slug)),
      lastModified: p.updatedAt,
    })),
  ];
}
