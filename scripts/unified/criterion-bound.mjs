// Exact expressivity ceiling on known prefixes. No held-out observation
// contributes to a classification, and no action is recommended here.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {tokens,criterionLimits} from '../../src/gsa/factors/effect-criteria.mjs';
export function* observations(root){
  const data=read('docs/unified/evidence/U573f-coverage.json.gz');
  const allowed=read('docs/unified/distillation/active-hid.json').rows.filter(r=>r.cohort==='initial').map(t=>t.code);
  const earlier=read('docs/unified/evidence/U577b-criteria.json.gz');
  assert.equal(allowed.length,60);
  assert.deepEqual(data.members.map(t=>t.code).sort(),allowed.sort());
  for(const {code,hash,won} of data.members){
    const v=read(join(root,code+'.json.gz'));
    assert.equal(v.hash,hash);
    assert.equal(earlier.members.find(x=>x.code===code).source,v.source);
    assert.equal(v.signature,digest(v.episodes));
    assert.equal(v.episodes.length,won);
    yield {code,...v};
  }
}
export function ceilings(positive,other){
  if(!other.length||!positive.length)return;
  // A conjunction of any length cannot cover a negative row that
  // contains the intersection of all positive descriptions.
  const common=[...positive[0]].filter(k=>positive.every(t=>t.has(k)));
  const union=new Set(positive.flatMap(t=>[...t]));
  const rows=other.filter(t=>common.every(k=>t.has(k)));
  const positiveOnly=!rows.length;
  const signed=positiveOnly||!rows.some(t=>[...t].every(k=>union.has(k)));
  let partitioned=true,separated=true;
  for(const pos of positive){
    const members=[...pos];
    for(const row of rows){
      if(row.size<pos.size||!members.every(k=>row.has(k)))continue;
      partitioned=false;
      if(row.size===pos.size){separated=false;break}
    }
    if(!separated)break;
  }
  return {positiveOnly,signed,partitioned,separated};
}
const spaces={event:[],quantities:['local'],dynamics:['trend'],balance:['balance'],scene:['local','trend','balance']};
export function historyBounds(rows){
  const positives=[],other=[];
  for(const t of rows.slice(-criterionLimits.episodes)){
    positives.push(t.at(-1));
    other.push(...t.slice(0,-1).slice(-criterionLimits.episodeUses));
  }
  const report={};
  for(const [k,fields] of Object.entries(spaces)){
    const fn=t=>{
      const q=tokens(t.desc);
      for(const f of fields)for(const x of t.measured[f])q.add(f+'/'+x);
      return q;
    };
    report[k]=ceilings(positives.map(fn),other.map(fn));
  }
  return report;
}
export function describe(input){
  const counts={},entries=[];
  let n=0,contrast=0;
  for(const {code,episodes,signature} of observations(input)){
    const rows=[];
    for(let i=1;i<episodes.length;i++){
      const x=historyBounds(episodes.slice(0,i));
      rows.push(x);n++;
      if(!x.event)continue;
      contrast++;
      for(const [name,q] of Object.entries(x)){
        const r=counts[name]??={};
        for(const [k,hit] of Object.entries(q))r[k]=(r[k]??0)+Number(hit);
      }
    }
    entries.push({code,signature,rows});
  }
  return {scope:'separability of past transitions only. No future decision or native score',n,contrast,counts,entries};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [input,output]=process.argv.slice(2);
  const x=describe(input);
  if(output)save(output,x);
  console.log(x.n,x.contrast,JSON.stringify(x.counts));
}
