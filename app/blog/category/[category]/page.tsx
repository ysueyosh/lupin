import { notFound } from 'next/navigation';
import {
  BackToBlog,
  Breadcrumbs,
  CategoryNav,
  JsonLd,
  PostGrid,
} from '../../../components/blog/BlogParts';
import { getAllPosts, getPostsByCategory } from '../../../lib/blog';
import {
  BLOG_TITLE,
  breadcrumbJsonLd,
  categoryPath,
  pageMetadata,
} from '../../../lib/seo';

export const dynamicParams = false;

/** 記事が1本以上あるカテゴリだけページを作る */
export function generateStaticParams() {
  return [...new Set(getAllPosts().map((p) => p.category.slug))].map(
    (category) => ({ category }),
  );
}

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  const info = getPostsByCategory(category)[0]?.category;
  if (!info) return {};
  return pageMetadata({
    title: `${info.name}の記事一覧`,
    description: info.description,
    path: categoryPath(category),
  });
}

export default async function BlogCategoryPage({ params }: Props) {
  const { category } = await params;
  const posts = getPostsByCategory(category);
  if (posts.length === 0) notFound();
  const info = posts[0].category;
  const crumbs = [
    { name: 'ホーム', href: '/' },
    { name: BLOG_TITLE, href: '/blog/' },
    { name: info.name, href: categoryPath(category) },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd(crumbs)]} />
      <Breadcrumbs items={crumbs} />
      <BackToBlog />
      <h1 className="mb-3 text-3xl font-bold text-gray-900 sm:text-4xl">
        {info.name}
      </h1>
      <p className="mb-8 leading-relaxed text-gray-700">{info.description}</p>
      <CategoryNav
        current={category}
        available={getAllPosts().map((p) => p.category.slug)}
      />
      <PostGrid posts={posts} />
    </>
  );
}
