/**
 * Search Console の初期設定（最初の1回だけ）。GitHub Actions から実行する。
 * サービスアカウント自身を、確認用の meta タグでサイトの所有者として登録する。
 * 確認用タグが本番になければ、必要な値を表示して終わる。
 */
const { GSC_ACCESS_TOKEN: token, GSC_SITE_URL: site } = process.env;
if (!token || !site) throw new Error('GitHub の変数が設定されていません');

const call = async (method, url, body) => {
  const res = await fetch(url, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${text}`);
  return text ? JSON.parse(text) : {};
};

const API = 'https://www.googleapis.com';
const target = { type: 'SITE', identifier: site };

const { token: tag } = await call('POST', `${API}/siteVerification/v1/token`, {
  site: target,
  verificationMethod: 'META',
});
const code = /content="([^"]+)"/.exec(tag)?.[1] ?? tag;
console.log(`確認用の値: ${code}`);

if (!(await (await fetch(site)).text()).includes(code)) {
  console.log('まだ本番にありません。app/layout.tsx の verification に入れてください');
  process.exit(0);
}

await call(
  'POST',
  `${API}/siteVerification/v1/webResource?verificationMethod=META`,
  { site: target },
);
console.log('所有者として確認されました');
await call('PUT', `${API}/webmasters/v3/sites/${encodeURIComponent(site)}`);
console.log('Search Console にサイトを追加しました');
