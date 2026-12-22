import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  BackToBlog,
  Breadcrumbs,
  CtaBox,
  JsonLd,
  PostGrid,
  TocMobile,
  TocSidebar,
} from '../../components/blog/BlogParts';
import { formatDate } from '../../components/blog/PostCard';
import styles from '../../components/blog/prose.module.css';
import {
  extractToc,
  getAllPosts,
  getPost,
  getRelatedPosts,
  renderMarkdown,
} from '../../lib/blog';
import {
  BLOG_TITLE,
  breadcrumbJsonLd,
  categoryPath,
  faqJsonLd,
  pageMetadata,
  postJsonLd,
  postPath,
} from '../../lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: post.description,
    path: postPath(post.slug),
    post,
  });
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const html = await renderMarkdown(post.content);
  const toc = extractToc(post.content);
  const hasToc = toc.length >= 2;
  const related = getRelatedPosts(post);
  const crumbs = [
    { name: 'ホーム', href: '/' },
    { name: BLOG_TITLE, href: '/blog/' },
    { name: post.category.name, href: categoryPath(post.category.slug) },
    { name: post.title, href: postPath(post.slug) },
  ];

  return (
    <>
      <JsonLd
        data={[
          postJsonLd(post),
          breadcrumbJsonLd(crumbs),
          ...(post.faq.length > 0 ? [faqJsonLd(post.faq)] : []),
        ]}
      />
      <Breadcrumbs items={crumbs} />
      <BackToBlog />
      <div
        className={
          hasToc ? 'lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10' : ''
        }
      >
        {hasToc && <TocSidebar toc={toc} />}
        <article className="mx-auto w-full max-w-3xl">
          <header className="mb-10">
            <Link
              href={categoryPath(post.category.slug)}
              className="inline-block rounded bg-red-50 px-2 py-1 text-sm font-bold text-red-700 hover:underline"
            >
              {post.category.name}
            </Link>
            <h1 className="my-4 text-2xl font-bold leading-normal text-gray-900 sm:text-4xl sm:leading-normal">
              {post.title}
            </h1>
            <p className="flex flex-wrap gap-x-4 text-sm text-gray-600">
              <span>
                公開日{' '}
                <time dateTime={post.publishedAt}>
                  {formatDate(post.publishedAt)}
                </time>
              </span>
              {post.updatedAt !== post.publishedAt && (
                <span>
                  更新日{' '}
                  <time dateTime={post.updatedAt}>
                    {formatDate(post.updatedAt)}
                  </time>
                </span>
              )}
            </p>
            {post.image && (
              // eslint-disable-next-line @next/next/no-img-element -- 静的書き出しのため最適化は使えない
              <img src={post.image} alt="" className="mt-6 w-full rounded-lg" />
            )}
          </header>

          {post.tldr.length > 0 && (
            <section className="mb-6 rounded-lg bg-red-50 p-6">
              <h2 className="mb-3 font-bold text-gray-900">この記事の要点</h2>
              <ul className="list-disc space-y-2 pl-5 text-gray-800">
                {post.tldr.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
          {hasToc && <TocMobile toc={toc} />}

          {/* 本文はリポジトリ内の Markdown だけ。remark-rehype が生の HTML を取り除く */}
          <div
            className={styles.prose}
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {post.faq.length > 0 && (
            <section className="mt-16">
              <h2 className="mb-6 text-2xl font-bold text-gray-900">
                よくある質問
              </h2>
              <dl className="space-y-4">
                {post.faq.map(({ q, a }) => (
                  <div
                    key={q}
                    className="rounded-lg border border-gray-200 bg-gray-50 p-6"
                  >
                    <dt className="font-bold text-gray-900">{q}</dt>
                    <dd className="mt-2 leading-relaxed text-gray-700">{a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <CtaBox />
        </article>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">関連記事</h2>
          <PostGrid posts={related} />
        </section>
      )}
    </>
  );
}
