# サイトマップ自動送信の設定（最初の1回だけ）

記事を `main` に push すると、GitHub Actions が本番への反映を待ち、IndexNow（Bing など）と
Google Search Console に知らせる。Search Console への送信だけ、次の設定が必要。
設定が終わるまでは Search Console への送信だけが飛ばされ、記事の公開には影響しない。

## 1. Search Console

「ドメイン」で `lupin813.com` を登録し、サイトマップ `https://www.lupin813.com/sitemap.xml` を手で1回送る。

## 2. Google Cloud

`suekichi-system` プロジェクトに設定済みの API と連携プール（`github`）を使い、Lupin 専用のアカウントを作る。
ほかのサイトの Search Console に触れないよう、既存のサービスアカウントは使い回さない。
[Cloud Shell](https://shell.cloud.google.com/) を開き、次をまとめて貼り付ける。

```bash
gcloud config set project suekichi-system
gcloud iam service-accounts create lupin-search-console --display-name="Lupin Search Console"
gcloud iam workload-identity-pools providers create-oidc lupin \
  --location=global --workload-identity-pool=github \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
  --attribute-condition="assertion.repository=='ysueyosh/lupin' && assertion.ref=='refs/heads/main'"
sleep 10
gcloud iam service-accounts add-iam-policy-binding \
  lupin-search-console@suekichi-system.iam.gserviceaccount.com \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/45584124252/locations/global/workloadIdentityPools/github/attribute.repository/ysueyosh/lupin"
```

## 3. GitHub に登録する

`ysueyosh` でログインし、<https://github.com/ysueyosh/lupin/settings/variables/actions> の「New repository variable」で3つ登録する。

| 名前 | 値 |
|---|---|
| `GCP_WIF_PROVIDER` | `projects/45584124252/locations/global/workloadIdentityPools/github/providers/lupin` |
| `GCP_SERVICE_ACCOUNT` | `lupin-search-console@suekichi-system.iam.gserviceaccount.com` |
| `GSC_SITE_URL` | `https://www.lupin813.com/`（最後の `/` も必要） |

## 4. サービスアカウントを所有者にする

Search Console の「ユーザーを追加」は、新しいサービスアカウントだと「メールアドレスが見つかりません」となる
Google 側の不具合があるため、確認用の meta タグで登録する。

1. 手順2のプロジェクトで `gcloud services enable siteverification.googleapis.com` を実行する
2. 「Actions」→「Search Console 初期設定」を実行し、ログの「確認用の値」を `app/layout.tsx` の `verification.google` に入れて push する
3. 本番に反映されたら、もう一度実行する

`verification.google` を消すと所有者の確認が外れるので、消さない。

## 5. 確認する

リポジトリの「Actions」→「ブログ公開の通知」→「Run workflow」で実行し、ログに
「Search Console: 送信しました」と出れば完了。「公開された記事の変更はありません」と出たときは、
`base` に、記事を追加するより前のコミットを指定する。

## 自動化できないこと

「インデックス登録をリクエスト」は、通常の記事に使える公式の方法がない。急ぐ記事は Search Console の「URL 検査」から手で押す。
