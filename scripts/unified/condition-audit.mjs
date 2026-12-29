// Generate prospective, anonymous condition contrasts on admitted
// successful films. No credit, command or next-frame feature is a cue.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {episodes} from './site-hypotheses-audit.mjs';
import {successes} from './success-contrasts.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decode} from './distill-records.mjs';
import {interpret} from '../../src/gsa/factors/relational-motion.mjs';
import {readOccupants,uncover} from '../../src/gsa/factors/disclosures.mjs';
import {followCondition} from '../../src/gsa/factors/condition-readings.mjs';
import {responseAt} from '../../src/gsa/factors/condition-branches.mjs';
import {inferCondition} from '../../src/gsa/factors/condition-readings.mjs';

const packet=read(evidence+'U141-inferences.json.gz');
function visitor(code){
  const [f]=packet.folds.filter(f=>f.test.includes(code));
  assert(!f.donors.includes(code));assert.equal(digest(f.models),f.hash);
  return f.models.inferences.find(t=>t.op==='relative').roles;
}
export function extract(inputs){
  matchSet(inputs.map(t=>t.source),successes);
  const counts={worlds:0,episodes:0,interpreted:0,levels:0,readable:0,interrupted:0,
    measured:0,unknown:0,clashes:0,moved:0,unchanged:0,unique:0};
  const traces=[];
  for(const {source,trace}of inputs){
    const roles=visitor(source.code),records=[];
    for(const seq of episodes(source,trace)){
      counts.episodes++;
      if(![1,2,3,4].every(d=>seq[0].menu.includes(d)))continue;
      const start=scan(decode(seq[0].frame,seq[0].w));
      const g=interpret(start,seq[0].menu,roles);
      if(!g)continue;
      counts.interpreted++;
      if(!g.conditions.length)continue;
      let before=g.base,had=false;
      const current=new Map();
      for(let i=0;i<seq.length-1;i++){
        if(typeof seq[i].d!=='number'){counts.interrupted++;break}
        const t=seq[i+1],n={rows:decode(t.frame,t.w)};
        n.w=n.rows[0].length;n.h=n.rows.length;
        const reading=readOccupants(g,n);
        if(!reading){counts.interrupted++;break}
        counts.readable++;
        for(const c of g.conditions){
          if(!c.plates.length||c.plates.length>128||!c.linked.length)continue;
          const prior=current.get(c);
          const {record,row,fresh,clash}=followCondition(g,c,before,reading,prior);
          if(record!==prior){
            current.set(c,record);
            records.push({k:record.k,who:record.who,rows:record.rows});
          }
          counts.clashes+=+clash;
          if(row.changed==null){counts.unknown++;continue}
          counts.measured++;counts.moved+=+row.changed;counts.unchanged+=+!row.changed;
          counts.unique+=+fresh;had=true;
        }
        uncover(g,reading,before);
        before=reading.state;
      }
      counts.levels+=+had;
    }
    counts.worlds+=+records.some(t=>t.rows.length);
    traces.push({proof:trace.proof,records:records.filter(t=>t.rows.length)});
  }
  return {counts,traces};
}

export function measure(data,options={}){
  const results={series:0,changed:0,resolved:0,contradictions:0,partial:0,truncated:0,
    single:0,competing:0,proposed:0,rejected:0,conclusions:{},predictions:0,right:0,wrong:0,
    informative:0,correctShift:0,missedShift:0,unseen:0};
  for(const source of data.traces)for(const record of source.records){
    const {review,binding}=inferCondition(record,'constant',options);
    results.series++;results.changed+=+record.rows.some(t=>t.changed);
    results.proposed+=review.accepted.length+review.rejected.length;
    results.rejected+=review.rejected.length;
    if(review.truncated)results.truncated++;
    else if(!review.accepted.length)results.contradictions++;
    else if(!binding)results.partial++;
    else{
      results.resolved++;
      const key=JSON.stringify(binding);
      results.conclusions[key]=(results.conclusions[key]??0)+1;
    }
    if(record.k===1)results.single++;else results.competing++;
    const seen=new Set();
    for(const [j,t]of record.rows.entries()){
      const id=JSON.stringify(t.history);
      if(seen.has(id))continue;
      seen.add(id);
      const x=inferCondition({...record,rows:record.rows.slice(0,j)},'constant',options);
      const matched=x.review.accepted.map(r=>responseAt(r.child,record.k,t.history));
      const all=new Set(matched);
      const call=all.size===1&&!x.review.truncated?matched[0]:undefined;
      if(call==null){results.unseen++;continue}
      results.predictions++;results.right+=+(call===t.changed);results.wrong+=+(call!==t.changed);
      results.informative+=+!!(call||t.changed);
      results.correctShift+=+(call&&t.changed);results.missedShift+=+(!call&&t.changed);
    }
  }
  return results;
}
export function audit(data){
  return {scope:'Public non-terminal transitions in the admitted group only. The first reading of each input context is predicted before inclusion. Pitch and roles come from the opening. Unknown, delay and unanimity stay distinct.',
    inputs:digest(data),counts:data.counts,
    synchronous:measure(data,{delays:[0],responses:['state']}),timed:measure(data)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=extract(approved());
  const file=evidence+'U387b-conditions.json',ix=process.argv.indexOf('--local');
  if(ix>0)save(process.argv[ix+1],data);
  const result=audit(data);
  if(process.argv.includes('--save'))save(file,result);else assert.deepEqual(read(file),result);
  console.log(JSON.stringify(result));
}
