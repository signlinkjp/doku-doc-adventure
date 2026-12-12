# d27c-lab — QL-007 クイズラボ・毒成分辞典の本編組み込み

QL-007（`quiz/`）を D27-C 本編へ、初回起動の重さを変えずに組み込むためのパッチ置き場です。

| file | role |
|---|---|
| `build_lab_bank.py` | `quiz/quiz-bank.json` から `japan/web/quiz-lab/bank.js`（問題・辞典・出典・教材）と `models.js`（3D観察メッシュ）と `models-manifest.json`（出典・sha256・ライセンス）を生成。`engine.js` / `ui.js` / `observe3d.js` は QL-007 のままバイト一致で複製 |

## 実行順（リポジトリ直下から）

```
python3 releases/no015-d27-c/patches/d27c-lab/build_lab_bank.py .
python3 releases/no015-d27-c/patches/d27c/sync_release.py releases/no015-d27-c
```

手で編集した本編側のファイル（生成物ではない）:

- `japan/web/index.html` … クイックメニューに `#quizLabBtn` / `#quizDictBtn` と `.labline` の CSS（合計 +821B）
- `japan/web/app/main.js` … `loadQuizLab()` / `openQuizLab()` の小さなブートストラップ、図鑑（`#quizLabOpen` / `#quizDictOpen`）と博士の研究所（`#docQuizLab` / `#docQuizDict`）からの導線
- `japan/web/quiz-lab/lab.js` … 遅延ローダー・オーバーレイ・戻り先・画面切替時のスクロール復帰
- `japan/web/quiz-lab/storage.js` … `doku.quiz.lab.*` の保存。D28-A 以降は `window.localStorage` を差し替えず、`DokuQuizStorage.store` だけが `dokuQuizSave` ブリッジ経由でネイティブ `QuizStore`（`DokuDocJapan/quiz-v1.json`）へ書き抜ける。ゲームのセーブ（`save-v1.json`）とは keys も経路も分離したまま
- `japan/web/quiz-lab/ui.js` … QL-007 とバイト一致。保存だけ `DokuQuizStorage.store` 経由（未定義なら localStorage へフォールバック）
- `japan/web/quiz-lab/lab.css` … 本編の配色に合わせたスコープ付きスタイル
- `japan/web/test_quizlab_d27c.py` … 組み込みE2E（42項目）

## 公開ビルドのルール

- `release_blocked: true` の3Dメッシュ8点（D27-C `data/wild.js` 由来・商用条件未確認）は**出力に含めない**。
  それらを使っていた5問（`QL6-0044`〜`QL6-0048`）は問題文・選択肢・解説をそのまま残し、3D観察の参照だけを外す。
- 収録する20点はすべて `source_path` がこのリポジトリ内で解決し、sha256 が一致することを `build_lab_bank.py` が確認する。
  メッシュは `models.js` に埋め込み済みで、実行時に GLB を読むことはない（`source_path` は出典記録）。
