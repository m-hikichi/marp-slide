# Hybrid asset pipeline

すべての視覚素材を再現可能・監査可能にする。素材は `slides/assets/`、由来は `asset-manifest.json` に残す。

## 優先順位

1. ユーザー提供のロゴ、写真、画面キャプチャ
2. 元データから生成するチャート、表、構造図
3. URL、作者、ライセンスを確認し、workspaceへ取得したWeb素材
4. 背景、概念イラスト、雰囲気表現に限るAI生成画像

前段で不足を隠すために、後段の生成画像を使わない。実在人物・製品・画面を表すときはユーザー素材または検証可能な素材を優先する。

## `image_policy` の解釈

- `hybrid`: 上記の優先順位をすべて利用できる既定値
- `provided-only`: ユーザー提供素材と、その提供データから決定的に生成するchart／diagramだけを使う
- `local-only`: workspace内の既存素材と決定的な派生物だけを使い、Web取得とAI画像生成を行わない
- `generated-concepts`: 概念visualが必要な場合だけAI生成を許可し、事実・人物・製品・画面の代用品にはしない

方針が素材不足と衝突したら、別方針へ黙って切り替えず`needs_user`にする。

## Data chart

1. CSV/JSONを原本として保存する。
2. 聞き手に比較させる対象と結論を1文で定義する。
3. Vega-Lite specを保存し、`marp_render_chart`で静的SVGへレンダーする。
4. 軸、単位、期間、母数、欠損処理、出典を表示する。
5. 強調系列以外を抑え、結論注釈を図の近くへ置く。
6. spec、入力データ、SVGのhashをmanifestへ記録する。

```text
marp_render_chart({
  spec: "slides/assets/volume.vl.json",
  data: "slides/assets/volume.csv",
  output: "slides/assets/volume.svg"
})
```

CSSの`width: 54%`やUnicode文字でデータバーを描かない。異なる単位を同じ長さで比較しない。0を省略する軸や対数軸は理由を明示する。

## Diagram

しくみ・やり取り・構成の図は、原稿担当がSVGを手で書く。書き方は[svg-diagrams.md](svg-diagrams.md)。外部JavaScriptへ依存しない。

## Photo / screenshot / illustration

- photo: 何を証拠または文脈として見せるかを決めてから選ぶ
- screenshot: 必要箇所へcropし、番号や注釈を静的に追加する
- illustration: 直接撮影できない概念、未来像、抽象的関係に限定する
- AI生成: 文章、ブランドロゴ、数値、チャートを生成させない。生成promptとtool情報を記録する

外部素材は事前にworkspaceへ保存し、取得元URL、作者、ライセンス、取得日、改変を記録する。レンダー時にnetworkへ取りに行かない。ライセンス不明素材を最終成果物へ含めない。

## Alt text

意味のある画像では、聞き手が視覚なしでも同じ要点を得られるaltを書く。

- 悪い: `棒グラフ`
- 良い: `問い合わせ上位3分類が全件数の72%を占め、配送確認が最大`

装飾画像は空altにし、manifestで`decorative: true`を明示する。

## Manifest minimum

各assetに `id`, `path`, `pages`, `type`, `source {kind, path, url}`, `license`, `alt`, `decorative`, `crop`, `generator`, `sha256` を持たせる。1つのassetを複数ページで使う場合は`pages`へ全ページ番号を入れる。

図表ラベルは最終掲載寸法で用途別基準を満たすよう作る。直接ラベルを優先し、不要な枠・目盛線・小数桁を整理する。複雑な説明は同じ位置・色を保った全体→部分→統合の静的ページへ分ける。詳しい適用条件は[evidence-based-design.md](evidence-based-design.md)を参照する。

## 図表でつまずきやすい点

- CSVは型が自動で決まる。`2026-01` のような値は日付になるので、月の名前で並べたいときは spec の `data.format.parse` でその列を `string` にする。
- 凡例は日本語の幅を見積もれず重なる。凡例を消し、棒や線に直接ラベルを付けるか、図の上にHTMLの `small.chip`（`ok` / `warn`）で色の意味を書く。色は部品と同じ意味（緑=良い、橙=注意、無印=青）にそろえる。
- データは spec の `data.url` に書かず、`marp_render_chart` の `data` に渡す。横持ちのCSVは `fold` で縦にする。
- 日本語の軸ラベルは先頭が切れやすい。`axis.labelLimit` を大きくし、`padding.left` を足す。
- 図表は掲載する幅（最大 1180px）で作り、`w:` で縮めない（縮めると字が下限を割る）。
- 計算した値を図に載せるための派生CSVは `slides/assets/` に置き、manifestの `source.path` にする。元データの場所は付録の出典に書く。
- manifestには、図表を `type: chart`、`source.kind: data`（`path` は元データ）、`generator` は `{"kind": "vega-lite", "spec_path": "slides/assets/….vl.json", "model": null, "prompt_sha256": null}` の形で登録する（4つとも必要。欠けるとレビューの準備で初めて落ちる）（文字列にしない。Mermaidは `kind: mermaid`）。
