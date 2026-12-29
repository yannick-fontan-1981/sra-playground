// Condition on matched public interventions. Never take inaction of an
// untried alternative as evidence for its actual effect.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,digest,save} from './harness.mjs';
import {approved,stream,compare,measures} from './semantic-choice-audit.mjs';
import {record,train} from './teach-meaning-branches.mjs';
import {MeaningTree} from '../../src/gsa/factors/meaning-branches.mjs';
import {FunctionalOrder,contrasts} from '../../src/gsa/factors/functional-order.mjs';
import {ConditionalPosterior} from '../../src/gsa/factors/conditional-posterior.mjs';
const directory=evidence+'U356a-order.json.gz';
export function gather(input){
  const counts=new Map();
  let actions=0,bound=0;
  stream(input,true,({options})=>{
    actions+=options.length;
    bound+=options.filter(t=>t.claims.length).length;
    contrasts(options,(path,measure,label)=>record(counts,path,measure,label));
  });
  const contributions=[...counts.values()].filter(t=>t.yes!==t.no).map(t=>[t.keys,t.measure,t.yes>t.no]);
  return {code:input.source.code,proof:input.audit.proof,actions,bound,contributions};
}

export function evaluate(bank,cases){
  const modes=['uniform','prior','two','three','both'];
  const scores=Object.fromEntries(modes.map(k=>[k,measures()]));
  const activity=Object.fromEntries(modes.map(k=>[k,{}]));
  for(const item of cases){
    const code=item.source.code,fold=bank.folds.filter(t=>t.test.includes(code));
    assert.equal(fold.length,1);
    const [f]=fold;assert(!f.donors.includes(code));assert.equal(digest(f.models),f.hash);
    const plans={
      prior:new FunctionalOrder(new MeaningTree(f.models),undefined,{staticOnly:true}),
      two:new FunctionalOrder(new MeaningTree(),undefined,{make:()=>new ConditionalPosterior({degree:2})}),
      three:new FunctionalOrder(new MeaningTree()),
      both:new FunctionalOrder(new MeaningTree(f.models))
    };
    stream(item,true,({v,options,n,credit})=>{
      const values=options.map(t=>t.value);
      compare(scores.uniform,values.map(()=>0),values);
      for(const [name,model]of Object.entries(plans)){
        if(!v.previous)model.boundary();
        const ranks=options.map(t=>model.evaluate(v,t.c,t.claims));
        compare(scores[name],ranks.map(t=>t.value),values);
        model.observe(v,{...options[0],order:ranks[0]},n,credit,options[0].value===-1,false);
      }
    });
    for(const [name,plan]of Object.entries(plans)){
      for(const [k,n]of Object.entries(plan.counts))activity[name][k]=(activity[name][k]??0)+n;
    }
  }
  for(const key of Object.keys(scores))for(const k of Object.keys(scores[key]))
    if(!scores[key][k]&&['reviewed','predicted','passed','borrowed','specific','rightTransfers','falseTransfers'].includes(k))
      delete scores[key][k];
  return {scores,activity};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const cases=approved();
  const r=train(cases.map(gather));
  console.log(JSON.stringify(r.summary));
  const {scores,activity}=evaluate(r,cases);
  for(const [name,m]of Object.entries(scores))console.log(name,m.comparisons,m.offeredTerminal,
    m.touched,(100*m.top/m.comparisons).toFixed(2),(100*m.bestTerminal/m.offeredTerminal).toFixed(2),
    activity[name].realPairs,activity[name].responses);
  const result={...r,scores,activity};
  if(process.argv.includes('--save'))save(directory,result);
  else assert.deepEqual(read(directory),result);
}
