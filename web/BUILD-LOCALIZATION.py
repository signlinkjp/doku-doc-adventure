from pathlib import Path
import json
p=Path(__file__).resolve().parent; h=(p/'index.no003.html').read_text(); rows=[l.strip().split('|') for l in (p/'locales.tsv').read_text().splitlines()]; d={r[0]:r[1:] for r in rows}; en=dict(l.split('|',1) for l in (p/'english.tsv').read_text().splitlines());
h=h.replace('No.003','No.004').replace('v0.3.0','v0.4.0'); h=h.replace('<span id="planBadge" class="pill">FREE · v0.4.0</span>','<div class="brandright"><span id="planBadge" class="pill">FREE · v0.4.0</span><button id="language" aria-label="Language">🌐 日本語</button></div>'); h=h.replace('<div class="stats">','<p id="localeNotice" class="localeNotice" hidden></p><div class="stats">',1); h=h.replace('</style>','.brandright{display:grid;gap:4px;justify-items:end}.brandright button{font-size:11px;padding:5px 8px;max-width:145px;overflow-wrap:anywhere}.localeNotice{font-size:11px;color:#f4d9a3;margin:5px 0 8px;line-height:1.4}.stat,.nav button,.actions button,.docline button{overflow-wrap:anywhere;min-width:0}.localeGrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.localeGrid button{font-size:13px;text-align:start;overflow-wrap:anywhere}.localeGrid button[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}.panel[dir=rtl] .choice{text-align:right}.localeMeta{font-size:11px;color:var(--muted)} </style>',1)
h=h.replace('version:1,zone:',"version:1,locale:'ja',zone:",1)
# In update/say use explicit localized outputs, don't repeatedly traverse whole page. The original JP logic remains unchanged.
h=h.replace("$('message').textContent=t}","$('message').textContent=tr(t)}",1)
h=h.replace("zones[S.zone].icon+' '+zones[S.zone].name+' · '+S.avatar.name","zones[S.zone].icon+' '+tr(zones[S.zone].name)+' · '+(S.avatar.name==='探検家'?tr(S.avatar.name):S.avatar.name)",1)
h=h.replace("(S.pro?'PRO体験':'FREE')+' · v0.4.0'","(S.pro?tr('PRO体験'):'FREE')+' · v0.4.0'",1)
h=h.replace("$('message').textContent=S.zone==='museum'?", "$('message').textContent=tr(S.zone==='museum'?",1).replace("'自由探索中。生物のマーカーや補給箱を探そう。';}","'自由探索中。生物のマーカーや補給箱を探そう。');}",1)
# define language functions before first update call
js=r'''
const LOCALES=__LOCALES__, EN=__EN__;
const locale=()=>Object.hasOwn(LOCALES,S.locale)?S.locale:'ja';
const rtl=()=>['ar','he','fa','ur'].includes(locale());
const coreIndex=Object.fromEntries(LOCALES.ja.slice(1).map((key,i)=>[key,i+1]));
function tr(t){if(locale()==='ja'||typeof t!=='string')return t; if(Object.hasOwn(coreIndex,t))return LOCALES[locale()][coreIndex[t]]; if(Object.hasOwn(EN,t))return EN[t];
  let m=t.match(/^(\s*(?:\d+\.\s+|[^\p{L}\p{N}]+))(.+)$/u); if(m&&m[2]!==t){const val=tr(m[2]);if(val!==m[2])return m[1]+val;}
  m=t.match(/^近くに (.+)：観察または救助訓練ができます。$/); if(m)return 'Nearby: '+tr(m[1])+': observation or rescue training is available.';
  m=t.match(/^(.+?)：(.*)$/); if(m&&Object.hasOwn(EN,m[1])&&Object.hasOwn(EN,m[2]))return EN[m[1]]+': '+EN[m[2]];
  for(const k of ['毒・危険対象図鑑','補給パス','ビーコン ×','ガイド ×','ガイドを使用（','ビーコンでゲーム内救助演出を追加（','課金機能なし。PRO体験では上級を選べます。保存：']) if(t.startsWith(k))return EN[k]+t.slice(k.length).replace(/）/g,')').replace('ブラウザ内','Local browser').replace('利用不可','Unavailable');
  m=t.match(/^(\d+) RP 所持。20 RP → ガイド1冊。$/);if(m)return m[1]+' RP available. 20 RP → 1 guide.';
  m=t.match(/^🥾 (所持|未所持) \/ 🥽 (所持|未所持)$/);if(m)return '🥾 '+tr(m[1])+' / 🥽 '+tr(m[2]);
  return t;
}
function setText(node,t){if(node.textContent!==t)node.textContent=t;}
const staticUI={observe:['🔍 ',4],interact:['✚ ',5],supply:['📦 ',6],doctor:['🩺 ',7],travel:['🌍 ',8],bag:['🎒 ',9],book:['📗 ',10],museum:['🏛 ',11],settings:['⚙ ',12],dive:['',13],surface:['',14]};
function localizeStatic(){const a=LOCALES[locale()];document.documentElement.lang=locale();$('language').textContent='🌐 '+a[0];$('language').setAttribute('aria-label',a[15]);document.querySelectorAll('.stat').forEach((n,i)=>{n.firstChild.nodeValue=a[i+1]});for(const [id,[prefix,i]] of Object.entries(staticUI))setText($(id),prefix+a[i]);setText($('coop'),locale()==='ja'?'🤝 PRO 協力モード':'🤝 PRO co-op');const foot=document.querySelector('.foot');foot.firstChild.nodeValue=locale()==='ja'?'教育用プロトタイプ・医学監修前。実際の事故では現地の救急機関・医療機関の指示に従ってください。':EN['教育用プロトタイプ・医学監修前。実際の事故では現地の救急機関・医療機関の指示に従ってください。'];setText(document.querySelector('.kbd'),locale()==='ja'?' PC：WASD / 矢印キーで移動。':' PC: WASD / arrow keys to move.');$('localeNotice').hidden=locale()==='ja';setText($('localeNotice'),locale()==='en'?'English draft · Educational content is not medically reviewed.':a[0]+' UI preview · Details: English draft / 日本語 fallback · Not medically reviewed.');update();}
function localizeModal(){const panel=document.querySelector('.panel');panel.dir=rtl()?'rtl':'ltr';if(locale()==='ja')return;const walker=document.createTreeWalker(panel,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(n.parentElement.closest('[data-no-translate],input,textarea,script,style'))continue;let v=n.nodeValue, t=v.trim();if(!t)continue;let next=tr(t);if(next!==t)n.nodeValue=v.replace(t,next);}for(const img of panel.querySelectorAll('img[alt]'))img.alt=tr(img.alt);}
function languages(){open(locale()==='ja'?'言語 / Language':'Language / 言語',`<p data-no-translate class="localeMeta">日本語：原文（医学監修前） / English: draft full lesson translation / Other languages: main UI only; details use English or Japanese fallback.</p><div class="localeGrid" data-no-translate>${Object.entries(LOCALES).map(([code,v])=>`<button data-locale="${code}" aria-pressed="${code===locale()}">${v[0]}<br><small>${code==='ja'?'原文':code==='en'?'English draft':'UI preview'}</small></button>`).join('')}</div>`);document.querySelectorAll('[data-locale]').forEach(b=>b.onclick=()=>{S.locale=b.dataset.locale;save();localizeStatic();close();});}
'''.replace('__LOCALES__',json.dumps(d,ensure_ascii=False)).replace('__EN__',json.dumps(en,ensure_ascii=False))
h=h.replace('const selfScenes=',js+'\nconst selfScenes=',1)
h=h.replace("$('overlay').hidden=false;}function close()","$('overlay').hidden=false;localizeModal();}function close()",1)
h=h.replace("$('close').onclick=close;","$('close').onclick=close;$('language').onclick=languages;new MutationObserver(()=>localizeModal()).observe($('modalBody'),{childList:true,subtree:true,characterData:true});localizeStatic();",1)
# reset retains language; settings direct link is separate header (no duplicate panel)
h=h.replace('S=initial();save();close()','S={...initial(),locale:locale()};save();close()',1)
# bug original default value from translation not affecting avatar input. Keep original ja.
(p/'index.html').write_text(h)
print('languages',len(d),'english',len(en))
