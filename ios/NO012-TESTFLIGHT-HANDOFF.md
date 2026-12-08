# No.012 TestFlight 更新指示

1. 既存TestFlight側の最新ブランチと照合し、正式Bundle ID・Team・署名・既存修正を維持。仮Bundle IDをそのまま使用しない。
2. 同梱 `DokuDoc/Web/index.html` の全画面UI・8方向スティック、`DokuDoc/AppDelegate.swift` の端まで表示するWebViewとsafe-area同期を統合する。WebとiOS同梱HTMLは同一。
3. Version 0.12.0 / Build 2は仮。App Store Connectに登録済みのVersionおよび最新Build番号に合わせて増加する。
4. Xcodeでビルド。横左右・縦、ノッチとホームインジケータ、スクロール可能なメニュー/図鑑/設定、二本指移動＋カメラ、離指停止、回転・アプリ中断、海中潜水・浮上、保存復元、オフライン、FREE/PRO境界を実機で確認する。
5. WebGL実描画と性能計測。失敗時は修正し、既存の医学監修前警告を残す。No.011のTESTFLIGHT-HANDOFF.mdも参照（バージョン番号は本指示優先）。
6. 正式署名・Archive validation後、承認された内部テストの範囲でTestFlight配布。一般公開、課金、外部テスター配布は今回の対象外。
