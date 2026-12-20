# 開発と検証

[インストール手順](README.md#インストール)に従って Docker イメージを用意します。リポジトリのルートで `claude --plugin-dir .` を実行すると、ローカルの変更を試せます。

## 実装を調べる

- [制作手順](skills/slide-authoring/SKILL.md)と[レビュー手順](skills/slide-review/SKILL.md)に、各担当の作業と完了条件を記載しています。
- [レンダラー](renderer/README.md)に、描画ツールと出力の仕様があります。変更後は Docker イメージを再ビルドします。
- [評価手順](evals/README.md)に、サンプルを使った品質比較の方法があります。

## テスト

リポジトリのルートから実行します。

```sh
claude plugin validate .
node --test scripts/tests/*.test.mjs evals/scripts/eval-harness.test.mjs
cd renderer
npm ci
npm test
```

テーマ、図解部品、見本を変更したら、リポジトリのルートから Bash で描画を検証します。

```sh
bash scripts/check-gallery.sh
```

Docker イメージをビルド後、環境変数 MARP_DOCKER_TEST=1 を設定して上記の Node テストを実行すると、テンプレート適用・引き継ぎ・描画・完了判定まで検証します。独立レビュー結果にはテストデータを使用します。

## レンダラーの依存関係

renderer ディレクトリで本番用と開発用を含む全依存の両方を確認します。

~~~sh
npm audit --omit=dev
npm audit --include=dev
~~~

2026年12月20日の更新では Puppeteer Core を 24.43.1、Sharp を 0.35.6 に更新し、互換範囲で間接依存を更新しました。両監査で高10件、低2件が残っています。件数には同じ依存関係から派生した警告も含まれます。

- Marp CLI が要求する Puppeteer Core 24 系の配下に、ブラウザー取得用の extract-zip、プロキシ関連の basic-ftp、Chromium BiDi 関連の zod が含まれます。描画にはイメージ内の Chromium を指定し、実行時のネットワークを無効にしています。
- Marp Core 4 系は数式描画に KaTeX を使います。入力原稿による影響の有無は未確認です。
- npm が提示した Marp CLI 0.12.1 へのダウングレード、Marp Core 5 系、Puppeteer Core 26 系への変更は適用していません。次回更新時は Marp CLI の依存範囲と Node の要件を確認し、Docker ビルドと見本デッキの検査を再実行してください。
