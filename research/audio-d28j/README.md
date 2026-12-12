# No.015-D28-J 録音素材の出典と権利

本編に同梱している自然録音は、すべて **CC0 1.0** または **パブリックドメイン** の録音です。
音源ファイルそのものは `releases/no015-d27-c/japan/web/data/recorded28i.js`（水音）と
`recorded28j.js`（生物・気象）に入っており、どちらもアプリ内のローカルファイルのみを読みます
（外部通信・マイク入力なし）。

加工は `patches/no015-d28j/tools/build_audio.py`（モノラル化 → 区間選定 → 0.4 秒クロスフェードで
継ぎ目を閉じる → ピーク/RMS 正規化 → 16-bit PCM WAV）。ハッシュ・ピーク・継ぎ目差分は
`audio-audit-d28j.json` に記録しています。

## 1. 水音（D28-H 引き継ぎ分・Wikimedia Commons / パブリックドメイン）

| key | 録音 | 作者 | 出典 | ライセンス |
|---|---|---|---|---|
| coast-wave | On a pebble beach | earthcalling | https://commons.wikimedia.org/wiki/File:On_a_pebble_beach.ogg | Public domain |
| stream | Shallow small river with stony riverbed | stephan | https://commons.wikimedia.org/wiki/File:Shallow_small_river_with_stony_riverbed.ogg | Public domain |
| forest-rivulet | Welling rivulet in the woods | stephan | https://commons.wikimedia.org/wiki/File:Welling_rivulet_in_the_woods.ogg | Public domain |

3件とも Commons のファイルページを本作業で再確認し、`LicenseShortName = Public domain` を確認済み。
D28-I のインストーラーが期待するスロット名（`coast-wave` / `stream` / `forest-rivulet`）と
ファイル名 `data/recorded28i.js` はそのまま維持しています。

## 2. 生物・気象（D28-J で追加・Freesound CC0 1.0）

| key | 録音 | 作者 | 出典 | ライセンス |
|---|---|---|---|---|
| birds | Japan_Kashiwa_Birds_24Bit_96KHz_MS-Stereo | RutgerMuller | https://freesound.org/people/RutgerMuller/sounds/361918 | CC0 1.0 |
| cicada | Yambal Okinawa 230925_006_Stereo | Hataken | https://freesound.org/people/Hataken/sounds/718280 | CC0 1.0 |
| wind-leaves | Wind through Palm Trees | klangfabrik | https://freesound.org/people/klangfabrik/sounds/423800 | CC0 1.0 |
| rain | Light Rain on Woodland Floor and Running Stream | thinkingfish | https://freesound.org/people/thinkingfish/sounds/695571 | CC0 1.0 |
| underwater | underwater | yosarrian | https://freesound.org/people/yosarrian/sounds/179927 | CC0 1.0 |

- `cicada` は **沖縄で録られた夏の森（セミ＋昆虫）** の実録音です。沖縄の森の環境音として使います。
- カリブ海のイルカ録音（Freesound 161691, CC0）は、沖縄の音環境と誤認されないよう D28-H に続き除外。
- Freesound のライセンスは Openverse API（`license=cc0`）と各サウンドページで確認。CC0 のため
  表示義務はありませんが、出典をここに残します。

## 3. 使っていない・見送った音

| 候補 | 理由 |
|---|---|
| 日本 Cicada（macdaddyno1 321591） | ピーク 1.38（クリップ）で音が割れている |
| Hydrophone Underwater movements（JavierZumer 422657） | 船のエンジン音が支配的で海の環境音にならない |
| Underwater ambience（Merrick079 567347） | 合成音的なうねりで「実録音」として不適切 |
| Night crickets（RutgerMuller 361874/361875） | 夜の虫は沖縄の昼の森のミックスに合わないため今回は未使用（同梱はしない） |

## 4. 音の配置（ゾーン別ミックス）

| ゾーン | 録音レイヤー |
|---|---|
| forest | birds 0.55 / cicada 0.34 / wind-leaves 0.30（＋川の位置音） |
| mainland | birds 0.60 / wind-leaves 0.28 |
| asia_east | birds / cicada / wind-leaves |
| asia_southeast | birds / cicada / wind-leaves |
| amazon | rain / birds / cicada（熱帯雨林） |
| australia | birds / wind-leaves |
| beach・asia_coast | wind-leaves 0.20（＋波の位置音） |
| sea・reef | underwater（＋合成の水中ベッド） |
| town・museum | 録音なし（合成ベッドのみ／無音） |

合成ベッドは録音再生中は 0.16 倍に下げ、録音が読めない環境では従来どおり 0.4 倍で鳴ります
（音が消えないフォールバック）。デコード済みバッファは 4 本・6MB までに制限し、LRU で解放します。
