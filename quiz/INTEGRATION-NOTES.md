# quiz/ — QL-007 クイズラボのリポジトリ配置メモ

2026-12-12 に `DOKU-DOC-QL007-quiz-lab.zip`（102ファイル）をそのまま展開したもの。中身は QL-007 の成果物で、こちらで問題文・辞典・模型は書き換えていない。

- 銀行: `quiz-bank.json`（863問・辞典50・模型28・出典282）。QL-006 の532問を完全一致で含む。
- 実装: `engine.js`（出題・採点・履歴）/ `ui.js` / `observe3d.js`（3D観察）/ `preview-shell.html` / `quiz-preview.html`（模型データ内蔵の独立プレビュー・12MB）
- 原本・監査: `authoring/`、`*-original-bank.json`、`semantic-review-*.json`、`distractor-audit-ql007.json`、`coverage.json`、`curriculum-coverage.csv`
- 検証: `test-ql007.cjs`（Node 22）/ `test-ui-ql007.py`（Playwright + Chromium）/ `test-results-*.txt` / `ui-test-results-*.txt`
- `doku-doc-cc0-assets/`（追加）: `quiz-bank.json` の各模型 `source_path` が指す CC0 モデル（Kenney Nature Kit・Quaternius）とライセンス原文。UNIFIEDパック `04_ASSETS/01_CC0_RECEIVED/doku-doc-cc0-assets` から models と licenses のみを置いた。これで `source_path` 20件がすべて解決する。テクスチャ・音声は復元用ZIP側。

## 状態

- **本編 `releases/no015-d27-c` に組み込み済み（2026-12-12）。** 本編は `quiz-lab/` を開いた時にだけ遅延読込し、
  ここ（`quiz/`）の成果物は書き換えていない。生成物は `patches/d27c-lab/build_lab_bank.py` が作る。
  公開ビルドでは `release_blocked` の模型8点を除外し、それを使っていた5問は3D参照のみ外している
  （`releases/no015-d27-c/japan/web/quiz-lab/models-manifest.json` に根拠を記録）。旧412問・HP/RP・既存セーブは無変更で、
  学習履歴は独立キー `doku.quiz.lab.QL006` のまま。iOS は `QuizStore.swift`（`dokuQuizSave` ブリッジ）で永続化する。
- 863問すべて `review: editorial_candidate`。専門家監修前で、生物同定・毒性・治療の判断には使えない。
- 模型のうち高精細8点は `release_blocked: true`、素材5点は権利未確認。フラグはメタデータで、公開ビルドからの自動除外を保証しない。公開前に種同定と商用ライセンスの確認が要る。
- 効果音ラボの32音は再配布禁止のため同梱していない。
