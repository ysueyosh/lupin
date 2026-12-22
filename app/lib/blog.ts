import fs from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import matter from 'gray-matter';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { BLOG_CATEGORIES, type BlogCategory } from './blog-categories';

/** 記事の読み込み（ビルド時にサーバー側だけで動く）。記事は content/blog/<slug>.md */

const POSTS_DIR = path.join(process.cwd(), 'content', 'blog');
const PUBLIC_DIR = path.join(process.cwd(), 'public');

export type Faq = { q: string; a: string };
export type TocItem = { id: string; text: string; level: 2 | 3 };

/** 一覧やカードに必要な情報（クライアント側にも渡せる） */
export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  category: BlogCategory;
  image?: string;
};

export type Post = PostMeta & {
  tldr: string[];
  faq: Faq[];
  draft: boolean;
  content: string;
};

const fail = (file: string, message: string): never => {
  throw new Error(`[blog] content/blog/${file}: ${message}`);
};

const requireString = (file: string, value: unknown, key: string): string =>
  typeof value === 'string' && value.trim()
    ? value.trim()
    : fail(file, `"${key}" は必須です（文字列）`);

/** YAML の日付は Date になるため、YYYY-MM-DD に揃える */
const requireDate = (file: string, value: unknown, key: string): string => {
  const date =
    value instanceof Date ? value.toISOString().slice(0, 10) : value;
  return typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? date
    : fail(file, `"${key}" は YYYY-MM-DD 形式で書いてください`);
};

const requireImage = (file: string, src: string): string =>
  src.startsWith('/') && fs.existsSync(path.join(PUBLIC_DIR, src))
    ? src
    : fail(file, `画像が見つかりません: public${src}`);

/** frontmatter を検証し、不備があればビルドを止める */
const readPost = (file: string): Post => {
  const { data, content } = matter(
    fs.readFileSync(path.join(POSTS_DIR, file), 'utf8'),
  );
  const slug = file.replace(/\.md$/, '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug === 'category') {
    fail(file, 'ファイル名は半角英小文字・数字・ハイフンで付けてください');
  }

  const category =
    BLOG_CATEGORIES.find((c) => c.slug === data.category) ??
    fail(
      file,
      `"category" は ${BLOG_CATEGORIES.map((c) => c.slug).join(' / ')} のどれかにしてください`,
    );

  const tldr: unknown = data.tldr ?? [];
  if (!Array.isArray(tldr) || tldr.some((t) => typeof t !== 'string')) {
    fail(file, '"tldr" は文字列の配列で書いてください');
  }
  const faq: unknown = data.faq ?? [];
  if (
    !Array.isArray(faq) ||
    faq.some((f) => typeof f?.q !== 'string' || typeof f?.a !== 'string')
  ) {
    fail(file, '"faq" は q と a の組の配列で書いてください');
  }
  if (/^#\s/m.test(content.replace(/```[\s\S]*?```/g, ''))) {
    fail(file, '本文の見出しは ## から始めてください（# は記事タイトル用）');
  }
  for (const [, src] of content.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)/g)) {
    requireImage(file, src);
  }

  const publishedAt = requireDate(file, data.publishedAt, 'publishedAt');
  return {
    slug,
    title: requireString(file, data.title, 'title'),
    description: requireString(file, data.description, 'description'),
    publishedAt,
    updatedAt: requireDate(file, data.updatedAt ?? publishedAt, 'updatedAt'),
    category,
    image: data.image
      ? requireImage(file, requireString(file, data.image, 'image'))
      : undefined,
    tldr: tldr as string[],
    faq: faq as Faq[],
    draft: data.draft === true,
    content,
  };
};

/** 公開記事（draft: true を除く）を新しい順に返す */
export const getAllPosts = (): Post[] =>
  fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map(readPost)
    .filter((p) => !p.draft)
    .sort(
      (a, b) =>
        b.publishedAt.localeCompare(a.publishedAt) ||
        a.slug.localeCompare(b.slug),
    );

export const getPost = (slug: string) =>
  getAllPosts().find((p) => p.slug === slug);

export const getPostsByCategory = (slug: string) =>
  getAllPosts().filter((p) => p.category.slug === slug);

/** 本文などを除き、カード表示に必要な項目だけにする */
export const toMeta = (post: Post): PostMeta => ({
  slug: post.slug,
  title: post.title,
  description: post.description,
  publishedAt: post.publishedAt,
  updatedAt: post.updatedAt,
  category: post.category,
  image: post.image,
});

/** 同じカテゴリの記事を優先し、足りなければ新しい記事で補う */
export const getRelatedPosts = (post: Post, limit = 3) => {
  const others = getAllPosts().filter((p) => p.slug !== post.slug);
  const same = others.filter((p) => p.category.slug === post.category.slug);
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, limit);
};

export const renderMarkdown = async (content: string) =>
  String(
    await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      .use(rehypeSlug)
      .use(rehypeStringify)
      .process(content),
  );

/** h2/h3 から目次を作る。id は rehype-slug と同じ規則で付ける */
export const extractToc = (content: string): TocItem[] => {
  const slugger = new GithubSlugger();
  const toc: TocItem[] = [];
  for (const line of content.replace(/```[\s\S]*?```/g, '').split(/\r?\n/)) {
    const match = /^(#{2,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const text = match[2]
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*`]/g, '');
    const id = slugger.slug(text);
    const level = match[1].length;
    if (level === 2 || level === 3) toc.push({ id, text, level });
  }
  return toc;
};
