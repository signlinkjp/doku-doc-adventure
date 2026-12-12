# assets/models/new-cc0 — 新規受領CC0素材の軽量版（2026-12-12）

D27-C のあとに追加受領した6点の原本から作成した、モバイル/Web組み込み検討用の軽量GLBです。
**本編 `releases/no015-d27-c` のコード・データはこのフォルダをまだ読み込んでいません**（配置と記録のみ）。
シロマダラ（`cc0___dinodon_orientale-…glb`）は落ち葉ごとスキャンしたダイオラマ型で軽量化に適さず、軽量版を作っていません。

| ファイル | 種 | バイト | 三角形 | 元の原本 | 権利の状態 |
|---|---|---|---|---|---|
| `japanese-pit-viper-lite.glb` | ニホンマムシ | 286,948 | 7,996 | `cc0___japanese_pit_viper_g._blomhoffii-fdd735ae….glb`（13.1MB / 288,861tri） | ファイル名の `cc0___` 表記のみ。配布元の個別ページ・作者・取得日は未記録 |
| `okinawa-pit-viper-lite.glb` | ヒメハブ（沖縄ハブ） | 1,055,364 | 25,390 | `cc0___okinawa_pit_viper_o._okinavensis-490c7bfb….glb`（24.5MB / 548,528tri） | 同上 |
| `striped-snake-lite.glb` | シマヘビ | 320,092 | 9,999 | `cc0___striped_snake_elaphe_quadrivirgata-d2935a86….glb`（54.6MB / 1,401,776tri） | 同上 |
| `coral-prionastraea-lite.glb`（**このリポジトリには未収録**） | サンゴ（Prionastraea spectabilis） | 1,553,508 | 50,000 | `Prionastraea_spectabilis-150k-4096_std-9291028741….glb`（11.4MB / 150,000tri） | **ライセンス表記なし**。Smithsonian Open Access の CC0 と推定するが未確認。標本か生体かの区別も未確認。公開リポジトリへの再配布を避けるため、復元用ZIP（`downloads/`）にのみ収録 |
| `rock-moss-set-lite.glb` | 苔の岩セット | 181,508 | 5,500 | `rock_moss_set_01_1k.gltf-0808e62d….zip`（Poly Haven, 1.94MB / 63,127tri） | Poly Haven の CC0（同梱パックの `licenses/polyhaven-license.txt`）。D27-C の景観で 5,501tri 版が導入済みの重複 |

SHA-256（このフォルダの軽量GLB）:

```
(収録外) 6b2d27b6b104417a835b35bb6809cb8389ad8402f5167feebe02bc4731a37901  coral-prionastraea-lite.glb
35f83ea27cd45a2c8cabd132d16548df61de54f2779483ea0a12d0f3097095db  japanese-pit-viper-lite.glb
743d044df612b0e0d6f34f47382cc11e81770405eb1dd67078075af5d55df9e7  okinawa-pit-viper-lite.glb
d8e4029dcc0db8611e5ac7a43b9132ff37eff02c94fadeaf07da4f53a84861a0  rock-moss-set-lite.glb
551e741d5a862b3773ff3658b57e05749bc9513776012c02c02da25b30d8d3f6  striped-snake-lite.glb
```

`manifest.json` は受領時の検品結果（原本・軽量版のバイト数、三角形数、頂点数、テクスチャ、生成時間）をそのまま保持したものです。
軽量版の三角形数・バイト数は今回 glTF ヘッダと JSON チャンクを読み直して一致を確認しました（サンゴを含む5ファイルで確認し、`glTF` magic・version 2・宣言長と実長一致。リポジトリに収録したのはそのうち4ファイル）。

## 公開前のゲート（重要）

- サンゴ（`coral-prionastraea-lite.glb`）は権利未確認のため、**研究・内部確認限定**。公開ビルド・ストア・SNSへ出さない。このリポジトリにも置いていない（復元用ZIPのみ）。
- ヘビ3種は CC0 表記の原本から作っていますが、作者・配布元URL・取得日・ライセンス証跡が揃っていません。`research/world-w001/asset-candidates.json` と `sources.json` に候補を記録しているので、承認後に `asset registry`（原本URL・作者・取得日時・ライセンス証跡・ハッシュ・LOD・種同定・公開可否）へ移す。
- 種の同定・毒性・分布は未確認。教材の危険生物として表示する場合は、生物の専門家による同定と地域情報の確認が別途必要。
- 実機（iPhone）でのメモリ・FPS・発熱は未測定。D27-C の遅延読込と3体キャッシュに載せる設計は未着手。
