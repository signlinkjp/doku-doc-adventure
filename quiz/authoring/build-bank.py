import json,collections,hashlib,zipfile,io,shutil,re,sys
from pathlib import Path
import trimesh,numpy as np
root=Path(__file__).parent; out=root.parent; bank=json.loads((out/'ql001-original-bank.json').read_text()); internal=json.loads((root/'internal.json').read_text()); entries={x['id']:x for x in internal['entries']}; lex=internal['lex']; bank['version']='QL-002'; bank['catalog']=[{k:e[k] for k in ['id','name','info']} for e in entries.values()]; bank['dictionary']=[dict(id=r[0],category=r[1],name=r[3],topics=r[6],effect=r[7],symptoms=r[9],source='internal_d14_'+r[0],review='inherited_not_individually_reverified') for r in lex]; bank['sources'].update({'internal_'+k:v for k,v in internal['sources'].items()});bank['sources'].update({'official_natural':['厚労省 自然毒リスクプロファイル','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/'],'official_caa':['消費者庁 自然毒','https://www.caa.go.jp/policies/policy/consumer_safety/food_safety/food_safety_portal/natural_poison/'],'official_sea':['沖縄県 海のキケン生物','https://www.pref.okinawa.lg.jp/kurashikankyo/petgaiju/1018721/1005068/1005069.html'],'official_habu':['沖縄県 ハブの分布','https://www.pref.okinawa.lg.jp/kurashikankyo/petgaiju/1018721/1005049/1005057.html'],'official_invasive':['国立環境研究所 タイワンハブ','https://www.nies.go.jp/biodiversity/invasive/DB/detail/30130.html'],'official_spider':['環境省 ゴケグモ','https://kyushu.env.go.jp/wildlife/mat/m_2_8.html'],'official_home':['日本中毒情報センター 家庭の中毒事故','https://www.j-poison-ic.jp/general-public/response-to-a-poisoning-accident/at-home/'],'official_transfer':['日本中毒情報センター 容器移し替え事故','https://www.j-poison-ic.jp/general-public/accidents/pet-bottles/'],'official_bleach':['日本中毒情報センター 漂白中の誤飲','https://www.j-poison-ic.jp/general-public/accidents/bleach/'],'official_mush':['厚労省 毒キノコによる食中毒','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/kinoko/index.html'],'official_pleurocybella':['厚労省 スギヒラタケ','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000143423.html'],'official_dokusasako':['厚労省 ドクササコ','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142713.html'],'model_cc0':['Quaternius 素材配布元','https://quaternius.com/'],'kenney_cc0':['Kenney Nature Kit','https://kenney.nl/assets/nature-kit']})
# Replace obvious overlaps with QL001, preserve coverage; remove misleading implausible options in selected items.
replacements={
 'taiwan':('タイワンハブの資料を外来生物対策教材に用いる理由は？',['人為的な移入後の定着を学べる','沖縄の固有種の進化だけを学べる','海洋生物の回遊を学べる','食中毒統計を学べる'],'人為的な移入後に定着した外来種であり、生態系への影響を学ぶ。'),
 'mush3':('クサウラベニタケの教材で、食用キノコと取り違えた事故を分類する場合は？',['自然毒による誤食事故','化学製品の誤飲事故','毒棘による外傷','食物アレルギーと確定した事故'],'食用のキノコと取り違えた自然毒の食中毒として扱う。'),
 'physalia':('カツオノエボシを扱う海岸の危険生物教材は、どの危険経路を説明する？',['刺胞による負傷','魚の毒棘による負傷','貝毒による食中毒','ヘビの咬傷'],'カツオノエボシは刺胞動物。漂着個体にも触れない。'),
 'jp_neptunea':('エゾバイ科巻貝の教材のテトラミンは、どの種類の食品安全資料に含まれる？',['巻貝の唾液腺毒','二枚貝の下痢性貝毒','魚類の血清毒','魚類の卵巣毒'],'厚労省の分類では巻貝の唾液腺毒として扱われる。'),
 'jp_flyagaric':('ベニテングタケの成分研究で、色や形の観察とは別に必要な証拠は？',['毒成分を調べた信頼できる分析資料','傘の色だけを示す写真','発見地域の地名のみ','同じ属の別種の外見のみ'],'成分の確定には化学的な資料が必要で、外見だけでは分からない。'),
 'waterhemlock':('ドクゼリの内蔵辞典にある毒成分群は？',['シクトキシン類','コルヒチン','強心配糖体','リコリン'],'シクトキシン類が関連づけられている。'),
 'd17_hydrangea':('アジサイの中毒報告では、食品の何に用いられた葉が問題となった事例がある？',['料理の飾り','香辛料として確認された製品','飲料容器の洗浄剤','魚の保存用包装材'],'内蔵教材は料理の飾りとして使われた葉による事例を扱う。'),
 'd17_carp':('コイの自然毒教材を二枚貝の貝毒と同じ分類に入れない理由は？',['魚類の胆のう毒と貝毒は資料上別の分類だから','両者は同じ軟体動物だから','どちらも植物性自然毒だから','どちらも家庭用品の誤飲だから'],'食品安全資料では魚類の胆のう毒と貝毒は別項目である。'),
 'jp_dokusasako':('ドクササコの資料が示す発生場所として適切なのは？',['広葉樹林や竹やぶの地上','海底の砂地','針葉樹の水中の根','海岸の潮だまり'],'厚労省資料では広葉樹林や竹やぶの地上に発生すると説明される。'),
 'jp_pleurocybella':('スギヒラタケの発生基質として公的資料が挙げるのは？',['スギやマツなどの倒木・古株','生きた海藻の表面','草原の昆虫の巣','浅い海のサンゴ礁'],'厚労省資料は針葉樹の倒木や古株に発生すると記載する。'),
 'remover':('除光液の誤飲事故の相談で、容器を確認する意味は？',['製品を特定して成分情報を確認できる','色で健康影響を判定できる','容器の容量が実際の摂取量を証明する','製造国だけで対応が決定する'],'製品の特定に役立つが、実際の摂取量や症状なども専門家に伝える。')}
# explicit reviewed source selections; all other claims are inherited curriculum/editorial only.
external={
 'habu':'official_habu','hime':'official_habu','taiwan':'official_habu','jelly':'official_sea','star':'official_sea','stone':'official_sea','physalia':'official_sea','urchin':'official_sea','seasnake':'official_sea','puffer':'official_natural','shellfood':'official_natural','ciguatera':'official_natural','jp_neptunea':'official_natural','d17_carp':'official_natural','d17_eel':'official_natural','d17_nagazuka':'official_natural','d17_kinshibai':'official_natural','d17_abalone':'official_natural','d17_ishinagi':'official_natural','ok_parrotfish':'official_natural','ok_boxfish':'official_natural','fungi':'official_mush','mush3':'official_caa','d17_entoloma':'official_mush','jp_pleurocybella':'official_pleurocybella','jp_dokusasako':'official_dokusasako','cleaner':'official_home','medicine':'official_home','bleach':'official_bleach','kerosene':'official_home','remover':'official_home','transfer':'official_transfer','d17_redback':'official_spider','d17_brownwidow':'official_spider'}
bytopic=collections.defaultdict(list)
for r in bank['dictionary']:
 for t in r['topics']:bytopic[t].append(r['id'])
for q in bank['questions']:
 q['dictionary_ids']=sorted({k for t in q['topics'] for k in bytopic[t]});q['origin']='QL001';q['primary_topic']=q['topics'][0]
def add(ids,level,prompt,opts,why,typ='single',answers=None,src=None,model=None):
 ids=list(dict.fromkeys(ids)); assert all(i in entries for i in ids); qid=f'QL2-{len(bank["questions"])-47:04d}'; refs=list(dict.fromkeys(['internal_'+entries[i]['src'] for i in ids]+[external[i] for i in ids if i in external]+(src or []))); d=sorted({k for t in ids for k in bytopic[t]});q={'id':qid,'level':level,'type':typ,'topics':ids,'primary_topic':ids[0],'prompt':prompt,'options':[{'id':str(i),'text':v} for i,v in enumerate(opts)],'answer':answers or ['0'],'explanation':why,'hint':'問題で尋ねている分類・関係・根拠を区別して考えよう。','sources':refs,'dictionary_ids':d,'review':'editorial_candidate','origin':'QL002','basis':{'internal_topics':ids,'external_reference_links': [s for s in refs if not s.startswith('internal_')],'note':'内蔵資料の再構成・一部公的資料照合。全問の個別専門監修は未実施。'}}
 if model:q['model']=model;q['hint']='模型を回転させ、体の構造を確認しよう。実物の種や安全性を判断する模型ではありません。'
 bank['questions'].append(q);return q
for f in ['topic-questions.tsv','advanced.tsv','extra.tsv']:
 for line in (root/f).read_text().splitlines():
  ids,l,p,a,b,c,d,w=line.split('|'); ids=ids.split(',');opts=[a,b,c,d];level=int(l)
  if f=='topic-questions.tsv' and ids[0] in replacements:p,opts,w=replacements[ids[0]]
  if f=='advanced.tsv' and p.startswith(('食品安全資料のフグ毒','辞典にはビタミンA','3種類の植物')): # drop over-similar/metadata-heavy items
   continue
  if f=='extra.tsv' and p.startswith(('ヒガンバナ科の教材の名称','強心配糖体を扱う辞典に')):continue
  q=add(ids,level,p,opts,w,'evidence' if level==4 else 'compare' if len(ids)>1 else 'single')
# hand-authored new multi/ordering/matching questions, without diagnosis or treatment steps
multi=[
 (['habu','hime','taiwan'],2,'沖縄県のハブ類の注意資料に掲載されているものをすべて選ぼう。',['ハブ','ヒメハブ','タイワンハブ','ミノカサゴ'],['0','1','2'],'沖縄県の資料はこれらをハブ類として扱う。'),
 (['star','urchin','flowerurchin'],2,'棘皮動物に該当する教材をすべて選ぼう。',['オニヒトデ','ガンガゼ','ラッパウニ','イモガイ'],['0','1','2'],'ヒトデとウニは棘皮動物。イモガイは軟体動物。'),
 (['jelly','firecoral','anemone2'],2,'刺胞動物に該当する教材をすべて選ぼう。',['ハブクラゲ','ミレポラサンゴ','フサウンバチイソギンチャク','ウミケムシ'],['0','1','2'],'クラゲ・ミレポラサンゴ・イソギンチャクは刺胞動物。'),
 (['puffer','octo','d17_kinshibai'],3,'内蔵辞典のテトロドトキシン項目に関連づけられている教材をすべて選ぼう。',['フグの自然毒','ヒョウモンダコ','キンシバイの自然毒','ツキヨタケ'],['0','1','2'],'辞典の関連付けは毒の共通点を示すが、個体の安全性を保証しない。'),
 (['datura','jp_scopolia','d17_brugmansia'],3,'トロパンアルカロイド項目と関連づけられる教材をすべて選ぼう。',['チョウセンアサガオ類','ハシリドコロ','キダチチョウセンアサガオ','ドクツルタケ'],['0','1','2'],'内蔵辞典の関連教材3種。'),
 (['jp_flyagaric','jp_pantherina','mush2'],3,'イボテン酸・ムシモール項目に関連するキノコをすべて選ぼう。',['ベニテングタケ','テングタケ','ツキヨタケ','カキシメジ'],['0','1'],'前二者が関連する。後二者は別の成分の項目がある。'),
 (['d17_hydrangea','jp_pleurocybella','d17_amacha'],4,'原因成分が未確定の教材で、公開時に区別すべきものをすべて選ぼう。',['確認された健康被害の報告','未確定の原因物質','研究の出典と更新状況','未検証の推定を確定した毒成分名として記載'],['0','1','2'],'観察・報告・推定・確定を区別する。'),
 (['puffer','shellfood','d17_carp'],4,'公的食品安全資料をデータ化するとき、独立した欄として持つべきものを選ぼう。',['原因とされる生物・食品','毒成分や健康影響','資料の出典・更新日','色だけによる安全判定'],['0','1','2'],'対象・成分・根拠を区別し、色だけで安全性を判断しない。'),
]
for ids,l,p,o,a,w in multi:add(ids,l,p,o,w,'multi',a)
# Match & sequence items use explicit ordered IDs.
for ids,l,p,rows,opts,w in [(['star','cone','firecoral'],2,'海洋生物の分類を対応させよう。',['オニヒトデ','イモガイ','ミレポラサンゴ'],['棘皮動物','軟体動物','刺胞動物'],'3種の分類は異なる。'),(['mush2','omphalotus','jp_dokusasako'],3,'キノコと内蔵辞典の関連成分を対応させよう。',['ツキヨタケ','カキシメジ','ドクササコ'],['イルジン類','ウスタリン酸','アクロメリン酸類'],'辞典の3項目を照合する。'),(['d17_nagazuka','d17_carp','d17_eel'],3,'魚類の食品安全教材とリスク分類を対応させよう。',['ナガズカ','コイ','ウナギ類'],['卵巣毒','胆のう毒','血清毒'],'厚労省の自然毒分類では別々に扱われる。')]:
 q=add(ids,l,p,opts,w,'match',[str(i) for i in range(len(opts))]);q['rows']=rows
q=add(['d17_redback','d17_brownwidow'],4,'架空の研究所で公的な分類資料の更新を反映する手順を並べよう。',['最新版と更新日を確認','旧版との差分と根拠を記録','監修者が変更を確認','確認済みの変更のみ公開'],'根拠確認と監修を公開前に行う。','order',['0','1','2','3'])
# Use actual mesh from user CC0 ZIP, untextured geometry, no species misrepresentation.
z=zipfile.ZipFile(sys.argv[1]);models={}; licenses=out/'licenses';licenses.mkdir(exist_ok=True)
for n in z.namelist():
 if n.endswith(('kenney-nature-kit-License.txt','quaternius-license.txt','CC0-1.0-legalcode.txt')):(licenses/Path(n).name).write_bytes(z.read(n))
modelspec=[('spider','spider.glb',['d17_redback','d17_brownwidow'],1,'この一般的なクモの模型で、左右の歩脚は何対？',['4対','3対','2対','5対'],'クモの基本的な歩脚は4対。模型は特定種の同定用ではない。'),('frog','frog.glb',['ok_canetoad'],1,'この一般的なカエルの模型で、移動に用いる四肢のうち後肢は何本？',['2本','1本','3本','4本'],'カエルの後肢は左右2本。オオヒキガエルの種同定用模型ではない。'),('snake','snake.glb',['habu','hime','jp_mamushi'],1,'この一般的なヘビの模型では、どのような体の形が表現されている？',['細長く四肢がない体','四肢と幅広い胴体','外骨格と多数の歩脚','左右一対の翼'],'ヘビの一般的な体形を示す。毒ヘビかどうかは模型の外見で判断できない。'),('fish','fish1.glb',['lion','stone','puffer'],2,'一般的な魚の模型で、胴体から突き出て泳ぎに関係する構造は？',['ひれ','触角','歩脚','貝殻'],'魚の一般的な構造。毒棘の有無や実際の種はこの模型では判断できない。'),('mushroom','mushroom_redTall.glb',['fungi','jp_flyagaric'],2,'キノコの模式模型を回転させよう。模型で観察できる部分と、ここからは分からない情報の組み合わせは？',['傘・柄の形／毒成分','毒成分／傘の形','食用可否／柄の形','中毒の有無／傘の色'],'形態の観察と安全性・毒成分の判定は別。赤い模型は特定種を再現していない。'),('stump','stump_old.glb',['mush2','jp_pleurocybella'],2,'この森林の模式素材は何を表している？',['木の切り株','サンゴの群体','貝の殻','草本の花'],'切り株や倒木は一部の菌類の生育基質となる。模型は野外の発生場所や食用を保証しない。')]
for mid,fn,ids,l,p,o,w in modelspec:
 n=next(n for n in z.namelist() if n.endswith('/'+fn)); raw=z.read(n);m=trimesh.load(io.BytesIO(raw),file_type='glb',force='scene').to_geometry();v=np.asarray(m.vertices);v=(v-v.mean(axis=0))/max(np.ptp(v,axis=0));models[mid]={'vertices':np.round(v,5).tolist(),'faces':np.asarray(m.faces).tolist(),'source_path':n,'sha256':hashlib.sha256(raw).hexdigest(),'triangles':len(m.faces),'license':'CC0 (provided asset pack)','note':'generic untextured mesh; no species identification'};add(ids,l,p,o,w,'single',src=['kenney_cc0' if 'kenney' in n else 'model_cc0'],model=mid)
bank['models']=models;bank['target']=1200
# keep existing QL001 IDs and original answer semantics; links added only.
assert len(entries)==100 and set(entries)=={q['primary_topic'] for q in bank['questions']};assert len({q['id'] for q in bank['questions']})==len(bank['questions']);assert len({q['prompt'] for q in bank['questions']})==len(bank['questions']);assert all(r['source'] in bank['sources'] for r in bank['dictionary']);
(out/'quiz-bank.json').write_text(json.dumps(bank,ensure_ascii=False,separators=(',',':')));counts=collections.Counter(q['level'] for q in bank['questions']);by=collections.Counter(q['primary_topic'] for q in bank['questions']);stats={'questions':len(bank['questions']),'new':len(bank['questions'])-48,'levels':dict(counts),'types':dict(collections.Counter(q['type'] for q in bank['questions'])),'topics':len(by),'dictionary':len(lex),'models':len(models),'target_remaining':1200-len(bank['questions']),'primary_topic_counts':dict(by)};(out/'coverage.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2));print(stats)
