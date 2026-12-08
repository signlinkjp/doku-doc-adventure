# DOKU DOC ADVENTURE!! v0.5.0 — No.005

基点: DOKU-DOC-ADVENTURE-v0.4.0-No004-source.zip。作業前ZIPは DOKU-DOC-No005-checkpoint.zip（同一バイト）。

## 起動・復元
index.html は外部依存なし。旧 localStorage キーと保存形式を維持。BUILD-MODELS.py は index.no004.html と models.no005.js から再生成する。既存 BUILD-LOCALIZATION.py は No.004 の再生成用であり、No.005の更新は BUILD-MODELS.py を使用する。

## 今回実装
- 全30教材をモデル種別へ対応。連続した蛇の胴体・8段階の波形、タコの8腕、魚のひれ、クラゲの触手、植物・キノコ・貝・ウニ・カニ・生活用品を自作の低ポリゴン形状で描画。種同定用モデルではなく共通形状や色違いを含む。
- アバターの関節風動作、進行方向への向き、装着済みブーツ・スーツの外見、服・肌・帽子色。海中ポーズは暫定。博士の白衣・髪・眼鏡・ネクタイ、陸上の拠点付近での3D表示。
- 観察画面と博士研究所の回転可能な3Dモデルビューア。従来の博士SVG・救助処理は維持。
- 回転対応GPUシェーダーとCanvas2D透視描画。ブラウザの外部通信不要。モデルは自作で外部素材取得なし。
- 既存30教材、40言語の主要UI、日本語/英語教材、5探索フィールド、FREE/PRO体験、ゲームルール・救助の正解・報酬・保存を維持。完全翻訳は未完。

## 検証
Chromium: test_browser.py 73件、test_locales.py 55件、test_models.py 36件、合計164件合格。WebGLが使用できなかったためCanvas2D透視描画経路を検証。保存は模擬ストレージ。実機性能・WebGL実描画・医学監修・海外フィールド・オンライン通信・iOS署名は未検証/未完。追加費用0円。

## 次工程
No.006: 海中移動・水深・衝突判定・生物行動の改善、実機描画性能の確認。リアルな生物モデルは別途品質改善が必要。No.007: 60教材化。TestFlightは未準備。

## v0.6.0 / No.006
Open `index.html` (self-contained). `NO006-STATUS.md` records changes, limitations and tests. `BUILD-OCEAN.py` rebuilds the new HTML from `index.no005.html` and the prepared assets; requires numpy/trimesh. New tests: `test_ocean.py`. Current regression outputs are `TEST-REGRESSION-006.txt`, `TEST-LOCALES-006.txt`, `TEST-MODELS-006.txt`, `TEST-OCEAN.txt`. Older test output and screenshots are retained as history, not new evidence. TestFlight HOLD.
