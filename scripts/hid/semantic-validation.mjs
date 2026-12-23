// Independent of the autonomous receipts. Evaluate probability forecasts
// on the games whose examples did not contribute to the current table.
import {anticipate,laws} from '../../src/gsa/semantic-laws.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {join} from 'node:path';

const data='docs/hid/HID-09/';
const load=f=>JSON.parse(gunzipSync(readFileSync(f)));
const journal=load(data+'journal.json.gz');
const games=JSON.parse(readFileSync(data+'teachers.json')).stats;
const models=new Map();
function prior(k){
 if(!models.has(k))models.set(k,JSON.parse(readFileSync(data+k+'.mjs','utf8').split('export default ')[1].split(';')[0]));
 return models.get(k);
}
const ratio=(a,b)=>b?Number((a/b).toFixed(6)):null;
const score=(p,y)=>(p-y)**2;
const measure=()=>({n:0,base:0,model:0});
const totals=t=>({n:t.n,marginal:ratio(t.base,t.n),context:ratio(t.model,t.n),improvement:ratio(t.base-t.model,t.n)});
const forecasts={};
for(const name of ['A','B','C','D','cross']){
 const selected=games.filter(g=>name==='cross'||g.wave>name);
 const summary=measure(),detail={},byGame={};
 for(const g of selected){
  const evidence=prior(name==='cross'?'outside-'+g.group:name);
  const one=measure();
  for(const t of journal[g.code])for(const r of t.steps){
    for(const [k,y] of Object.entries(r.signs)){
      const v=evidence[k],p=anticipate(evidence,r.keys,k),base=(v.yes+1)/(v.tests+2);
      for(const metric of [summary,one,detail[k]??=measure()]){
        metric.n++;metric.base+=score(base,y);metric.model+=score(p,y);
      }
    }
  }
  byGame[g.code]=totals(one);
 }
 forecasts[name]={...totals(summary),games:selected.length,
   improved:Object.values(byGame).filter(x=>x.improvement>0).length,
   worse:Object.values(byGame).filter(x=>x.improvement<0).length,
   laws:Object.fromEntries(Object.keys(laws).map(k=>[k,totals(detail[k])])),byGame};
 const {laws:ignore,byGame:skip,...brief}=forecasts[name];console.log(name,brief);
}
const tests={},table={},roles={},rules={};
for(const g of games){
 const probes=load(join(process.argv[2],g.code+'.json.gz'));
 const expected=journal[g.code].flatMap(({steps,level})=>[...new Set([steps.findIndex(s=>s.signs.ordered===1),
  steps.findIndex(s=>s.signs.ordered===0),steps.findIndex(s=>s.role==='pairFinish')])].filter(i=>i>=0).map(i=>[level,i]));
 assert.deepEqual(probes.map(p=>[p.level,p.i]),expected);
 tests[g.code]=probes.map(({grid,...p})=>{
  const r=journal[g.code][p.level-1].steps[p.i];
  assert.equal(r.test,'omit');
  const q=table[p.expected]??={};
  q[p.outcome]=(q[p.outcome]??0)+1;
  return p;
 });
 for(const t of journal[g.code])for(const s of t.steps){
   roles[s.role]=(roles[s.role]??0)+1;
   for(const [k,[pred,,n]] of Object.entries(s.proposal)){
     const r=rules[k]??={tested:0,positive:0,censored:0,match:0,repeat:0,repeatMatch:0};
     if(!(k in s.signs)){r.censored++;continue}
     r.tested++;r.positive+=s.signs[k];r.match+=+(pred===s.signs[k]);
     if(n){r.repeat++;r.repeatMatch+=+(pred===s.signs[k])}
   }
 }
}
console.log(table);
writeFileSync(data+'validation.json',JSON.stringify({forecasts,table,tests,roles,rules},null,2)+'\n');
