import {
  Breadcrumbs,
  CategoryNav,
  JsonLd,
  PostGrid,
} from '../components/blog/BlogParts';
import { getAllPosts } from '../lib/blog';
import {
  BLOG_DESCRIPTION,
  BLOG_TITLE,
  breadcrumbJsonLd,
  pageMetadata,
} from '../lib/blog-seo';

export const metadata = pageMetadata({
  title: BLOG_TITLE,
  description: BLOG_DESCRIPTION,
  path: '/blog/',
});

export default function BlogPage() {
  const posts = getAllPosts();
  const crumbs = [
    { name: 'ホーム', href: '/' },
    { name: BLOG_TITLE, href: '/blog/' },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd(crumbs)]} />
      <Breadcrumbs items={crumbs} />
      <h1 className="mb-3 text-3xl font-bold text-gray-900 sm:text-4xl">
        {BLOG_TITLE}
      </h1>
      <p className="mb-8 leading-relaxed text-gray-700">{BLOG_DESCRIPTION}</p>
      <CategoryNav available={posts.map((p) => p.category.slug)} />
      <PostGrid posts={posts} />
    </>
  );
}
