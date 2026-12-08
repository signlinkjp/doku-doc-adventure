# DOKU DOC ADVENTURE!! v0.8.0 / No.008

## 実施内容
- No.007 ZIPを作業基点にし、原本を同一バイトのチェックポイントとして保存。
- 日本語の新規教材30件（海洋8、植物・菌類8、食品5、家庭内事故9）を追加。合計60件。新規各件に固有ID・遭遇場面・観察説明・博士ヒント・選択肢・出典を設定。
- 3択の正解と解説は安全確保・専門家への引き継ぎを学ぶ基礎問題。回答内容はカテゴリで共通する部分あり。生物別の医学的な詳細処置、症状の個別進行は未実装・未監修。
- 既存エリア内の空き座標を決定。既存地形・既存教材の座標・IDは維持。新規生物の位置は架空。実際の詳細分布・固有種の確認は別途必要。
- 新規海洋接触イベントを追加。海底魚は静止、ウミケムシは短距離移動、付着生物は固定。既存海中物理は維持。高度な個別生態AI・防御行動は未完成。
- 60教材に模式モデルを割り当て、追加カテゴリ（サンゴ、藻類、ウミケムシ、フグ、貝、食品）を自作形状で表示。モデルの一部は同カテゴリ形状を共用。実物の識別用ではない。外部素材取得はQuaterniusでDNS失敗、Sketchfabで名前解決タイムアウト。新規外部素材0件。
- 博物館：最大16件ずつの3D展示ページ。図鑑・博物館リスト60件。既存横画面優先・縦画面対応維持。
- 40言語の主要UIを維持。従来30教材の英訳原稿を維持、新規30教材の英語タイトルのみ追加。新規本文・個別ヒントは日本語。翻訳状態を言語画面に明記。全言語の完全翻訳・医学監修は未完了。

## 今回実行した検証（Chromium / 模擬ストレージ）
- TEST-LESSONS008.txt: 168 checks（60件の位置設定から実UIボタン操作による観察・訓練・収集、30個別ヒント、重複報酬防止、展示ページ、言語、画面切替等）。移動経路を実際に歩く完走試験ではない。
- TEST-LAND-008.txt: 46 checks（陸上衝突・到達可能性・画面切替）
- TEST-OCEAN-008.txt: 24 checks（海中物理・既存素材）
- TEST-LOCALES-008.txt: 55 checks（旧30教材英訳範囲の確認、40言語選択、模擬保存、RTL）
- TEST-RENDER-008.txt: 61 checks（60モデルのCanvas実ピクセル、JSエラーなし）
- 計354チェック。重複チェックを含む。前版の73項目の旧回帰スクリプト全体は今回未再実行、60教材のUI検証で一部を再確認。旧テストに30件前提の記述があるので履歴として保管。
- WebGL実描画、iPhone Safari実機、実ストレージ、性能・発熱、通信、正式課金は未検証。

## 判定
TestFlight HOLD。医学監修、教材の個別処置、リアルな3D生物、海外フィールド、完全翻訳、iOS統合が残る。次はNo.009海外探索の試作（オーストラリア・アマゾン）と並行して既存の素材取得・医学監修準備を継続。追加課金・公開・Apple送信なし。

## 参照元
- https://www.pref.okinawa.jp/kurashikankyo/petgaiju/1018721/1005068/1005069.html
- https://amp.okinawa/marine-dangerous-species/
- https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html
- https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/
- https://www.j-poison-ic.jp/general-public/response-to-a-poisoning-accident/chemical-products/
- https://www.j-poison-ic.jp/general-public/accidents/pet-bottles/
