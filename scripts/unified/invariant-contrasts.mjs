// Every entry in this experiment is a symbolic exercise. An additional
// setting is invented from the input vocabulary and the rival models.
// Feasibility by any particular agent is outside this exercise.
import assert from 'node:assert/strict';
import {evidence,save,read,digest,sum} from './harness.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {extendInputs} from '../../src/gsa/factors/relation-neighbours.mjs';
import {encoded} from '../../src/gsa/factors/collections.mjs';
import {circumstances} from '../../src/gsa/factors/conditioned-role.mjs';
import {opening} from '../../src/gsa/factors/lift-conditions.mjs';

export function describe(start,values){
  const f=circumstances(start,values);
  const out={...f,single:f.changed<=1,fewNew:f.added<=1,fewGone:f.removed<=1,
    oneExchange:f.added+f.removed<=1};
  for(let i=0;i<start.length;i++)for(let j=0;j<i;j++){
    out['equal/'+j+'/'+i]=i<values.length&&values[j]===values[i];
  }
  return out;
}
function obligations(history,contexts){
  const keys=Object.keys(history[0]).filter(k=>history.every(t=>t[k]===history[0][k]));
  return contexts.map(x=>keys.filter(k=>x[k]!==history[0][k]).sort());
}
const subset=(a,b)=>a.every(k=>b.includes(k));
export function certificate(history,contexts,others=[]){
  // All these experiments are the same binary split. There is no
  // benefit from voting twice with two different surface labels.
  const offers=contexts.map(x=>({contexts:[x],answers:[0,1],price:1}));
  // Alias detection must see the entire support, including uninformative
  // possibilities. Concealing them makes independent changes appear coupled.
  for(const x of others)offers.push({contexts:[x],answers:[0,0],price:1});
  const answer=opening(history,offers);
  assert(!answer.cut);
  const changes=obligations(history,contexts),chosen=answer.results.map(t=>t.release.flat().sort());
  for(const [k,c]of chosen.entries()){
    for(const i of answer.results[k].members)assert.deepEqual(changes[i],c);
    assert(!changes.some(other=>other.length<c.length&&subset(other,c)));
  }
  for(const c of changes)assert(chosen.some(t=>subset(t,c)));
  return {minimal:chosen,n:answer.results[0]?.changes.length??null,
    distinct:answer.axes.length,raw:answer.results[0]?.release.flat().length??null};
}
const output=(kind,values,rule)=>{
  const v=derive(kind,values,rule);
  return v==null?null:encoded(v);
};
function examine(kind,t){
  const initial=encoded(t.initial),start=t.values[0],inputs=t.values;
  const rows=t.rules.map((law,j)=>({j,law,answers:inputs.map(x=>output(kind,x,law))}))
    .filter(t=>t.answers[0]===initial&&!t.answers.includes(null));
  if(rows.length<2)return {n:0,options:[],more:[]};
  const samples=inputs.map((values,i)=>({values,law:rows[i%rows.length].law}));
  for(const {law}of rows)samples.push({values:start,law});
  const extras=extendInputs(kind,samples,0,inputs);
  const known=inputs.map(t=>describe(start,t)),extra=extras.map(t=>describe(start,t.values));
  const outputAt=t=>t.extend??=extras.map(x=>output(kind,x.values,t.law));
  const computed=new Map(),options=[],more=[];
  for(const [i,a]of rows.entries())for(const b of rows.slice(0,i)){
    const same=known.flatMap((_,k)=>a.answers[k]===b.answers[k]?[k]:[]);
    const unseen=same.length===known.length;
    const source=unseen?extra:known;
    const x=unseen?outputAt(a):a.answers,y=unseen?outputAt(b):b.answers;
    const valid=x.flatMap((r,k)=>r!=null&&y[k]!=null&&r!==y[k]?[k]:[]);
    const unknown=x.filter((r,k)=>r==null||y[k]==null).length;
    const signature=encoded([same,valid]);
    if(!computed.has(signature)){
      const proof=certificate(same.map(k=>known[k]),valid.map(k=>source[k]),
        source.filter((_,j)=>!valid.includes(j)));
      const independent=valid.map(k=>source[k]);
      const domain=known.map(t=>Object.entries(t));
      const lost=independent.filter(v=>!domain.some(x=>x.every(([k,value])=>value===v[k]))).length;
      computed.set(signature,{...proof,newDescriptions:lost});
    }
    const item={pair:[a.j,b.j],common:same.length,unknown,valid,signature,...computed.get(signature)};
    (unseen?more:options).push(item);
  }
  return {n:rows.length,extended:extra.length,options,more};
}
function group(records,field){
  const per=records.map(t=>({id:t.id,r:t.scenes.flatMap(s=>s[field])})).filter(t=>t.r.length);
  const a=per.flatMap(t=>t.r),z=a.filter(t=>t.n!=null),one=z.filter(t=>t.n===1);
  const holds=new Map();
  for(const t of z)for(const name of new Set(t.minimal.flat()))holds.set(name,1+(holds.get(name)??0));
  const any=f=>per.filter(t=>t.r.some(f)).length;
  return {entries:per.length,pairs:a.length,solved:z.length,affected:any(t=>t.n!=null),
    measured:sum(a,t=>t.valid.length),newDescriptions:sum(z,t=>t.newDescriptions),
    unknown:sum(a,t=>t.unknown),none:a.length-z.length,
    unchanged:z.filter(t=>!t.n).length,single:one.length,multiple:z.filter(t=>t.n>1).length,
    multiEntries:any(t=>t.n>1),severalNames:one.filter(t=>t.raw>1).length,
    competing:z.filter(t=>t.minimal.length>1).length,byFeature:Object.fromEntries(holds)};
}
export function main(){
  const d=read(evidence+'U456b-interactions.json.gz');
  assert.equal(digest(d.records),d.summary.proof);
  const records=d.records.map(t=>({id:t.id,formula:t.formula,scenes:t.anchors.map(a=>examine(t.formula,a))}));
  const stats=xs=>({within:group(xs,'options'),extended:group(xs,'more')});
  const summary={source:d.summary.proof,protocol:digest(read(evidence+'U551a-protocol.json')),
    proof:digest(records),original:stats(records.slice(0,207)),all:stats(records)};
  if(process.argv.includes('--save')){
    save(evidence+'U551b-conditions.json',summary);
    save(evidence+'U551b-conditions.json.gz',{summary,records});
  }
  console.log(summary.proof);
  for(const field of ['original','all'])for(const [name,v]of Object.entries(summary[field]))
    console.log(field,name,JSON.stringify({...v,byFeature:undefined}));
}
if(import.meta.main)main();
