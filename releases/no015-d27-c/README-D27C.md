# No.015-D27-C (生息環境の精査・景観強化・モーション・CC0素材・iOS同期)

- `japan/web` と `japan/ios/DokuDoc/Web` は同一内容（`index.html` + `app/` + `data/` + `assets/`）。
- `index.html` **22,960 バイト**。初回パースは `data/curriculum.js` + `data/terrain-maps.js` +
  `data/habitat-d27b.js` + `data/habitat-d27c.js` + `app/explore-d27b.js` + `app/explore-d27c.js` +
  `app/motion-d27c.js` + `app/main.js` + `app/render.js` の **1,308,606 バイト**。
  重い3Dデータ（`data/wild.js` ほか10ファイル、約29.7MB）は従来どおり遅延読込。
- 追加の遅延読込は **`data/scenery27c.js`（941KB）だけ**。CC0 の倒木・切り株・根・苔岩6種と
  河川/苔の地表PBRを、縮小テクスチャ（512/256）と軽量メッシュ（各6,000三角形以下）で収録。
  `window.d26Data.props27c` 経由で D26 の遅延キューとは独立に読み込みます。
- 100教材 = 76野生 + 24展示。**生息環境の未確認（candidate）は 0**。各教材は
  `habitats`（林床・倒木・水辺・湿地・岩場・砂浜・潮だまり・サンゴ礁 など）に整合する地点へ配置。
- 景観: 起伏（最大0.68m）、小川（森143.9m・本土219.4m）、沼（r7.2/8.6m）、倒木26本（当たり判定あり）、
  苔岩・切り株、森の下草、砂浜の汀線と潮だまり8か所、サンゴ礁の礁庭。
- モーション: GLB4モード追加（這行・遊泳・待機・威嚇）＋手続き7プロファイル（観察距離で誇示）。
- テスト: `test_d27c.py`（日本53項目／開発版49項目）、D26回帰 `test_d26.py` 38項目、
  D27-B `test_d27b.py` 26項目 — すべて PASS / 0 FAIL。
- 未実施: 実機 fps 実測、Xcode 署名アーカイブ、TestFlight、`main` push、App Store Connect。
- 医療教材は未監修・内部テスト用です。景観と生息環境はすべてゲーム内の架空配置です。
