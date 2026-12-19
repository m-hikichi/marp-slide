# marp-slide

依頼と元資料から、文章を図解（カード・手順・比較・状態の札）へ置き換えたMarp資料を、エージェントチームが追加の指示なしで作り切るClaude Code pluginです。構成担当と原稿担当が作り、全ページ2倍PNG、machine QA、独立したaudience/content/visual reviewにpassするまで直します。到達点の見本は[pattern-gallery.md](skills/slide-authoring/design/pattern-gallery.md)、基準は[slide-patterns.md](skills/slide-authoring/guidelines/slide-patterns.md)です。

## インストール

Docker を起動し、次のコマンドでレンダリング用のイメージを作成します。

```bash
git clone https://github.com/m-hikichi/marp-slide.git
cd marp-slide
docker build -t marp-mcp-server ./mcp-server
```

資料を作成するフォルダで最新版の Claude Code を開き、次を実行します。

```text
/plugin install m-hikichi/marp-slide
```

インストール後に Claude Code を再起動してください。ローカルで試す場合は、クローンしたリポジトリの直下で `claude --plugin-dir .` を実行できます。

Node.js 20 以降があればホスト上で CLI を実行します。ない場合は Docker イメージ内の Node.js を使います。

Claude Codeで呼び出します。

```text
/marp-slide:create
```

## 全体構成

制作の流れは **依頼の記録 → 構成 → 構図の決定 → 原稿 → 独立レビューと改善 → 納品** です。既定では途中でユーザーに確認しません（`approval_mode: autonomous`）。実行順序の正本は[SKILL.md](skills/slide-authoring/SKILL.md)です。以下のWorkflowは各段階の内訳です。

| 場所 | 責務 |
| --- | --- |
| skills/slide-authoring/SKILL.md | 制作の進行と各基準への入口 |
| skills/slide-authoring/guidelines/ | 論理・素材・表現・可読性・品質の基準 |
| skills/slide-authoring/templates/ | 要求・計画・レビュー記録の雛形 |
| skills/slide-authoring/design/ | テーマ、図解部品（components.css）、アイコン、見本デッキ |
| skills/slide-review/ | 独立レビューの進行・統合・再検証 |
| commands/create.md | ユーザー向けの制作開始コマンド |
| agents/ | 制作（story-architect、slide-designer）と、初見・内容・視覚の独立レビュー |
| mcp-server/src/ | 固定環境での描画と機械測定 |
| scripts/marp-slide.mjs → scripts/lib/core.mjs | 状態管理、入力・レビュー検証、完了判定 |
| schemas/ | 計画・素材・描画・レビュー・状態の形式契約 |
| hooks/ | ライフサイクルの自動チェック |
| evals/ | 品質比較（fixture 5件とblind A/B） |

検証で問題があれば制作へ戻ります。変更後は再レンダーし、新しい初見担当を含む三系統レビューを取り直します。独立した証跡をreview.jsonへ統合し、CLIが現行入力との一致と完了条件を検証します。

## Workflow

1. 進行役が依頼を`request.yaml`へ記録（読み取れない項目は既定値）
2. story-architectが、要点 → 目次 → 本編 → 相談 → 付録の骨組みと、ページごとの結論・図解パターン・部品の中身を決める
3. slide-designerが要点ページを3構図でレンダーし、進行役が選ぶ
4. slide-designerが図解部品でMarpへ組み、2倍PNG・contact sheet・machine QAを見て直す
5. 初見audience reviewerの記録後、独立content reviewerとvisual reviewer（「読まなくても形でわかるか」を含む）
6. 指摘を担当へ戻して修正・再レンダーし、rubric v4 passでfinalize

新規案件の作業領域はcross-platform CLIで作ります。

```powershell
& "$env:CLAUDE_PLUGIN_ROOT/scripts/run-cli.ps1" init --root .
```

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/run-cli.sh" init --root .
```

## Renderer tools

```text
marp_render_deck({
  source: "slides/presentation.md",
  theme: "slides/theme.css",
  formats: ["pdf", "png"],
  output_dir: ".slide-work",
  image_scale: 2
})
```

- `marp_render_deck`: PDF/PNG/HTML/PPTX、notes、render manifest、machine QAを同じ固定環境で生成
- `marp_render_chart`: Vega-Lite specとCSV/JSONから静的SVGを生成
- `marp_export`: 既存呼び出し向けの互換wrapper

通常PPTXはレンダリング画像を格納するため、object単位で編集できません。editable PPTXは標準対象外です。

## Artifacts

```text
.slide-work/
├── request.yaml
├── storyboard.md
├── deck-plan.json
├── asset-manifest.json
├── render-manifest.json
├── machine-qa.json
├── audience-review.json
├── content-review.json
├── visual-review.json
├── review.json
├── run-state.json
├── contact-sheet.png
├── presentation.pdf
├── presentation-notes.txt
└── rendered-pages/page-001.png ...
slides/
├── presentation.md
├── theme.css
└── assets/
```

`review.json`はrubric v4で、source、request、theme、asset manifest、参照／登録された全ローカルassetを含むartifact fingerprintへ結び付きます。いずれかを変更すると古いpassは失効します。renderer条件はfingerprintとは別にrender manifestへ固定versionとして記録します。finalizeにはrender 2以降と、現iterationに対応する具体的な改善記録が必要です。

`run-state.json`は`active / needs_user / blocked / complete`を取り、確認待ちや外部阻害でも`completed: false`を維持します。`complete`は`finalize`だけが設定し、完了後のstateは変更できません。

notesファイルは全deckで生成します。`read-ahead`は空のnotes artifactを許容し、`live / hybrid`は実内容を持つMarpit presenter notesがlint必須です。

## Theme and examples

テーマは design/neutral.css と design/components.css をこの順に連結して slides/theme.css にします。色とフォントは neutral.css の変数で変更できます。

見本は `design/pattern-gallery.md`（全パターン）と `design/diagrams/`（手描きのSVG 3枚）です。frontmatterのHTML実行許可、CSS幅の疑似bar chart、runtime JavaScriptは使用しません。

## Constraints

- 確認できない数値は仮説または要確認として表示
- 外部素材はURL、license、取得日をmanifestへ記録
- AI画像は背景・概念illustrationに限定し、文章・数値・chartを描かせない
- 全ページPNGを実際に開いたvisual reviewなしでpassにしない
- geometry checkが`not_run`のmachine QAはpassとして扱わない
- workspaceの任意Marp config、workspace外のCSS/SVG参照、runtime JavaScriptを読み込まない

## Evaluation

`evals/` に、CSV付き経営提案、長い日本語見出しのread-ahead、SRE研修、研究不確実性、ブランド素材の5 fixtureがあります。v0.8 snapshotとのblind A/Bで、5件中4件以上の総合選好と、根拠忠実性・export成功率の非後退を受入条件にします。再現可能なworkspace作成、匿名化、受入集計、gold deck regressionのコマンドは[`evals/README.md`](evals/README.md)に集約しています。

## v1.1の品質契約

文献と原則・適用条件・良否例を対応させた[制作指針](skills/slide-authoring/guidelines/evidence-based-design.md)と[可読性基準](skills/slide-authoring/guidelines/readability.md)を追加。初見のaudience reviewer → content reviewerの照合と、独立visual reviewerの三系統で確認します。用途別文字サイズ、SVGの掲載時サイズ、コントラスト未測定箇所の明示と手動解決を検証します。

deck-plan schemaはv2、review rubricはv4です。既存planへ用語・説明時間・前提・理解確認の問いを追加し、旧レビューは再レンダー後に取り直してください。`.slide-work/audience-review.json`も納品証跡へ残します。renderer変更を適用するにはSetupのDockerイメージを再ビルドします。gold baselineは修正後の24枚を実画像で確認して更新済みです。以後も実画像を審査してから更新し、未審査のhashを承認済みとして登録しません。

## 構成変更

ユーザー向け入口は`commands/create.md`（`/marp-slide:create`）です。旧`main`は制作の`slide-authoring`とレビュー進行の`slide-review`へ分離しました。

`slide-authoring/guidelines`は判断基準、`templates`は記録の雛形、`design`はテーマCSS・図解部品・見本（`pattern-gallery.md`、`diagrams/`）です。案件固有CSSは`slides/theme.css`に置きます。対象資材の改行は.gitattributesでLFに固定します。

## ファイル整理

旧互換ラッパーの`deck-lint.sh`・`review-gate.sh`・`test.sh`は廃止しました。lint・review・finalizeは`run-cli.sh`または`run-cli.ps1`から実行します。Stop hookは従来どおりNode CLIを直接呼びます。

`run-state.json`はCLIが、`render-manifest.json`はrendererが生成するため、手動作成用の雛形は置きません。templatesには要求・構成・ページ計画・素材台帳・統合レビューの記入用雛形を残します。

開発時の回帰テストは次の2系統を実行します。

```sh
node --test scripts/tests/*.test.mjs evals/scripts/eval-harness.test.mjs
cd mcp-server
npm test
```

CSS・テーマ・見本・絵を直したら、見本デッキを固定レンダラーで描いて機械検査を確かめます（Dockerが要ります）。

```sh
scripts/check-gallery.sh  # 中立の配色
```

Nodeがない環境では、固定Dockerイメージ内のNodeから同じテストを実行できます。evalsのJSON・fixtureは品質検証のために保持します。
