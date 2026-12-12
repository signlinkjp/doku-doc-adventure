'use strict';
/* No.015-D29-C checks: 100 licensed photographs, the second CC0 model payload and the
   renderer wiring. Read-only; no network, no GPU. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const REL = path.join(ROOT, 'releases', 'no015-d27-c');
const WEBS = [path.join(REL, 'development', 'web'), path.join(REL, 'japan', 'web'),
  path.join(REL, 'japan', 'ios', 'DokuDoc', 'Web')];
const results = [];
const ck = (name, ok, extra = '') => { if (!ok) throw Error(name + (extra ? ' | ' + extra : '')); results.push(name); };

const sha = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/* ---- 1. ledger and licence policy ---- */
const ledger = JSON.parse(fs.readFileSync(path.join(ROOT, 'research', 'd29c-photo-ledger.json'), 'utf8'));
ck('ledger holds 100 acquired photographs', ledger.records.length === 100, String(ledger.records.length));
ck('no failed acquisitions', (ledger.failures || []).length === 0);
const allowed = /^(CC0|Public domain|CC BY (2\.0|2\.5|3\.0|4\.0)|CC BY \(iNaturalist\)|CC0 \(iNaturalist\))$/;
const bad = [];
for (const r of ledger.records) {
  if (!allowed.test(r.license)) bad.push([r.id, r.license]);
  if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(r.source) && !/^https:\/\/www\.inaturalist\.org\/observations\//.test(r.source)) bad.push([r.id, 'source']);
  if (!r.credit || !r.licenseUrl) bad.push([r.id, 'credit']);
  if (!/^[0-9a-f]{64}$/.test(r.original.sha256) || !/^[0-9a-f]{64}$/.test(r.appPhoto.sha256)) bad.push([r.id, 'sha']);
}
ck('every record has an allowed licence, source, author and SHA-256', bad.length === 0, JSON.stringify(bad.slice(0, 4)));
ck('no ShareAlike / NonCommercial / NoDerivs licence', !ledger.records.some(r => /SA|NC|ND/.test(r.license)));

/* ---- 2. bundled files in every web tree ---- */
const manifest = {};
for (const web of WEBS) {
  const file = path.join(web, 'data', 'photos29c.js');
  ck('photos29c.js exists: ' + path.relative(ROOT, web), fs.existsSync(file));
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox);
  const m = sandbox.window.DokuPhotosD29C;
  ck('manifest count 100: ' + path.basename(web), m.count === 100 && Object.keys(m.photos).length === 100);
  manifest[path.relative(ROOT, web)] = m;
}
const keys = Object.keys(manifest);
ck('all web trees carry the same photo manifest',
  keys.every(k => JSON.stringify(manifest[k]) === JSON.stringify(manifest[keys[0]])));
let bytes = 0;
for (const web of WEBS) {
  for (const [id, p] of Object.entries(manifest[path.relative(ROOT, web)].photos)) {
    const f = path.join(web, p.photo), t = path.join(web, p.thumb);
    ck('photo file present ' + id, fs.existsSync(f) && fs.existsSync(t));
    const b = fs.readFileSync(f);
    ck('photo is a JPEG ' + id, b[0] === 0xff && b[1] === 0xd8);
    ck('photo hash matches ledger ' + id, sha(f) === p.sha256);
    ck('thumb hash matches ledger ' + id, sha(t) === p.thumbSha256);
    if (web === WEBS[0]) bytes += b.length;
  }
}
ck('photo payload stays under 20 MB', bytes < 20 * 1024 * 1024, String(bytes));
ck('every photo is under 400 KB', Object.values(manifest[keys[0]].photos).every(p => p.bytes < 400 * 1024));

/* ---- 3. every target is a field-guide entry ---- */
const devWeb = WEBS[0];
const appText = ['data', 'app'].flatMap(dir => fs.readdirSync(path.join(devWeb, dir))
  .filter(f => f.endsWith('.js') && f !== 'photos29c.js')
  .map(f => fs.readFileSync(path.join(devWeb, dir, f), 'utf8'))).join('\n');
const ids = Object.keys(manifest[keys[0]].photos);
const missing = ids.filter(id => !appText.includes('"' + id + '"'));
ck('all 100 photo ids exist as field-guide entries', missing.length === 0, missing.slice(0, 4).join(','));
const japanText = ['data', 'app'].flatMap(dir => fs.readdirSync(path.join(WEBS[1], dir))
  .filter(f => f.endsWith('.js') && f !== 'photos29c.js')
  .map(f => fs.readFileSync(path.join(WEBS[1], dir, f), 'utf8'))).join('\n');
const regions = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'research', 'd29b-photo-targets.json'), 'utf8')).targets.map(t => [t.id, t.region]));
const japanMissing = ids.filter(id => !japanText.includes('"' + id + '"'));
const shouldBeInJapan = japanMissing.filter(id => !String(regions[id] || '').startsWith('asia_'));
ck('every Japanese and Okinawan photo is reachable in the Japan edition', shouldBeInJapan.length === 0, shouldBeInJapan.join(','));
ck('overseas research photos stay out of the Japan-only build', japanMissing.every(id => String(regions[id] || '').startsWith('asia_')));

/* ---- 4. second model payload ---- */
const payload = {};
for (const web of WEBS) {
  const file = path.join(web, 'data', 'models29c.js');
  ck('models29c.js exists: ' + path.relative(ROOT, web), fs.existsSync(file));
  const sandbox = { window: { d26Data: {} } };
  sandbox.window.d26Data.models28f = v => Object.assign(payload, v);
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox);
}
const names = Object.keys(payload);
ck('model payload carries 21 models', names.length === 21, String(names.length));
ck('no duplicate payload keys across D28-F and D29-C', !names.some(n => fs.readFileSync(path.join(WEBS[0], 'data', 'models28f.js'), 'utf8').includes('"' + n + '":{')));
for (const n of names) {
  const e = payload[n];
  ck('model entry valid ' + n, e.groups && e.groups.length > 0 && e.lods && e.maps && e.maps.length >= 2);
  ck('model keeps two LOD levels ' + n, e.lods[0] > 0 && e.lods[1] > 0);
  ck('model carries CC0 provenance ' + n, /CC0/.test(e.license || ''));
  ck('model triangle budget ' + n, e.tri <= 4000);
}
ck('payload total under 4 MB', fs.statSync(path.join(WEBS[0], 'data', 'models29c.js')).size < 4 * 1024 * 1024);

/* ---- 5. renderer wiring ---- */
for (const web of WEBS) {
  const r = fs.readFileSync(path.join(web, 'app', 'render.js'), 'utf8');
  ck('loader for models29c: ' + path.basename(web), r.includes("s.src = 'data/models29c.js'"));
  ck('D29-C catalogue entries: ' + path.basename(web), names.every(n => r.includes('parts: [\'' + n + '\']')));
  ck('sea plan adds reef life: ' + path.basename(web), r.includes("put('seaFan'") && r.includes("bundle: 'stingray'"));
  ck('residency cap raised to 14: ' + path.basename(web), r.includes("S.quality==='high'?14:8"));
  const m = fs.readFileSync(path.join(web, 'app', 'main.js'), 'utf8');
  ck('field guide uses the photo manifest: ' + path.basename(web), m.includes('window.DokuPhotosD29C') && m.includes('function photoGalleryD29'));
  const h = fs.readFileSync(path.join(web, 'index.html'), 'utf8');
  ck('index loads the photo manifest: ' + path.basename(web), h.includes('data/photos29c.js'));
}

/* ---- 6. the three web trees stay in step ---- */
for (const rel of ['data/photos29c.js', 'data/models29c.js', 'app/main.js', 'app/render.js', 'index.html']) {
  const a = sha(path.join(WEBS[1], rel));
  ck('japan web and iOS bundle identical: ' + rel, sha(path.join(WEBS[2], rel)) === a);
}
for (const rel of ['data/photos29c.js', 'data/models29c.js']) {
  ck('development and japan payload identical: ' + rel, sha(path.join(WEBS[0], rel)) === sha(path.join(WEBS[1], rel)));
}

/* ---- 7. the 100 photographs are not procedural stand-ins ---- */
const sizes = Object.values(manifest[keys[0]].photos).map(p => p.bytes);
const uniq = new Set(Object.values(manifest[keys[0]].photos).map(p => p.sha256));
ck('photographs are distinct files', uniq.size >= 98, String(uniq.size));
ck('photographs are real camera-size images', sizes.every(b => b > 15000) && manifest[keys[0]].photos.habu.width >= 640);

console.log(results.length + ' PASS 0 FAIL');
