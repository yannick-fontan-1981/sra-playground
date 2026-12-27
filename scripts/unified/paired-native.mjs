// Compare policies on the pre-existing public omission experiments,
// including one where a later observer has a semantic representation.
// The set is determined by earlier archives, never by the new score.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {trial,physical} from './glyph-compact.mjs';
import {inspect} from './panel.mjs';
import {alphabet} from './setting-alphabets.mjs';
import {designs,lens} from './setting-dictionaries.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';

const screen={kind:'all-public-images',render:p=>p,movie:frame=>frame};
const treatment='counted-factoredwitnesses';
export function screenFor(t){
  return t.design?lens(alphabet(),t.design):screen;
}
export function cases(alphabets=false){
  if(alphabets){
    const code=read(evidence+'U194g-results.json.gz').arms.at(-1).rows[0].code;
    return designs(alphabet()).filter(d=>d.family!=='collision').flatMap((design,index)=>
      [true,false].map(enabled=>({code,enabled,design,index,
        policy:enabled?treatment:treatment+'withoutsharedtrials'})));
  }
  const selected=['U194g','U181p'].flatMap(k=>
    read(evidence+k+'-results.json.gz').arms.at(-1).rows.filter(r=>r.learning.omissions?.complete));
  return [...new Set(selected.map(r=>r.code))].flatMap(code=>
    [true,false].map(enabled=>({code,enabled,policy:enabled?treatment:treatment+'withoutsharedtrials'})));
}
export function characterize(t,expected){
  const {code,policy,enabled}=expected;
  const r=inspect(t.packet),decisions=t.packet.receipt.unified.decisions;
  assert.equal(r.policy,policy);
  assert.equal(r.code,code);
  assert.equal(r.hash,t.proof.hash);
  assert.equal(t.start,0);
  assert.equal(t.intervention,expected.design?.family??screen.kind);
  assert.equal(t.record.length,decisions.length+1);
  if(expected.design)assert.notEqual(t.record[0].raw,t.record[0].seen);
  else assert(t.record.every(t=>t.raw===t.seen&&(!t.movie||t.movie.every(u=>u.raw===u.seen))));
  const events=[],claims=[];
  for(const [i,d]of decisions.entries()){
    const q=d.modeling?.question,experiment=d.modelReceipt?.experiment;
    const predictions=q?.externalForecasts;
    if(predictions||experiment?.contrast||experiment?.views)
      events.push({turn:i+1,level:r.steps[i].level,stage:q?.experiment?.stage,
        predictions,feedback:experiment?.views,contrast:experiment?.contrast,verdict:experiment?.verdict});
    if(q?.inference?.contributions?.length){
      assert(q.inference.commit);
      for(const one of q.inference.contributions)claims.push({turn:i+1,level:r.steps[i].level,...one});
    }
  }
  if(!enabled)assert(!events.length&&!claims.length);
  return {code,policy,enabled,...expected.design&&{design:expected.design,index:expected.index},won:r.won,gestures:r.steps.length,physical:t.proof.physical,
    cpuUs:r.cpuUs,events,claims};
}
function compare(inputs,spec){
  const {node,source,fingerprint}=inputs[0].packet.receipt;
  assert.equal(inputs.length,spec.length);
  const rows=inputs.map((t,i)=>{
    const r=t.packet.receipt;
    for(const [k,v]of Object.entries({node,source,fingerprint}))assert.equal(r[k],v);
    for(const k of ['opening','memoryDigest','seed'])
      assert.equal(r[k],inputs[i-i%2].packet.receipt[k]);
    return characterize(t,spec[i]);
  });
  const pairs=rows.filter(t=>t.enabled).map((a,i)=>{
    const b=rows[2*i+1];
    const same=a.physical===b.physical;
    if(same)assert.equal(digest(inputs[i*2].record),digest(inputs[i*2+1].record));
    return {code:a.code,same,gain:a.won-b.won,difference:a.gestures-b.gestures};
  });
  const events=rows.flatMap(t=>t.events),views=events.flatMap(t=>t.feedback??[]);
  const totals={pairs:pairs.length,games:new Set(rows.map(t=>t.code)).size,episodes:rows.length,unchanged:pairs.filter(t=>t.same).length,
    gestures:sum(rows,t=>t.gestures),contrasts:events.filter(t=>t.contrast).length,
    predictions:sum(events,t=>t.predictions?.length??0),receipts:views.length,
    matched:views.filter(t=>t.response?.ok).length,induced:views.filter(t=>t.induced?.status==='supported').length,
    contributions:sum(rows,t=>t.claims.length)};
  return {node,source,fingerprint,digest:digest(inputs),rows,pairs,totals};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const alphabets=process.argv.includes('--alphabets');
  const [mode,dir,from='0',stride='1']=process.argv.slice(2).filter(t=>t!=='--alphabets');
  const tag=alphabets?'U196c':'U196b';
  const spec=cases(alphabets),file=i=>join(dir,'episode-'+i+'.json.gz');
  const archive=evidence+tag+'-episodes.json.gz',results=evidence+tag+'-effects.json';
  if(mode==='--run'){
    assert(Number.isInteger(+from)&&+from>=0&&Number.isInteger(+stride)&&+stride>0);
    for(let i=+from;i<spec.length;i+=+stride){
      const {code,policy}=spec[i];
      const t=await trial(code,policy,0,'native',screenFor(spec[i]));
      save(file(i),t);
      const r=characterize(t,spec[i]);
      console.log(i,r.code,r.policy,r.won,r.gestures,r.events.length,r.claims.length);
    }
  }else{
    assert(['--pack','--check','--replay'].includes(mode));
    const inputs=mode==='--pack'?spec.map((_,i)=>read(file(i))):read(archive);
    const out=compare(inputs,spec);
    if(mode==='--pack'){save(archive,inputs);save(results,out)}
    else{
      assert.deepEqual(JSON.parse(JSON.stringify(out)),read(results));
      if(mode==='--replay')for(const [i,{packet,proof,record,start}]of inputs.entries()){
        assert.deepEqual(await physical(inspect(packet),record,start,packet.receipt.unified.decisions,screenFor(spec[i])),proof);
      }
    }
    console.log(JSON.stringify(out.totals));
  }
}
