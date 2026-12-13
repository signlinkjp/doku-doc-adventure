'use strict';
/* No.015-D29-E checks: iOS audio recovery, the searchable photo guide, the bounded D29-E
   scenery passes and the shared-mesh / draw-budget discipline. Read-only; no network, no GPU. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const REL = path.join(ROOT, 'releases', 'no015-d27-c');
const WEBS = [path.join(REL, 'development', 'web'), path.join(REL, 'japan', 'web'),
  path.join(REL, 'japan', 'ios', 'DokuDoc', 'Web')];
const results = [];
const ck = (name, ok, extra = '') => { if (!ok) throw Error(name + (extra ? ' | ' + extra : '')); results.push(name); };
const sha = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const read = (web, rel) => fs.readFileSync(path.join(web, rel), 'utf8');

const japanWeb = WEBS[1];
const main = read(japanWeb, 'app/main.js');
const render = read(japanWeb, 'app/render.js');
const index = read(japanWeb, 'index.html');
const swift = fs.readFileSync(path.join(REL, 'japan', 'ios', 'DokuDoc', 'AppDelegate.swift'), 'utf8');

/* ---- 1. iOS audio: session, interruption recovery, page handshake ---- */
ck('audio session is .playback (plays with the silent switch)', swift.includes('setCategory(.playback'));
ck('session is activated before the first frame', /activateAudioSession\(\)/.test(swift));
ck('interruption, route-change and media-service resets are observed',
  swift.includes('AVAudioSession.interruptionNotification') && swift.includes('AVAudioSession.routeChangeNotification') &&
  swift.includes('AVAudioSession.mediaServicesWereResetNotification'));
ck('native side asks the page to resume its context', swift.includes('window.dokuResumeAudio&&window.dokuResumeAudio()'));
ck('autoplay is not gated on a gesture', swift.includes('mediaTypesRequiringUserActionForPlayback = []'));
ck('web side exposes the resume hook', main.includes('window.dokuResumeAudio=resumeAudio'));
ck('resume runs on visibility, pageshow and focus',
  main.includes("window.addEventListener('pageshow',()=>resumeAudio())") &&
  main.includes("window.addEventListener('focus',()=>resumeAudio())") &&
  main.includes('else resumeAudio()'));
ck('suspended/interrupted contexts are watched', main.includes('ctx.onstatechange'));
ck('beds stop when the context cannot run', /stopAmbient\(\);stopMusic\(\);stopWater\(\);stopBeds\(\)/.test(main));
ck('an on-screen hint explains a blocked context', main.includes('audioHintD29E') && main.includes("hintNode.id='audioHintD29E'"));
ck('diagnostics helper exists for device reports', main.includes('window.dokuAudioDiagnostics'));

/* ---- 2. searchable photo guide ---- */
for (const id of ['guideQ29E', 'guideCat29E', 'guideHab29E', 'guideRisk29E', 'guideClear29E', 'guideGrid29E', 'guideCount29E']) {
  ck('photo guide exposes ' + id, main.includes(id));
}
ck('photo guide keeps its entry point', main.includes('function photoGalleryD29'));
ck('photo guide has a per-photo detail view', main.includes('function photoDetailD29E'));
ck('search text covers names, taxon, traits and toxins',
  main.includes('const hay=[') && main.includes('tox.flatMap(') && main.includes('.normalize(\'NFKC\')'));
ck('name matches are ranked before toxin text', main.includes('const score=it=>'));
ck('filters are category, habitat and hazard', main.includes('guideMatchD29E') &&
  main.includes("f.cat==='all'") && main.includes("f.hab==='all'") && main.includes("f.risk==='all'"));
ck('overseas reference photos without a lesson still classify',
  main.includes('const guideMetaD29E=') && main.includes("asia_hornet_reference:['insect'"));
ck('every photo keeps its author, licence and source', main.includes('it.credit') && main.includes('it.licenseUrl') && main.includes('it.source'));

/* ---- 3. D29-E scenery passes ---- */
ck('one entry point runs the D29-E pass', render.includes('sceneD23C={shore:0,town:0,sea:0};d29eScene(zone,t);'));
ck('status hook for the frame budget', render.includes('window.d29eStatus='));
ck('meshes are built once and shared', render.includes('const d29eSrc=new Map()') && render.includes('function d29eMesh(key,build)'));
ck('forest light: crossed shafts, dapple and litter',
  render.includes('for(let k=0;k<3;k++){const w=k*Math.PI/3') && render.includes('d29eDiscMesh(14)') && render.includes('d29eLitterMesh'));
ck('shaft height is bounded by the water column in the sea',
  render.includes('Ocean.height()-gy-.04'));
ck('town details: eave/ridge, window grid, stone base, sign, shisa',
  render.includes('d29eWindowFrameMesh') && render.includes('d29eWindowGlassMesh') &&
  render.includes('d29eWallMesh') && render.includes('d29eSignMesh') && render.includes('d29eShisaMesh') &&
  render.includes('d29eRoofMesh'));
ck('shisa carries a red bib', render.includes(".42,pz,.19,.05,.23,'#b8463c'"));
ck('sea: marine snow and pale seabed patches', render.includes('d29eSnowMesh') && render.includes('d29eDiscMesh(15)'));
ck('shader gained the four translucent styles',
  render.includes('surfaceD>12.5&&surfaceD<13.5') && render.includes('surfaceD>13.5&&surfaceD<14.5') &&
  render.includes('surfaceD>14.5&&surfaceD<15.5') && render.includes('surfaceD>15.5&&surfaceD<16.5'));
ck('every pass has a hard distance/slot cap',
  /const shafts=q\?7:5/.test(render) && /const q=S.quality==='high',cells=d29eCells\(2,7,2\),cap=q\?7:5/.test(render));
ck('the pass only runs with WebGL and non-low quality', render.includes('if(!gl||previewMode||S.quality===\'low\')return;'));

/* ---- 4. swim animation and reef spread ---- */
ck('stroke alternates the two arms by half a cycle', render.includes('const cycle=((t+(k<0?800:0))%1600+1600)%1600/1600;'));
ck('the body rolls with the stroke', render.includes('const rollE=swimming&&!doctor'));
ck('fish tail uses a two-harmonic travelling wave', render.includes('Math.sin(phase*2.05+1.1)'));
ck('reef life covers the whole field, not just the base-camp rocks',
  render.includes('D29-E: reef life across the whole field') && render.includes('for(let gx=8;gx<E;gx+=8)'));
ck('reef frames stay under the existing coral/fan caps',
  /coral<\(S.quality==='high'\?11:7\)/.test(render) && /fan<\(S.quality==='high'\?8:5\)/.test(render));

/* ---- 5. GPU / memory discipline ---- */
ck('bundle split is a single pass', render.includes('const opaqueD29E=[],translucentD29E=[]'));
ck('far fish skip their eye detail', render.includes('const nearF=Math.hypot(f.x-S.x,f.z-S.z)<6;'));
ck('sea fog was eased without touching the land profiles',
  render.includes("'#a5d5df',8,34") && render.includes("'#357386',5,22"));

/* ---- 6. payload budgets and the three web trees ---- */
ck('index.html still under 64KB', Buffer.byteLength(index) < 64 * 1024, String(Buffer.byteLength(index)));
ck('photo guide styles are in the boot stylesheet', index.includes('.guideGridD29E'));
for (const rel of ['app/main.js', 'app/render.js', 'index.html']) {
  ck('japan web and iOS bundle identical: ' + rel, sha(path.join(WEBS[1], rel)) === sha(path.join(WEBS[2], rel)));
}
for (const rel of ['data/photos29c.js', 'data/models29c.js']) {
  ck('development and japan payload identical: ' + rel, sha(path.join(WEBS[0], rel)) === sha(path.join(WEBS[1], rel)));
}
ck('the test fix from D29-D is still in place',
  read(japanWeb, 'test_quizlab_d27c.py').includes("D29 manual 2D switch is hidden and disabled"));

console.log(results.length + ' PASS 0 FAIL');
