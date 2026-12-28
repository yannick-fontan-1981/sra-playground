// Synthetic transmission tasks. The input is an anonymous contact
// graph, visible settings and requested values. The receiving mechanism
// is only available to the grader and to an independent training example.
import assert from 'node:assert/strict';
import {assign,evidence,influences,learnScope} from '../../src/gsa/factors/interventions.mjs';
import {indices,sameSequence} from '../../src/gsa/factors/collections.mjs';
import {joinedConflict} from '../../src/gsa/factors/temporary-links.mjs';
import {stream} from './transfer-networks.mjs';
import {read,save,evidence as archive,digest} from './harness.mjs';

function wire(net,a,b){
  if(a===b||net[a].includes(b))return;
  net[a].push(b);net[b].push(a);
}
function shuffled(a,draw){
  const order=a.slice();
  for(let j=order.length-1;j>0;j--){
    const k=draw(j+1);[order[j],order[k]]=[order[k],order[j]];
  }
  return order;
}
export function example(seed,shape){
  const draw=stream(seed);
  const alphabet=shuffled([2,3,5,7,11].map(v=>v+draw(23)*37),draw);
  const [base,destination,other,neutral,initial]=alphabet;
  const neighbors=[],values=[],needs=[];
  const site=(v,t)=>{
    neighbors.push([]);values.push(v);needs.push(t);return values.length-1;
  };
  if(shape==='mesh'){
    for(let n=5+draw(5);n;n--)site(alphabet[draw(4)],alphabet[draw(3)]);
    for(let i=1;i<values.length;i++){
      wire(neighbors,i,draw(i));
      if(draw(2))wire(neighbors,i,draw(i));
    }
  }else{
    for(let n=1+draw(3);n;n--){
      const parts=shape==='serial'?2+draw(2):1;
      const head=site(neutral,draw(2)?other:neutral);
      let last=head;
      for(let j=1;j<parts;j++){
        const v=site(neutral,draw(2)?other:neutral);
        wire(neighbors,last,v);last=v;
      }
      const size=2+draw(5);
      for(let j=0;j<size;j++){
        const target=draw(5)?destination:initial;
        const child=site(base,target);wire(neighbors,child,j%2?head:last);
      }
      if(draw(2))wire(neighbors,site(other,base),last);
    }
  }
  if(sameSequence(values,needs))needs[0]=alphabet.find(c=>c!==values[0]);
  const order=shuffled(indices(values.length),draw);
  const reorder=list=>order.map(k=>list[k]);
  const spec={neighbors:reorder(neighbors).map(a=>a.map(k=>order.indexOf(k))),needs:reorder(needs),alphabet};
  const state={values:reorder(values),active:alphabet[draw(alphabet.length)]};
  const budget=3+draw(4)+Math.ceil(values.length*.75);
  return {spec,state,budget};
}

// A separate execution engine. Reachability is computed by closing a
// relation, without trusting the planner's projected masks or price.
export function transition(task,q,op,mechanism){
  if(op.select!=null)return {values:q.values,active:op.select};
  const {spec:{neighbors,needs}}=task,{values,active}=q,j=op.variable;
  const set=values.map((_,i)=>i===j);
  if(mechanism!=='single'){
    let grew;
    do{
      grew=false;
      for(const [i,adjacent]of neighbors.entries()){
        if(set[i]||values[i]!==values[j]||!adjacent.some(k=>set[k]))continue;
        if(mechanism==='restricted'&&needs[i]!==needs[j])continue;
        grew=true;set[i]=true;
      }
    }while(grew);
  }
  const result=values.map((old,i)=>set[i]&&(mechanism!=='shared'||needs[i]===needs[j])?active:old);
  return {active,values:result};
}
export function demonstrate(mechanism){
  // Four possible effects, all separated by the same external trial.
  const donor={spec:{neighbors:[[1,2],[0],[0,3],[2]],needs:[8,8,4,8]}};
  const before={active:8,values:[6,6,6,6]};
  const after=transition(donor,before,{variable:0},mechanism);
  const h=evidence();
  learnScope(h,influences(donor.spec.neighbors,before.values,donor.spec.needs,0),0,before.values,after.values,'donor');
  const [rule]=h.forms.get('assignment');
  assert(rule&&h.forms.get('assignment').length===1);
  // Pass only a relation. No site, address or target label can transfer.
  return rule;
}
export function runNetwork(task,law,rule,compose,speculative=false){
  const {spec,state,budget}=task,h=evidence();
  if(rule)h.forms.set('assignment',[rule]);
  const plan=assign(spec,state,h,{relayTrials:compose,speculative});
  if(!plan)return {served:false,correct:false,open:true,conflict:law==='unfiltered'&&
    !!joinedConflict(spec,state.values)};
  const {path,form,conduits}=plan;
  const final=path.reduce((acc,op)=>transition(task,acc,op,law),state);
  const correct=sameSequence(spec.needs,final.values);
  const served=correct&&path.length<=budget;
  const prep=conduits?.proof?.loans??[];
  return {served,correct,form,cost:path.length,prepared:prep.length,
    allRestored:prep.every(t=>t.restored),interrupted:!!(conduits?.limited||conduits?.schedule.cut),
    shorter:conduits?.price<conduits?.prior};
}
export const laws=['single','restricted','shared','unfiltered'];
export function evaluateConduits(n=60,base=6793){
  const rows=[];
  for(const shape of ['mesh','serial','fan'])for(let i=0;i<n;i++){
    const task=example(i+base,shape);
    for(const [k,law]of laws.entries()){
      const rule=demonstrate(law),wrong=demonstrate(laws[(k+1)%laws.length]);
      const arms=[runNetwork(task,law,null,false),runNetwork(task,law,rule,false),
        runNetwork(task,law,null,true),runNetwork(task,law,rule,true),runNetwork(task,law,wrong,true),
        runNetwork(task,law,null,true,true)];
      for(const arm of [arms[1],arms[3]])if(!arm.open)assert(arm.correct&&arm.allRestored);
      rows.push({shape,i,law,arms,limit:task.budget,n:task.spec.needs.length});
    }
  }
  const reduce=a=>{
    const totals=[0,1,2,3,4,5].map(j=>{
      const cells=a.map(t=>t.arms[j]);
      return {served:cells.filter(t=>t.served).length,correct:cells.filter(t=>t.correct).length,
        wrong:cells.filter(t=>!t.correct&&!t.open).length,open:cells.filter(t=>t.open).length,
        conflicts:cells.filter(t=>t.conflict).length,prepared:cells.filter(t=>t.prepared>=2).length,shorter:cells.filter(t=>t.shorter).length,
        interrupted:cells.filter(t=>t.interrupted).length};
    });
    const changes=(before,after)=>[a.filter(t=>t.arms[after].served&&!t.arms[before].served).length,
      a.filter(t=>!t.arms[after].served&&t.arms[before].served).length];
    const synergies=a.filter(t=>t.arms[3].served&&!t.arms.slice(0,3).some(v=>v.served)).length;
    const s=totals.map(t=>t.served);
    return {n:a.length,totals,learning:changes(2,3),composition:changes(1,3),both:changes(0,3),
      interaction:s[3]-s[2]-s[1]+s[0],synergies,wrongSource:changes(3,4),speculative:changes(0,5)};
  };
  const result=reduce(rows);
  const strata=Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.shape+'/'+t.law)).map(([k,a])=>[k,reduce(a)]));
  return {summary:{base,n,result,strata,proof:digest(rows)},rows};
}
if(import.meta.main){
  const validation=process.argv[3]==='--validate';
  const mode=process.argv[2]??'--check',file=archive+'U211x-transmission'+(validation?'-validation':'')+'.json';
  const result=validation?evaluateConduits(240,7251191):evaluateConduits();
  if(mode==='--write'){save(file,result.summary);save(file+'.gz',result.rows)}
  else{assert.equal(mode,'--check');assert.deepEqual(read(file),result.summary);
    assert.equal(digest(read(file+'.gz')),result.summary.proof)}
  console.log(JSON.stringify(result.summary.result));
}
