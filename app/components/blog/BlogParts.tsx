import Link from 'next/link';
import { BLOG_CATEGORIES } from '../../lib/blog-categories';
import type { PostMeta, TocItem } from '../../lib/blog';
import { categoryPath, type Crumb } from '../../lib/seo';
import { COMPANY } from '../../lib/site';
import PostCard from './PostCard';

/** 構造化データ。"<" をエスケープして script の途中終了を防ぐ */
export function JsonLd({ data }: { data: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="パンくずリスト" className="mb-8 text-sm text-gray-600">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {items.map((item, i) => (
          <li key={item.href} className="flex gap-2">
            {i > 0 && <span aria-hidden="true">›</span>}
            {i < items.length - 1 ? (
              <Link
                href={item.href}
                className="hover:text-red-700 hover:underline"
              >
                {item.name}
              </Link>
            ) : (
              <span aria-current="page">{item.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** パンくずリストのすぐ下に置く、ブログトップへ戻る小さなボタン */
export function BackToBlog() {
  return (
    <div className="-mt-4 mb-8">
      <Link
        href="/blog/"
        className="inline-flex items-center gap-1 rounded-full border border-gray-300 bg-white px-4 py-2 text-xs font-medium text-gray-700 transition hover:border-red-600 hover:text-red-700"
      >
        <span aria-hidden="true">←</span>
        ブログトップへ戻る
      </Link>
    </div>
  );
}

/** 記事が1本以上あるカテゴリだけを並べる */
export function CategoryNav({
  current,
  available,
}: {
  current?: string;
  available: string[];
}) {
  const links = [
    { slug: undefined, name: 'すべて', href: '/blog/' },
    ...BLOG_CATEGORIES.filter((c) => available.includes(c.slug)).map((c) => ({
      slug: c.slug as string | undefined,
      name: c.name as string,
      href: categoryPath(c.slug),
    })),
  ];
  return (
    <nav aria-label="カテゴリ" className="mb-10 flex flex-wrap gap-2">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={l.slug === current ? 'page' : undefined}
          className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
            l.slug === current
              ? 'border-red-600 bg-red-600 text-white'
              : 'border-gray-300 bg-white text-gray-900 hover:border-red-600 hover:text-red-700'
          }`}
        >
          {l.name}
        </Link>
      ))}
    </nav>
  );
}

export function PostGrid({ posts }: { posts: PostMeta[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <li key={post.slug}>
          <PostCard post={post} />
        </li>
      ))}
    </ul>
  );
}

function TocList({ toc }: { toc: TocItem[] }) {
  return (
    <ol className="mt-4 space-y-2 text-sm">
      {toc.map((item) => (
        <li key={item.id} className={item.level === 3 ? 'pl-5' : undefined}>
          <a
            href={`#${item.id}`}
            className="text-gray-700 hover:text-red-700 hover:underline"
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** スマホ・タブレット用。本文の前に折りたたみで表示する */
export function TocMobile({ toc }: { toc: TocItem[] }) {
  return (
    <details
      open
      className="mb-10 rounded-lg border border-gray-200 bg-gray-50 p-6 lg:hidden"
    >
      <summary className="cursor-pointer font-bold text-gray-900">目次</summary>
      <TocList toc={toc} />
    </details>
  );
}

/** PC用。記事の左側に置き、スクロールしても追従する */
export function TocSidebar({ toc }: { toc: TocItem[] }) {
  return (
    <aside className="hidden lg:block">
      <nav
        aria-label="目次"
        className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-5"
      >
        <p className="font-bold text-gray-900">目次</p>
        <TocList toc={toc} />
      </nav>
    </aside>
  );
}

export function CtaBox() {
  return (
    <section className="mt-16 rounded-lg bg-[#333333] p-8 text-center text-white">
      <h2 className="mb-3 text-xl font-bold">ひとりで悩まず、ご相談ください</h2>
      <p className="mb-6 text-sm leading-relaxed">
        ご相談とお見積もりは無料です。匿名でもご相談いただけます。
      </p>
      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/contact/"
          className="rounded-lg bg-red-600 px-8 py-3 font-bold text-white transition hover:bg-red-700"
        >
          無料相談をする
        </Link>
        <a
          href={COMPANY.line}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-white px-8 py-3 font-bold text-white transition hover:bg-white/10"
        >
          LINEで相談する
        </a>
      </div>
    </section>
  );
}
