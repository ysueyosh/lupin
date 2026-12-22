import type { Metadata } from 'next';
import type { Faq, Post } from './blog';
import { absoluteUrl, COMPANY, SITE_URL } from './site';

export const BLOG_TITLE = 'ブログ';
export const BLOG_DESCRIPTION =
  '浮気調査や探偵への相談について、福岡の探偵事務所 Lupin がわかりやすくお伝えします。';

/** 固定ページの検索結果用タイトルと説明文（画面には表示されない） */
export const PAGES = {
  home: {
    path: '/',
    title: '福岡の探偵・浮気調査なら探偵事務所 Lupin | 無料相談24時間365日',
    description:
      '福岡市南区の探偵事務所 Lupin（ルパン）。浮気調査から企業調査まで、九州全域に対応します。相談とお見積もりは無料、24時間365日受付。元警察官も在籍し、秘密厳守でサポートします。',
  },
  strengths: {
    path: '/strengths/',
    title: '選ばれる理由・強み | 福岡の探偵事務所 Lupin',
    description:
      '福岡の探偵事務所 Lupin の強みをご紹介します。何度でも無料の相談、24時間365日対応、元警察官が在籍する調査体制、徹底した情報管理、調査後のアフターフォロー。',
  },
  recommendedFor: {
    path: '/recommended-for/',
    title: '浮気・不倫調査のご相談内容 | 福岡の探偵事務所 Lupin',
    description:
      'パートナーの帰りが遅い、スマホを見せてくれないなど、浮気の不安をお持ちの方へ。気持ちの整理、離婚や慰謝料に備えた証拠、関係の修復など、目的に合わせて福岡の探偵がご相談を承ります。',
  },
  flow: {
    path: '/flow/',
    title: '探偵への相談から報告までの調査の流れ | 福岡の探偵事務所 Lupin',
    description:
      '福岡の探偵事務所 Lupin の調査の流れをご説明します。無料相談、面談、契約、調査、報告の5つのステップで、初めての方にも丁寧にご案内します。',
  },
  plan: {
    path: '/plan/',
    title: '浮気調査・探偵の料金プラン | 福岡の探偵事務所 Lupin',
    description:
      '福岡の探偵事務所 Lupin の料金プラン。パック料金は5時間10万円〜、簡易調査は1週間1万円〜、通常調査は60分1万円〜。お見積もりは無料で、事前にわかりやすくご説明します。',
  },
  contact: {
    path: '/contact/',
    title: '無料相談・お問い合わせ | 福岡の探偵事務所 Lupin',
    description:
      '浮気調査や企業調査のご相談は、福岡の探偵事務所 Lupin へ。LINEまたはお問い合わせフォームから、24時間365日無料でご相談いただけます。',
  },
  privacyPolicy: {
    path: '/privacy-policy/',
    title: 'プライバシーポリシー | 探偵事務所 Lupin',
    description: '探偵事務所 Lupin の個人情報の取り扱いについて。',
  },
  commercialLaw: {
    path: '/commercial-law/',
    title: '特定商取引法に基づく表記 | 探偵事務所 Lupin',
    description: '探偵事務所 Lupin の特定商取引法に基づく表記です。',
  },
} as const;

export const postPath = (slug: string) => `/blog/${slug}/`;
export const categoryPath = (slug: string) => `/blog/category/${slug}/`;

export type Crumb = { name: string; href: string };

/** title・description・OGP・canonical をまとめて作る */
export const pageMetadata = ({
  title,
  description,
  path,
  post,
}: {
  title: string;
  description: string;
  path: string;
  post?: Post;
}): Metadata => {
  const images = post?.image ? [post.image] : undefined;
  return {
    title: title.includes('探偵事務所 Lupin')
      ? title
      : `${title} | ${COMPANY.name}`,
    description,
    alternates: SITE_URL ? { canonical: path } : undefined,
    openGraph: {
      siteName: COMPANY.name,
      locale: 'ja_JP',
      title,
      description,
      url: SITE_URL ? path : undefined,
      images,
      ...(post
        ? {
            type: 'article' as const,
            publishedTime: post.publishedAt,
            modifiedTime: post.updatedAt,
          }
        : { type: 'website' as const }),
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title,
      description,
      images,
    },
  };
};

export const breadcrumbJsonLd = (crumbs: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.name,
    item: absoluteUrl(c.href),
  })),
});

/** 事業者情報。画面に載せている内容だけを書く */
const organization = {
  '@type': 'LocalBusiness',
  '@id': absoluteUrl('/#business'),
  name: COMPANY.name,
  url: absoluteUrl('/'),
  image: absoluteUrl('/lupin_logo_white.png'),
  address: {
    '@type': 'PostalAddress',
    postalCode: COMPANY.postalCode,
    addressRegion: COMPANY.region,
    addressLocality: COMPANY.locality,
    streetAddress: COMPANY.street,
    addressCountry: 'JP',
  },
  areaServed: '九州',
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ],
    opens: '00:00',
    closes: '23:59',
  },
};

export const businessJsonLd = {
  '@context': 'https://schema.org',
  ...organization,
  description: PAGES.home.description,
};

/** 検索結果に表示されるサイト名 */
export const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: COMPANY.name,
  alternateName: 'Lupin',
  url: absoluteUrl('/'),
  inLanguage: 'ja',
  publisher: { '@id': absoluteUrl('/#business') },
};

export const postJsonLd = (post: Post) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: post.title,
  description: post.description,
  mainEntityOfPage: absoluteUrl(postPath(post.slug)),
  image: post.image && absoluteUrl(post.image),
  datePublished: post.publishedAt,
  dateModified: post.updatedAt,
  inLanguage: 'ja',
  articleSection: post.category.name,
  author: organization,
  publisher: organization,
});

export const faqJsonLd = (faq: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
