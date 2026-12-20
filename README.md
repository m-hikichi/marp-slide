# marp-slide

元資料から、手順や比較を図解した Marp スライドを作る Claude Code・Codex 用プラグインです。読み手と目的を伝えると、構成の作成から各ページの読みやすさの確認まで進めます。完成した資料は PDF で共有でき、原稿は Markdown で編集できます。

## 作成例｜Spec Kit の使い方

仕様駆動開発を初めて学ぶ人向けの手順書から、3ページを抜粋しました。画像をクリックすると拡大できます。

[![チャットで直接実装を頼む場合と、仕様・計画・作業一覧を順に作る場合の比較](https://github.com/user-attachments/assets/17268e1d-8b73-477c-841d-55e77f93fe35)](https://github.com/user-attachments/assets/17268e1d-8b73-477c-841d-55e77f93fe35)

<details>
<summary>7つのコマンドと、仕様の書き方を見る</summary>

### コマンドごとの入力と成果物

[![constitution から implement までの7つのコマンドと、各段階で作るファイル](https://github.com/user-attachments/assets/00732183-20aa-4b46-ba6f-e1370280938a)](https://github.com/user-attachments/assets/00732183-20aa-4b46-ba6f-e1370280938a)

### ログイン機能を例にした仕様の書き方

[![specify に渡す依頼文、生成される spec.md の構成、曖昧な点を確認する流れ](https://github.com/user-attachments/assets/f782ea58-930e-4efc-9032-a674f22d47f2)](https://github.com/user-attachments/assets/f782ea58-930e-4efc-9032-a674f22d47f2)

</details>

## インストール

最新版の Claude Code、Git、Docker を用意してください。Docker はスライドの描画に使います。Claude Code の資料作成時の終了チェックには Bash（Windows では Git Bash）を使います。

1. Docker を起動し、ターミナルで次のコマンドを実行します。旧版から更新する場合も、更新したリポジトリで新しいイメージをビルドしてください。

   ```bash
   git clone https://github.com/m-hikichi/marp-slide.git
   cd marp-slide
   docker build -t marp-slide-renderer ./renderer
   ```

2. 元資料を置いた作業フォルダで Claude Code を開き、次を実行します。

   ```text
   /plugin install m-hikichi/marp-slide
   ```

3. Claude Code を再起動します。資料を作るときも Docker は起動したままにしてください。

## 起動範囲と Codex での利用

Claude Code では `/marp-slide:create`、Codex では `$slide-authoring` を明示して開始します。独立レビューだけを依頼する場合は、それぞれ `/marp-slide:slide-review`、`$slide-review` を使います。Codex では上記の Docker イメージを用意し、ルートの `plugin.json` を含むプラグイン全体を導入してください。スキルのフォルダだけでは実行スクリプトや担当者の指示が不足します。独立レビューにはサブエージェントと画像の閲覧が必要です。

- プラグイン全体のフックと専用エージェントは登録しません。通常の会話で回答を終了しても、このプラグインから Docker やレビュー担当を起動しません。
- Claude Code では `/marp-slide:create` または `/marp-slide:slide-authoring` を起動した会話だけに Stop フックを登録します。フックが許可されている場合、同じセッションの `active` 状態だけが終了を止めます。納品後も会話を離れるまでは状態確認が残ります。レビュー単独の起動ではフックを登録しません。
- Codex では自動の終了フックを使いません。進行役が制作手順の中で `finalize` と `gate` を実行し、完了を確認してから納品します。
- `init` が環境変数 `CLAUDE_CODE_SESSION_ID` または `CODEX_THREAD_ID` を記録します。ID がない旧データや別セッションは終了を止めません。作業ファイルはフォルダごとに1組です。複数の資料を並行して作る場合はフォルダを分けてください。
- 納品時には `finalize` で検証します。完了後の再検証は作業フォルダから `node <プラグインのパス>/scripts/marp-slide.mjs gate` で実行できます。
- 描画は `scripts/run-cli.ps1` または `scripts/run-cli.sh` の `render pdf png` と `chart SPEC [DATA [OUTPUT]]` で実行します。詳しくは[レンダラーの使い方](renderer/README.md)を参照してください。

### 作業の引き継ぎ

別の会話から作成中の資料を引き継ぐ場合は、元の会話で作業を停止してから、新しい会話でランチャーの `resume` を実行します。作業内容と進行状態は保持され、以前の会話からの状態変更は拒否されます。確認待ちを解除する場合は `set-status --status active` を使います。

旧版から更新した後は、作成中の資料を新しいイメージで再描画して再レビューしてください。旧版の描画記録には作業 ID がないため、以前の改善履歴は新しい判定に使えません。

## 使い方

`/marp-slide:create` に続けて、元資料のファイル名、読み手、資料の目的を書きます。

```text
/marp-slide:create 提案書.md をもとに、部長会議で導入案を選ぶための資料を作ってください。3案の費用と導入期間を表で比較し、最後に推奨案とその理由を示してください。
```

発表用なら持ち時間を、事前配布用なら読者が知りたいことを添えると、用途に合わせて説明の詳しさを調整できます。通常は途中の確認を挟まずに進むため、必ず載せたい内容や配色の指定も最初に伝えてください。

## 個人用デザインテンプレート

プラグイン内の `skills/slide-authoring/workflow-templates/` は依頼内容・構成・レビューなどの記録用です。個人用のデザインはホームフォルダに保存してください。

ホームフォルダの `.marp-slide/templates/` に、デザイン名ごとのフォルダを作ります。Windows では `%USERPROFILE%\.marp-slide\templates\`、macOS・Linux では `~/.marp-slide/templates/` です。プラグインの再インストールは不要です。

```text
.marp-slide/templates/
├── 自社標準/
│   ├── theme.css
│   ├── logo.svg
│   └── design-guide.md
└── modern/
    └── theme.css
```

必要なのは `theme.css` だけです。例として、次の内容を `自社標準/theme.css` に保存すると、表紙と見出しが緑系になります。

```css
:root {
  --n-main: #006644;
  --n-dark: #005544;
  --n-soft: #E4F5EF;
  --n-signal: #00745A;
}
```

次のようにフォルダ名を指定します。

```text
/marp-slide:create 提案書.md をもとに、自社標準のテンプレートで資料を作ってください。
$slide-authoring 分析結果.csv をもとに、modern のデザインで資料を作ってください。
```

- 指定を省略すると標準テーマを使います。名前が見つからない場合は指定を確認します。フォルダ名は日本語・英数字・空白・ハイフンなどが使えます。
- 標準テーマと図解部品の後に個人用 CSS を追加し、作業先の `slides/theme.css` に保存します。Marp のテーマ名は `neutral` に統一します。フォントは描画イメージ内で使えるものを指定してください。`@import` と `url()` は使えません。
- 表紙にロゴを入れる場合は外部参照やスクリプトを含まない静的な `logo.svg` を置きます。ロゴは `slides/assets/` にコピーされます。`design-guide.md` には「表紙は左寄せ」「フッターには部門名を表示」など、原稿担当に伝えるデザイン方針を書けます。
- 選んだデザインは比較用の3案と本番の両方に適用し、従来と同じ品質検査を行います。作成済みの資料は個人用 CSS を変更しても自動更新されません。

テンプレート名、デザインガイド、ロゴの情報は作成時に .slide-work/template.json に保存します。再開後も同じ設定を使い、視覚担当が実際のページと照合します。旧テンプレートから自動配置した未使用ロゴは内容が変わっていない場合だけ .slide-work/retired/ へ退避します。作業フォルダ全体には過去の素材や内部記録が含まれるため、共有するのは必要な成果物だけにしてください。

## 完成した資料

完了後は再描画を禁止しています。修正時は新しい作業を開始してください。旧版のレビュー記録には作業 ID がないため、新しい形式での再レビューが必要です。HTML は原稿のフォルダを基準に画像を読み込みます。共有する場合は .slide-work/presentation.html と slides/ の相対位置を維持してください。

作業フォルダに次のファイルができます。

| 用途 | ファイル |
| --- | --- |
| PDF で共有する | `.slide-work/presentation.pdf` |
| ページごとの画像を使う | `.slide-work/rendered-pages/page-001.png` 以降 |
| 発表者ノートを読む | `.slide-work/presentation-notes.txt` |
| 原稿を編集する | `slides/presentation.md` |

`.slide-work` は隠しフォルダとして表示される場合があります。原稿を別の場所に移すときは、テーマと画像を含む `slides/` フォルダごとコピーしてください。

[開発者向けガイド](DEVELOPMENT.md)
