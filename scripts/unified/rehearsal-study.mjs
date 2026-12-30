// An open-loop examiner on a previously admitted cohort. Each command
// in a forecast is fixed before reading the current demonstration.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,digest,save} from './harness.mjs';
import {OccasionStudy} from '../../src/gsa/factors/occasion-study.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {RelativeEdits} from '../../src/gsa/factors/relative-edits.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {approvals,forecasts,rehearsalCounts,intervention} from '../../src/gsa/factors/enable-operation.mjs';

export const modes={both:{},passiveAllowed:{inert:false},motion:{sources:['shift']},patch:{sources:['change']}};
export function walk(data,visit){
  const memory=new CreditedRelations(),edits=new RelativeEdits(),study=new OccasionStudy(memory);
  const scene=i=>data.examples[i]&&scan(data.examples[i].view);
  let s=scene(0),level=1;
  for(const [i,t] of data.examples.entries()){
    if(!Number.isInteger(t.action)){
      memory.restart();edits.boundary();study.interrupt(true);s=scene(i+1);continue;
    }
    study.before(s,t.menu);
    visit({s,menu:t.menu,index:i,level,study,edits});
    const c={d:t.action,...t.point&&{p:[t.point.x,t.point.y]}},next=scene(i+1);
    const projection=edits.predict(s,c);
    study.observe(s,c,t.credit,t.menu);
    edits.update(s,t.credit?undefined:next,c,t.credit,projection);
    memory.advance(s,c,next,t.credit);s=next;
    if(t.credit)level++;
  }
  return {counts:study.stats,ends:level-1,edits:edits.counts};
}
export function* declared(root){
  const earlier=read('docs/unified/evidence/U573f-coverage.json.gz');
  const registry=read('docs/unified/distillation/active-hid.json').rows;
  const cohort=registry.filter(t=>t.cohort==='initial').map(t=>t.code);
  assert.equal(cohort.length,60);assert.deepEqual(earlier.members.map(t=>t.code).sort(),cohort.sort());
  for(const {code,hash,won} of earlier.members){
    const data=read(join(root,code+'.json.gz'));
    assert.equal(data.hash,hash);assert.equal(data.digest,digest(data.examples));
    yield {code,hash,won,data};
  }
}
export function proposals(root){
  const totals=rehearsalCounts(),runs=[],requests=[],levels=[];
  for(const {code,hash,won,data} of declared(root)){
    const stats=rehearsalCounts();
    let allowance,seen,previous;
    const result=walk(data,({s,menu,index,level,study,edits})=>{
      if(level!==previous){
        allowance={used:0,asked:0};seen=new Set();
        levels.push({code,level,allowance});previous=level;
      }
      const batch=forecasts(study,edits,s,menu,stats,allowance);
      if(!batch)return;
      for(const [method,options] of Object.entries(modes))for(const tier of approvals){
        const key=method+'/'+tier;
        if(seen.has(key))continue;
        const action=intervention(batch,{...options,tier});
        if(!action)continue;
        seen.add(key);
        const {first,next,laws}=action;
        requests.push({code,level,index,method,tier,first,next,laws});
      }
    });
    assert.equal(result.ends,won);
    for(const [k,v]of Object.entries(stats))totals[k]=k==='peak'?Math.max(totals[k],v):totals[k]+v;
    runs.push({code,hash,stats,source:data.digest});
  }
  return {scope:'admissions, current public prefix only. Verify requests separately.',totals,
    requests,levels,runs,signature:digest(requests)};
}
export const pairKey=t=>[t.code,t.index,opKey(t.first),opKey(t.next)].join(':');
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,target]=process.argv.slice(2);
  const data=proposals(root);
  save(target,data);
  const counts=Object.fromEntries([...Map.groupBy(data.requests,t=>t.method+'/'+t.tier)].map(([k,v])=>[k,v.length]));
  console.log(data.totals,counts,data.requests.length,new Set(data.requests.map(pairKey)).size);
}
