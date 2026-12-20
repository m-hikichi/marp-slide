# 担当への委任

この手順は資料作成またはレビューを明示的に開始したときだけ使う。回答を終了するだけでレビューを始めない。

進行役はこのファイルの親ディレクトリ（skills）の一つ上をプラグインのルートとする。指示書の $CLAUDE_PLUGIN_ROOT と $env:CLAUDE_PLUGIN_ROOT は実際の絶対パスに置き換え、担当にも伝える。

担当名は役割を示す。必要になった担当の指示書だけを下記から読み、その本文と許可された入力を渡して、新規の汎用サブエージェントに委任する。Claude Code では general-purpose を使い、利用可能なら Opus と xhigh を選ぶ。Codex では親の会話履歴を継承させない。

- [story-architect](slide-authoring/references/roles/story-architect.md) が構成を決める。
- [slide-designer](slide-authoring/references/roles/slide-designer.md) が原稿とデザインを作る。
- [audience-reviewer](slide-authoring/references/roles/audience-reviewer.md) が最初に画像を読む。slide-review で指定した入力だけを渡し、目的や前回の指摘を見せない。
- [content-reviewer](slide-authoring/references/roles/content-reviewer.md) が初見記録の確定後に内容を検証する。
- [visual-reviewer](slide-authoring/references/roles/visual-reviewer.md) が全ページの見え方を検証する。

担当間でコンテキストを使い回さず、再レビューでも新しい担当を起動する。独立レビュー不能時は blocked とし、自己採点で代替しない。

作業状態の変更と描画は所有セッションで実行する。担当のセッション ID が異なる場合は進行役がコマンドを実行し、担当に結果と画像の場所を渡す。担当は resume で所有権を変更しない。
