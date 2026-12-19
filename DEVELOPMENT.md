# 開発と検証

[インストール手順](README.md#インストール)に従って Docker イメージを用意します。リポジトリのルートで `claude --plugin-dir .` を実行すると、ローカルの変更を試せます。

## 実装を調べる

- [制作手順](skills/slide-authoring/SKILL.md)と[レビュー手順](skills/slide-review/SKILL.md)に、各担当の作業と完了条件を記載しています。
- [レンダラー](mcp-server/README.md)に、描画ツールと出力の仕様があります。変更後は Docker イメージを再ビルドします。
- [評価手順](evals/README.md)に、サンプルを使った品質比較の方法があります。

## テスト

リポジトリのルートから実行します。

```sh
claude plugin validate .
node --test scripts/tests/*.test.mjs evals/scripts/eval-harness.test.mjs
cd mcp-server
npm ci
npm test
```

テーマ、図解部品、見本を変更したら、リポジトリのルートから Bash で描画を検証します。

```sh
bash scripts/check-gallery.sh
```
