# marp-slide

元資料から、手順や比較を図解した Marp スライドを作る Claude Code プラグインです。読み手と目的を伝えると、構成の作成から各ページの読みやすさの確認まで進めます。完成した資料は PDF で共有でき、原稿は Markdown で編集できます。

## 作成例｜Spec Kit の使い方

仕様駆動開発を初めて学ぶ人向けの手順書から、3ページを抜粋しました。画像をクリックすると拡大できます。

[![チャットで直接実装を頼む場合と、仕様・計画・作業一覧を順に作る場合の比較](https://github.com/m-hikichi/marp-slide/releases/download/v1.3.0/spec-kit-002.png)](https://github.com/m-hikichi/marp-slide/releases/download/v1.3.0/spec-kit-002.png)

<details>
<summary>7つのコマンドと、仕様の書き方を見る</summary>

### コマンドごとの入力と成果物

[![constitution から implement までの7つのコマンドと、各段階で作るファイル](https://github.com/m-hikichi/marp-slide/releases/download/v1.3.0/spec-kit-008.png)](https://github.com/m-hikichi/marp-slide/releases/download/v1.3.0/spec-kit-008.png)

### ログイン機能を例にした仕様の書き方

[![specify に渡す依頼文、生成される spec.md の構成、曖昧な点を確認する流れ](https://github.com/m-hikichi/marp-slide/releases/download/v1.3.0/spec-kit-010.png)](https://github.com/m-hikichi/marp-slide/releases/download/v1.3.0/spec-kit-010.png)

</details>

## インストール

最新版の Claude Code、Git、Docker を用意してください。Docker はスライドの描画に使います。Node.js のインストールは不要です。

1. Docker を起動し、ターミナルで次のコマンドを実行します。

   ```bash
   git clone https://github.com/m-hikichi/marp-slide.git
   cd marp-slide
   docker build -t marp-mcp-server ./mcp-server
   ```

2. 元資料を置いた作業フォルダで Claude Code を開き、次を実行します。

   ```text
   /plugin install m-hikichi/marp-slide
   ```

3. Claude Code を再起動します。資料を作るときも Docker は起動したままにしてください。

## 使い方

`/marp-slide:create` に続けて、元資料のファイル名、読み手、資料の目的を書きます。

```text
/marp-slide:create 提案書.md をもとに、部長会議で導入案を選ぶための資料を作ってください。3案の費用と導入期間を表で比較し、最後に推奨案とその理由を示してください。
```

発表用なら持ち時間を、事前配布用なら読者が知りたいことを添えると、用途に合わせて説明の詳しさを調整できます。通常は途中の確認を挟まずに進むため、必ず載せたい内容や配色の指定も最初に伝えてください。

## 完成した資料

作業フォルダに次のファイルができます。

| 用途 | ファイル |
| --- | --- |
| PDF で共有する | `.slide-work/presentation.pdf` |
| ページごとの画像を使う | `.slide-work/rendered-pages/page-001.png` 以降 |
| 発表者ノートを読む | `.slide-work/presentation-notes.txt` |
| 原稿を編集する | `slides/presentation.md` |

`.slide-work` は隠しフォルダとして表示される場合があります。原稿を別の場所に移すときは、テーマと画像を含む `slides/` フォルダごとコピーしてください。

[開発者向けガイド](DEVELOPMENT.md)
