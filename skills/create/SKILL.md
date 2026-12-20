---
name: create
model: opus
effort: xhigh
disable-model-invocation: true
description: 依頼と元資料から、図解中心のMarp資料をエージェントチームで作り切る。途中の指示は不要。
argument-hint: "[目的・対象読者・入力資料]"
hooks:
  Stop:
    - hooks:
        - type: command
          command: 'bash "${CLAUDE_PLUGIN_ROOT}/scripts/stop.sh"'
          timeout: 10
---

[制作手順](../slide-authoring/SKILL.md) の本文を直接読み、その手順で次の依頼を実行する。構成担当・原稿担当・独立レビュー担当へ仕事を渡し、確認待ち・作業不能時の手順を守り、独立レビューと最終検証に合格してから納品する。

ユーザーの依頼:
$ARGUMENTS