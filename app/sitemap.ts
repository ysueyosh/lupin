import type { MetadataRoute } from 'next';
import { getAllPosts } from './lib/blog';
import { categoryPath, postPath } from './lib/blog-seo';
import { absoluteUrl, SITE_URL } from './lib/site';

export const dynamic = 'force-static';

const PAGES = [
  '/',
  '/strengths/',
  '/recommended-for/',
  '/flow/',
  '/plan/',
  '/contact/',
  '/privacy-policy/',
  '/commercial-law/',
];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE_URL) return [];
  const posts = getAllPosts();
  const categories = [...new Set(posts.map((p) => p.category.slug))];
  return [
    ...PAGES.map((path) => ({ url: absoluteUrl(path) })),
    { url: absoluteUrl('/blog/') },
    ...categories.map((slug) => ({ url: absoluteUrl(categoryPath(slug)) })),
    ...posts.map((p) => ({
      url: absoluteUrl(postPath(p.slug)),
      lastModified: p.updatedAt,
    })),
  ];
}
