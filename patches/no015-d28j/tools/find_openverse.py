#!/usr/bin/env python3
"""Query Openverse for CC0/PDM audio candidates (D28-J)."""
import json
import sys
import urllib.parse
import urllib.request

UA = 'DokuDocAssetBot/1.0 (https://github.com/signlinkjp/doku-doc-adventure)'


def q(term, size=20, extra=''):
    url = ('https://api.openverse.org/v1/audio/?' + urllib.parse.urlencode(
        {'q': term, 'license': 'cc0,pdm', 'page_size': size}))
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=45) as r:
        return json.load(r)


if __name__ == '__main__':
    for term in sys.argv[1:]:
        print('###', term)
        try:
            d = q(term)
        except Exception as e:
            print('ERR', e)
            continue
        for r in d.get('results', []):
            dur = (r.get('duration') or 0) / 1000
            print(f"  {r['license']:4s} {dur:6.1f}s {r.get('provider',''):18s} {r.get('title','')[:70]}")
            print(f"      {r.get('url')}")
            print(f"      page={r.get('foreign_landing_url')} by {r.get('creator','')}")
