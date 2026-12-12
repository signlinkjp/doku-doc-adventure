// Standalone fail-closed gate. Never imported by current production code.
export function assess(entry, asset=null){
 const reasons=[];
 if(entry?.review_status!=='approved') reasons.push('content_review');
 if(entry?.distribution_status!=='approved') reasons.push('distribution_review');
 if(entry?.medical_status!=='approved') reasons.push('medical_review');
 if(!Array.isArray(entry?.source_urls)||!entry.source_urls.length||entry.source_urls.some(u=>typeof u!=='string'||!u.startsWith('https://'))) reasons.push('sources');
 if(!entry?.canonical_taxon_id) reasons.push('taxonomy');
 if(entry?.publish_allowed!==true) reasons.push('explicit_approval');
 if(asset!==null){
  if(asset.acquisition!=='verified') reasons.push('asset_acquisition');
  if(!['CC0','CC-BY','PD'].includes(asset.verified_license)||!asset.license_evidence) reasons.push('asset_rights');
  if(asset.verified_license==='CC-BY'&&!asset.attribution) reasons.push('attribution');
  if(!/^[a-f0-9]{64}$/.test(asset.sha256||'')) reasons.push('asset_hash');
  if(asset.taxon_match!=='approved') reasons.push('asset_identity');
  if(asset.publish_allowed!==true) reasons.push('asset_approval');
 }
 return {allowed:reasons.length===0,reasons};
}
