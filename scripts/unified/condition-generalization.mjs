import assert from 'node:assert/strict';
import {read,evidence,save,sum,digest} from './harness.mjs';
import {alternatives,permissions,imagine,allowed} from '../../src/gsa/factors/imagined-permissions.mjs';
import {prepare,ask} from '../../src/gsa/factors/conditioned-role.mjs';
const zero=()=>({n:0,yes:0,forecast:{},states:{}});
function append(to,x,y){
  to.n++;to.yes+=+y;
  for(const [k,v]of Object.entries(x.choices)){
    const row=to.forecast[k]??=[0,0,0,0,0,0];
    row[v===y?(y?0:1):v?2:3]++;
    if(v!==x.choices.prior)row[v===y?4:5]++;
  }
  const t=x.trace.mixed;
  for(const k of [t.status,t.decision,...t.needsPair?['needsPair']:[],...t.paired?['paired']:[]]){
    const b=to.states[k]??=[0,0,0];
    b[0]++;b[1]+=+t.read;b[2]+=+(t.read&&x.choices.mixed===y);
  }
}
const correct=s=>s[0]+s[1];
export function evaluate(t){
  const result={id:t.id,formula:t.formula,method:t.method,n:0,eligible:0,held:0,questions:0,uses:0,unique:0,groups:{}};
  for(const anchor of t.anchors){
    result.n++;
    const {rows,inputs}=alternatives(t.formula,anchor,{complete:true});
    if(rows.length<3||inputs.length<3)continue;
    result.eligible++;
    const values=inputs.map(j=>anchor.values[j]);
    const permissionsByLaw=rows.map(row=>permissions(t.formula,anchor.initial,row));
    const cache=new Map();
    for(const [held,actual]of permissionsByLaw.entries()){
      const others=permissionsByLaw.filter((_,i)=>i!==held);
      result.held++;
      for(const {intent,masks}of imagine(others)){
        result.questions++;
        const fields=prepare(values,anchor.values[0],masks);
        const truth=allowed(actual,intent);
        for(let j=0;j<inputs.length;j++){
          const visible=inputs.flatMap((_,i)=>i===j?[]:[!!(truth&(1<<(i+1)))]);
          const hash=JSON.stringify([fields,j,visible]);
          // A hit requires the same unlabelled contexts and the same
          // previous answers, never the response being predicted.
          if(!cache.has(hash)){
            cache.set(hash,ask(fields,j,visible));result.unique++;
          }
          result.uses++;
          const x=cache.get(hash),y=!!(truth&(1<<(j+1)));
          const groups=['all',x.conflict?'conflict':'constant',x.novel?'novel':'seen'];
          if(x.conflict&&x.novel)groups.push('newConflict');
          if(x.trace.mixed.needsPair)groups.push('needsPair');
          if(x.trace.mixed.read&&x.conflict&&x.novel)groups.push('identified');
          for(const k of groups)append(result.groups[k]??=zero(),x,y);
        }
      }
    }
  }
  return result;
}
export function combine(records){
  const g={};
  for(const k of new Set(records.flatMap(t=>Object.keys(t.groups)))){
    const active=records.filter(t=>t.groups[k]),xs=active.map(t=>t.groups[k]);
    const paired=(choose,compare)=>{
      const a=xs.map(t=>choose(t.forecast)-compare(t.forecast));
      return {net:sum(a),better:a.filter(x=>x>0).length,worse:a.filter(x=>x<0).length,
        outsideBest:sum(a)-Math.max(0,...a)};
    };
    const forecasts={};
    for(const name of Object.keys(xs[0].forecast)){
      const data=Array.from({length:6},(_,j)=>sum(xs,t=>t.forecast[name][j]));
      forecasts[name]={data,correct:correct(data),
        ...paired(t=>correct(t[name]),t=>correct(t.prior))};
    }
    const states={};
    for(const name of new Set(xs.flatMap(t=>Object.keys(t.states)))){
      states[name]=[0,1,2].map(i=>sum(xs,t=>t.states[name]?.[i]??0));
    }
    const methods=[...new Set(active.map(t=>t.method))];
    g[k]={entries:active.length,formulas:new Set(active.map(t=>t.formula)).size,methods:methods.length,
      n:sum(xs,t=>t.n),yes:sum(xs,t=>t.yes),forecasts,states,
      added:paired(t=>correct(t.mixed),t=>correct(t.memory)),
      pairs:paired(t=>correct(t.mixed),t=>correct(t.once)),
      againstShift:paired(t=>correct(t.mixed),t=>correct(t.shift)),
      interaction:paired(t=>correct(t.mixed)-correct(t.input),t=>correct(t.votes)-correct(t.prior)),
      fallbackEffect:paired(t=>correct(t.mixed)-correct(t.fallback),t=>correct(t.prior)-correct(t.local))};
  }
  return {entries:records.length,
    ...Object.fromEntries(['n','eligible','held','questions','uses','unique'].map(k=>[k,sum(records,t=>t[k])])),
    groups:g};
}
export function main(){
  const source=read(evidence+'U456b-interactions.json.gz');
  assert.equal(digest(source.records),source.summary.proof);
  const records=source.records.map(evaluate);
  assert.equal(records.length,226);assert.equal(records[206].id,'W207');
  const result={protocol:digest(read(evidence+'U543a-protocol.json')),parent:source.summary.proof,
    proof:digest(records),scores:['true positive','true negative','false positive','false negative',
      'repairs versus static vote','damage versus static vote'],
    status:['uses','unanimous coverage','correct under coverage'],
    original:combine(records.slice(0,207)),all:combine(records)};
  if(process.argv.includes('--save')){
    save(evidence+'U543b-conditions.json',result);
    save(evidence+'U543b-conditions.json.gz',{result,records});
  }
  console.log(result.proof,result.original.n,result.original.eligible,result.original.uses);
  for(const [k,g]of Object.entries(result.original.groups)){
    console.log(k,g.entries,g.n,g.yes,...Object.values(g.forecasts).map(t=>t.correct));
  }
}
if(import.meta.main)main();
