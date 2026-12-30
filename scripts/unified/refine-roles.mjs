import assert from 'node:assert/strict';
import {digest,evidence,save,read,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {groupFeatures,trainingWorld,fit} from './conditional-recipients.mjs';
import {hit} from './rank-recipients.mjs';
import {decodeReceiver} from '../../src/gsa/factors/recipient-model.mjs';
import {capacity,extend} from '../../src/gsa/factors/recipient-relations.mjs';
import {equivalences,ordering,refine} from '../../src/gsa/factors/refine-roles.mjs';

function dataFor(items,other,baseline){
  const merged=items.map((x,j)=>{
    const y=other[j],r=baseline[j];assert.equal(x.i,y.i);assert.equal(x.i,r.i);
    const records=x.options.map(t=>t.record);
    const groups=equivalences(records);
    const target=groups.find(g=>g.indices.includes(x.label));
    assert.equal(target?.indices.length,r.bound?.tied);
    const {relations}=y;
    let teach;
    if(target?.indices.length>1){
      const vectors=target.indices.map(i=>extend(records[i],relations[i],'only'));
      teach=groupFeatures(vectors,target.indices.indexOf(x.label));
    }
    return {i:x.i,label:x.label,records,relations,groups,teach,r};
  });
  return {merged,trials:trainingWorld(merged.flatMap(x=>x.teach?[x.teach]:[]))};
}
export function inspect(t,base,models){
  const {records,relations,groups,r,label}=t,coarse=ordering(groups,base);
  const scores={base:r.rank};
  for(const [name,[table,sign]]of Object.entries(models)){
    const ranks=refine(records,relations,groups,coarse,table,sign);
    assert.equal(ranks.length,records.length);
    for(const [j,g]of groups.entries()){
      const {ahead,tied}=coarse[j];
      let rankSum=0;
      for(const i of g.indices){
        const q=ranks[i];
        assert(q.ahead>=ahead&&q.tied>0&&q.ahead+q.tied<=ahead+tied);
        rankSum+=q.ahead+(q.tied-1)/2;
      }
      assert.equal(rankSum,g.indices.length*(ahead+(tied-1)/2));
    }
    scores[name]=label<0?null:ranks[label];
  }
  const which=groups.findIndex(g=>g.indices.includes(label)),before=coarse[which]??null;
  assert.deepEqual(before,r.rank);
  if(!before||r.bound.tied===1)for(const after of Object.values(scores))assert.deepEqual(before,after);
  const reachable=before?{ahead:before.ahead,tied:1}:null;
  return {i:t.i,ambiguous:r.bound?.tied>1,mixed:r.bound?.tied!==before?.tied,scores:{...scores,reachable}};
}
function summarize(items,limits){
  const data={};
  for(const name of Object.keys(items[0].scores)){
    const changed=items.filter(t=>t.scores[name]?.tied!==t.scores.base?.tied);
    const curves=limits.map(k=>{
      const deltas=items.map(t=>hit(t.scores[name],k)-hit(t.scores.base,k));
      return {n:k,score:sum(items,t=>hit(t.scores[name],k)),net:sum(deltas),
        gains:sum(deltas.filter(t=>t>0)),harms:-sum(deltas.filter(t=>t<0)),
        better:deltas.filter(t=>t>0).length,worse:deltas.filter(t=>t<0).length};
    });
    data[name]={changed:changed.length,nowUnique:changed.filter(t=>t.scores[name]?.tied===1).length,curves};
  }
  return {n:items.length,ambiguous:items.filter(t=>t.ambiguous).length,mixed:items.filter(t=>t.mixed).length,data};
}
export function main(folder){
  const p=read(evidence+'U510a-protocol.json'),a=read(evidence+'U503b-candidates.json.gz');
  const b=read(evidence+'U508b-roles.json.gz'),bank=read(evidence+'U506b-weights.json.gz');
  const baseline=read(folder+'/baseline.json.gz'),joint=read(folder+'/joint.json.gz');
  const initial=read(evidence+'U508a-protocol.json');
  assert.equal(digest(a.data),b.summary.parent);assert.equal(digest(b.data),b.summary.proof);
  assert.equal(digest(a.data),bank.source);
  assert.equal(joint.source,digest([b.summary.proof,digest(bank),initial]));
  assert.equal(baseline.source,joint.source);
  const {identities}=read(evidence+'U28-bank.json.gz');assert.equal(digest(identities),bank.exclusions);
  const {sets}=exclusions(identities);
  const worlds=a.data.map(w=>({code:w.code,...dataFor(w.items,b.data.find(k=>k.code===w.code).items,
    baseline.result.find(k=>k.code===w.code).items)}));
  const records=[],tables=[];
  for(const [j,f]of bank.folds.entries()){
    const q=joint.tables[j];assert.deepEqual(q.donors,f.donors);assert.deepEqual(q.test,f.test);
    assert.equal(q.hash,digest(q.models));
    const donors=worlds.filter(w=>f.test.every(t=>!sets.get(t).has(w.code)));
    assert.deepEqual(donors.map(w=>w.code),q.donors);
    const base=decodeReceiver(f.models);
    const all=new Float64Array(capacity);for(const [i,v]of q.models)all[i]=v;
    const {model,...audit}=fit(donors.map(w=>w.trials),p,capacity);
    const cells=Array.from(model).flatMap((v,i)=>v?[[i,v]]:[]);
    tables.push({test:f.test,donors:f.donors,audit,models:cells,hash:digest(cells)});
    for(const w of worlds.filter(w=>f.test.includes(w.code))){
      const items=w.merged.map(t=>inspect(t,base,{shared:[all,1],conditional:[model,1],
        sharedInverse:[all,-1],inverse:[model,-1]}));
      records.push({code:w.code,items});
    }
  }
  const merged=records.flatMap(t=>t.items),counts=summarize(merged,p.top);
  const scores=records.filter(r=>r.items.length).map(r=>summarize(r.items,p.top));
  const wins={};
  for(const name of Object.keys(counts.data))wins[name]=p.top.map((_,i)=>{
    const ds=scores.map(t=>t.data[name].curves[i].net);
    return {better:ds.filter(d=>d>1e-9).length,worse:ds.filter(d=>d< -1e-9).length,withoutBest:sum(ds)-Math.max(...ds)};
  });
  const summary={protocol:digest(p),parents:[digest(baseline),digest(joint)],proof:digest({records,tables}),...counts,wins};
  if(process.argv.includes('--save')){
    save(evidence+'U510b-refinement.json.gz',{summary,records,tables});
    save(evidence+'U510b-refinement.json',summary);
  }
  console.log(JSON.stringify([counts.ambiguous,counts.mixed,...Object.entries(counts.data).map(([k,s])=>[k,s.changed,s.curves.map(t=>t.score)])]));
}
if(import.meta.main)main(process.argv[2]);
