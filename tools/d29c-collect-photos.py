#!/usr/bin/env python3
"""D29-C: acquire one real photograph per curriculum target from Wikimedia Commons.

Only CC0 / Public Domain / CC BY 2.0-4.0 files (commercial use allowed, no
ShareAlike, no NC/ND) are accepted; every accepted file is recorded with its
file page, direct URL, licence, author, pixel size, SHA-256 of the downloaded
original and of the resized app copy.

Writes:
  releases/no015-d27-c/{development,japan}/web/assets/photos29c/photo/<id>.jpg
  releases/no015-d27-c/{development,japan}/web/assets/photos29c/thumb/<id>.jpg
  research/d29c-photo-ledger.json

Usage: python3 tools/d29c-collect-photos.py [--only id,id] [--limit N]
"""
import argparse
import hashlib
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = 'https://commons.wikimedia.org/w/api.php'
UA = os.environ.get('DOKU_COMMONS_USER_AGENT') or (
    'DokuDocAdventureResearch/1.0 (educational app asset provenance; contact: signlink.jp@gmail.com)')
TARGETS = os.path.join(ROOT, 'research', 'd29b-photo-targets.json')
TAXA = os.path.join(ROOT, 'research', 'd29c-photo-taxa.json')
LEDGER = os.path.join(ROOT, 'research', 'd29c-photo-ledger.json')
WEB_ROOTS = [
    os.path.join(ROOT, 'releases', 'no015-d27-c', 'development', 'web'),
    os.path.join(ROOT, 'releases', 'no015-d27-c', 'japan', 'web'),
]
OUT_REL = os.path.join('assets', 'photos29c')

ALLOWED_LICENSE = re.compile(r'^(cc0|public domain|pd-|cc by (2\.0|2\.5|3\.0|4\.0)$)', re.I)
BAD_TITLE = re.compile(r'\b(map|range|distribution|gbif|diagram|illustration|drawing|sketch|chart|logo|icon|taxobox|plate|lithograph|engraving|holotype)\b', re.I)
TOO_CLOSE = re.compile(r'([pé]dicell|close[- ]?up|macro|detail|denticle|scale|spine close|mouth|teeth|dissect|x[- ]?ray|microscope)', re.I)


def clean(html):
    text = re.sub(r'<[^>]*>', ' ', str(html or ''))
    text = (text.replace('&amp;', '&').replace('&quot;', '"').replace('&#39;', "'")
            .replace('&nbsp;', ' ').replace('&lt;', '<').replace('&gt;', '>'))
    return re.sub(r'\s+', ' ', text).strip()


def api(params):
    params = dict(params, format='json', formatversion='2')
    url = API + '?' + urllib.parse.urlencode(params)
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Api-User-Agent': UA})
            with urllib.request.urlopen(req, timeout=30) as res:
                return json.load(res)
        except urllib.error.HTTPError as err:
            if err.code in (429, 503) and attempt < 2:
                time.sleep(3 * (attempt + 1))
                continue
            raise
        except (urllib.error.URLError, TimeoutError):
            if attempt < 2:
                time.sleep(2 * (attempt + 1))
                continue
            raise


def license_ok(short, url):
    short = clean(short)
    if not short:
        return False
    if re.match(r'^cc0', short, re.I):
        return 'publicdomain/zero' in (url or '') or not url
    if re.match(r'^public domain', short, re.I) or re.match(r'^pd[- ]', short, re.I):
        return True
    return bool(re.match(r'^cc by (2\.0|2\.5|3\.0|4\.0)$', short, re.I))


def licence_url_ok(url):
    if not url:
        return True
    u = url.lower()
    return ('creativecommons.org/licenses/by/2.0' in u or 'creativecommons.org/licenses/by/2.5' in u
            or 'creativecommons.org/licenses/by/3.0' in u or 'creativecommons.org/licenses/by/4.0' in u
            or 'creativecommons.org/publicdomain/zero/1.0' in u
            or 'creativecommons.org/publicdomain/mark/1.0' in u)


def search(term, limit=20):
    return api({'action': 'query', 'generator': 'search', 'gsrsearch': term,
                'gsrnamespace': '6', 'gsrlimit': str(limit), 'prop': 'imageinfo',
                'iiprop': 'url|mime|size|extmetadata', 'iiurlwidth': '1280'})


def candidates(term, genus, require_genus=True, taxon=None, identification='genus'):
    data = search(term)
    pages = (data.get('query') or {}).get('pages') or []
    pages.sort(key=lambda p: p.get('index', 999))
    return candidates_from_pages(pages, genus, taxon, identification, require_genus)


def candidates_from_pages(pages, genus, taxon=None, identification='genus', require_genus=True):
    out = []
    for p in pages:
        info = (p.get('imageinfo') or [{}])[0]
        if not info or info.get('mime') != 'image/jpeg':
            continue
        meta = info.get('extmetadata') or {}
        short = (meta.get('LicenseShortName') or {}).get('value', '')
        lurl = (meta.get('LicenseUrl') or {}).get('value', '')
        if not license_ok(short, lurl) or not licence_url_ok(lurl):
            continue
        source = info.get('descriptionurl', '')
        if not source.startswith('https://commons.wikimedia.org/wiki/File:'):
            continue
        url = info.get('thumburl') or info.get('url')
        if not url or not re.match(r'^https://(upload|thumb)\.wikimedia\.org/', url):
            continue
        if not info.get('width') or min(info['width'], info['height']) < 400:
            continue
        artist = clean((meta.get('Artist') or {}).get('value', ''))
        title = p.get('title', '')
        desc = clean((meta.get('ImageDescription') or {}).get('value', ''))
        blob = (title + ' ' + desc).lower()
        matched_title = False
        if requirement := (taxon if identification == 'species' else genus):
            if identification == 'species':
                matched_title = requirement.lower() in title.lower()
            else:
                # genus is a capitalised word on its own; "Cissus erosa" must not match "Erosa"
                matched_title = bool(re.search(r'\b' + re.escape(requirement) + r'\b', title))
        matched_desc = bool(requirement) and requirement.lower() in desc.lower()
        if require_genus and not matched_title:
            continue
        score = 0
        if matched_title:
            score += 8
        elif matched_desc:
            score += 4
        if re.match(r'^cc0', clean(short), re.I):
            score += 3
        elif re.match(r'^public domain', clean(short), re.I):
            score += 2
        if artist:
            score += 2
        if max(info['width'], info['height']) >= 1500:
            score += 1
        if BAD_TITLE.search(title):
            score -= 8
        if TOO_CLOSE.search(title):
            score -= 5
        if any(w in blob for w in ('specimen', 'stuffed', 'dead')):
            score -= 1
        out.append({'score': score, 'title': title, 'info': info, 'meta': meta,
                    'short': clean(short), 'licenseUrl': lurl, 'source': source,
                    'url': url, 'artist': artist, 'desc': desc})
    out.sort(key=lambda c: -c['score'])
    return out


def by_title(title, taxon, identification, min_px=500):
    data = api({'action': 'query', 'titles': title, 'prop': 'imageinfo',
                'iiprop': 'url|mime|size|extmetadata', 'iiurlwidth': '1280'})
    pages = (data.get('query') or {}).get('pages') or []
    return [c for c in candidates_from_pages(pages, taxon.split()[0] if taxon else '', taxon, identification, False)
            if min(c['info']['width'], c['info']['height']) >= min_px]


INAT = 'https://api.inaturalist.org/v1'


def inaturalist(term, genus):
    """Second source: iNaturalist research-grade observations whose photo licence is
    CC0 or CC BY (set per photo by the observer). Used only when Commons has no
    eligible file for the taxon."""
    taxa = api_get(INAT + '/taxa?' + urllib.parse.urlencode({'q': term, 'per_page': '5', 'rank': 'species,genus,family,order'}))
    results = taxa.get('results') or []
    if not results:
        return []
    hit = next((t for t in results if t['name'].lower() == term.lower()), results[0])
    obs = api_get(INAT + '/observations?' + urllib.parse.urlencode({
        'taxon_id': str(hit['id']), 'photo_license': 'cc0,cc-by', 'quality_grade': 'research',
        'per_page': '30', 'order_by': 'votes'}))
    out = []
    for ob in obs.get('results') or []:
        for ph in ob.get('photos') or []:
            code = (ph.get('license_code') or '').lower()
            if code not in ('cc0', 'cc-by'):
                continue
            url = re.sub(r'/(square|small|medium)\.', '/large.', ph.get('url', ''))
            if not url.startswith('https://inaturalist-open-data.s3.amazonaws.com/'):
                continue
            dims = ph.get('original_dimensions') or {}
            attribution = clean(ph.get('attribution') or '')
            artist = re.sub(r'^\(c\)\s*', '', attribution)
            artist = re.sub(r',\s*some rights reserved.*$', '', artist).strip() or 'iNaturalist observer'
            out.append({
                'score': 9, 'title': '%s (iNaturalist observation %s)' % (hit['name'], ob.get('id')),
                'info': {'width': dims.get('width') or 1024, 'height': dims.get('height') or 768},
                'meta': {}, 'short': 'CC0 (iNaturalist)' if code == 'cc0' else 'CC BY (iNaturalist)',
                'licenseUrl': ('https://creativecommons.org/publicdomain/zero/1.0/' if code == 'cc0'
                               else 'https://creativecommons.org/licenses/by/4.0/'),
                'source': ob.get('uri') or ('https://www.inaturalist.org/observations/%s' % ob.get('id')),
                'url': url, 'artist': artist, 'desc': 'iNaturalist research-grade observation of ' + hit['name'],
                'licenseNote': 'Licence declared per photo on iNaturalist by the observer (CC BY version as declared).',
            })
            break
    return out


def observation_photo(obs_id, taxon, photo_hint=None):
    ob = api_get(INAT + '/observations/' + str(obs_id)).get('results', [{}])[0]
    photos = ob.get('photos') or []
    if photo_hint:
        photos = [ph for ph in photos if str(photo_hint) in ph.get('url', '')] or photos
    for ph in photos:
        code = (ph.get('license_code') or '').lower()
        if code not in ('cc0', 'cc-by'):
            continue
        url = re.sub(r'/(square|small|medium)\.', '/large.', ph.get('url', ''))
        if not url.startswith('https://inaturalist-open-data.s3.amazonaws.com/'):
            continue
        dims = ph.get('original_dimensions') or {}
        attribution = clean(ph.get('attribution') or '')
        artist = re.sub(r'^\(c\)\s*', '', attribution)
        artist = re.sub(r',\s*some rights reserved.*$', '', artist).strip() or 'iNaturalist observer'
        return {'score': 20, 'title': '%s (iNaturalist observation %s)' % (taxon, obs_id),
                'info': {'width': dims.get('width') or 1024, 'height': dims.get('height') or 768},
                'meta': {}, 'short': 'CC0 (iNaturalist)' if code == 'cc0' else 'CC BY (iNaturalist)',
                'licenseUrl': ('https://creativecommons.org/publicdomain/zero/1.0/' if code == 'cc0'
                               else 'https://creativecommons.org/licenses/by/4.0/'),
                'source': 'https://www.inaturalist.org/observations/%s' % obs_id,
                'url': url, 'artist': artist, 'desc': 'iNaturalist observation of ' + taxon,
                'licenseNote': 'Licence declared per photo on iNaturalist by the observer (CC BY version as declared).'}
    return None


def api_get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as res:
                return json.load(res)
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 * (attempt + 1))
    return {}


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Referer': 'https://commons.wikimedia.org/'})
    with urllib.request.urlopen(req, timeout=60) as res:
        declared = int(res.headers.get('content-length') or 0)
        if declared > 12000000:
            raise ValueError('too large: %d bytes' % declared)
        return res.read()


def shrink(raw, longest, quality):
    img = Image.open(io.BytesIO(raw))
    img = img.convert('RGB')
    img.thumbnail((longest, longest), Image.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, 'JPEG', quality=quality, optimize=True, progressive=True)
    return img, buf.getvalue()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only')
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--resume', action='store_true', help='keep records already in the ledger and skip those ids')
    args = ap.parse_args()

    targets = json.load(open(TARGETS, encoding='utf-8'))['targets']
    taxa = json.load(open(TAXA, encoding='utf-8'))['taxa']
    ov_path = os.path.join(ROOT, 'research', 'd29c-photo-overrides.json')
    overrides = json.load(open(ov_path, encoding='utf-8'))['items'] if os.path.exists(ov_path) else {}
    ledger = {'status': 'approved local reference photos', 'generated': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
              'source': 'Wikimedia Commons API', 'licensePolicy': 'CC0, Public Domain, CC BY 2.0/2.5/3.0/4.0 only',
              'identifications': 'species = file title/description matched the scientific name; genus/higher = labelled reference photo',
              'records': [], 'failures': []}
    if args.only:
        want = set(args.only.split(','))
        targets = [t for t in targets if t['id'] in want]
    if args.resume and os.path.exists(LEDGER):
        old = json.load(open(LEDGER, encoding='utf-8'))
        for rec in old.get('records') or []:
            path = os.path.join(WEB_ROOTS[0], OUT_REL, 'photo', rec['id'] + '.jpg')
            if os.path.exists(path):
                ledger['records'].append(rec)
        done = {r['id'] for r in ledger['records']}
        targets = [t for t in targets if t['id'] not in done]
    if args.limit:
        targets = targets[:args.limit]

    for web in WEB_ROOTS:
        os.makedirs(os.path.join(web, OUT_REL, 'photo'), exist_ok=True)
        os.makedirs(os.path.join(web, OUT_REL, 'thumb'), exist_ok=True)

    for i, t in enumerate(targets):
        tid = t['id']
        tax = taxa.get(tid) or {}
        terms = tax.get('terms') or [t.get('taxon') or t['name']]
        ident = tax.get('identification', 'genus')
        taxon_name = tax.get('taxon') or terms[0]
        genus = taxon_name.split()[0]
        picked = None
        tried = []
        ov = overrides.get(tid)
        if ov:
            if ov.get('observation'):
                try:
                    best = observation_photo(ov['observation'], ov.get('taxon') or taxon_name, ov.get('photo'))
                    if best:
                        picked = ('iNaturalist observation %s (manual review)' % ov['observation'], best)
                except Exception as err:
                    tried.append('override observation error: %s' % err)
            elif ov.get('title'):
                try:
                    cands = by_title(ov['title'], taxon_name, ident, ov.get('min', 500))
                    if cands:
                        picked = (ov['title'] + ' (manual review)', cands[0])
                except Exception as err:
                    tried.append('override title error: %s' % err)
        for term in ([] if picked else terms):
            tried.append(term)
            try:
                cands = candidates(term, genus, ident != 'higher', taxon=taxon_name, identification=ident)
            except Exception as err:  # network hiccup: move on to the next term
                tried.append('error: %s' % err)
                time.sleep(1)
                continue
            if cands:
                good = [c for c in cands if c['score'] >= (6 if ident != 'higher' else 3)]
                whole = [c for c in good if not TOO_CLOSE.search(c['title'])]
                if whole or good:
                    picked = (term, (whole or good)[0])
                    break
            time.sleep(0.6)
        if not picked:
            try:
                inat = inaturalist(taxon_name, genus)
                if inat:
                    picked = (taxon_name + ' [iNaturalist]', inat[0])
            except Exception as err:
                tried.append('inat error: %s' % err)
        if not picked:
            ledger['failures'].append({'id': tid, 'name': t['name'], 'terms': tried, 'reason': 'no eligible CC0/PD/CC BY photo found'})
            print('[%3d/%d] %-16s FAIL' % (i + 1, len(targets), tid), flush=True)
            continue
        term, c = picked
        try:
            raw = fetch(c['url'])
        except Exception as err:
            ledger['failures'].append({'id': tid, 'name': t['name'], 'terms': tried, 'reason': 'download failed: %s' % err})
            print('[%3d/%d] %-16s DL-FAIL' % (i + 1, len(targets), tid), flush=True)
            continue
        if raw[:2] != b'\xff\xd8':
            ledger['failures'].append({'id': tid, 'name': t['name'], 'reason': 'not a JPEG'})
            continue
        try:
            sat = Image.open(io.BytesIO(raw)).convert('HSV').getchannel('S')
            mean_sat = sum(sat.resize((64, 64)).getdata()) / 4096
        except Exception:
            mean_sat = 99
        if mean_sat < 12:
            ledger['failures'].append({'id': tid, 'name': t['name'], 'reason': 'near-grayscale image (%.0f), likely a plate' % mean_sat})
            print('[    ] %-16s SKIP grey %.0f' % (tid, mean_sat), flush=True)
            continue
        try:
            img, big = shrink(raw, 1000, 82)
            _, thumb = shrink(raw, 240, 78)
        except Exception as err:
            ledger['failures'].append({'id': tid, 'name': t['name'], 'reason': 'resize failed: %s' % err})
            continue
        for web in WEB_ROOTS:
            with open(os.path.join(web, OUT_REL, 'photo', tid + '.jpg'), 'wb') as fh:
                fh.write(big)
            with open(os.path.join(web, OUT_REL, 'thumb', tid + '.jpg'), 'wb') as fh:
                fh.write(thumb)
        meta = c['meta']
        credit = c['artist'] or 'Wikimedia Commons contributor'
        ledger['records'].append({
            'id': tid,
            'name': t['name'],
            'taxon': tax.get('taxon'),
            'identification': tax.get('identification', 'genus'),
            'searchTerm': term,
            'fileTitle': c['title'],
            'source': c['source'],
            'downloadUrl': c['url'],
            'license': c['short'],
            'licenseUrl': c['licenseUrl'] or ('https://creativecommons.org/publicdomain/mark/1.0/' if 'public domain' in c['short'].lower() else ''),
            'credit': credit,
            'creditRaw': clean((meta.get('Artist') or {}).get('value', '')),
            'description': c['desc'][:300],
            'original': {'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(),
                         'width': c['info']['width'], 'height': c['info']['height']},
            'appPhoto': {'path': 'assets/photos29c/photo/%s.jpg' % tid, 'bytes': len(big),
                         'sha256': hashlib.sha256(big).hexdigest(), 'width': img.width, 'height': img.height},
            'appThumb': {'path': 'assets/photos29c/thumb/%s.jpg' % tid, 'bytes': len(thumb),
                         'sha256': hashlib.sha256(thumb).hexdigest()},
            'retrieved': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
            'review': 'Species identity is the uploader/Commons claim matched to the scientific name; the app shows a do-not-identify-from-photo warning.',
            'licenseNote': c.get('licenseNote'),
        })
        print('[%3d/%d] %-16s %-28s %s %.0fKB' % (i + 1, len(targets), tid, c['short'], c['title'][:40], len(big) / 1024), flush=True)
        time.sleep(0.8)

    with open(LEDGER, 'w', encoding='utf-8') as fh:
        json.dump(ledger, fh, ensure_ascii=False, indent=1)
    total = sum(r['appPhoto']['bytes'] for r in ledger['records'])
    print(json.dumps({'acquired': len(ledger['records']), 'failures': len(ledger['failures']),
                      'appBytes': total, 'ledger': LEDGER}, ensure_ascii=False))

if __name__ == '__main__':
    sys.exit(main())
