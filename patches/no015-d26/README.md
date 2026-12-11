# No.015-D26 build kit (provenance)

D26 のリリースは `releases/no015-d26/` に**完成したソース**として置かれている（ビルド不要でそのまま動く）。
このフォルダは、その生成元と変換器の記録。

- `build_d26.py` — `releases/no015-d23-d` を入力に、D25統合・区画配置・グリッド化・分割出力を行う。
  `python3 build_d26.py <out_dir>`（リポジトリ直下で実行）。
- `convert_glb.py` — オニヒトデGLB → エンジン頂点形式（`star-model.json`）。
  `python3 convert_glb.py <glb> star-model.json 1024 512 84`
- `extract_lib.py` — 一体型HTMLからトップレベル文を切り出す補助。
- `test_d26.py` — D26回帰テスト（各エディションの `web/` に同梱）。
- 旧 `patches/no015-d25/apply_world_scale.mjs` は D26 で本体へ統合済み（履歴として残る）。
