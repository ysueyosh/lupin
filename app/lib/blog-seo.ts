import type { Metadata } from 'next';
import type { Post } from './blog';
import { absoluteUrl, COMPANY, SITE_URL } from './site';

export const BLOG_TITLE = 'ブログ';
export const BLOG_DESCRIPTION =
  '浮気調査や探偵への相談について、福岡の探偵事務所 Lupin がわかりやすくお伝えします。';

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
    title: `${title} | ${COMPANY.name}`,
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

const organization = {
  '@type': 'Organization',
  name: COMPANY.name,
  url: absoluteUrl('/'),
  address: {
    '@type': 'PostalAddress',
    postalCode: COMPANY.postalCode,
    addressRegion: COMPANY.region,
    addressLocality: COMPANY.locality,
    streetAddress: COMPANY.street,
    addressCountry: 'JP',
  },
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

export const faqJsonLd = (post: Post) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: post.faq.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
