# No.015-D28-J patch set

`feat/no015-d28i-spatial-audio`（`d7bdace`）に、録音の正式統合・樹木の葉透過修復・
オニカマス骨格の本編統合を入れるためのパッチ群です。**順番に実行**してください。

```sh
cd releases/no015-d27-c
python3 patches/no015-d28j/apply_d28j_audio.py        # AudioH に録音レイヤー（3版）
python3 patches/no015-d28j/apply_d28j_trees.py        # 樹木の描画・alpha・LOD（3版）
python3 patches/no015-d28j/apply_d28j_barracuda.py    # 骨格スキニング（3版）
python3 patches/no015-d28j/apply_d28j_retire_tree.py  # 旧島樹木ペイロード退役
python3 patches/no015-d27c/sync_release.py            # iOS Web / 開発版へ同期
```

前提となるデータファイル（すべて遅延読込・アプリ内）：

| ファイル | 内容 | 生成 |
|---|---|---|
| `data/recorded28i.js` | 水音3本（D28-I 互換キー） | `tools/build_audio.py` |
| `data/recorded28j.js` | 鳥・沖縄セミ・葉風・雨・水中 | `tools/build_audio.py` |
| `data/models28j.js` | 島の樹木・ジャカランダ（葉アルファ修復・2段LOD） | `tools/build_trees.py` |
| `data/barracuda28j.js` | オニカマス（5ボーン・4アニメ・49キー・2段LOD） | `tools/build_barracuda.py` |

`tools/` は再生成用です（`models_lib.py` は D28-F のビルド関数を再利用）。
録音の権利と出典は `research/audio-d28j/README.md`、数値監査は `audio-audit-d28j.json`。

テスト：

```sh
cd releases/no015-d27-c/japan/web && python3 test_d28j.py 9201 japan
cd quiz && node test-audio-d28j.cjs && node test-barracuda-d28j.cjs
```

実装の詳細と未確認点は `docs/NO015-D28J-TREES-AUDIO-RIG.md`。
