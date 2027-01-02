// Scored protocols have no access to the proposed pair. Only the two
// examiner controls substitute a supplied order after the free choices.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {directory,seal,predictions,digest} from './anticipation-log.mjs';
import {draw,repertoire} from './contract-sampling.mjs';
import {situationRoom} from './situation-room.mjs';

export const first=directory+'U925b-proposals.json.gz';
export const room=()=>situationRoom('selection-seat',['anticipate-services','service-shortlist']);
export const variants={
  core:{},plain:{primitive:true},direct:{direct:true},third:{third:true},
  origin:{identityOff:true},effect:{lossOff:true},strength:{powerOff:true},
  life:{lifetimeOff:true},deadline:{horizonOff:true},receive:{receiptOff:true}
};
export const arms={
  ranked:['core','guided'],withheld:['core','near'],cheap:['core','cheap'],
  frequency:['core','frequent'],alone:['core','single'],multiple:['core','expanded',8],
  plain:['plain','near'],project:['plain','search',8],
  supplied:['core','given'],inverted:['core','reverse'],direct:['direct','guided'],
  third:['third','guided'],origin:['origin','guided'],effect:['effect','guided'],
  strength:['strength','guided'],life:['life','guided'],deadline:['deadline','guided'],
  receive:['receive','guided'],noRescue:['core','guided',1,{noAlternative:true}],
  assured:['core','guided',1,{guaranteedOnly:true}]
};
export async function before(rows,bundle){
  const answers={},measurements={};
  for(const [arm,policy] of Object.entries(variants)){
    const res=await predictions(bundle,rows.map(x=>x.frame),policy,16);
    const {manifest,answers:list}=res.record;
    assert.equal(bundle.manifest.seal,manifest.seal);
    assert(manifest.listing.every(([path])=>!path.includes('realized-contracts')&&
      !path.includes('sampling')&&!path.includes('service-projection')&&!path.startsWith('docs/')));
    for(const [i,item] of list.entries()){
      const f=item.forecast;
      assert.equal(item.prefix,digest(rows[i].frame));
      if(arm==='plain')assert.equal(f.forecast,null);
      assert(f.charge.branches<=32);
    }
    answers[arm]=list;
    measurements[arm]=res.performance;
  }
  return {answers,measurements};
}
export async function propose(revision,write=false){
  const bundle=await room(),{seal:seed,rows}=draw(revision);
  const {answers,measurements}=await before(rows,bundle);
  const saved=seal(first,{revision,seed,manifest:bundle.manifest,arms,variants,rows,
    vocabulary:repertoire(),answers},measurements,write);
  console.log(saved.sealedAt,saved.hash,bundle.manifest.seal,rows.length,
    Object.keys(answers).length,Object.keys(arms).length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await propose(process.argv[2],process.argv[3]==='--write');
