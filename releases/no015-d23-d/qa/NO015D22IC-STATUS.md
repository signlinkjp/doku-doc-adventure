# No.015-D22-I-C — 樹冠改善・高速パッチ
基点: D22-I-B 両HTML。原本は変更なし。Tree Small 02 は今回の実行環境に受領されていない。
- 01/02の既存の葉（3,600枚/6,500枚）の中心位置を維持し、各葉の寸法を1.24倍に変更。面積は理論上1.5376倍（重なりを考慮しない）。三角形数は35,627/45,660のまま。形状の退化面検査は両版・両樹木で0件。
- 実素材の葉に限定した両面の法線方向補正と最低環境光・透過光風の補正を追加。葉以外の既存描画を維持し、描画後に材質フラグをリセットする。
- 日本版・開発版の全script node --check 4/4合格。
- Xvfb+Chromium実描画試験を並列実行したが時間上限で中断し、成功ログ・画像なし。シェーダーのGPUコンパイル、実際の見た目、FPS、全回帰試験、iOS統合、GitHub同期、TestFlightは未確認/未実施。
- 追加外部素材取得・課金なし。教材や音源のコードは変更していない。
- 再現: /mnt/dataにDOKU-DOC-D22IB-Japan.htmlとDOKU-DOC-D22IB-game.htmlを配置、d22ic_work/apply.pyを実行。実描画は test.py Japan または test.py game を xvfb-run -a python で個別実行。Python NumPy、Node、Playwright、Chromiumが必要。
