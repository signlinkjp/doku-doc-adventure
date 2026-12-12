import json,csv,re,hashlib, pathlib, collections, zipfile, struct
P=pathlib.Path(__file__).parent
BASE=pathlib.Path('/mnt/data/ql006/DOKU-QUIZ-LAB/topic-research-100.json')
S={
'ok':'https://www.pref.okinawa.jp/kurashikankyo/petgaiju/1018721/1005054.html',
'ok_nies':'https://www.nies.go.jp/biodiversity/invasive/DB/detail/30190.html',
'jp':'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/index.html',
'who':'https://www.who.int/news-room/questions-and-answers/item/snakebite-envenoming',
'asia':'https://academic.oup.com/view-large/522540122',
'cobra':'https://nationalzoo.si.edu/animals/king-cobra',
'komodo':'https://nationalzoo.si.edu/animals/komodo-dragon',
'loris':'https://nationalzoo.si.edu/animals/pygmy-slow-loris',
'inland':'https://australian.museum/learn/animals/reptiles/inland-taipan/',
'brown':'https://australian.museum/learn/animals/reptiles/eastern-brown-snake/',
'qld':'https://environment.qld.gov.au/wildlife/animals/living-with/snakes/frequent-questions',
'qld2':'https://www.detsi.qld.gov.au/our-department/news-media/down-to-earth/meet-queenslands-most-dangerous-animals',
'sydney':'https://australian.museum/learn/animals/spiders/sydney-funnel-web-spider/',
'southsydney':'https://australian.museum/learn/animals/spiders/southern-sydney-funnel-web-spider-atrax-montanus/',
'marine':'https://www.qld.gov.au/emergency/safety/recreation/dangerous-marine',
'stingray':'https://www.schn.health.nsw.gov.au/factsheets/marine-bites-stings',
'platypus':'https://www.nhm.ac.uk/discover/what-does-snake-venom-do-to-you.html',
'stingtree':'https://parks.qld.gov.au/before-you-visit/visit-with-care/be-wildlife-aware',
'mamba':'https://animaldiversity.org/accounts/Dendroaspis_polylepis/',
'gaboon':'https://nationalzoo.si.edu/animals/gaboon-viper',
'puff':'https://nationalzoo.si.edu/animals/puff-adder',
'usa':'https://www.cdc.gov/niosh/outdoor-workers/about/venomous-snakes.html',
'spiders':'https://www.cdc.gov/niosh/outdoor-workers/about/venomous-spiders.html',
'gila':'https://nationalzoo.si.edu/animals/gila-monster',
'frogs':'https://nationalzoo.si.edu/animals/poison-frogs',
'plants':'https://www.cdc.gov/niosh/outdoor-workers/about/poisonous-plants.html',
'mush':'https://www.cdph.ca.gov/Programs/CCDPHP/DEODC/EHIB/Pages/EIS/Poisonous-Mushrooms.aspx',
'morel':'https://www.fda.gov/food/outbreaks-foodborne-illness/investigation-illnesses-morel-mushrooms-may-2023',
'uk':'https://www.nhm.ac.uk/discover/should-we-be-scared-of-british-snakes.html',
'hogweed':'https://www.nidirect.gov.uk/news/be-aware-giant-hogweed-and-avoid-contact',
'plantlist':'https://www.poison.org/articles/plant',
'nswplants':'https://www.schn.health.nsw.gov.au/factsheets/poisonous-or-harmful-plants-and-children',
}
# region, japanese label, taxon or group, rank, category, exposure concept, original learning note, sources, parent lesson ID
raw='''沖縄|サキシマハブ|Protobothrops elegans|species|爬虫類|咬傷|八重山の在来分布と沖縄島への移入を区別する教材。|ok,ok_nies|
沖縄|ドクウツボ|Gymnothorax javanicus|species_candidate|魚類|食品由来|シガテラ関連魚として掲載される。学名と地域分布の追加照合が必要。|jp|ciguatera
沖縄|オニカマス|Sphyraena barracuda|species_candidate|魚類|食品由来|シガテラ関連魚。外見から毒性を決められないことを学ぶ。|jp|ciguatera
沖縄|バラハタ|Variola louti|species_candidate|魚類|食品由来|シガテラ関連魚。魚の種類と食品安全の判断を区別する。|jp|ciguatera
沖縄|バラフエダイ|Lutjanus bohar|species_candidate|魚類|食品由来|シガテラ関連魚として掲載。地域限定の分布資料を追加する。|jp|ciguatera
日本|アブラソコムツの食品安全|Lepidocybium flavobrunneum|species_candidate|魚類|食品由来|厚労省の異常脂質関連魚。毒生物とは分けて食品安全教材とする。学名は追加確認。|jp|
日本|バラムツの食品安全|Ruvettus pretiosus|species_candidate|魚類|食品由来|厚労省の異常脂質関連魚。毒生物とは分けて食品安全教材とする。学名は追加確認。|jp|
日本|アブラボウズの食品安全|Erilepis zonifer|species_candidate|魚類|食品由来|厚労省の異常脂質関連魚。毒生物とは分けて食品安全教材とする。学名は追加確認。|jp|
アジア|インドコブラ|Naja naja|species|爬虫類|咬傷|インドの公衆衛生上重要な毒ヘビの一種。地域によって問題となる種が異なる。|who|
アジア|ラッセルクサリヘビ|Daboia russelii|species|爬虫類|咬傷|南アジアに分布するクサリヘビ科の教材。|who,asia|
アジア|インドアマガサヘビ|Bungarus caeruleus|species|爬虫類|咬傷|南アジアのコブラ科。インドの重要な毒ヘビの一種。|who,asia|
アジア|ノコギリヘビ|Echis carinatus|species|爬虫類|咬傷|南アジアのクサリヘビ科。地域差の学習対象。|who,asia|
アジア|オビアマガサヘビ|Bungarus fasciatus|species|爬虫類|咬傷|南アジアのコブラ科。近縁種との分類比較に使う。|asia|
アジア|セイロンマムシ類（Hypnale hypnale）|Hypnale hypnale|species|爬虫類|咬傷|南アジアのクサリヘビ科。資料上インドとスリランカで扱われる。|asia|
アジア|Hypnale nepa|Hypnale nepa|species|爬虫類|咬傷|スリランカのクサリヘビ科の比較教材。和名要確認。|asia|
アジア|Hypnale zara|Hypnale zara|species|爬虫類|咬傷|スリランカのクサリヘビ科の比較教材。和名要確認。|asia|
アジア|キングコブラ類|Ophiophagus|genus|爬虫類|咬傷|ヘビを主な食物とする。近年の分類改訂を考慮し属単位で仮登録。|cobra|
アジア|コモドオオトカゲ|Varanus komodoensis|species|爬虫類|咬傷|現生最大のトカゲ。毒だけでなく動物との距離の重要性を学ぶ。|komodo|
アジア|ピグミースローロリス|Xanthonycticebus pygmaeus|species_candidate|哺乳類|咬傷|毒を持つ霊長類の教材。属名の分類更新を確認する。|loris|
オセアニア|ナイリクタイパン|Oxyuranus microlepidotus|species|爬虫類|咬傷|オーストラリア内陸部の生態を学ぶ。|inland|
オセアニア|イースタンブラウンスネーク|Pseudonaja textilis|species|爬虫類|咬傷|オーストラリアの環境に適応するコブラ科。|brown|
オセアニア|沿岸タイパン|Oxyuranus scutellatus|species|爬虫類|咬傷|オーストラリアのタイパン類比較教材。|qld2|
オセアニア|キングブラウンスネーク|Pseudechis australis|species|爬虫類|咬傷|別名マルガスネーク。ブラウンスネーク類との名前・分類の違い。|qld,brown|
オセアニア|シドニージョウゴグモ|Atrax robustus|species|節足動物|咬傷|近年分類された近縁種と比較する。|sydney|
オセアニア|ミナミシドニージョウゴグモ（仮訳）|Atrax montanus|species|節足動物|咬傷|2025年の分類研究を踏まえた近縁種教材。|southsydney|
オセアニア|イルカンジクラゲ類|Irukandji jellyfish|group|刺胞動物|刺傷|北部豪州の海洋危険生物。単一種として扱わない。|marine|jelly
オセアニア|カモノハシ|Ornithorhynchus anatinus|species|哺乳類|刺傷|雄の毒を伴う構造を哺乳類の進化として学ぶ。|platypus|
オセアニア|刺す樹木（stinging tree）|Dendrocnide|genus_candidate|植物|接触|豪州の森林における接触危害の教材。種別は追加資料が必要。|stingtree|
オセアニア|アカエイ類（豪州編）|stingrays|group|魚類|刺傷|海底生物との接触を避ける海洋安全教材。|stingray|
アフリカ|ブラックマンバ|Dendroaspis polylepis|species|爬虫類|咬傷|アフリカのコブラ科。生物の危険性と人との遭遇を区別する。|mamba|
アフリカ|ガボンアダー|Bitis gabonica|species|爬虫類|咬傷|森林の落ち葉に溶け込む模様を持つ。|gaboon|
アフリカ|パフアダー|Bitis arietans|species|爬虫類|咬傷|アフリカの広い地域で見られるクサリヘビ科。|puff|
北米|ガラガラヘビ類|Crotalinae rattlesnakes|group|爬虫類|咬傷|尾の警告音だけに頼らないことを学ぶ。|usa|
北米|アメリカマムシ類（copperheads）|Agkistrodon copperheads|group|爬虫類|咬傷|森林や岩場などの環境で見られる。マムシとは別の分類。|usa|
北米|ヌママムシ類|Agkistrodon cottonmouths|group|爬虫類|咬傷|米国南東部の水辺に関連する教材。|usa|
北米|サンゴヘビ類|American coral snakes|group|爬虫類|咬傷|似た模様の無毒種もいる。模様だけで安全判定しない。|usa|
北米|クロゴケグモ類|Latrodectus black widows|group|節足動物|咬傷|北米のゴケグモ類。国内のセアカゴケグモと種を混同しない。|spiders|
北米|ドクイトグモ|Loxosceles reclusa|species_candidate|節足動物|咬傷|北米のbrown recluse。種別の分布資料を追加する。|spiders|
北米|アメリカドクトカゲ|Heloderma suspectum|species|爬虫類|咬傷|毒を持つトカゲの比較教材。|gila|
北米|ポイズンアイビー類|Toxicodendron poison ivy|group|植物|接触|接触性皮膚炎を起こす植物群。葉の枚数だけでは判定しない。|plants|
北米|ポイズンオーク類|Toxicodendron poison oak|group|植物|接触|地域による植物の姿の違いを学ぶ。|plants|
北米|ポイズンスマック|Toxicodendron vernix|species_candidate|植物|接触|小葉の形態が他のウルシ類と異なる。|plants|
北米|タマゴテングタケ|Amanita phalloides|species|菌類|食品由来|北米でも誤食事故が確認される。採食判断には使わない。|mush|
北米|Western destroying angel|Amanita ocreata|species|菌類|食品由来|北米西部で食中毒の原因となる菌類。|mush|
北米|シャグマアミガサタケ類（false morels）|false morels|group|菌類|食品由来|名称の似た菌類を外見だけで食用判断しない。|morel|fungi
南米|ヤドクガエル類|Dendrobatidae|family|両生類|接触・誤食|毒を持つカエルの多様性を扱う。|frogs|
南米|モウドクフキヤガエル|Phyllobates terribilis|species_candidate|両生類|接触・誤食|ヤドクガエル類の種別教材。学名の個別照合を追加する。|frogs|
南米|ジャララカ|Bothrops jararaca|species|爬虫類|咬傷|毒の研究と医薬品開発の関係を学ぶ。|platypus|
欧州|ヨーロッパクサリヘビ|Vipera berus|species|爬虫類|咬傷|英国の在来毒ヘビ。地域によって種類が異なる。|uk|
欧州|ジャイアントホグウィード|Heracleum mantegazzianum|species_candidate|植物|接触|樹液と日光が関係する皮膚危害を学ぶ。|hogweed|
世界共通|イチイ類|Taxus|genus|植物|誤食|有毒植物として園芸・生活安全の教材にする。|plantlist|
世界共通|セイヨウハシリドコロ|Atropa belladonna|species|植物|誤食|有毒なナス科植物。園芸植物の安全管理教材。|nswplants|
世界共通|トウゴマ|Ricinus communis|species|植物|誤食|有毒植物の誤食防止。毒の利用方法や量は扱わない。|nswplants|
世界共通|トウアズキ|Abrus precatorius|species|植物|誤食|有毒植物の誤食防止。毒の利用方法や量は扱わない。|plantlist|
'''
base=json.loads(BASE.read_text()); old_ids={x['id'] for x in base}; rows=[]
for line in raw.strip().splitlines():
 region,name,taxon,rank,cat,exposure,note,refs,parent=line.split('|')
 assert not parent or parent in old_ids
 ids=refs.split(','); key='world-'+hashlib.sha256(taxon.casefold().encode()).hexdigest()[:12]
 rows.append(dict(id=key,ja=name,taxon=taxon,rank=rank,category=cat,region_priority=region,exposure=exposure,learning_note=note,source_urls=[S[x] for x in ids],existing_parent=parent or None,review_status='candidate',distribution_status='地域別詳細未審査',medical_status='専門家監修未実施',publish_allowed=False))
assert len({x['id'] for x in rows})==len(rows)
# Preserve existing IDs; candidates must never mutate current game.
old=[dict(legacy_id=x['id'],name=x['name'],scope='legacy_lesson',habitat=x.get('d27c_habitat'),dictionary_ids=x.get('dictionary_ids',[]),mapping_status='要学名照合' if x['id'] not in ['mush3','d17_entoloma'] else '同一和名の教材・統合要検討') for x in base]
for fn,obj in [('world-candidates.json',rows),('legacy100-crosswalk.json',old),('sources.json',S)]: (P/fn).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
with open(P/'world-candidates.csv','w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows([{**x,'source_urls':' '.join(x['source_urls'])} for x in rows])
print('candidate count',len(rows),'region',dict(collections.Counter(x['region_priority'] for x in rows)),'rank',dict(collections.Counter(x['rank'] for x in rows)),'legacy',len(old),'sources',len(S))
