import Link from 'next/link';
import type { PostMeta } from '../../lib/blog';

/** 2026-12-22 → 2026年12月22日 */
export const formatDate = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return `${y}年${m}月${d}日`;
};

export default function PostCard({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/blog/${post.slug}/`}
      className="flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white text-left transition hover:border-red-600 hover:shadow-md"
    >
      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element -- 静的書き出しのため最適化は使えない
        <img
          src={post.image}
          alt=""
          loading="lazy"
          className="aspect-video w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
          <span className="rounded bg-red-50 px-2 py-1 font-bold text-red-700">
            {post.category.name}
          </span>
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </div>
        <h3 className="text-lg font-bold leading-relaxed text-gray-900">
          {post.title}
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-gray-700">
          {post.description}
        </p>
      </div>
    </Link>
  );
}
