// Same typed semantic roots and same observations for each traversal.
// Only the fixed historical control uses the earlier richer prior. The
// projected branches learn from demonstrated gestures, never their forks.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,evidence,matchSet,read,save} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {measures,compare} from './semantic-choice-audit.mjs';
import {MeaningTree} from '../../src/gsa/factors/meaning-branches.mjs';
import {interpret} from '../../src/gsa/factors/meaning-choice.mjs';
import {lensPolicies,ContextLenses,lensPrior,combineLens} from '../../src/gsa/factors/context-lenses.mjs';
const arms=['historical',...lensPolicies];
const outcomes=event=>event.menu[0].map(([path],i)=>({path,values:event.after[i]}));

export function collectVotes({rows}){
  const tree=new ContextLenses(),ledger=new Map();
  for(const point of rows){
    for(const [name,t]of tree.observe(outcomes(point),false)){
      if(!t||ledger.has(name))continue;
      const {base,k,fields,id,channel}=t;
      ledger.set(name,{base,k,fields,id,channel});
    }
  }
  const votes=[];
  for(const [name,{base,k,fields,id,channel}]of ledger){
    const {yes,no}=tree.counts.get(id).get(channel);
    if(yes!==no)votes.push({name,base,k,fields,channel,positive:yes>no});
  }
  return votes;
}
export function fit(data,bank){
  matchSet(data,successes);
  const votes=new Map(data.map(t=>[t.code,collectVotes(t)]));
  const folds=bank.folds.map(({donors,test})=>{
    assert(!donors.some(k=>test.includes(k)));
    assert.equal(new Set(donors).size,donors.length);
    const store=new Map();
    for(const id of donors)for(const row of votes.get(id)){
      if(!store.has(row.name))store.set(row.name,[row.base,row.k,row.fields,row.channel,0,0]);
      store.get(row.name)[row.positive?4:5]++;
    }
    const models=[...store.values()].filter(t=>t[4]+t[5]>=3);
    lensPrior(models);
    return {donors,test,models,hash:digest(models)};
  });
  return {folds,source:digest(data.map(r=>r.source))};
}
const total=()=>Object.fromEntries(arms.map(k=>[k,{...measures(),errors:0,decisive:0,probabilityCost:0}]));
function update(t,events){
  if(!t)return;
  const {claim,r}=t,v=events[claim.i][r.channel];
  if(typeof v!=='boolean')return;
  const correct=(r.probability>.5)===v;
  return {right:correct,decisive:r.probability!==.5,cost:(Number(v)-r.probability)**2};
}
export function evaluate(record,bank,priors){
  assert.equal(record.proof,digest(record.data));
  matchSet(record.data,successes);
  const output=[],overall=total(),counts={events:0,menus:0,readings:0,terms:0,worlds:0,openings:0};
  const descriptions=new Set(),roots=new Set();
  const models=priors.folds.map(t=>{assert.equal(t.hash,digest(t.models));return lensPrior(t.models)});
  for(const item of record.data){
    const eligible=priors.folds.flatMap((t,i)=>t.test.includes(item.code)?[i]:[]);
    assert.equal(eligible.length,1);
    const [fold]=eligible;
    const group=priors.folds[fold],old=bank.folds[fold];
    assert.deepEqual(group.donors,old.donors);assert.deepEqual(group.test,old.test);
    assert(!old.donors.includes(item.code));assert.equal(old.hash,digest(old.models));
    const historic=new MeaningTree(old.models),live=new ContextLenses(models[fold]),scores=total();
    counts.worlds++;
    for(const row of item.rows){
      const {menu,values,after}=row;
      assert.equal(menu[0].length,after.length);
      counts.events++;counts.openings+=+row.first;counts.menus+=menu.length;
      const candidates=menu.map(t=>t.map(([path,linked],i)=>{
        counts.readings++;descriptions.add(path.join('/'));roots.add(path.slice(0,5).join('/'));
        return {path,i,other:linked?[true]:[]};
      }));
      const cache=new Map();
      for(const arm of arms){
        const tree=arm==='historical'?historic:{expect(path,channel){
          const id=path.join('/')+'|'+channel;
          if(!cache.has(id))cache.set(id,live.opinions(path,channel));
          const raw=cache.get(id);
          return combineLens(raw.list,arm,channel,path,raw.losses);
        }};
        const graded=candidates.map(t=>interpret(tree,t));
        const tally=scores[arm];
        compare(tally,graded.map(t=>t.value),values);
        for(const top of graded[0].leaders){
          const val=update(top,after);
          if(!val)continue;
          tally.reviewed++;tally.probabilityCost+=val.cost;
          tally.decisive+=+val.decisive;tally.errors+=+(val.decisive&&!val.right);
        }
      }
      // Update all methods once, after all alternatives have been ranked.
      const realized=outcomes(row);
      for(const {path,values}of realized)historic.learn(path,values);
      live.observe(realized);counts.terms+=cache.size;
    }
    output.push({code:item.code,fold,scores});
    for(const k of arms)for(const metric of Object.keys(scores[k]))overall[k][metric]+=scores[k][metric];
  }
  const differences={};
  for(const arm of arms){
    const delta=output.map(r=>r.scores[arm].top-r.scores.prefix.top);
    differences[arm]={higher:delta.filter(d=>d>1e-8).length,lower:delta.filter(d=>d< -1e-8).length};
  }
  return {scope:'Admitted trajectories only. The first five labels of a reading must agree. All methods except the historical comparison receive identical source data and online interventions. Prediction cost is the sum of squared errors on available leader effects. Scores share one point among tied first gestures. No claim of altered play.',
    inputs:record.proof,roots:roots.size,descriptions:descriptions.size,counts,overall,differences,bySource:output};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const record=read(process.argv[2]),bank=read(evidence+'U354a-branches.json.gz');
  assert.equal(digest(record.data),record.proof);
  const priors=fit(record.data,bank);save(process.argv[3],priors);
  const result=evaluate(record,bank,priors);save(process.argv[4],result);
  console.log(result.roots,result.descriptions,JSON.stringify(result.counts));
  for(const [k,q]of Object.entries(result.overall))console.log(k,q.comparisons,+q.top.toFixed(2),
    +q.bestTerminal.toFixed(2),q.ties,q.decisive,q.errors,+(q.probabilityCost/q.reviewed).toFixed(6),JSON.stringify(result.differences[k]));
}
