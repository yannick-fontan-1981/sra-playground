// Inversion and search are frozen before examining any replies.
// Native successors of old demonstrations are checked *after* a
// projection, solely to audit the soundness of the exclusion rule.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {digest,save} from './harness.mjs';
import {declared,walk,pairKey} from './rehearsal-study.mjs';
import {edits as patch} from '../../src/gsa/factors/relative-edits.mjs';
import {question,allowance,locate,queryCounts} from '../../src/gsa/factors/demanded-occasion.mjs';
import {missingMaterial,permitsInput} from '../../src/gsa/factors/invert-requirements.mjs';
import {continuation} from '../../src/gsa/factors/enable-operation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const arms={complete:{},withoutInput:{command:false},withoutMaterial:{material:false},
  withoutBoth:{command:false,material:false},firstTwelve:{command:false,material:false,first:true}};
const table=fn=>Object.fromEntries(Object.keys(arms).map(k=>[k,fn()]));
function audit(row,study,s,menu,data,index,report){
  const t=data.examples[index],after=data.examples[index+1];
  if(t.credit||!after||!Number.isInteger(after.action))return;
  const c={d:t.action,...t.point&&{p:[t.point.x,t.point.y]}};
  const target=scan(after.view);
  const q=continuation(study.model,study,s,after.menu,c,target);
  if(!q)return;
  report.scored++;
  if(!q.selected.certain)return;
  const required=row.demand;
  const change=patch(s,target,Infinity);
  assert(change);
  const known=study.scope.known.get('material');
  const input=permitsInput(s,after.menu,c,required.command);
  const material=missingMaterial(s,known,required.material)(change.map(([x,y,_,v])=>[x,y,v]));
  report.checked++;
  if(!input)report.invalidInput++;
  if(!material)report.invalidMaterial++;
}
export function experiment(root){
  const totals=table(queryCounts),runs=[],requests=[],auditCounts={scored:0,checked:0,invalidInput:0,invalidMaterial:0};
  const levels=[];
  for(const {code,hash,data,won}of declared(root)){
    const stats=table(queryCounts);
    let previous,limits,found;
    const r=walk(data,({s,menu,index,level,study,edits})=>{
      if(previous!==level){
        found=new Set();limits=table(allowance);previous=level;
        levels.push({code,level,limits});
      }
      const row=question(study,edits,s,menu);
      if(!row)return;
      for(const [method,mode]of Object.entries(arms)){
        const a=locate(row,limits[method],stats[method],mode);
        if(!a||found.has(method))continue;
        found.add(method);
        requests.push({code,level,index,tier:'certain',method,...a});
      }
      if(!row.overflow)audit(row,study,s,menu,data,index,auditCounts);
    });
    assert.equal(r.ends,won);
    for(const [name,t] of Object.entries(stats))for(const [k,v]of Object.entries(t))
      totals[name][k]=k==='peak'?Math.max(totals[name][k],v):totals[name][k]+v;
    runs.push({code,hash,stats,source:data.digest});
  }
  return {scope:'admissions, current public prefix only. Controls using the current reply are marked as audit.',
    totals,auditCounts,levels,runs,requests,signature:digest(requests)};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,path]=process.argv.slice(2);
  const data=experiment(root);
  save(path,data);
  console.log(data.auditCounts);
  for(const [k,t] of Object.entries(data.totals))console.log(k,Object.values(t).join('/'),
    data.requests.filter(x=>x.method===k).length);
  console.log(data.requests.length,new Set(data.requests.map(pairKey)).size);
}
