/** ブログのカテゴリ。記事の frontmatter の category には slug を書く */
export const BLOG_CATEGORIES = [
  {
    slug: 'uwaki',
    name: '浮気・不倫調査',
    description: '浮気や不倫の不安を感じたときに知っておきたいこと。',
  },
  {
    slug: 'knowledge',
    name: '探偵の基礎知識',
    description: '探偵への相談の流れや料金、依頼前に確認したいこと。',
  },
  {
    slug: 'company',
    name: '企業調査',
    description: '企業からのご相談や調査に関する情報。',
  },
  {
    slug: 'news',
    name: 'お知らせ',
    description: '探偵事務所 Lupin からのお知らせ。',
  },
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
