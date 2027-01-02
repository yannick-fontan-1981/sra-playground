// Prospective evaluation. A named condition and its appropriate prior
// never appear in the same worker message as the examiner's labels.
import assert from 'node:assert/strict';
import {digest} from '../harness.mjs';
import {language} from '../../../src/gsa/knowledge/common/intervention-properties.mjs';
import {machine,truth} from './pulse-worlds.mjs';
import {audit,totals,bundle,run,checkState} from './pulse-laboratory.mjs';

// Only the explicit controls receive these pre-written equivalences.
const terms=(...labels)=>labels.reduce((m,v)=>{
  const bit=language.indexOf(v);assert(bit>=0);return m|(1<<bit);
},0);
const a=terms('length','face.head'),b=terms('support.distinct','support.end');
const instructions={guard:1,rules:[{when:0,mask:a},{when:1,mask:b}]};
const menu=[terms('length'),terms('face.bag'),terms('support.distinct'),
  terms('point.head'),terms('length','face.end'),a,b];
export function variants(states){
  for(const t of Object.values(states))checkState(t);
  const {cold:{memory:c},xy:{memory:h,parent},yx:{memory:g}}=states;
  const strict={...parent,rules:parent.rules.filter(t=>t.mask!=null)};
  const upset=structuredClone(h);
  for(const row of upset.rows)row.at^=1;
  upset.rows.sort((x,y)=>x.at-y.at);
  const pair=m=>[m.memory,{}];
  return {
    cold:[c,{}],x:pair(states.x),y:pair(states.y),inherited:[h,{}],
    otherOrder:[g,{}],after:pair(states.amended),afterOther:pair(states.revised),
    returned:[c,{}],restored:[structuredClone(h),{}],
    deprived:[h,{withdraw:true}],mixed:[upset,{}],
    parent:[c,{parent,passive:true,inert:true}],
    strict:[c,{parent:strict,passive:true,inert:true}],
    told:[c,{parent:instructions,passive:true,inert:true}],
    length:[c,{parent:{guard:0,rules:[{when:0,mask:terms('length')}]},passive:true,inert:true}],
    cache:[c,{passive:true,inert:true,bare:true}],
    menu:[c,{hypotheses:menu}],selected:[states.singletons.memory,{menu:true}],
    blind:[c,{passive:true}],studied:pair(states.observed),
    first:pair(states.first),firstCold:[c,{first:true}],
    local:[h,{local:true}],pooled:[h,{pooled:true}],
    fixed:[h,{inert:true,passive:true}],whole:[c,{whole:true}],
    last:[c,{spendLast:true}]
  };
}
export function scenes(seed,n=8){
  const trials=[];
  const add=(group,tier,id,opts)=>trials.push({group,tier,id,...machine([seed,id],opts)});
  for(let i=0;i<n;i++){
    const x=2*(i%3),y=x+1;
    const both=['dial','conduit'];
    for(const [which,laws,signals,size]of [['X',['dial'],[x],8],['Y',['conduit'],[y],10],
      ['Z',both,[6,7],13]]){
      for(const extra of [0,1,2,4])add(which,extra,[which,i],{laws,signals,n:size,extra});
    }
    add('together',2,['shared',i],{laws:both,signals:[x,y],n:12,extra:2});
    add('corrected',2,['Z',i],{laws:['return','conduit'],signals:[6,7],n:13,extra:2});
    add('third',2,['shared',i],{laws:both,signals:[x,y],extra:2,n:12,passive:3});
    add('colleague',2,['peer',i],{laws:['dial'],signals:[0],passive:4,n:12,extra:2});
    add('count',2,['counter',i],{laws:['counter'],signals:[x],extra:2});
    add('individual',2,['item',i],{laws:['identity'],signals:[y],extra:2});
    add('sensitive',2,['churn',i],{laws:['changes'],signals:[y],extra:2});
    for(const j of [0,1])for(const extra of [0,2])
      add(j?'contrary':'familiar',extra,['twins',i],{
        laws:j?['conduit']:['dial'],signals:[0],n:9,extra,twin:true});
  }
  return trials;
}

export async function apply(data,states){
  const lab=bundle(false),records={};
  for(const [name,[memory,control]]of Object.entries(variants(states)))
    records[name]=await run(lab,data,memory,control);
  return {manifest:lab.manifest,records};
}
export function inspect(data,states,pack){
  assert.deepEqual(pack.manifest,bundle(false).manifest);
  const arms=variants(states),report={},records=pack.records;
  assert.deepEqual(Object.keys(records),Object.keys(arms));
  for(const [key,[mem,opt]]of Object.entries(arms)){
    const {seal,result}=records[key];
    assert.equal(seal,digest(mem));
    assert.equal(result.length,data.length);
    const view=result.map((r,j)=>audit(data[j],r,opt));
    report[key]={hash:digest(result),view,total:totals(view)};
  }
  for(const [a,b]of [['cold','returned'],['inherited','restored']])
    assert.deepEqual(records[a].result,records[b].result);
  for(const [i,task]of data.entries()){
    const chosen=records.inherited.result[i],lost=records.deprived.result[i];
    assert.deepEqual(chosen.opening,lost.opening);
    assert.deepEqual(chosen.observations,lost.observations);
    assert.deepEqual(chosen.moves.slice(0,-1),lost.moves.slice(0,-1));
    const remove=({choice,word,remaining,...rest})=>rest;
    assert.deepEqual(remove(chosen.moves.at(-1)),remove(lost.moves.at(-1)));
    assert.deepEqual(chosen.last.cost,lost.last.cost);
    if(task.group==='contrary'){
      const j=data.findIndex(q=>q.group==='familiar'&&q.tier===task.tier&&digest(q.id)===digest(task.id));
      assert(j>=0);assert.deepEqual(data[j].scene,task.scene);
      const w=truth(task),v=truth(data[j]);
      assert(!v.some((t,k)=>t[0]&&w[k][0]));
      for(const [name,arm]of Object.entries(records)){
        const decision=arm.result[i].moves[0];
        assert.deepEqual(decision,arm.result[j].moves[0]);
        if(!task.tier)assert(report[name].view[i].won+report[name].view[j].won<=1);
      }
    }
  }
  return report;
}
