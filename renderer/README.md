# Marp Slide Renderer

Marp 4.4.0 と Vega-Lite を使う CLI です。リポジトリのルートから次のコマンドでビルドします。

```sh
docker build -t marp-slide-renderer ./renderer
```

ビルド時に TypeScript を `noCheck` で変換し、CLI の引数、SVG 生成、パス検証、描画の品質検査をテストします。Node イメージはダイジェスト、Chromium と Noto CJK はパッケージのバージョン、追加フォントはコミットと SHA-256 で固定しています。

以下の例は資料の作業フォルダで実行します。`PLUGIN_ROOT` にはプラグインの絶対パスを設定してください。ランチャーはネットワークを無効にし、作業フォルダをコンテナの `/workspace` にマウントします。実行結果は標準出力に JSON で返します。機械検査で不合格になった場合は標準エラーに失敗項目を出し、終了コード 1 で停止します。前回の成果物は更新しません。

## スライドの描画

```bash
bash "$PLUGIN_ROOT/scripts/run-cli.sh" render pdf png
```

```powershell
& "$env:PLUGIN_ROOT/scripts/run-cli.ps1" render pdf png
```

`slides/presentation.md` と `slides/theme.css` を読み込みます。形式は `pdf`、`png`、`html`、`pptx` から重複なく指定し、省略すると PDF と PNG を生成します。レビュー用の2倍 PNG は常に生成します。PPTX は画像ベースです。

標準成果物:

- `.slide-work/presentation.pdf`（PDF outlineあり、PDF notes注釈なし）
- `.slide-work/rendered-pages/page-001.png` …
- `.slide-work/contact-sheet.png`
- `.slide-work/presentation-notes.txt`
- `.slide-work/render-manifest.json`
- `.slide-work/machine-qa.json`

`presentation-notes.txt`は常に生成します。`read-ahead`でspeaker noteがない場合は空ファイルを正当な成果物として保持し、`live / hybrid`ではlifecycle lintが実presenter notesを必須にします。

`request.yaml` と `asset-manifest.json` は `.slide-work` に必要です。manifestはsource/request/theme/assetsの統合fingerprint、全成果物hash、PNG寸法、CLI/Core/Chromium/font情報を記録します。machine QAはページ数、asset、overflow/clipping、最小文字サイズ、contrast、画像alt、manifest整合性を記録します。

`html: true` と `headingDivider` は受け付けません。スライド境界にはliteral `---`、動的HTMLの代わりには静的SVGを使います。local assetはMarkdown画像、reference-style画像、CSS、`backgroundImage` directiveから再帰追跡し、remote/data URLとactive SVGを描画前に拒否します。

## 比較用の描画

原稿と出力先は作業フォルダ内の相対パスで指定します。本番のテーマを共用し、比較用の出力先に独立した履歴を保存します。

~~~bash
bash "$PLUGIN_ROOT/scripts/run-cli.sh" render png --source .slide-work/composition/options.md --output-dir .slide-work/composition
~~~

描画とテンプレート適用は作業フォルダの `.slide-work/.render.lock` を共用します。比較用の描画も同時実行できません。異常終了でロックが残った場合は、対象フォルダで実行中のコンテナがないことを確認してから空のロックディレクトリを取り除いてください。ファイルの入れ替え中に強制終了した場合は、出力先と同じ階層に残った .marp-backup-* を確認してください。

出力形式を減らした場合、前回の記録とハッシュが一致する不要な PDF・HTML・PPTX は出力先の .retired-* に移します。手動で編集したファイルや記録にないファイルは残します。共有時は最新の render-manifest.json に記載された成果物だけを選んでください。

## グラフの描画

```bash
bash "$PLUGIN_ROOT/scripts/run-cli.sh" chart slides/assets/volume.vl.json slides/assets/volume.csv slides/assets/volume.svg
```

`chart SPEC [DATA [OUTPUT]]` の順で作業フォルダからの相対パスを指定します。Vega-Lite の仕様と CSV・TSV・JSON を読み込み、静的 SVG を生成します。仕様内のローカル `data.url` も使用できます。外部 URL、リンク、画像マークは拒否します。
