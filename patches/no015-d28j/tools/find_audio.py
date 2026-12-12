#!/usr/bin/env python3
"""Search Wikimedia Commons for public-domain / CC0 nature recordings (D28-J)."""
import json
import sys
import urllib.parse
import urllib.request

API = 'https://commons.wikimedia.org/w/api.php'
UA = 'DokuDocAssetBot/1.0 (https://github.com/signlinkjp/doku-doc-adventure)'


def get(params):
    url = API + '?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r)


def search(q, limit=25):
    d = get({'action': 'query', 'list': 'search', 'srsearch': q, 'srnamespace': 6,
             'srlimit': limit, 'format': 'json'})
    return [x['title'] for x in d.get('query', {}).get('search', [])]


def info(titles):
    out = []
    for i in range(0, len(titles), 20):
        chunk = titles[i:i + 20]
        d = get({'action': 'query', 'titles': '|'.join(chunk), 'prop': 'imageinfo',
                 'iiprop': 'url|size|extmetadata|mediatype|sha1', 'format': 'json'})
        for page in d.get('query', {}).get('pages', {}).values():
            ii = page.get('imageinfo', [{}])[0]
            md = ii.get('extmetadata', {})
            out.append({
                'title': page['title'],
                'url': ii.get('url'),
                'bytes': ii.get('size'),
                'w': ii.get('width'), 'h': ii.get('height'),
                'duration': ii.get('duration'),
                'license': md.get('LicenseShortName', {}).get('value'),
                'usage': md.get('UsageTerms', {}).get('value'),
                'artist': (md.get('Artist', {}).get('value') or '')[:120],
                'desc': (md.get('ImageDescription', {}).get('value') or '')[:160],
            })
    return out


def ok_license(lic):
    l = (lic or '').lower()
    return ('cc0' in l or 'public domain' in l or l.startswith('pd') or 'pd-' in l
            or 'no restrictions' in l)


if __name__ == '__main__':
    queries = sys.argv[1:] or ['forest birds dawn chorus filetype:audio']
    seen = {}
    for q in queries:
        try:
            titles = search(q)
        except Exception as e:
            print('ERR search', q, e)
            continue
        try:
            for it in info(titles):
                seen[it['title']] = it
        except Exception as e:
            print('ERR info', q, e)
    for it in sorted(seen.values(), key=lambda x: (not ok_license(x['license']), x['title'])):
        flag = 'OK ' if ok_license(it['license']) else '   '
        print(f"{flag}{it['license']!s:24s} {str(it['duration'])[:6]:>6s} {it['bytes'] or 0:>9d}  {it['title']}")
        if ok_license(it['license']):
            print('      ', it['url'])
            print('      ', it['desc'][:120])
