#!/usr/bin/env python3
"""D29-C: wire the 100 bundled photographs into the field guide (図鑑) UI.

- photoCardD29 prefers the D29-C manifest (100 real photos with credit + licence)
- new 実物写真図鑑 gallery button in the field-guide modal
- index.html loads data/photos29c.js before app/main.js
Runs against the development and japan web trees plus the iOS bundled copy.
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEBS = [os.path.join(ROOT, 'releases', 'no015-d27-c', p, 'web')
        for p in ('development', 'japan')] + [
    os.path.join(ROOT, 'releases', 'no015-d27-c', 'japan', 'ios', 'DokuDoc', 'Web')]

OLD_FN = ("function photoCardD29(e){const p=window.DokuPhotoApprovedD29B?.[e.id]||photoSourcesD29[e.id],ja=locale()==='ja';"
          "if(!p)return '<p class=\"muted\">'+(ja?'実物写真は準備中です。':'Verified photograph pending.')+'</p>';"
          "return '<figure class=\"photoD29\">'+(p.local?'<img loading=\"lazy\" decoding=\"async\" src=\"'+esc(p.local)+'\" alt=\"'+esc(p.taxon)+'\">':"
          "'<p class=\"muted\">'+(ja?'アプリ内写真は準備中です。':'Bundled photograph pending.')+'</p>')"
          "+'<figcaption>'+esc(p.taxon)+' · '+(ja?'写真だけで種を判定しないでください。':'Do not identify species from a photo alone.')"
          "+'<br><a class=\"source\" href=\"'+esc(p.source)+'\">'+(ja?'実物写真の出典':'Photograph source')+'</a> · '+esc(p.credit)"
          "+' · <a class=\"source\" href=\"'+esc(p.licenseUrl)+'\">License</a>'+(p.local?' · resized':'')+'</figcaption></figure>'}")

NEW_FN = ("const photosD29C=(window.DokuPhotosD29C&&window.DokuPhotosD29C.photos)||{};\n"
          "function photoCardD29(e){const p=window.DokuPhotoApprovedD29B?.[e.id]||photosD29C[e.id]||photoSourcesD29[e.id],ja=locale()==='ja';\n"
          " if(!p)return '<p class=\"muted\">'+(ja?'実物写真は準備中です。':'Verified photograph pending.')+'</p>';\n"
          " const img=p.photo?'<img loading=\"lazy\" decoding=\"async\" src=\"'+esc(p.photo)+'\" alt=\"'+esc(p.taxon)+'\">':"
          "(p.local?'<img loading=\"lazy\" decoding=\"async\" src=\"'+esc(p.local)+'\" alt=\"'+esc(p.taxon)+'\">':"
          "'<p class=\"muted\">'+(ja?'アプリ内写真は準備中です。':'Bundled photograph pending.')+'</p>');\n"
          " const qual=p.identification&&p.identification!=='species'?' · '+(ja?'同属・上位分類の参考写真':'genus/higher reference photo'):'';\n"
          " return '<figure class=\"photoD29\">'+img+'<figcaption>'+esc(p.taxon)+qual+'<br>'+(ja?'写真だけで種を判定しないでください。':'Do not identify species from a photo alone.')"
          "+'<br><a class=\"source\" href=\"'+esc(p.source)+'\">'+(ja?'実物写真の出典':'Photograph source')+'</a> · '+esc(p.credit)+' · '"
          "+'<a class=\"source\" href=\"'+esc(p.licenseUrl)+'\">'+esc(p.license||'License')+'</a></figcaption></figure>'}\n"
          "function photoGalleryD29(){const ja=locale()==='ja',list=Object.entries(photosD29C);\n"
          " list.sort((a,b)=>String(a[1].name||'').localeCompare(String(b[1].name||''),'ja'));\n"
          " open((ja?'実物写真図鑑 ':'Photo guide ')+list.length+(ja?'種':' photos'),'<p class=\"muted\">'+(ja?"
          "'Wikimedia Commons と iNaturalist から、CC0・パブリックドメイン・CC BY（商用可）の写真だけを100点収録しています。撮影者・出典・ライセンスは各写真の下に表示します。写真だけで種を判定しないでください。':"
          "'100 photographs licensed CC0, public domain or CC BY from Wikimedia Commons and iNaturalist. Every entry shows its author, source and licence. Do not identify species from a photo alone.')+'</p>'"
          "+list.map(([id,p])=>'<div class=\"tile photoD29\" data-no-translate><h3>'+esc(p.name)+'</h3><p class=\"tag\">'+esc(p.taxon)+(p.identification&&p.identification!=='species'?(ja?'（同属・上位分類）':' (genus/higher)'):'')+'</p>'"
          "+'<img loading=\"lazy\" decoding=\"async\" src=\"'+esc(p.photo)+'\" alt=\"'+esc(p.name)+'\" style=\"max-height:240px\">'"
          "+'<p class=\"muted\">'+esc(p.credit)+' · <a class=\"source\" href=\"'+esc(p.licenseUrl)+'\">'+esc(p.license)+'</a> · <a class=\"source\" href=\"'+esc(p.source)+'\">'+(ja?'出典':'source')+'</a></p></div>').join(''))}")

OLD_BTN = "${btn('quizDictOpen',locale()==='ja'?'📖 毒成分辞典（50項目）':'📖 Toxin dictionary (50 items)')}</div>"
NEW_BTN = ("${btn('quizDictOpen',locale()==='ja'?'📖 毒成分辞典（50項目）':'📖 Toxin dictionary (50 items)')}"
           "${btn('photoGuideD29',locale()==='ja'?'📷 実物写真図鑑（'+(window.DokuPhotosD29C?DokuPhotosD29C.count:0)+'種）':'📷 Photo guide ('+(window.DokuPhotosD29C?DokuPhotosD29C.count:0)+')')}</div>")

OLD_HANDLER = "$('quizDictOpen').onclick=()=>openQuizLab('dict',book);"
NEW_HANDLER = "$('quizDictOpen').onclick=()=>openQuizLab('dict',book);$('photoGuideD29').onclick=()=>photoGalleryD29();"

OLD_SCRIPT = '<script src="app/main.js"></script>'
NEW_SCRIPT = '<script src="data/photos29c.js"></script>\n<script src="app/main.js"></script>'

for web in WEBS:
    main = os.path.join(web, 'app', 'main.js')
    s = open(main, encoding='utf-8').read()
    for old, new, label in ((OLD_FN, NEW_FN, 'photoCardD29'), (OLD_BTN, NEW_BTN, 'booklab button'),
                            (OLD_HANDLER, NEW_HANDLER, 'gallery handler')):
        if new.split('\n')[0] in s and label == 'photoCardD29':
            continue
        assert s.count(old) == 1, (web, label, s.count(old))
        s = s.replace(old, new)
    open(main, 'w', encoding='utf-8').write(s)
    index = os.path.join(web, 'index.html')
    h = open(index, encoding='utf-8').read()
    if 'data/photos29c.js' not in h:
        assert h.count(OLD_SCRIPT) == 1, (index, 'script tag')
        h = h.replace(OLD_SCRIPT, NEW_SCRIPT)
        open(index, 'w', encoding='utf-8').write(h)
    print('patched', web)
