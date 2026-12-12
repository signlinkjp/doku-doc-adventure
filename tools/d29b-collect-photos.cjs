/* D29-B: download review candidates; never modify the app or approve species automatically.
   Usage: DOKU_COMMONS_USER_AGENT='DokuDocResearch/1.0 (contact: your real address)' node tools/d29b-collect-photos.cjs
   Node >=18. Network required. Output is staging only. */
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),api='https://commons.wikimedia.org/w/api.php',out=path.join(root,'research','d29b-photo-staging');
const ua=process.env.DOKU_COMMONS_USER_AGENT;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const allowed=u=>{try{return /^https:\/\/creativecommons\.org\/(licenses\/by\/(?:2\.0|2\.5|3\.0|4\.0)\/|publicdomain\/zero\/1\.0\/)$/.test(new URL(u).href)}catch{return false}};
async function request(url){for(let n=0;n<3;n++){let r=await fetch(url,{headers:{'User-Agent':ua,'Api-User-Agent':ua},signal:AbortSignal.timeout(20000),redirect:'error'});if(r.ok)return r;if(![429,503].includes(r.status))throw Error('HTTP '+r.status);await wait(3000*(n+1))}throw Error('rate limited')}
async function query(params){return (await request(api+'?'+new URLSearchParams({format:'json',formatversion:'2',...params}))).json()}
async function main(){
 if(!ua||ua.length<15)throw Error('Set DOKU_COMMONS_USER_AGENT to an identifying user agent with real contact information.');
 const doc=JSON.parse(await fs.readFile(path.join(root,'research','d29b-photo-targets.json'),'utf8'));await fs.mkdir(out,{recursive:true});
 let records=[],failures=[];for(const t of doc.targets){if(!/^[a-zA-Z0-9_-]+$/.test(t.id))continue;try{
  const term=t.taxon||t.name.replace(/（[^）]*）/g,'');
  const q=await query({action:'query',generator:'search',gsrsearch:term,gsrnamespace:'6',gsrlimit:'8',prop:'imageinfo',iiprop:'url|mime|size|extmetadata',iiurlwidth:'800'});
  let done=false;for(const p of (q.query?.pages||[]).sort((a,b)=>(a.index||999)-(b.index||999))){
   const i=p.imageinfo?.[0],m=i?.extmetadata;if(!m||i.mime!=='image/jpeg')continue;
   const licenseUrl=m.LicenseUrl?.value||'',credit=clean(m.Artist?.value),source=i.descriptionurl||'',url=i.thumburl||i.url;
   if(!allowed(licenseUrl)||!credit||!source.startsWith('https://commons.wikimedia.org/')||!url?.startsWith('https://upload.wikimedia.org/'))continue;
   if(!i.width||!i.height||Math.max(i.width,i.height)<600)continue;
   const res=await request(url),declared=Number(res.headers.get('content-length')||0);if(declared>3000000)continue;
   const bytes=Buffer.from(await res.arrayBuffer());if(bytes.length>3000000||bytes[0]!==255||bytes[1]!==216)continue;
   const sha256=crypto.createHash('sha256').update(bytes).digest('hex'),filename=t.id+'-'+sha256.slice(0,12)+'.jpg';await fs.writeFile(path.join(out,filename),bytes);
   records.push({id:t.id,name:t.name,taxon:t.taxon||null,filename,sha256,source,credit,licenseUrl,description:clean(m.ImageDescription?.value),title:p.title,approved:false,review:'Confirm actual species, photo not illustration, copyright, source and attribution before use.'});done=true;break;
  }if(!done)failures.push({id:t.id,reason:'no eligible candidate'});
 }catch(e){failures.push({id:t.id,reason:String(e)})}await wait(1100);
 await fs.writeFile(path.join(out,'review.json'),JSON.stringify({status:'unapproved candidates only',records,failures},null,2));}
 console.log(JSON.stringify({downloadedCandidates:records.length,approved:0,failures:failures.length}));
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
