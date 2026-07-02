---
marp: true
theme: default
size: 16:9
paginate: true
html: true
style: |
  /* ============================================================
     presentation-starter — 既定デザインリファレンス
     - 生成時はこの style ブロックを「丸ごと」転記する（削らない）
     - 色・フォント・サイズは必ず下のトークン（CSS 変数）を使う。
       本文側で新しい色コード・inline style・未定義クラスを
       作ってはいけない（reviewer G12 が fail にする）
     ============================================================ */

  /* ==== TOKENS ==================================================
     可視色は primary / accent + ニュートラルの 3〜4 色ルール。
     good / warn は表・比較の可否表現のみに最小限使う。 */
  :root {
    --c-primary:      #1B4965;
    --c-primary-dark: #12334A;
    --c-primary-soft: #E4EEF5;
    --c-accent:       #E9A13B;
    --c-accent-deep:  #B4700E;
    --c-good:         #3E8E5A;
    --c-warn:         #C25450;
    --c-ink:          #22313A;
    --c-sub:          #5D6D78;
    --c-line:         #D9E1E7;
    --c-surface:      #F3F6F8;
    --c-bg:           #FFFFFF;
    --fs-note:  16px;
    --fs-body:  24px;
    --fs-h3:    26px;
    --fs-h2:    30px;
    --fs-title: 40px;
    --fs-hero:  54px;
    --fs-stat:  84px;
  }

  /* ==== BASE ==================================================== */
  section {
    font-family: 'Noto Sans CJK JP', 'Noto Sans JP', 'BIZ UDPGothic',
                 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
    font-size: var(--fs-body);
    line-height: 1.75;
    letter-spacing: 0.01em;
    color: var(--c-ink);
    background: var(--c-bg);
    padding: 56px 72px 72px;
    justify-content: flex-start;
  }
  section h1 {
    font-size: var(--fs-title);
    font-weight: 800;
    line-height: 1.35;
    color: var(--c-ink);
    margin: 0 0 30px;
  }
  section h1::after {
    content: '';
    display: block;
    width: 56px;
    height: 5px;
    margin-top: 14px;
    border-radius: 3px;
    background: var(--c-accent);
  }
  section h2 {
    font-size: var(--fs-h2);
    font-weight: 700;
    line-height: 1.4;
    color: var(--c-primary);
    margin: 0 0 16px;
  }
  section h3 {
    font-size: var(--fs-h3);
    font-weight: 700;
    line-height: 1.4;
    color: var(--c-ink);
    margin: 0 0 8px;
  }
  section p { margin: 0 0 12px; }
  section ul, section ol { margin: 0; padding-left: 1.3em; }
  section li { margin-bottom: 12px; }
  section ul li::marker { color: var(--c-primary); }
  section li li { font-size: 0.85em; color: var(--c-sub); margin: 6px 0 0; }
  section strong { color: var(--c-primary); font-weight: 700; }
  section em { font-style: normal; font-weight: 700; color: var(--c-accent-deep); }
  section a { color: var(--c-primary); }
  section blockquote {
    border-left: 5px solid var(--c-primary);
    background: var(--c-surface);
    border-radius: 0 10px 10px 0;
    margin: 12px 0;
    padding: 14px 22px;
    font-size: 0.9em;
    color: var(--c-ink);
  }
  section blockquote p { margin: 0; }
  section table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.85em;
    line-height: 1.5;
  }
  section table th, section table td { border: none; }
  section thead th {
    color: var(--c-primary);
    background: none;
    border-bottom: 3px solid var(--c-primary);
    padding: 10px 14px;
    text-align: left;
    font-weight: 700;
  }
  section tbody td {
    padding: 10px 14px;
    border-bottom: 1px solid var(--c-line);
  }
  section tbody tr:nth-child(even) { background: var(--c-surface); }
  footer {
    color: var(--c-sub);
    font-size: 14px;
    left: 72px;
    bottom: 24px;
  }
  section::after {
    content: attr(data-marpit-pagination) ' / ' attr(data-marpit-pagination-total);
    color: var(--c-sub);
    font-size: 14px;
    font-weight: 400;
    right: 40px;
    bottom: 24px;
    padding: 0;
  }

  /* ==== COMPONENTS ==============================================
     図解・強調はすべてこの部品で組む（生 SVG や ad-hoc CSS は不可） */
  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    width: 100%;
    align-items: stretch;
  }
  .grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 24px;
    width: 100%;
    align-items: stretch;
  }
  .card {
    background: var(--c-bg);
    border: 1px solid var(--c-line);
    border-radius: 14px;
    padding: 22px 26px;
    box-shadow: 0 2px 10px rgba(27, 73, 101, 0.06);
  }
  .card h3 { margin-top: 0; }
  .card p, .card ul { font-size: 0.9em; margin-bottom: 0; }
  .card.filled { background: var(--c-surface); border-color: transparent; box-shadow: none; }
  .card.emphasis { background: var(--c-primary); color: #fff; border-color: transparent; }
  .card.emphasis h3, .card.emphasis strong, .card.emphasis em { color: #fff; }
  .pill {
    display: inline-block;
    font-size: var(--fs-note);
    font-weight: 700;
    line-height: 1;
    color: var(--c-primary);
    background: var(--c-primary-soft);
    border-radius: 999px;
    padding: 7px 16px;
    letter-spacing: 0.05em;
  }
  .pill.accent { color: #fff; background: var(--c-accent); }
  .small { font-size: var(--fs-note); color: var(--c-sub); line-height: 1.6; }

  /* KPI を 2〜4 個横に並べる */
  .metrics-row {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 24px;
    width: 100%;
    margin: 12px 0;
  }
  .metric {
    background: var(--c-surface);
    border-radius: 14px;
    padding: 24px 20px 20px;
    text-align: center;
  }
  .metric .value {
    display: block;
    font-size: 52px;
    font-weight: 800;
    line-height: 1.15;
    color: var(--c-primary);
  }
  .metric .unit { font-size: 0.45em; font-weight: 700; margin-left: 2px; }
  .metric .label { display: block; margin-top: 8px; font-size: var(--fs-note); color: var(--c-sub); }
  .metric.highlight { background: var(--c-primary); }
  .metric.highlight .value, .metric.highlight .label { color: #fff; }

  /* 1 つの数字を主役にする */
  .big-stat { text-align: center; margin: 8px auto 0; }
  .big-stat .value {
    display: block;
    font-size: var(--fs-stat);
    font-weight: 800;
    line-height: 1.1;
    color: var(--c-primary);
  }
  .big-stat .unit { font-size: 0.4em; font-weight: 700; margin-left: 4px; }
  .big-stat .label { display: block; margin-top: 12px; font-size: var(--fs-body); color: var(--c-sub); }

  /* プロセス図（3〜5 ステップ、矢印は CSS が描く） */
  .steps { display: flex; gap: 56px; width: 100%; margin: 16px 0; }
  .step {
    position: relative;
    flex: 1;
    background: var(--c-surface);
    border-radius: 14px;
    padding: 24px 24px 20px;
  }
  .step:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 50%;
    right: -38px;
    transform: translateY(-50%);
    border-left: 18px solid var(--c-primary);
    border-top: 12px solid transparent;
    border-bottom: 12px solid transparent;
  }
  .step .step-no {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 999px;
    background: var(--c-primary);
    color: #fff;
    font-weight: 800;
    font-size: 20px;
    margin-bottom: 12px;
  }
  .step h3 { margin: 0 0 6px; }
  .step p { margin: 0; font-size: var(--fs-note); color: var(--c-sub); line-height: 1.6; }

  /* タイムライン（3〜5 マイルストーン、現在は .is-now） */
  .timeline {
    display: flex;
    gap: 32px;
    width: 100%;
    position: relative;
    margin: 28px 0 8px;
    padding-top: 30px;
  }
  .timeline::before {
    content: '';
    position: absolute;
    top: 7px;
    left: 8px;
    right: 8px;
    height: 3px;
    border-radius: 2px;
    background: var(--c-line);
  }
  .t-item { flex: 1; position: relative; }
  .t-item::before {
    content: '';
    position: absolute;
    top: -30px;
    left: 0;
    width: 16px;
    height: 16px;
    border-radius: 999px;
    background: var(--c-bg);
    border: 4px solid var(--c-primary);
  }
  .t-item.is-now::before { background: var(--c-accent); border-color: var(--c-accent); }
  .t-item h3 { margin: 10px 0 4px; }
  .t-item p { margin: 0; font-size: var(--fs-note); color: var(--c-sub); }

  /* 構成図（3〜6 ノード + 1 本の主たる流れ） */
  .arch {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    margin: 32px 0 16px;
  }
  .node {
    border: 2.5px solid var(--c-primary);
    border-radius: 12px;
    background: var(--c-bg);
    padding: 20px 30px;
    text-align: center;
    font-weight: 700;
    line-height: 1.4;
  }
  .node span {
    display: block;
    font-size: var(--fs-note);
    font-weight: 400;
    color: var(--c-sub);
    margin-top: 4px;
  }
  .node.hub { background: var(--c-primary); color: #fff; }
  .node.hub span { color: rgba(255, 255, 255, 0.8); }
  .arrow {
    position: relative;
    width: 64px;
    height: 3px;
    background: var(--c-primary);
    margin: 0 6px;
    flex: none;
  }
  .arrow::after {
    content: '';
    position: absolute;
    right: -1px;
    top: 50%;
    transform: translateY(-50%);
    border-left: 12px solid var(--c-primary);
    border-top: 8px solid transparent;
    border-bottom: 8px solid transparent;
  }
  .arch-note { text-align: center; font-size: var(--fs-note); color: var(--c-sub); margin-top: 12px; }

  /* BEFORE / AFTER 比較 */
  .compare {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    width: 100%;
    align-items: stretch;
  }
  .compare .col {
    border: 1px solid var(--c-line);
    border-radius: 14px;
    background: var(--c-bg);
    padding: 0 0 18px;
    overflow: hidden;
  }
  .compare .col-label {
    display: block;
    text-align: center;
    font-weight: 800;
    font-size: 18px;
    letter-spacing: 0.12em;
    color: #fff;
    background: var(--c-sub);
    padding: 10px 0;
    margin-bottom: 18px;
  }
  .compare .after { border: 2px solid var(--c-primary); }
  .compare .after .col-label { background: var(--c-primary); }
  .compare .col ul { padding: 0 26px 0 46px; margin: 0; }
  .compare .col li { font-size: 0.9em; margin-bottom: 10px; }

  /* クロージングのアクションリスト（2〜4 個、担当か期限を必ず書く） */
  .cta-list { display: grid; gap: 18px; width: 100%; margin-top: 8px; }
  .cta {
    display: flex;
    align-items: flex-start;
    gap: 20px;
    background: var(--c-surface);
    border-radius: 14px;
    padding: 20px 26px;
  }
  .cta .cta-no {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 999px;
    background: var(--c-accent);
    color: #fff;
    font-weight: 800;
    font-size: 20px;
    margin-top: 2px;
  }
  .cta .cta-body { line-height: 1.6; }
  .cta .cta-body p { margin: 0; }
  .cta .cta-meta { display: inline-block; font-size: var(--fs-note); color: var(--c-sub); margin-top: 2px; }

  /* ==== ARCHETYPES ============================================== */
  /* title-hero: 表紙 */
  section.title-hero {
    background: linear-gradient(135deg, var(--c-primary) 0%, var(--c-primary-dark) 100%);
    color: #fff;
    justify-content: center;
    padding: 96px;
  }
  section.title-hero h1 {
    color: #fff;
    font-size: var(--fs-hero);
    line-height: 1.3;
    margin-bottom: 8px;
  }
  section.title-hero h1::after { width: 72px; }
  section.title-hero h2 {
    color: rgba(255, 255, 255, 0.85);
    font-weight: 500;
    margin-top: 20px;
  }
  section.title-hero .meta {
    position: absolute;
    left: 96px;
    bottom: 64px;
    font-size: var(--fs-note);
    color: rgba(255, 255, 255, 0.7);
    letter-spacing: 0.04em;
  }
  section.title-hero footer { display: none; }
  section.title-hero::after { display: none; }

  /* agenda-overview: 目次（聞き手の助けになる場合のみ使う） */
  section.agenda-overview ol {
    list-style: none;
    counter-reset: agenda;
    padding: 0;
    margin: 12px 0 0;
    width: 100%;
  }
  section.agenda-overview ol > li {
    counter-increment: agenda;
    display: flex;
    align-items: baseline;
    gap: 22px;
    padding: 18px 8px;
    margin: 0;
    border-bottom: 1px solid var(--c-line);
    font-size: var(--fs-h3);
    font-weight: 500;
  }
  section.agenda-overview ol > li::before {
    content: counter(agenda, decimal-leading-zero);
    font-size: var(--fs-h2);
    font-weight: 800;
    color: var(--c-primary);
    line-height: 1;
  }

  /* section-divider: 章区切り（見出しは章ラベルでよい） */
  section.section-divider {
    background: var(--c-surface);
    justify-content: center;
    padding: 96px;
  }
  section.section-divider .chapter {
    font-size: 110px;
    font-weight: 800;
    line-height: 1;
    color: var(--c-primary);
    opacity: 0.18;
    letter-spacing: 0.02em;
    margin-bottom: 4px;
  }
  section.section-divider h1 { font-size: var(--fs-hero); margin-bottom: 4px; }
  section.section-divider h1::after { width: 72px; }
  section.section-divider h2 { color: var(--c-sub); font-weight: 500; margin-top: 14px; }

  /* title-content: 標準スライド（基本レイアウトのまま） */
  section.title-content { }

  /* assertion-evidence: 左に根拠 bullet、右に視覚要素 1 つ */
  section.assertion-evidence .grid-2 {
    grid-template-columns: 1.05fr 0.95fr;
    align-items: center;
  }
  section.assertion-evidence .evidence {
    background: var(--c-surface);
    border-radius: 14px;
    padding: 36px 24px;
    text-align: center;
  }

  /* two-column-compare: .compare 部品を使う */
  section.two-column-compare { }

  /* two-column-content: .grid-2 + .card を使う */
  section.two-column-content { }

  /* process-flow: .steps 部品を使う */
  section.process-flow .steps { margin-top: 28px; }

  /* timeline-roadmap: .timeline 部品を使う */
  section.timeline-roadmap { }

  /* big-number: 数字 1 つを主役に */
  section.big-number { justify-content: center; text-align: center; }
  section.big-number h1 { margin-bottom: 44px; }
  section.big-number h1::after { margin-left: auto; margin-right: auto; }
  section.big-number .stat-insight {
    margin-top: 40px;
    font-size: var(--fs-h3);
    color: var(--c-ink);
  }

  /* architecture-diagram: .arch 部品を使う */
  section.architecture-diagram { }

  /* quote-callout: 引用 + 解釈 */
  section.quote-callout { justify-content: center; }
  section.quote-callout blockquote {
    border: none;
    background: none;
    border-radius: 0;
    margin: 10px 0 0;
    padding: 0 64px;
    font-size: var(--fs-h2);
    line-height: 1.7;
    font-weight: 500;
    position: relative;
  }
  section.quote-callout blockquote::before {
    content: '\201C';
    position: absolute;
    left: 0;
    top: -18px;
    font-size: 96px;
    line-height: 1;
    color: var(--c-primary-soft);
  }
  section.quote-callout .quote-attr {
    text-align: right;
    padding: 0 64px;
    color: var(--c-sub);
    font-size: var(--fs-note);
    margin-top: 16px;
  }
  section.quote-callout .quote-insight {
    margin-top: 32px;
    padding: 0 64px;
    font-weight: 700;
    color: var(--c-primary);
  }

  /* closing-next-action: 最終スライド */
  section.closing-next-action { }
---

<!--
このデッキは「archetype ごとの正しいマークアップ見本」です。
生成時は (1) 上の style ブロックを丸ごと転記し、
(2) 使う archetype のスライドをこの見本どおりの構造で書きます。
以降の各スライドが 1 archetype = 1 見本です。
-->

<!-- _class: title-hero -->
<!-- _paginate: false -->

# 主タイトルは結論を一言で書く

## サブタイトルで対象と文脈を補う

<div class="meta">2026年◯月◯日｜◯◯◯向け</div>

---

<!-- _class: agenda-overview -->

# 本日は判断に必要な3点に絞って説明します

1. 課題 — 何が起きているか
2. 提案 — どう解決するか
3. 効果と計画 — 投資に見合うか

---

<!-- _class: section-divider -->

<div class="chapter">01</div>

# 課題

## 章のテーマをサブラインで一言補足する

---

<!-- _class: title-content -->

# 標準スライドは1メッセージ+根拠3点で構成する

- bullet はタイトルの言い換えではなく、独自の情報を書く
- 1 bullet は 2 行以内、**強調はトークン色**で最小限にする
- 詳細は補足資料に回し、このページでは結論を支える事実だけを置く

---

<!-- _class: assertion-evidence -->

# 主張は左の根拠と右の証拠で1画面に収める

<div class="grid-2">
<div>

- 根拠1: 主張を支える事実を簡潔に書く
- 根拠2: 数値は出典と時点をそろえる
- 根拠3: 反論への備えを1つ含める

</div>
<div class="evidence">
<div class="big-stat">
<span class="value">42<span class="unit">%</span></span>
<span class="label">証拠となる指標（出典・時点）</span>
</div>
</div>
</div>

---

<!-- _class: two-column-compare -->

# 移行後は手作業が半減し、ミスの温床が消える

<div class="compare">
<div class="col before">
<span class="col-label">BEFORE</span>

- 発注は担当者の経験に依存
- 転記ミスが月3件発生
- 棚卸しに2日を要する

</div>
<div class="col after">
<span class="col-label">AFTER</span>

- 発注は需要予測から自動起案
- 転記作業そのものを廃止
- 棚卸しは半日で完了

</div>
</div>

---

<!-- _class: two-column-content -->

# 関連する2つの論点は左右で並べて見せる

<div class="grid-2">
<div class="card">

### 論点A の小見出し

- 要点を2〜3個に絞る
- 左右の情報量をそろえる

</div>
<div class="card">

### 論点B の小見出し

- 対になる要点を書く
- 高さと密度を左とそろえる

</div>
</div>

---

<!-- _class: process-flow -->

# 導入は3ステップ・3か月で完了する

<div class="steps">
<div class="step">
<span class="step-no">1</span>

### 現状把握

<p>対象業務の棚卸し（2週間）</p>
</div>
<div class="step">
<span class="step-no">2</span>

### 試験導入

<p>1部門で並行運用（6週間）</p>
</div>
<div class="step">
<span class="step-no">3</span>

### 全社展開

<p>残り部門へ順次展開（4週間）</p>
</div>
</div>

---

<!-- _class: timeline-roadmap -->

# 2026年度内に全社展開まで到達する

<div class="timeline">
<div class="t-item is-now">
<span class="pill accent">Phase 1</span>

### PoC

<p>7〜8月｜対象1部門</p>
</div>
<div class="t-item">
<span class="pill">Phase 2</span>

### 本番導入

<p>9〜11月｜主要3部門</p>
</div>
<div class="t-item">
<span class="pill">Phase 3</span>

### 全社展開

<p>12〜3月｜全部門+定着化</p>
</div>
</div>

---

<!-- _class: big-number -->

# 滞留在庫のコストは年間4,200万円に達している

<div class="big-stat">
<span class="value">4,200<span class="unit">万円/年</span></span>
<span class="label">滞留在庫の維持コスト（2025年度実績・経理部集計）</span>
</div>

<p class="stat-insight">売上原価の <strong>8.6%</strong> に相当し、業界中央値の約2倍</p>

---

<!-- _class: architecture-diagram -->

# 既存の基幹システムに追加開発なしで接続できる

<div class="arch">
<div class="node">基幹システム<span>受発注データ</span></div>
<div class="arrow"></div>
<div class="node hub">自動化エンジン<span>需要予測・起案</span></div>
<div class="arrow"></div>
<div class="node">承認ワークフロー<span>例外のみ人が判断</span></div>
</div>

<p class="arch-note">連携は既存の日次CSV出力を流用（改修ゼロ）</p>

---

<!-- _class: quote-callout -->

# 現場は手作業の限界をすでに自覚している

> 毎週月曜は発注確認だけで半日つぶれる。転記ミスも月に数回は起きている。

<div class="quote-attr">— 物流部門ヒアリング（2026年6月・n=12）</div>

<p class="quote-insight">属人化した運用がミスと残業の温床になっている</p>

---

<!-- _class: closing-next-action -->

# 本日ご判断いただきたいこと

<div class="cta-list">
<div class="cta">
<span class="cta-no">1</span>
<div class="cta-body">

**PoC 予算 300万円の承認**
<span class="cta-meta">本日この場で｜承認者: 経営会議</span>

</div>
</div>
<div class="cta">
<span class="cta-no">2</span>
<div class="cta-body">

**対象部門の選定（物流部門を提案）**
<span class="cta-meta">7月第2週まで｜担当: 業務改革室</span>

</div>
</div>
<div class="cta">
<span class="cta-no">3</span>
<div class="cta-body">

**キックオフの日程確定**
<span class="cta-meta">7月中｜事務局: 情報システム部</span>

</div>
</div>
</div>
