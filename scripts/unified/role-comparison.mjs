import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {approved,stream,compare,measures} from './semantic-choice-audit.mjs';
import {MeaningTree} from '../../src/gsa/factors/meaning-branches.mjs';
import {FunctionalOrder} from '../../src/gsa/factors/functional-order.mjs';
import {features,nextContext,assess} from '../../src/gsa/factors/response-learning.mjs';
import {TerminalMemory} from '../../src/gsa/factors/terminal-conditions.mjs';
import {selectTerminal} from '../../src/gsa/factors/terminal-choice.mjs';
import {rankHints} from '../../src/gsa/factors/role-comparison.mjs';

const fixed=read(evidence+'U350a-learning.json.gz'),labels=read(evidence+'U356a-order.json.gz');
function lessons(bank,code){
  const groups=bank.folds.filter(t=>t.test.includes(code));
  assert.equal(groups.length,1);
  const [t]=groups;
  assert(!t.donors.includes(code));assert.equal(digest(t.models),t.hash);
  return t.models;
}
function update(record,proposals,values){
  for(const [k,scores] of Object.entries(proposals)){
    const m=record[k]??=measures();
    compare(m,scores,values);
  }
}
export function assessMixtures(cases){
  const total={},perFold=fixed.folds.map(()=>({})),perUniverse=[];
  for(const item of cases){
    const code=item.source.code,fold=fixed.folds.findIndex(t=>t.test.includes(code)),world={};
    const prior=lessons(fixed,code),tree=new MeaningTree(lessons(labels,code));
    const order=new FunctionalOrder(tree),memory=new TerminalMemory();
    let previous;
    stream(item,true,({v,options,n,credit})=>{
      if(!v.previous){order.boundary();previous=undefined}
      const args=options.map(t=>features(v.scene,t.c,previous));
      const estimates=options.map(t=>order.evaluate(v,t.c,t.claims));
      const values=options.map(t=>t.value);
      if(Math.max(...values)!==Math.min(...values)){
        const fixed=args.map(t=>assess(prior,undefined,t).fixed);
        const terminal=selectTerminal(memory,args,prior);
        const votes=rankHints(fixed,estimates,terminal);
        for(const group of [total,world,perFold[fold]])update(group,votes,values);
      }
      const a=options[0];
      order.observe(v,{...a,order:estimates[0]},n,credit,a.value===-1,false);
      memory.record(args[0],credit);
      previous=nextContext(args[0],a.value>0,previous);
    });
    if(world.fixed)perUniverse.push(world);
  }
  const show=table=>Object.fromEntries(Object.entries(table).map(([k,t])=>{
    const {comparisons,uniquelyRanked,top,offeredTerminal,bestTerminal,loss,ties}=t;
    return [k,{comparisons,uniquelyRanked,top,offeredTerminal,bestTerminal,loss,ties}];
  }));
  const panel=show(total);
  for(const [k,row]of Object.entries(panel)){
    const deltas=perUniverse.map(t=>t[k].top-t.fixed.top);
    row.better=deltas.filter(d=>d>1e-8).length;row.worse=deltas.filter(d=>d< -1e-8).length;
    row.same=deltas.length-row.better-row.worse;
  }
  return {fixed:fixed.inputs,roles:labels.inputs,panel,perFold:perFold.map(show)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const response=assessMixtures(approved());
  for(const [k,t]of Object.entries(response.panel))
    console.log(k,(100*t.top/t.comparisons).toFixed(2),(100*t.bestTerminal/t.offeredTerminal).toFixed(2),t.better,t.worse);
  const path=evidence+'U357a-comparison.json';
  if(process.argv.includes('--save'))save(path,response);
  else assert.deepEqual(response,read(path));
}
