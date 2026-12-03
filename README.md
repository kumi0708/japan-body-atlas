# Japan Body Atlas — 日本人体格アトラス

47都道府県・年齢・性別ごとの体格統計を、プロシージャルなSVG人体輪郭とグラフで読み解く教育用Webアプリです。

**Demo:** https://kumi0708.github.io/japan-body-atlas/

## コンセプト

Japan Body Atlasは、統計ダッシュボードとデジタル人体図鑑を組み合わせた軽量な可視化アプリです。

- 都道府県と全国平均の体格を比較
- 5歳から17歳までの年齢変化をスライダーで確認
- 女子・男子を切り替えて統計値を比較
- 平均身長・平均体重・参考BMIを表示
- SVGと数学的な計算だけで人体輪郭を生成
- PCとスマートフォンの両方に対応
- GitHub Pagesで静的ホスティング

## 画面の見方

初期表示は「新潟県・女子・5歳・全国平均との並列比較」です。

1. 都道府県セレクターで比較地域を選択します。
2. 「女子」「男子」で性別を切り替えます。
3. 「並列比較」「重ね合わせ」「単体表示」で人体輪郭を変更します。
4. 年齢スライダーまたは前後ボタンで5〜17歳を移動します。
5. 統計パネルで全国平均との差・指数・参考BMIを確認します。

人体輪郭は医学的な人体再現ではなく、統計の差を理解するための教育用イラストです。髪型は表示上の識別用で、性別や体格の統計的特徴を表すものではありません。

## 技術スタック

- Vite
- React
- TypeScript
- SVG / CSS
- D3.js（グラフ・地図拡張用）
- Vitest（テスト拡張用）
- GitHub Actions / GitHub Pages

人体描画にはThree.js、WebGL、3Dモデル、外部人体画像、生成AI APIを使用しません。

## ディレクトリ構成

```text
├── public/data/                 # 統計データと出典メタデータ
├── src/components/              # UIコンポーネント
├── src/data/                    # 統計リポジトリ
├── src/engine/body/             # ランドマーク・ベジェパス生成
├── src/styles/                  # レスポンシブUI
├── .github/workflows/deploy.yml # Pages自動デプロイ
├── package.json
└── vite.config.ts
```

## ローカル開発

Node.js 20以降を推奨します。

```bash
git clone https://github.com/kumi0708/japan-body-atlas.git
cd japan-body-atlas
npm install
npm run dev
```

開発サーバー起動後、表示されたURL（通常は `http://localhost:5173`）を開きます。

```bash
npm run dev       # 開発サーバー
npm run build     # 型チェックと本番ビルド
npm run preview   # 本番ビルドの確認
npm run test      # Vitestテスト
```

## 人体輪郭エンジン

`src/engine/body/bodyGenerator.ts` は、年齢・性別・平均身長・平均体重・参考BMI・全国平均を入力に、決定論的なSVGパスを生成します。

頭頂部、額、鼻先、口、顎、耳、首、肩、背中、衣服下端などのランドマークを計算し、3次ベジェ曲線で滑らかな輪郭に変換します。同じ入力値からは常に同じ結果が生成され、乱数は使用しません。

体重やBMIによる輪郭変形は限定的なイラスト表現です。平均値だけから個人の体型、脂肪分布、健康状態を推定するものではありません。

### 曲線生成の参考

肩・首・衣服の滑らかな接続には、指数関数、ガウス曲線、ロジスティック関数を組み合わせています。数式による輪郭生成の発想は、[Qiita「全国の一流インテグラーが創造したおっぱい関数をPythonで再現してみた」](https://qiita.com/k_eita/items/abf851d1b9c9a69a4faa)を参考にしています。

参照記事の題材となっている胸部形状は実装していません。本アプリの対象年齢と教育用途、および「胸部の詳細な身体的特徴を描画しない」という設計要件に従い、一般化した曲線関数を中立的な肩・衣服の輪郭だけに利用しています。

## データ仕様

```ts
interface BodyStatistics {
  year: number;
  prefectureCode: string;
  prefectureName: string;
  age: number;
  sex: "female" | "male";
  heightMeanCm: number | null;
  weightMeanKg: number | null;
  heightSdCm: number | null;
  weightSdKg: number | null;
  obesityRate: number | null;
  underweightRate: number | null;
  sampleCount: number | null;
}
```

参考BMIは次の式で算出します。

```text
参考BMI = 平均体重(kg) / (平均身長(cm) / 100)^2
```

個人別BMIの平均ではないため、UI上では必ず「参考BMI」と表記します。欠損値は補完せず `null` として扱います。

## 公的データの出典

主な出典は文部科学省「学校保健統計調査」です。

- [e-Stat 学校保健統計調査](https://www.e-stat.go.jp/stat-search/files?iroha=6&layout=dataset&toukei=00400002&tstat=000001011648)
- 出典・調査年度・取得日時: `public/data/metadata.json`

### データ更新時の手順

1. e-Statから公式ExcelまたはCSVを取得します。
2. 年度・都道府県コード・年齢・性別を正規化します。
3. 身長と体重の単位をcm / kgに統一します。
4. 欠損値を `null` に変換します。
5. データ検証を実行します。
6. `public/data/body-statistics-YYYY.json` として保存します。
7. `metadata.json` に公式URL、年度、取得日時、利用条件を記録します。

現在の画面はUIと描画エンジンのプロトタイプです。正式公開時は、`src/data/statistics.ts` のデータ生成部分を、公式統計ファイルを変換した静的JSONローダーに置き換えてください。都道府県値を乱数や仮の補正値で生成したまま、公式統計値として公開しないでください。

## GitHub Pagesへのデプロイ

`main`ブランチへpushすると、GitHub Actionsが自動的にビルドしてGitHub Pagesへデプロイします。

```bash
git add .
git commit -m "Update atlas"
git push origin main
```

ワークフローは `.github/workflows/deploy.yml` にあります。Viteの `base` はリポジトリ名に合わせて `/japan-body-atlas/` に設定されています。

## 注意事項

- 年齢別の値は各年齢層の平均値であり、同一人物を追跡した成長データではありません。
- 体格差を優劣、健康状態、能力の差として評価しないでください。
- 平均値から個人の体格や健康状態を推定することはできません。
- 統計値の利用条件は、各データ提供元の規約を確認してください。

## ライセンス

政府統計データの再利用時は、e-Statおよび各原典の利用規約・出典表示要件に従ってください。アプリケーションコードのライセンスは、リポジトリの利用形態に応じて設定してください。
