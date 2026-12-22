/** 事業者情報。住所や電話などの変更はここだけ直せば全ページに反映される */
export const COMPANY = {
  name: '探偵事務所 Lupin',
  postalCode: '815-0033',
  region: '福岡県',
  locality: '福岡市南区',
  street: '大橋2-10-22',
  line: 'https://line.me/R/ti/p/@457ooatw',
} as const;

export const COMPANY_ADDRESS = `${COMPANY.region}${COMPANY.locality}${COMPANY.street}`;

/**
 * 本番サイトのURL（例: https://example.com 、末尾の / なし）。
 * 空の間は canonical・サイトマップ・RSS に誤ったURLを出さないよう、それらの出力を省く。
 */
const PRODUCTION_URL = 'https://www.lupin813.com';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || PRODUCTION_URL
).replace(/\/+$/, '');

/** next.config の trailingSlash に合わせ、ページのパスは / で終える */
export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;
