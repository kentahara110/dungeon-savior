# ダンジョンセイバー 攻略データベース

Next.js 製の情報サイトです。Node.js 20.9 以上で動きます。

## 使い方

```bash
npm install
npm run dev      # http://localhost:3000 で確認
npm run build    # 本番用に書き出し（npm start で起動）
```

## データの更新

ひとつ上のフォルダの md を直してから `npm run dev` か `npm run build` を実行すると、サイトに反映されます。データだけを作り直すときは `npm run data` です。

- 読み込みで食い違いが見つかると「確認してください」と表示されます。表の列名や見出しを変えると読めなくなることがあります。
- md が見つからない環境では、`data/generated` にある前回のデータを使います。別の場所の md を使うときは `CONTENT_DIR=/path/to/md npm run data` とします。
- 載せる解説ページは `scripts/build-data.mjs` の `GUIDES` で決めています。「ダンジョンセイバー改良案」は入れていません。
- `data/rom-drops.json` は ROM のドロップ表です。実際のドロップ率の計算に使います。

## 構成

- `src/app`：ページ（`units`、`items`、`skills`、`spells`、`maps`、`guide`）
- `src/app/globals.css`：デザイン。色は先頭の `:root` にまとめています。
- `src/components`：検索欄、絞り込み、マップなどの部品
