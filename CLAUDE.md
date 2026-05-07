# dilemma-test

INSTYLE GROUP 採用テスト「ジレンマ30」。トロッコ分岐をモチーフに、A/B 二択で30問を解いて働き方の傾向を可視化する Web アプリ。

## デプロイ設定（Claude Code 用）

このプロジェクトは ConoHa VPS にデプロイされる。本番反映は「本番にあげて」の指示で起動する（ワークスペース CLAUDE.md の「ConoHa 本番デプロイ」節を参照）。

| キー | 値 |
|---|---|
| CATEGORY | `app` |
| APP_NAME | `dilemma-test` |
| PORT | `3002` |
| 公開URL | `https://app.instyle.group/dilemma-test/` |
| HEALTHCHECK_PATH | `/dilemma-test/` |
| USE_DB | `false` |
| PM2名 | `app-dilemma-test` |
| サーバ側パス | `/var/www/app/dilemma-test/` |
| アプリ固有 env | `/var/www/_shared/apps/app-dilemma-test.env` |

## 共通アセット (favicon / logo / OGP)

`https://app.instyle.group/_shared/static/{favicon.png, logo.svg, ogp.jpg}` で配信。`app/layout.tsx` の metadata に絶対 URL で指定済み。詳細は `~/Workspace/docs/conoha-shared-assets.md`。

## デザインシステム

**Flat（instyle.group デザインシステム）に準拠**。

- カラー: `--color-bg`, `--color-surface`, `--color-text` ほか warm-neutral パレット
- A/B 配色: A = `--color-info` (#38537B) / B = `--color-warning` (#D4772C)
- フォント: Gen Interface JP / Gen Interface JP Display（CDN 経由）
- 角丸: クロソイド式（`corner-shape: superellipse(2.5)` を全要素適用）
- 区切り: ボーダーでなく背景色のコントラスト（`--color-surface` 系の段差）
- Tailwind は使わず、`app/globals.css` の CSS 変数で完結

詳細仕様: `~/Workspace/design-system/design.md`

## ローカル開発

```bash
pnpm install
pnpm dev
# http://localhost:3000/dilemma-test/ でアクセス（basePath 込み）
```

### 単独 HTML 版（ダブルクリックで動く）

`standalone/index.html` を直接ブラウザで開けばオフラインでも動作する。デザイン・挙動は Next.js 版と同期。

## 本番デプロイ

「本番にあげて」と Claude Code に指示すると、`gh workflow run deploy-prod.yml --ref main` で GitHub Actions が走り、ConoHa VPS にデプロイされる。

手動で起動する場合:
```bash
gh workflow run deploy-prod.yml --ref main
gh run watch
```

## 初回 ConoHa セットアップ手順（このアプリ用）

```bash
# 1. アプリディレクトリ
ssh conoha-deploy 'mkdir -p /var/www/app/dilemma-test/{releases,shared} \
  && touch /var/www/_shared/apps/app-dilemma-test.env \
  && chmod 600 /var/www/_shared/apps/app-dilemma-test.env'

# 2. Nginx location（exact + ^~ prefix の 2 段で trailing-slash 308 ループ回避）
ssh conoha-root 'cat > /etc/nginx/conf.d/proxy-apps/app/dilemma-test.conf <<"EOF"
location = /dilemma-test {
  include snippets/proxy-next.conf;
  proxy_pass http://127.0.0.1:3002;
}
location ^~ /dilemma-test/ {
  include snippets/proxy-next.conf;
  proxy_pass http://127.0.0.1:3002;
}
EOF
nginx -t && systemctl reload nginx'
```

## ロールバック

GitHub Actions 側のヘルスチェック失敗時は自動で前 release に戻る。手動で戻す場合:

```bash
ssh deploy@160.251.201.115
cd /var/www/app/dilemma-test/releases
ls -lt
ln -sfn <previous-sha> ../current.new && mv -T ../current.new ../current
pm2 reload app-dilemma-test --update-env
```

## デプロイ前提（初回のみ必要）

- ConoHa VPS 初期セットアップ（`~/Workspace/docs/conoha-setup.md`）
- DNS: `app.instyle.group` → `160.251.201.115`
- GitHub 組織 Secrets: `CONOHA_HOST` / `CONOHA_PORT` / `CONOHA_USER` / `CONOHA_SSH_KEY`
- リポジトリ Variables: `CATEGORY=app` / `APP_NAME=dilemma-test` / `HEALTHCHECK_PATH=/dilemma-test/` / `USE_DB=false`
