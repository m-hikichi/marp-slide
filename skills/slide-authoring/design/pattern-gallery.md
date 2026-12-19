---
marp: true
theme: neutral
size: 16:9
paginate: true
lang: ja-JP
title: 図解パターン見本
description: 文章を構造に置き換える部品の見本。内容は架空の「経費精算の置き換え」
author: m-hikichi
class: read-ahead
---

<!-- _class: lead read-ahead -->
<!-- _paginate: false -->

# 紙の経費精算をオンラインに移す

## 申請の流れと切り替えの判断基準

<div class="edition">図解のサンプル集 ｜ 架空のプロジェクト</div>

<!-- 見本デッキ。内容は架空。各ページのノートに「いつ使うか」を書いてある。 -->

---

# 本日の要点

<div class="grid cols-2">
<div class="card icon ok"><img class="ic" src="assets/icons/check.svg" alt=""><div><b>済んだこと</b>申請と承認は、新しい仕組みで動く<br>先月分 1,240 件で、金額は紙と同じ</div></div>
<div class="card icon warn"><img class="ic" src="assets/icons/warn.svg" alt=""><div><b>今は動かない機能 <small class="ref">→ 8 ページ</small></b><small class="chip warn">メール通知</small><small class="chip warn">領収書の PDF</small><small class="chip warn">会計への連携</small></div></div>
<div class="card icon"><img class="ic" src="assets/icons/list.svg" alt=""><div><b>切り替えまでに残ること</b>部署の分け方 <small class="ref">6</small> ・ 毎月の締め <small class="ref">9</small> ・ 切り替え方 <small class="ref">10・11</small></div></div>
<div class="card icon ask"><img class="ic" src="assets/icons/chat.svg" alt=""><div><b>相談したいこと 3 つ <small class="ref">→ 13 ページ</small></b>特に、切り替え方と、止めてよい日数</div></div>
</div>

<small>内容は 2026-12-10 時点</small>

<!--
【要点 4 象限】表紙の次に必ず置く。済んだ / 困りごと / 残り / 相談 を 1 枚で言い切り、詳しいページへ small.ref で送る。
色の意味はデッキ全体で固定する(緑=済、橙=注意、青=情報、紫=相談)。
-->

---

# 目次

<div class="toc">
<div><div class="no">第1部</div><div><b>現状</b><small>何を何に置き換えているか。どこまで済んだか</small></div><small class="ref">4〜7 ページ</small></div>
<div class="dim"><div class="no">第2部</div><div><b>できなくなる点</b><small>今は動かない機能と、その理由</small></div><small class="ref">8 ページ</small></div>
<div class="dim"><div class="no">第3部</div><div><b>切り替えの進め方 <small class="chip warn">本題</small></b><small>手順、3 つの案、残っていること、相談したいこと</small></div><small class="ref">9〜13 ページ</small></div>
<div class="dim"><div class="no mute">付録</div><div><b>技術者向けの資料</b></div><small class="ref">14 ページ</small></div>
</div>

<!--
【目次・現在地】10 ページを超えるデッキで使う。部の入口ごとに同じページを再掲し、今の部以外に dim を付ける。
章扉の代わり。本題の部には印を付ける。
-->

---

# 何を置き換えているか

<div class="map">
<div></div><small>元のやり方</small><div></div><small>新しいやり方</small>
<div class="who">申請</div><div class="old"><img class="ic" src="assets/icons/doc.svg" alt="">紙の申請書</div><div class="arrow">→</div><div class="new"><img class="ic" src="assets/icons/filein.svg" alt="">画面から入力・スマホで撮影</div>
<div class="who">承認</div><div class="old"><img class="ic" src="assets/icons/mail.svg" alt="">押印して回覧</div><div class="arrow">→</div><div class="new"><img class="ic" src="assets/icons/check.svg" alt="">画面で承認</div>
<div class="who">保管</div><div class="old"><img class="ic" src="assets/icons/package.svg" alt="">書庫に 7 年</div><div class="arrow">→</div><div class="new"><img class="ic" src="assets/icons/db.svg" alt="">データで 7 年</div>
</div>

<div class="grid cols-3">
<div class="card icon"><img class="ic" src="assets/icons/db.svg" alt=""><div><b>共通の台帳 × 1</b>全社共通の科目と社員<small class="tech">master_db</small></div></div>
<div class="card icon"><img class="ic" src="assets/icons/dbs.svg" alt=""><div><b>部署の台帳 × 12</b>部署ごとの申請と領収書<small class="tech">dept_01〜dept_12</small></div></div>
<div class="card icon warn"><img class="ic" src="assets/icons/moon.svg" alt=""><div><b>夜間の集計</b>毎晩、会計向けの数字を作る<small class="tech">nightly_summary</small></div></div>
</div>

<div class="callout warn"><b>申請・承認・保管は、同じ日にまとめて切り替える</b></div>

<!--
【元 → 新】置き換え・移行・変更前後。行 = 対象、左 = 元、右 = 新。アイコン + 名詞だけで書き、文にしない。
下段のカードは「登場するもの」の紹介。技術的な名前は small.tech で小さく添え、主役の文には入れない。
最後の callout がこのページの「だから何」。
-->

---

# 申請と承認: 画面の動きは、紙の流れと同じ

<div class="grid cols-2">
<div class="card"><b>申請の画面</b><div class="state ok">ほぼ完成</div>
<ul class="checklist">
<li class="done">申請 18 種類で、金額と科目が紙と同じ</li>
<li class="done">差し戻し・取り消しも、紙と同じ結果</li>
<li>スマホの見た目に、細かいずれが残る</li>
</ul></div>
<div class="card"><b>承認の画面</b><div class="state ok">ほぼ完成</div>
<ul class="checklist">
<li class="done">承認の順番 6 通りが、規程どおり</li>
<li>代理承認は、まだ確かめていない</li>
</ul></div>
</div>

<div class="callout"><b>年内の見通し</b>: 画面の確認は年内に終わる見込み。確認の詳しい内容は付録(14 ページ)</div>

<!--
【2 つの対象の状況】対象ごとにカード 1 枚。state の札で一言の結論、checklist で 済(✔)と 未(●)。
1 項目は 1 行。数は必ず入れる(18 種類、6 通り)。
-->

---

# 台帳の移行: 中身は移し終えた。残りは外とのつなぎ

<div class="grid cols-2">
<div class="panel ok"><div class="head">✔ 移し終えたもの</div><div class="body">
<div class="item"><img class="ic" src="assets/icons/db.svg" alt=""><div><b>過去 7 年分の申請</b>金額・科目・承認の記録<small class="tech">12 部署 86 万件</small></div></div>
<div class="item"><img class="ic" src="assets/icons/list.svg" alt=""><div><b>計算のきまり 240 個</b>日当・上限額・按分</div></div>
<div class="item"><img class="ic" src="assets/icons/moon.svg" alt=""><div><b>夜間の集計</b>会計向けの数字が、元と同じ</div></div>
</div></div>
<div class="panel warn"><div class="head">○ まだのもの</div><div class="body">
<div class="line"><span>会計への連携</span><small class="ref">8 ページ</small></div>
<div class="line"><span>メール通知</span><small class="ref">8 ページ</small></div>
<div class="line"><span>毎月の締めを動かす仕組み</span><small class="ref">9 ページ</small></div>
<div class="line"><span>部署ごとに台帳を分ける<br><small>今は確認のため 1 つにまとめている</small></span><small class="ref">11 ページ</small></div>
</div></div>
</div>

<!--
【済 / 未 の 2 つの山】進み具合の報告はこれ。左 = 済(緑)、右 = 未(橙)。
未の行は 1 行 + ページ参照だけにして、説明は送り先のページに任せる。
-->

---

# 確かめた結果: すべて、紙と同じ

<div class="grid cols-3">
<div class="card icon ok"><img class="ic" src="assets/icons/db.svg" alt=""><div><b>申請の中身</b><div class="big ok">✔ 一致</div>件数と、月ごとの合計が同じ<small class="tech">compare_table</small></div></div>
<div class="card icon ok"><img class="ic" src="assets/icons/list.svg" alt=""><div><b>計算のきまり</b><div class="big ok">✔ 同じ答え</div>同じ値を入れると、同じ額になる</div></div>
<div class="card icon ok"><img class="ic" src="assets/icons/moon.svg" alt=""><div><b>夜間の集計</b><div class="big ok">✔ 同じ結果</div>先月末の集計をやり直して比べた</div></div>
</div>

<div class="callout warn">確かめたのは経理部の 1 部署分。ほかの 11 部署はこれから(12 ページ)</div>

<!--
【結果の一覧】検証・テスト・調査の結果。カード 1 枚 = 確かめたこと 1 つ。big で結論を 2〜5 文字、その下に確かめ方を 1 行。
範囲の限定(どこまで確かめたか)は callout で必ず書く。
-->

---

# 今は動かない機能: 3 つ。原因は 2 種類

<div class="grid wide-left">
<div class="panel"><div class="head">新しい仕組みにしたことが原因</div><div class="body grid cols-2">
<div class="card thin icon"><img class="ic" src="assets/icons/mail.svg" alt=""><div><b>メール通知</b>
<div class="kv"><small>今</small>画面に出るだけ</div>
<div class="kv"><small>理由</small>送る機能が無い</div>
<div class="kv warn"><small>次</small>代わりの仕組みを作る</div></div></div>
<div class="card thin icon"><img class="ic" src="assets/icons/doc.svg" alt=""><div><b>領収書の PDF</b>
<div class="kv"><small>今</small>画像のまま</div>
<div class="kv"><small>理由</small>作る部品が古い</div>
<div class="kv warn"><small>次</small>新しい部品で作り直す</div></div></div>
</div></div>
<div class="panel mute"><div class="head">物が無いことが原因</div><div class="body">
<div class="card thin"><b>会計への連携</b>
<div class="kv"><small>今</small>未着手</div>
<div class="kv"><small>理由</small>仕様書が無い</div>
<div class="kv warn"><small>次</small>会計の担当に聞く</div></div>
</div></div>
</div>

<div class="callout">これ以外の申請・承認・検索は動く(5 ページ)</div>

<!--
【原因で束ねる】問題・リスク・課題の一覧。まず原因や種類で 2〜3 の山に分け(panel)、中に 1 件 1 カード。
各カードは 今 / 理由 / 次 の 3 行(kv)に固定する。タイトルで「いくつ・何種類」と数を言い切る。
-->

---

# 移し方: 4 つの手順を、自動で流す

<div class="flow">
<div class="card"><small class="badge">数分</small><b>① 書き直す</b>計算のきまりを、新しい書き方に直す<small class="tech">convert.sh</small></div>
<div class="arrow">→</div>
<div class="card"><small class="badge">約 1 時間</small><b>② 運ぶ</b>過去の申請を流し込む</div>
<div class="arrow">→</div>
<div class="card"><small class="badge">約 2 時間</small><b>③ 仕上げる</b>速く探すための索引を作る</div>
<div class="arrow">→</div>
<div class="card ok"><small class="badge">約 3 時間</small><b>④ 見比べる</b>元と同じ中身かを比べる</div>
</div>

<div class="grid cols-2">
<div class="callout">1 部署で <b>合計 約 6 時間</b>(2026-11-04 に実測)。やり直すときも同じ手順で作り直せる</div>
</div>

<!--
【手順】3〜5 段の流れ。カード 1 枚 = 1 段。見出しは動詞、本文は 1〜2 行、所要時間や担当は small.badge。
合計や「繰り返せるか」など、流れ全体について言えることは下の callout に出す。
-->

---

# 切り替え方は 3 案。おすすめは B

<div class="grid cols-3">
<div class="card thin"><small class="badge mute in">止まる日が長い</small><div class="ttl"><span class="letter mute">A</span>一括</div>
<small>やり方</small><div>月末に止めて、全部署を一度に移す</div>
<small>止める日数(見込み)</small><div class="big">3 日</div>
<small>戻すとき</small><div>後から入った申請を、紙に戻す手立てが要る</div></div>
<div class="card pick ok fill"><small class="badge in">おすすめ</small><div class="ttl"><span class="letter ok">B</span>並行</div>
<small>やり方</small><div>1 か月、紙と両方で受け付けて毎日比べる</div>
<small>止める日数(見込み)</small><div class="big">1 日</div>
<small>戻すとき</small><div>切り替える前に、毎日の数字で確かめられる</div></div>
<div class="card thin"><small class="badge mute in">難しい</small><div class="ttl"><span class="letter mute">C</span>部署ごと</div>
<small>やり方</small><div>部署を 1 つずつ、順に移す</div>
<small>止める日数(見込み)</small><div class="big">部署ごとに 半日</div>
<small>難しさ</small><div>部署をまたぐ申請を、両方で扱う仕組みが要る</div></div>
</div>

<small>止める日数は、経理部での実測からの見込み。ほかの部署は未測定。</small>

<!--
【案の比較】2〜4 案。同じ見出し(やり方 / 止める日数 / 戻すとき)を同じ順で並べ、比べる数字だけ big にする。
おすすめは pick + 緑で 1 つだけ目立たせ、タイトルでも言い切る。ほかの案は灰色。
-->

---

# 進め方の案: 作る → 練習 → 並行 → 切り替え

<div class="chevrons"><div>1. 部署を分ける</div><div>2. 締めを作る</div><div>3. 練習</div><div>4. 並行</div><div>5. 切り替え</div></div>
<div class="grid cols-5">
<div class="card thin">台帳を 12 部署に分けてつなぐ</div>
<div class="card thin">毎月の締めを、新しい仕組みで動かす</div>
<div class="card thin">全部署を移し、かかる時間を測る</div>
<div class="card thin">紙と両方で受け、毎日比べる</div>
<div class="card thin">紙を止め、つなぎ先を変える</div>
<div class="card thin fill ok"><b>終わりの状態</b>分けた形で、結果が同じ</div>
<div class="card thin fill ok"><b>終わりの状態</b>締めが 1 回通る</div>
<div class="card thin fill ok"><b>終わりの状態</b>全部署の時間がそろう</div>
<div class="card thin fill ok"><b>終わりの状態</b>1 か月、毎日同じ</div>
<div class="card thin fill ok"><b>終わりの状態</b>紙の受付を終える</div>
</div>

<small>日付は未定。10 ページの比較からの提案。</small>

<!--
【段階】時間順の計画。矢羽根 = 段階の名前、1 段目 = やること、2 段目 = 終わりの状態(何をもって終わりとするか)。
日付が未定なら未定と書く。
-->

---

# 切り替えの日: 止まるのは 11 時間。いちばん長いのは「移す」

<div class="band">
<div class="w2 mute">止める 2 時間</div><div class="w6">移す 6 時間</div><div class="w3 ok">確かめる 3 時間</div>
</div>
<div class="band-ticks"><small class="w2">金 18:00</small><small class="w6">20:00</small><small class="w3">土 02:00</small><small class="end">05:00 再開</small></div>

<div class="grid cols-3">
<div class="card thin"><b>止める</b>申請と承認の受け付けを止める</div>
<div class="card thin"><b>移す</b>7 年分 86 万件を新しい仕組みへ</div>
<div class="card thin ok"><b>確かめる</b>件数と合計が元と同じかを見る</div>
</div>

<!--
【長さで見せる帯】時間の内訳・割合・量の比は、文や表ではなく帯の長さで見せる。区切りの幅は w1〜w12 の比(ここでは 2:6:3)。
帯の中 = 名前 + 数。下に、帯と同じ比で目盛り(.band-ticks。最後は .end)。細かい説明は下のカードに 1 行ずつ。色は意味の色を使う。
-->

---

# まだできていないこと

| 区分 | まだできていないこと | 状況 |
|---|---|---|
| 台帳 | ほかの 11 部署の移行と見比べ | *未着手* |
| 台帳 | 部署ごとに台帳を分ける構成 | *未着手* |
| 毎月の締め | 締めを動かす仕組みの調査 | *未調査* |
| 画面 | メール通知の代わりの仕組み(8 ページ) | *未着手* |
| 画面 | スマホの見た目の細かいずれ | **確認中** |
| 切り替え | 手順書と練習 | *未着手* |

<!--
【一覧表】6 行を超える一覧・同じ軸での比較は表のままがよい。列は 3〜4 に絞り、最後の列を状態にする。
表は「全部を載せる」ページ。本編で 1 枚まで。それ以上は付録へ。
-->

---

# 打ち合わせで相談したいこと(決める順)

<div class="rows">
<div class="row ask"><div class="tag no">1</div><div class="body"><b>切り替え方は、案 B(並行)でよいか</b>紙と両方で受ける 1 か月の間、経理部の手間が増える <small class="ref">10 ページ</small></div></div>
<div class="row ask"><div class="tag no">2</div><div class="body"><b>止めてよい日数は、何日か</b>案 B なら 1 日の見込み。月末・月初は避けたい <small class="ref">10・11 ページ</small></div></div>
<div class="row ask"><div class="tag no">3</div><div class="body"><b>会計への連携の仕様は、誰に聞けばよいか</b>仕様書が手元に無い <small class="ref">8 ページ</small></div></div>
</div>

<!--
【状態つきの行】3〜5 件を、順番や状態つきで見せる。左の札 = 番号(.tag.no)または状態(完了 / 確認中 / 未実施)、右 = 問いや結論を太字 + 補足 1 行。
最後のページは「相談したいこと」「決めてほしいこと」で終える。まとめの繰り返しで終えない。
-->

---

# <span class="kicker">しくみ</span>新しい仕組みは、会社のサーバーではなく外のサービスの中で動く

<div class="grid cols-2">
<div>
<div class="cap">今 <small>紙と、社内の表計算</small></div>
<div class="nest mute"><img class="ic" src="assets/icons/server.svg" alt=""><b>社内のサーバー</b><small>総務部が管理</small>
<div class="nest"><img class="ic" src="assets/icons/folder.svg" alt=""><b>共有フォルダ</b><small><code>fs01 の keihi</code></small>
<div class="nest"><img class="ic" src="assets/icons/file.svg" alt="">部署ごとの表計算 12 個</div>
</div>
</div>
</div>
<div>
<div class="cap">これから <small>画面から入力</small></div>
<div class="nest dash"><img class="ic" src="assets/icons/cloud.svg" alt=""><b>外のサービス</b><small>契約して借りる(想定)</small>
<div class="nest hl"><img class="ic" src="assets/icons/screen.svg" alt=""><b>経費の画面</b><small>申請・承認</small>
<div class="grid cols-2">
<div class="nest"><img class="ic" src="assets/icons/db.svg" alt="">申請のデータ</div>
<div class="nest"><img class="ic" src="assets/icons/lock.svg" alt="">ログインの確認</div>
</div>
</div>
</div>
</div>
</div>

<div class="callout">社内のサーバーには何も足さない。表計算 12 個は、切り替えの日に読むだけにする</div>

<!--
【入れ子の構成】「何が何の中にあるか」「どこで動くか」を、箱の入れ子で見せる。左右に並べると、今とこれからの作りの違いが形でわかる。
箱の名前 = <b>、補足 = <small>、技術者が探す名前 = <code>。元 → 新(.map)の .old / .new に code や small を混ぜるときは、中身全体を <span> で包む(包まないと語ごとに割れる)。主役の箱だけ .hl、これから用意するものは .dash、さわらないものは .mute。
題の前の札(.kicker)は、場合分けや部の名前に使う(「案 A の場合」「現状」「付録」)。
-->

---

# <span class="kicker">手順</span>接続先は 1 つのファイルにまとめ、切り替えの日に 1 行だけ変える

<div class="grid cols-2">
<div>
<div class="cap">① 接続先のファイル <small><code>/etc/keihi/keihi.env</code></small></div>

```ini
KEIHI_DB_URL=jdbc:postgresql://<サーバー>:5432/<名前>
KEIHI_DB_USER=<ユーザー>
KEIHI_KAIKEI_URL=<会計の受け口>
KEIHI_MODE=parallel
```

</div>
<div>
<div class="cap">② 切り替えの日に変える行</div>

<pre><code>KEIHI_MODE=<b>new</b></code></pre>

<small>変えたら <code>sudo systemctl restart keihi</code>。戻すときは <code>parallel</code> に戻す</small>
</div>
</div>

<div class="grid cols-3">
<div class="card thin fill"><b>置く</b>① を置き、管理者だけが読めるようにする</div>
<div class="card thin fill"><b>切り替える</b>② の 1 行を変えて、起動し直す</div>
<div class="card thin fill"><b>戻す</b>同じ 1 行を戻す。データは消えない</div>
</div>

<!--
【設定・コマンド + 何をするか】技術者が手を動かす資料では、設定やコマンドの中身を本編に置く。
上 = 実物(コード)、下 = それで何をするかをふつうの言葉のカードで。読めない人は下だけ読めば筋がわかり、技術者は上を写せば作業できる。
HTML の塊の中に Markdown(コード、表)を置くときは、前後に空行を入れる。
特定の行や語を強調したいコードは、コードフェンスではなく <pre><code>…<b>強調</b>…</code></pre> で書く。
-->

---

# 全体像: 日中に出した申請を、翌朝までに会計の数字にする

<p class="one">社員がスマホで出した申請を、<b>経費の画面</b>が受け付けて台帳にため、夜に集計する。翌朝、会計の画面で前日までの合計が見られる。</p>

![w:1180 社員が領収書を撮って申請し、経費の画面が受け付けて申請の台帳にため、夜に集計し、翌朝に会計の画面で合計を見る流れ。今回置き換えるのは経費の画面](assets/diagrams/overview.svg)

<!--
【絵で描く全体像 picture-overview】しくみ・登場する物・流れは、文や箱の並びではなく、1 ページ 1 枚の絵(手描きの SVG)で見せる。
人・画面・台帳(DB)・書類を図形で描き、矢印に「何を・どうする」を添える。主役は色の枠で囲み、下に時間の帯を置く。題の下に 1 文(p.one)で読み方を言う。
SVG の書き方は guidelines/svg-diagrams.md。この絵の原稿は design/diagrams/overview.svg。
-->

---

# だれが動かしているか: 出すのは人、進めるのは経費の画面

![w:1180 社員と上司、経費の画面、申請の台帳、会計の 4 者のやり取り。人が申請と承認を出し、毎晩 23 時に経費の画面が承認済みを台帳へ入れて集計を頼み、翌朝に会計が台帳を読む](assets/diagrams/sequence.svg)

<!--
【だれが・いつ・だれに sequence】登場する物を横に並べ、縦の点線の間に矢印でやり取りを描く。左の箱 = きっかけ(人 / 決まった時刻 / 見る人)。
「だれが自分から動き、だれは言われたときだけ働くか」が、矢印の出どころでわかる。
-->

---

# 読み込みの中: 読めない行はもう一度読み、だめなら捨てる

![w:1180 申請 1 行を部署・日付・科目・金額に区切って読む。1 回目で読めない行だけ 2 回目に記号を外して読み直し、それでも読めない行は捨てる。2 回目で救われるのは 7 年で約 1.2 万件、捨てられるのは約 300 件](assets/diagrams/branch.svg)

<div class="callout">この読み方(1 回目・2 回目・捨てる)が、新しい仕組みでも同じになるかは 13 ページで確かめた</div>

<!--
【データの形 + 分岐のある流れ】上 = データ 1 行を色の箱で区切って見せる(何文字目が何か)。左 = 分かれ道のある流れ(読めた → 台帳 / 読めない → もう一度 / だめ → 捨てる)。右 = 例と件数。
実物の値(等幅)と、ふつうの言葉の説明を同じ絵に置く。読めない人は左の流れだけ、技術者は右の例まで読む。
-->

---

# 今は動かない機能: 3 つ。うち 1 つは紙のときも使われていない

<div class="rt c4">
<div class="hd"><div>機能</div><div>どこで起きるか</div><div>確かめ方</div><div>理由と次にすること</div></div>
<div class="r"><div class="nm"><img class="ic" src="assets/icons/mail.svg" alt=""><div>メール通知</div></div><div><b>画面ではない</b><br>承認が 3 日止まったとき</div><div class="nums"><div><b class="n">1</b>申請を出し、承認せずに 3 日置く</div><div><b class="n">2</b>紙のときは、総務が電話で催促していた</div><div><b class="n">3</b><span class="bad">新しい仕組みは、知らせが出ない</span></div></div><div>送る機能が無い<br><span class="next">→ 代わりの仕組みを作る</span></div></div>
<div class="r"><div class="nm"><img class="ic" src="assets/icons/doc.svg" alt=""><div>領収書の PDF<small>申請の控え</small></div></div><div><b>「申請の一覧」</b>の<br>「控えを印刷」ボタン</div><div class="nums"><div><b class="n">1</b>承認済みの申請を開く</div><div><b class="n">2</b>「控えを印刷」を押す</div><div><b class="n">3</b><span class="bad">画面は出るが、PDF ができない</span></div></div><div>作る部品が古い<br><span class="next">→ 新しい部品で作り直す</span><br>(13 ページ)</div></div>
<div class="r dim"><div class="nm"><img class="ic" src="assets/icons/money.svg" alt=""><div>外貨の換算<small>海外出張</small></div></div><div><b>「出張の申請」</b>の<br>「通貨」の欄</div><div class="nums"><div><b class="n">1</b>通貨で「円」以外を選ぶ</div><div><b class="n">2</b>過去 7 年の申請 86 万件に、<b>円以外は 0 件</b></div></div><div>換算の表が無い<br><span class="next">→ 使う部署があるかを確かめてから決める</span></div></div>
</div>

<div class="callout mute"><b>外貨の換算は、実質使われていない機能</b>: 欄はあるが、7 年間 1 件も使われていない。作り直さない見込み</div>
<div class="callout">これ以外の申請・承認・検索・集計は動く(5 ページ)</div>

<!--
【行の表 row-table】1 行 = 1 件。列に役を決める(機能 / どこで起きるか / 確かめ方 / 理由と次)。文の表ではなく、名前はアイコンつきで大きく、確かめ方は番号、困る結果は赤(.bad)、次にすることは橙(.next)、主役でない行は薄く(.dim)する。
1 ページに 400〜600 字が入るが、どの字も列と役が決まっているので、読む順に迷わない。これが「情報は減らさず、形に入れる」の見本。
-->

---

# 毎日の流れ: 夜に申請がまとまり、朝に会計で見られるまで

<div class="lanes c4">
<div></div><small class="stage">夜: 申請がまとまる</small><small class="stage">① 読み込む</small><small class="stage">② 夜間に集計</small><small class="stage">朝: 画面で見る</small>
<div class="who">経費</div>
<div class="box in"><b>その日の申請</b>12 部署、1 日 約 320 件</div>
<div class="box warn fill"><small class="badge">未着手</small><b>読み込み</b>会計の形に並べ替えて入れる<small class="tech">load_keihi.ctl → wk_keihi</small></div>
<div class="box ok"><small class="badge">移行済み</small><b>夜間の集計</b>部署・科目ごとに合計<small class="tech">sp_keihi_sum</small></div>
<div class="box ok"><small class="badge">移行済み</small><b>会計の画面</b>集計の結果を表示</div>
<div class="who">出張</div>
<div class="box in"><b>出張の申請</b>1 日 約 40 件</div>
<div class="box warn dash"><small class="badge">未テスト</small><b>日当の計算</b>行き先と日数から日当を出す<small class="tech">src/travel/batch</small></div>
<div class="box ok"><small class="badge">移行済み</small><b>月次の集計</b><small class="tech">sp_travel_sum</small></div>
<div class="box ok"><small class="badge">移行済み</small><b>会計の画面</b></div>
<div></div><div class="box warn dash fill wide"><b class="next">未調査</b>①・② を毎晩順番に動かす仕組み(今のサーバーのどこにあるか)</div>
</div>

<div class="callout">例: 申請 1 件が 1 行。部署コード・日付・金額が決まった桁に並ぶ(付録 16 ページ)。切り替えるには、ここが新しい仕組みで動いている必要がある</div>

<!--
【流れ × 状態の格子 lanes】行 = だれ・どの道具、列 = 段階。箱の色と右上の札で、どこが済みでどこが未かが、読まずにわかる。
灰 = 入ってくる物(.in)、緑 = 済み(.ok)、橙の面 = 未着手(.warn.fill)、橙の点線 = まだ試していない(.warn.dash)。行をまたぐ注記は .wide。技術の名前は箱の中に small.tech で添える。
-->

---

# 今の違い: 紙は部署ごとに 12 冊、検証用の仕組みは 1 つにまとめている

<div class="grid cols-2">
<div class="side"><div class="ttl"><img class="ic" src="assets/icons/doc.svg" alt="">紙(今)</div><small>部署ごとに、別々の台帳に分けて書いている</small>
<div class="units"><div class="hl"><img class="ic" src="assets/icons/doc.svg" alt="">経理部</div><div><img class="ic" src="assets/icons/doc.svg" alt="">営業 1</div><div><img class="ic" src="assets/icons/doc.svg" alt="">営業 2</div><div><img class="ic" src="assets/icons/doc.svg" alt="">総務</div><div><img class="ic" src="assets/icons/doc.svg" alt="">開発 1</div><div><img class="ic" src="assets/icons/doc.svg" alt="">開発 2</div><div><img class="ic" src="assets/icons/doc.svg" alt="">工場 A</div><div><img class="ic" src="assets/icons/doc.svg" alt="">工場 B</div><div><img class="ic" src="assets/icons/doc.svg" alt="">物流</div><div><img class="ic" src="assets/icons/doc.svg" alt="">企画</div><div><img class="ic" src="assets/icons/doc.svg" alt="">人事</div><div><img class="ic" src="assets/icons/doc.svg" alt="">監査</div></div>
</div>
<div class="side new"><div class="ttl"><img class="ic" src="assets/icons/screen.svg" alt="">新しい仕組み(検証用)</div><small>1 つの大きな入れ物に、まとめて入れている</small>
<div class="nest hl"><img class="ic" src="assets/icons/db.svg" alt=""><b>入れ物 1 個</b><small><code>keihi_all</code></small><br><span class="chg new">共通の台帳</span> <span class="chg new">経理部 1 部署分の中身</span></div>
</div>
<div class="callout mute">1 冊が無くなったら: <b>その部署だけ</b>困る</div>
<div class="callout warn">1 つが壊れたら: <b>全部署</b>が止まる</div>
</div>

<div class="grid eqv">
<div class="side"><div class="link"><div class="node"><img class="ic" src="assets/icons/dbs.svg" alt="">部署の台帳 × 12<small>各部署の申請</small></div><div class="line"><small>読む</small><small>共通の番号で引く</small></div><div class="node"><img class="ic" src="assets/icons/db.svg" alt="">共通の台帳 × 1<small>科目・上限額</small></div></div></div>
<div class="eq">=</div>
<div class="side new dash"><div class="link"><div class="node"><img class="ic" src="assets/icons/dbs.svg" alt="">部署の入れ物 × 12</div><div class="line dash"><small>読む</small><small><code>link_common</code>(まだ試していない)</small></div><div class="node"><img class="ic" src="assets/icons/db.svg" alt="">共通の入れ物 × 1</div></div></div>
</div>

<!--
【比べる 2 つの面 + 個数 + つなぎ線】左 = 元(灰)、右 = 新(水色)。個数はアイコンを個数ぶん並べて見せる(12 冊なら 12 個)。
下の段は「どうつながっているか」を線で描き、= で「同じ形にできる」を示す。まだ試していないものは点線。壊れたときの違いは色の帯で対にする。
ページ専用の図を組むときの手本。部品(side / units / link / nest / chg / callout)を組み合わせ、足りない所だけ <style scoped> で足す。
-->

---

# 付録(技術者向け): 見比べでやっていること

| 見比べること | 中身 |
|---|---|
| 申請の中身 | 表ごとに、件数と列ごとの合計を出して比べる(`compare_table`) |
| 計算のきまり | 同じ値を入れて、元と新の答えを比べる(`compare_rules`) |
| 夜間の集計 | 先月末の集計をやり直し、書き換わった表を比べる |

```bash
# 1 部署ぶんを移して、見比べまで流す
./migrate.sh dept_01
./check.sh   dept_01      # 見比べだけをやり直すとき
```

<small>出典: tools/migrate.sh・tools/check.sh</small>

<!--
【付録】技術の詳細・コマンド・出典・数値の根拠は付録に置く。本編からは small.ref で送る。
付録は文字が多くてよいが、タイトルに「付録」と対象読者を書く。
-->
