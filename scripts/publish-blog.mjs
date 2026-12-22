/**
 * 公開された記事が本番に出たことを確認し、検索エンジンに知らせる。
 * GitHub Actions（.github/workflows/blog-publish.yml）から実行する。
 *
 *   node scripts/publish-blog.mjs <比較元のコミット> [比較先のコミット]
 *
 * 1. 追加・更新された記事が本番とサイトマップに出るまで待つ（最大15分）
 * 2. IndexNow で Bing などに通知する
 * 3. Google Search Console にサイトマップを送信する（認証情報がなければ飛ばす）
 *
 * DRY_RUN=1 を付けると、確認だけして通知・送信はしない。
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const SITE_URL = 'https://www.lupin813.com'; // app/lib/site.ts と同じ値
const SITEMAP_URL = `${SITE_URL}/sitemap.xml`;
const KEY_URL = `${SITE_URL}/indexnow-key.txt`;
const TIMEOUT_MS = Number(process.env.PUBLISH_TIMEOUT_MS ?? 15 * 60 * 1000);
const INTERVAL_MS = 20 * 1000;

const log = (message) => console.log(`[publish-blog] ${message}`);
const fail = (message) => {
  console.error(`[publish-blog] ${message}`);
  process.exit(1);
};

const [base, head = 'HEAD'] = process.argv.slice(2);
if (!base) fail('比較元のコミットを指定してください');

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const toDate = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v);

const posts = git(
  'diff', '--name-only', '--no-renames', '--diff-filter=AM',
  base, head, '--', ':(top)content/blog/*.md',
)
  .split('\n')
  .filter(Boolean)
  .map((file) => {
    const { data } = matter(git('show', `${head}:${file}`));
    return {
      url: `${SITE_URL}/blog/${path.basename(file, '.md')}/`,
      updatedAt: toDate(data.updatedAt ?? data.publishedAt),
      draft: data.draft === true,
    };
  })
  .filter((p) => !p.draft);

if (posts.length === 0) {
  log('公開された記事の変更はありません');
  process.exit(0);
}
log(`対象の記事:\n${posts.map((p) => `  ${p.url}`).join('\n')}`);

/** 取得できなければ空文字を返す（反映待ちとして扱う） */
const getText = async (url) => {
  try {
    const res = await fetch(url, {
      headers: { 'cache-control': 'no-cache' },
      signal: AbortSignal.timeout(20_000),
    });
    return res.ok ? await res.text() : '';
  } catch {
    return '';
  }
};

const key = fs.readFileSync(
  new URL('../public/indexnow-key.txt', import.meta.url),
  'utf8',
).trim();

/** まだ本番に出ていないものを返す */
const findPending = async () => {
  const [sitemap, servedKey, ...pages] = await Promise.all(
    [SITEMAP_URL, KEY_URL, ...posts.map((p) => p.url)].map(getText),
  );
  const pending = posts
    .filter(
      (p, i) =>
        !pages[i].includes(`"dateModified":"${p.updatedAt}"`) ||
        !sitemap.includes(`<loc>${p.url}</loc>`),
    )
    .map((p) => p.url);
  if (servedKey.trim() !== key) pending.push(KEY_URL);
  return pending;
};

const deadline = Date.now() + TIMEOUT_MS;
for (;;) {
  const pending = await findPending();
  if (pending.length === 0) break;
  const list = pending.map((url) => `  ${url}`).join('\n');
  if (Date.now() + INTERVAL_MS > deadline) {
    fail(
      `本番に反映されませんでした。Cloudflare のデプロイ結果を確認してください:\n${list}`,
    );
  }
  log(`反映待ち:\n${list}`);
  await new Promise((resolve) => setTimeout(resolve, INTERVAL_MS));
}
log('本番への反映を確認しました');

if (process.env.DRY_RUN === '1') {
  log('DRY_RUN のため、通知と送信はしません');
  process.exit(0);
}

// 片方が失敗しても、もう片方は必ず試す
const errors = [];
const send = async (name, url, init) => {
  try {
    const res = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    log(`${name}: 送信しました（${res.status}）`);
  } catch (error) {
    errors.push(`${name}: ${error.message}`);
  }
};

await send('IndexNow', 'https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(SITE_URL).host,
    key,
    keyLocation: KEY_URL,
    urlList: [...posts.map((p) => p.url), `${SITE_URL}/blog/`],
  }),
});

const { GSC_ACCESS_TOKEN: token, GSC_SITE_URL: property } = process.env;
if (token && property) {
  await send(
    'Search Console',
    `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/sitemaps/${encodeURIComponent(SITEMAP_URL)}`,
    { method: 'PUT', headers: { authorization: `Bearer ${token}` } },
  );
} else {
  log('Search Console: 設定がまだのため飛ばしました（docs/search-console.md）');
}

if (errors.length > 0) fail(`送信に失敗しました:\n${errors.join('\n')}`);
