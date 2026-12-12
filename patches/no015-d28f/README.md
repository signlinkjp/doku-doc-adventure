# No.015-D28-F patch

CC0 素材74点の精査と、日本版へ厳選統合した23モデル（24エントリ）の2段LOD描画。

## ファイル

- `models-d28f.js` … `app/render.js` のクロージャへ注入する描画モジュール（配置計画・常駐管理・バンドル描画・QAフック）。
- `models28f.js` … `data/models28f.js` として置く遅延ペイロード（17バイト頂点＋uint16 index＋3枚のJPEG/PNG）。
- `apply_d28f.py` … render.js への注入・シェーダの `alphaCut`・`models28f` ブリッジ・描画呼び出し・3者コピー。冪等（アンカーは各1回だけ）。
- `test_d28f.py` … 遅延性・常駐上限・LOD・配置・実描画・既存機能の回帰（37項目）。

## 生成

```
python3 work/doku-doc-adventure/d28f/build_models.py   # 選択は d28f/selection.json
python3 patches/no015-d28f/apply_d28f.py
```

`build_models.py` は GLB を読み、モデル（＝マテリアル）単位でエントリを作る。LOD0 は quadric 縮約＋最近傍UV、平面・非マニホールドでは UV 継ぎ目保存クラスタ縮約へ自動フォールバック。LOD1 は同じ手順を低予算で適用。テクスチャは albedo（512/256）＋normal/orm（128/64）に縮小し、`alphaMode` が MASK/BLEND のマテリアルだけ PNG＋`alphaCut` を持つ。
