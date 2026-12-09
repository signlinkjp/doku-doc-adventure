# DOKU DOC ADVENTURE!! — No.015-D23-A
基点: D22-I-C 日本版・開発版HTML。原本保護。全フィールドの高速品質改善の第一段階。
- 国内6フィールド・アジア3フィールドの空・遠景の霞の専用設定。海中は深度3段階。低画質モードの既存設定を維持。波打ち際の2描画（合計192三角形、キャッシュ1メッシュ）、博物館の壁面パネル11描画を追加。装飾は当たり判定や教材に影響しない設計。新規素材取得なし。色調は開発上の仮設定であり実写再現ではない。
- JavaScript構文4/4、追加関数の模擬18項目、両版のゲーム処理script完全一致。D22-H日本版iOSプロジェクトにD23-A日本版HTMLを反映して事前検査合格。Swift保存テスト19項目合格。Bundle ID、署名、Version 0.15.0 / Build 3、アップロード禁止の事前検査を維持。ASC番号の実状態は未確認。
- 実ブラウザは localhost URL が ERR_BLOCKED_BY_ADMINISTRATOR で失敗。GPU描画・全フィールドの画質・全回帰・実機性能・医学監修・正式Xcodeビルドは未確認。TestFlight未送信。
- GitHubコネクタで main を基点に develop/no015-d23-staging を作成。patches/no015-d23/apply_d23.py を保存（eb7966399480b55c4d59c401cb26120b11251f01）。D22-I-CのHTMLや素材、D23完成アプリは未同期。コンテナgitのDNSエラー。main・署名・既存ワークフローは変更なし。Actionsは起動していない。
- 再現: D22-I-Cの両HTMLに apply_d23.py SOURCE OUTPUT を実行。D22-H Japan-TestFlight-source.zipを展開し、生成したJapan HTMLを web/index.html と ios/DokuDoc/Web/index.html の両方へコピー。python ios/scripts/preflight_d9.py で確認。アップロード禁止は解除しない。
