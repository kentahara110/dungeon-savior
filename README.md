# ダンジョンセイバー攻略データベース

ゲームボーイカラー「ダンジョンセイバー」の攻略サイトです。Next.js 製で、Node.js 20.9 以上で動きます。

## 使い方

```bash
npm install
npm run dev      # http://localhost:3000 で確認
npm run build    # 本番用に書き出し（npm start で起動）
```

## 公開URLの設定

サイトの名前とURLは `src/lib/site.ts` で決めています。

- Vercel では、本番のドメインが自動で使われます。
- 独自ドメインを使うときは、環境変数 `NEXT_PUBLIC_SITE_URL` に `https://example.com` の形で設定します。
- Google Search Console の所有権の確認には、環境変数 `GOOGLE_SITE_VERIFICATION` を使えます。

## 構成

- `src/app`：ページ（`units`、`items`、`skills`、`spells`、`maps`、`guide`）、`sitemap.ts`、`robots.ts`
- `src/app/globals.css`：デザイン。色は先頭の `:root` にまとめています。
- `src/lib/updates.ts`：トップページの更新履歴
- `src/components`：検索欄、絞り込み、マップ、アイコンなどの部品
- `data/generated`：サイトのデータ
