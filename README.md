# Japan Body Atlas — 日本人体格アトラス

Vite + React + TypeScript + SVGで作る、学校保健統計の教育用ビジュアライゼーションです。

## 開発

```bash
npm install
npm run dev
npm run build
```

`src/engine/body` は統計値から再現可能なランドマークとSVGベジェパスを生成します。アプリ内の輪郭は人体画像・3Dモデルを使用していません。

## データ

統計の正式な差し替え先は `public/data/` です。出典メタデータは `public/data/metadata.json` にあります。公開時は `src/data/statistics.ts` の仮リポジトリを、公式Excel/CSVを変換した `body-statistics-YYYY.json` のローダーへ差し替えてください。UIでは平均身長・平均体重から算出する値を「参考BMI」と表示します。
