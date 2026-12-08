# DOKU DOC ADVENTURE!! — No.011 / Build 1 引き継ぎ

## 作業基点と提出条件
- Web v0.11.0（No.010の69教材、8探索地域、40言語選択基盤、博士・救助・FREE/PRO体験を維持）。
- `DokuDoc.xcodeproj` の共有 scheme `DokuDoc` を開く。Version 0.11.0 / Build 1。最低OS iOS 16.0 は暫定設定。Bundle ID `com.example.dokudocadventure` は仮。既存登録と照合し、正式Bundle IDとTeamに置換すること。Appleの登録/署名情報は未確認。
- Mac上で、Appleの現行要件を満たすXcode・SDKを使用する。参考: https://developer.apple.com/jp/support/upcoming-requirements/ ; https://developer.apple.com/jp/help/app-store-connect/manage-builds/upload-builds/ 。
- 既存の医療教材は未監修。内部開発者の操作・描画テスト用途に限定。外部配布、医療判断への使用、公開、課金は不可。

## Mac上で実施する検証
1. `xcodebuild -list -project DokuDoc.xcodeproj`
2. `xcodebuild -project DokuDoc.xcodeproj -scheme DokuDoc -configuration Debug -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build`。実機ビルドは正規署名設定後に行う。Linuxでは未実行。
3. Simulatorで起動、8フィールド、69教材、救助、博士、図鑑、装備、PRO体験、40言語選択、描画品質を確認。Simulatorでは物理iPhoneの性能評価はしない。
4. iPhoneで横両方向・縦回転、ノッチ・ホームインジケータ、入力解除、潜水・浮上、地形衝突を確認。横を推奨するがOSの回転ロックには従う。強制回転しない。
5. 機内モードで初回起動・再起動。バックグラウンド復帰・強制終了・再起動の保存確認。日本語名、言語、ポイント、コレクション、装備、地域、設定を照合。現在の実装は水深を再起動時に復元しない（安全に水面から再開する既存挙動）。移動中の保存は概ね0.5秒毎、イベント時は随時。プロセス終了直前の未保存分は保証しない。
6. WKWebViewのWebGL実描画確認、コンテキスト喪失時の復旧/代替描画、実測FPS・メモリ・発熱・電池消費。実機で保存ブリッジのmain-frame URL制限が正しく機能することを確認。外部資料リンクはユーザーの操作時にSafari等で開くことを検証。
7. PrivacyInfo.xcprivacyを実装・依存・実ビルドのprivacy reportに照合。連絡先と正式プライバシーポリシーURL、年齢レーティング、Apple登録、暗号化申告等を確認。未確認情報を推測で登録しない。
8. 合格ログ、スクリーンショット、失敗時の修正を記録。内部テスト用Archiveを作る前に、正式Bundle ID・Team・Version/Build番号と対象テスターを確認。Archive validation後、Appleへのアップロードは承認を得てから。配布は内部テスト専用を優先する。https://developer.apple.com/jp/help/app-store-connect/test-a-beta-version/add-internal-testers

## 未完成・リリースゲート
- iOSコンパイル、Simulator、実機、署名、IPA、Archive、アップロードは全て未実施。
- WebGL実描画・ネイティブ保存連携・回転・オフライン実起動は未確認。Swift保存単体と模擬JS連携だけを検証。
- 医学監修、38言語の詳細教材完全翻訳、リアル外部3D素材、広域マップ、通信・課金は未完成。これらを提供済みと表示しない。
- 追加費用やGitHub Actionsを伴う作業は今回実行していない。
