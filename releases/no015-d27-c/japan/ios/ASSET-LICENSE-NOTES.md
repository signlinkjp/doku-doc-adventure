# DOKU DOC ADVENTURE!! No.005-B 素材取得・検査（部分完了）
2026-12-08 JST / 追加費用0円

No.005-A の41候補を維持。直接URL8件のHEAD再試行は全件DNSエラー。別経路で公開GitHubリポジトリ Hidencod/tge-assets のKenney Nature KitのGLB 3件のbase64実データを取得、復元しGit blob SHA-1が一致した。原本は quarantine/ に保存。第三者ミラーのためKenneyの配布元原本とのバイト同一性は未確認。ミラーREADMEとNature KitカタログにCC0表記あり。作者の公式ページは今回アクセス不可。実素材の利用判断は環境背景に限定し、公開前に公式原本の条件を再確認する。

- ground-grass: 2三角形、1,576B
- ground-riveropen: 8三角形のうち面積ゼロ2枚を除去し6三角形、修正版1,532B。原本1,852Bは維持。川の水面タイルであり海洋環境全体ではない。
- cliff-corner-rock: 12三角形、2,360B
- prepared/ の3件はTrimesh再読み込み、有限座標、インデックス、非退化三角形、境界整合性に合格。完全なglTF仕様検証、実機描画、衝突、ライセンス最終承認、ゲーム統合は未実施。軽量化のためのポリゴン削減は不要と判断。
- MIRROR-QUEUE.tsv: 草・建物・道路・船・人物の24個別GLBについてパス、サイズ、Git blob SHAを取得。実体は未取得。fetch_mirror.py は既定でドライラン。ネット環境で --fetch を実行することで隔離取得を試行できる。実取得試験は未実施。海中サンゴ、魚、毒生物スキャン、ジャングル樹木、音源の取得は未完。
- 既存ゲームZIP SHA256 c8628909b88e7f23e4f5291664079dd3d990273972805c2665c10d927914ae4f と一致、変更なし。既存164項目は再実行していない。TestFlight保留。

## 出典
- https://kenney.nl/assets/nature-kit
- https://github.com/Hidencod/tge-assets (README: Kenney CC0)
- https://creativecommons.org/publicdomain/zero/1.0/
- https://github.com/TMHSDigital/Free-Game-Dev-Assets/blob/main/catalog/3d/kenney-nature-kit.md

## 次工程
ネット接続環境で公式配布元を優先して取得。24件のキューは補助経路。ASSET-PROVENANCE.json, ASSET-QA.json の形式で個別確認。海中素材と実物生物を優先。No.006のゲーム本体へは審査済み素材だけを取り込む。

## QL-007 クイズラボの3D観察モデル（2026-12-12 追加）

`Web/quiz-lab/models.js` に埋め込んだ20点は、`quiz/doku-doc-cc0-assets/` の Kenney Nature Kit と
Quaternius（Creatures / Fish）由来の CC0 メッシュを頂点・面に変換したもの。`quiz-lab/models-manifest.json` に
1点ずつ `source_path`・sha256・ライセンスを記録し、ビルド時に全件の一致を確認しています（実行時に GLB は読みません）。
CC0 の原文は `quiz/licenses/`（`CC0-1.0-legalcode.txt`・`kenney-nature-kit-License.txt`・`quaternius-license.txt`）。

`release_blocked: true` だった8点（`wild_octo` / `wild_lion` / `wild_seasnake` / `wild_cone` / `wild_jelly` /
`wild_jp_lilyvalley` / `wild_jp_digitalis` / `wild_puffer`）は D27-C `data/wild.js` 由来で商用条件が未確認のため、
**公開ビルドには含めていません**。それらを使っていた5問（`QL6-0044`〜`QL6-0048`）は3D観察の参照のみ外しています。
模型は模式表示で、種同定・食用判定・治療判断には使用できません。
