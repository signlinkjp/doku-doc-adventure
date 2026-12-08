# DOKU DOC ADVENTURE!! — No.005 出荷判定・多言語管理

現時点: TestFlight提出不可。内部開発版。既存30教材・5探索フィールド＋展示室を維持。

## 言語
- 40言語の選択、主要15ラベル（3ステータス、11操作ラベル、言語選択）を用意。
- 日本語は既存原文。英語は全30教材の名前・説明・場面・選択肢・解説、自己遭遇文を翻訳した未監修原稿。英語の一部動的UIに原文が残る可能性あり。
- 他38言語は主要UIの暫定翻訳のみ。詳細は英語または日本語のフォールバック。完全対応ではない。表示上に明示。
- アラビア語・ヘブライ語・ペルシャ語・ウルドゥー語はダイアログのRTL。全画面・実機・全フォントの検証は未実施。
- 初期化しても選択言語を保持。旧セーブ互換、言語変更で収集・ポイントを失わない。
- 翻訳資料: locales.tsv / english.tsv。生成済みHTMLは外部依存なし。BUILD-LOCALIZATION.pyはindex.no003.htmlから再生成する。
- 教材の出典・正解インデックスを変更しない。公開前に原文の医学監修、地域別応急対応、専門翻訳・逆翻訳、正解一致を確認する。未確認言語は正式版に完全対応と表示しない。

## TestFlight内部Build 1への開発ゲート（提案）
1. 沖縄・日本本土の探索、陸上/海中操作、博士・救助・収集・装備を安定させる。リアル3D生物、衝突、海中物理、博士の3D化。
2. 教材60項目以上を目標。全教材の出典・生息域・医学的安全性の確認、各言語で正解意味の一致。
3. iPhoneでレイアウト・GPU描画・発熱・フレームレート・メモリ・復帰・保存・オフライン・アクセシビリティを検証。実機未確認の項目は未確認と記録。
4. iOSプロジェクト作成・署名・Bundle ID・App Store Connect登録・プライバシー・年齢レーティングの確認。課金は開発用PRO体験と区別。
5. 既存回帰＋多言語試験＋ネイティブビルド試験を合格。内部テスト目的と未完成箇所を明示。Appleへの提出は別途ユーザーと確認。
6. 外部配布前は医学・翻訳監修、製品品質、プライバシー・ストア表示、Appleのベータ審査要件を満たす。通信機能は後続工程でよいが、未実装を提供済みと表示しない。

Apple公式: https://developer.apple.com/testflight/ ; https://developer.apple.com/app-store/review/guidelines/

## No.005追記
自作の簡易3Dモデル30教材対応、博士とアバターの造形、回転観察機能を実装。164件のブラウザテストに合格。WebGL実描画・iPhone性能・医学監修・60教材・iOSプロジェクト未完了。TestFlight移行不可。

## No.006 checkpoint
188 checks passed with Canvas perspective and simulated storage. WebGL, physical iPhone, fully translated lessons and expert review remain open. TestFlight HOLD; no iOS build submitted. See NO006-STATUS.md.

## No.007 checkpoint
Landscape preferred / portrait supported in responsive Web prototype. Four land layouts with collision proxies, road/path and exterior landmarks. Native orientation configuration, actual Safari/iPhone safe areas and frame rate not yet verified. No new lessons, real animal models, or downloaded external assets. TestFlight remains HOLD. See NO007-STATUS.md.

## No.008 checkpoint
60 educational entries (30 new Japanese drafts); 60 stylized model mappings and pixel-render checks. New lesson body translations, specialist review, realistic models, individual medical procedures and advanced wildlife AI remain incomplete. 40 main UI language options and previous 30 English drafts retained. 354 current checks passed (overlapping checks included). TestFlight HOLD, no submission. See NO008-STATUS.md.

## No.009 checkpoint
Eight fictional exploration fields plus museum, 69 lessons, 3 new PRO preview fields. 339 current checks passed, overlapping checks included. Japanese new drafts and English names only. Realistic models, medical review, full translation, native iOS and real GPU/device tests outstanding. TestFlight HOLD.

## No.010 checkpoint
69 English lesson drafts, 40 language selector (38 still preview), persistent graphics quality and render workload changes. 556 passing checks in current selected suites including overlaps. Real HTTP navigation blocked; simulated storage only. GPU, native iOS, actual device performance, realistic assets, full 40-language translation and medical review outstanding. TestFlight HOLD. See NO010-STATUS.md and IOS-HANDOFF010.md.

## No.011 checkpoint
Native iOS wrapper source and Xcode project prepared, not built. 556 regression checks plus 9 simulated bridge checks and 15 Linux Foundation storage checks pass; actual WKWebView, GPU, simulator and device tests pending. TestFlight upload HOLD. See ../NO011-STATUS.md and ../ios/TESTFLIGHT-HANDOFF.md.
