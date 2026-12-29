// Inference is episode local. Reuse a gate's observed rows only with
// the same visible stamp, arity and conventions. Revise the wiring on
// each observation before adding any examples to longer lived memory.
import {total as dose} from './collections.mjs';
import {links,wiring,evidence} from './signals.mjs';
import {reviseJoint,verifyConsumers} from './consumer-relations.mjs';
import {witness} from './witness.mjs';
import {planEvidence} from './plan-tests.mjs';
import {settingStudy} from './sequence-conditions.mjs';
import {informativePair} from './controlled-pairs.mjs';
import {compromise} from './consensus.mjs';
import {relation,propagate} from './cardinality.mjs';

const key=t=>[t.tuple.join(''),t.result].join('=');
const bits=(i,n)=>Array.from({length:n},(_,j)=>(i>>j)&1);
const index=a=>a.reduce((v,k,i)=>v+(k<<i),0);
function calibrate(g,traces,parents){
 const labels=new Map();
 const paints=new Set(),ends=new Map();
 for(const t of traces){
   const out=t.output.map(c=>Number(c!==g.off));
   const before=t.input.map(c=>Number(c!==g.off));
   for(const c of t.inside)paints.add(c);
   for(const [j,[from]]of parents.slice(g.gates.length).entries()){
     if(from<g.inputs.length){
       if(before[from]!==out[j])return;
       continue;
     }
     const c=t.inside[from-g.inputs.length];
     if(labels.has(c)&&labels.get(c)!==out[j])return;
     labels.set(c,out[j]);
   }
   for(const [k,ink]of t.input.entries()){
     if(!ends.has(k))ends.set(k,new Set());
     ends.get(k).add(ink);
   }
 }
 if(!labels.size||paints.size>2||new Set(labels.values()).size<labels.size||
   [...ends.values()].some(set=>set.size>2))return;
 for(const c of paints)if(!labels.has(c))labels.set(c,1-[...labels.values()][0]);
 const rows=traces.map(t=>[...t.input.map(c=>Number(c!==g.off)),...t.inside.map(c=>labels.get(c)),
   ...t.output.map(c=>Number(c!==g.off))]);
 // Check that a stable emitter and a stable wire tell the same story.
 for(const [i,source]of g.sources.entries()){
   const seen=new Map();
   for(const [j,t]of traces.entries()){
     const bit=rows[j][source.i],c=t.source[i];
     if(seen.has(bit)&&seen.get(bit)!==c)return;
     seen.set(bit,c);
   }
   if(new Set(seen.values()).size<seen.size)return;
 }
 return {rows,labels};
}
const group=(g,j)=>g.off+'/'+g.gates[j].kind;
export function explain(g,history,memory=new Map()){
 const cable=links(g,history);
 if(!cable)return;
 const read=calibrate(g,history,cable.parents);
 if(!read)return;
 const samples=new Map();
 const {rows}=read;
 let contested=0;
 for(const [j,gate]of g.gates.entries()){
   const id=group(g,j);
   if(!samples.has(id))samples.set(id,[]);
   const ps=cable.parents[j];
   for(const [k,v]of rows.entries()){
     const tuple=ps.map(p=>v[p]);
     const definite=g.incoming[j].every((t,b)=>cable.options[t].every(p=>v[p]===tuple[b]));
     if(!definite)contested++;
     else samples.get(id).push({tuple,result:v[gate.i],gate:j,at:k});
   }
 }
 const models=[],conflicts=[],reuse=new Set();
 for(const [j]of g.gates.entries()){
   const id=group(g,j),n=g.incoming[j].length;
   const here=samples.get(id),prior=memory.get(id)??[];
   let m=relation(n,[...prior,...here]);
   if(!m){m=relation(n,here);conflicts.push(id)}
   else if(prior.length)reuse.add(id);
   if(!m)return;
   models.push(m);
 }
 const observed=rows.at(-1);
 const current=index(observed.slice(0,g.inputs.length));
 return {g,cable,read,current,observed,models,contested,samples,conflicts,reuse:[...reuse]};
}
export function predict(m,state){
 const {g,models,cable}=m;
 const projected=bits(state,g.inputs.length),known=projected.map(()=>true),fixed=known.slice();
 // A known table row is still conditional on the proposed wiring.
 // Check whether every surviving parent at this port carries that bit.
 const unique=(j,k)=>g.incoming[j].every((port,h)=>cable.options[port].every(i=>
   fixed[i]&&projected[i]===projected[k[h]]));
 const gates=[];
 for(const [j,rule]of models.entries()){
   const args=cable.parents[j];
   const v=propagate(rule,args,projected);
   const explicit=v.observed&&args.every(i=>known[i]);
   const robust=explicit&&unique(j,args);
   fixed.push(robust);known.push(explicit);projected.push(v.p);
   gates.push({...v,explicit,robust});
 }
 const outputs=cable.parents.slice(models.length).map(([i])=>projected[i]);
 const supported=cable.parents.slice(models.length).map(([i])=>known[i]);
 const invariant=cable.parents.slice(models.length).map((args,j)=>unique(j+models.length,args));
 const joint=outputs.reduce((p,k)=>p*k,1);
 return {state,projected,gates,outputs,supported,invariant,joint,complete:supported.every(Boolean),
   impossible:outputs.some((x,i)=>x===0&&supported[i])};
}
function trace(m,step,target,values){
 const {cable,models,g,observed}=m;
 const wires=cable.parents.map(q=>q.slice());
 const causes=g.gates.map(({i},j)=>({at:i,tuple:wires[j].map(i=>observed[i]),
   result:observed[i],rows:models[j].direct.size,laws:models[j].survivors.map(t=>t.names[0])}));
 const sketch=q=>({state:q.state,outputs:q.outputs,supported:q.supported,invariant:q.invariant,
   gates:q.gates.map(t=>t.p),explicit:q.gates.map(t=>t.explicit)});
 return {wires,ambiguous:cable.ambiguous,contested:m.contested,
   reused:m.reuse.length,conflicts:m.conflicts.length,causes,
   possibilities:values.filter(x=>!x.impossible).length,excluded:values.filter(x=>x.impossible).length,
   goal:sketch(target),next:sketch(step)};
}
function score(v){
 const information=v.gates.reduce((u,t)=>u+(t.explicit?0:4*t.p*(1-t.p)),0);
 const prospects=v.outputs.reduce((u,p)=>u+p,0)/v.outputs.length;
 return (v.impossible?0:1)+v.joint+prospects/2+information/(2*v.gates.length);
}
function comparison(m,all,path){
 const a=path[0].factor;
 const alternatives=bits(0,m.g.inputs.length).flatMap((_,i)=>i===a?[]:[i]);
 const stable=i=>{
   const t=all[i];
   return t.outputs.map((v,j)=>t.invariant[j]&&t.supported[j]?v:null);
 };
 const choice=informativePair(m.current,a,alternatives,{
   apply:(i,j)=>i^(1<<j),identify:i=>i,view:stable,
   terminal:i=>stable(i).every(v=>v===1)
 });
 if(!choice)return;
 const {b,proof}=choice;
 const pathOf=j=>({d:6,p:m.g.inputs[j]});
 return {a:pathOf(a),b:pathOf(b),proof,indices:[a,b],
   partial:[proof.left,proof.right,proof.joint,proof.reverse].some(t=>!t||t.some(v=>v==null))};
}
// Restrict retrospective predictions to measurements or responses
// invariant across the surviving wirings. In particular, using a goal
// reached by the agent does not reveal all shorter combinations.
function consolidate(net,model){
 const history=net.settings;
 if(!history?.length||history.length>12||!model)return;
 const seen=new Map(),actions=[];
 for(const [i,t]of history.entries()){
   const bit=Math.log2(t.from^t.to);
   if(!Number.isSafeInteger(bit)||bit<0||i&&history[i-1].to!==t.from)return;
   seen.set(t.from,false);actions.push(bit);
 }
 const last=history.at(-1).to;
 if(seen.has(last))return {inconsistent:true};
 seen.set(last,true);
 const estimates=new Map();
 const read=i=>{
   if(seen.has(i))return seen.get(i);
   if(!estimates.has(i))estimates.set(i,entails(predict(model,i)));
   return estimates.get(i);
 };
 const test=settingStudy(history[0].from,actions,read);
 if(test)return {...test,observed:[...seen.keys()],modeled:[...estimates.keys()]};
}
function entails({outputs,invariant,supported}){
 const known=j=>invariant[j]&&supported[j];
 if(outputs.some((v,j)=>known(j)&&v===0))return false;
 if(outputs.every((v,j)=>known(j)&&v===1))return true;
 return null;
}
function composition(here,all,path){
 const read=i=>entails(all[i]);
 return planEvidence(path.map(t=>t.factor),{
   initial:here,advance:(i,j)=>i^(1<<j),accept:read
 });
}
function choose(m,seen,left,share,comparisons,programTests,counts){
 const count=2**m.g.inputs.length;
 const all=Array.from({length:count},(_,i)=>predict(m,i));
 const distance=t=>dose(bits(t,m.g.inputs.length));
 const here=m.current;
 const options=all.filter(v=>!seen.has(v.state)&&distance(v.state^here)<=left);
 if(!options.length)return;
 if(counts)reviseJoint(m,all,counts);
 for(const t of options)t.rank=score(t)*2/Math.sqrt(distance(t.state^here));
 options.sort((a,b)=>b.rank-a.rank||a.state-b.state);
 const guide=share&&compromise(all,here,seen,left);
 const t=guide?.target??options[0],path=[];
 let i=here;
 while(i!==t.state){
   const candidates=bits(t.state^i,m.g.inputs.length).flatMap((x,j)=>x?[all[i^(1<<j)]]:[]);
   const utility=p=>score(p)+(seen.has(p.state)?0:1);
   candidates.sort((a,b)=>utility(b)-utility(a)||a.state-b.state);
   const step=(i===here&&guide?.first)||candidates[0],factor=Math.log2(i^step.state);
   path.push({factor,state:step.state,ordinal:(step.state>>factor)&1});
   i=step.state;
 }
 const uses=counts&&verifyConsumers(all,here,m.g.inputs.length,left,path,counts,seen);
 if(counts&&all.some(q=>q.independent!=null)){
   const reference=choose(m,seen,left,share,false,false);
   if(reference){
     counts.compared++;
     if(path[0].state!==reference.path[0].state)counts.redirected++;
   }
 }
 return {path,proof:{...trace(m,all[path[0].state],t,all),...uses&&{consumers:uses},...comparisons&&{contrast:comparison(m,all,path)},...programTests&&{assembly:composition(here,all,path)},...guide?.first&&{convergence:{overlap:guide.overlap,information:guide.information}}}};
}
export class Network{
 constructor(g,memory,options={}){
   this.share=!options.noSignalAgreement;this.comparisons=options.comparisons;this.programTests=options.programTests;
   this.g=g;this.memory=memory;this.history=[];this.visited=new Set();
   if(options.componentTests)this.settings=[];
   if(options.consumerTests)this.counts=options.consumerCounts;
 }
 learn(s){
   const row=evidence(this.g,s);
   if(!row)return;
   this.history.push(row);
   const m=explain(this.g,this.history,this.memory);
   if(!m)return;
   // A contradicted convention warrants a fresh local reading, but it
   // does not erase unrelated memories. Revise the conflicted key only.
   if(m.conflicts.length){
     const local=explain(this.g,this.history);
     if(!local)return;
     local.conflicts=m.conflicts;
     this.visited.add(local.current);
     return this.model=local;
   }
   this.visited.add(m.current);
   return this.model=m;
 }
 plan(left){
   return this.model&&choose(this.model,this.visited,left,this.share,this.comparisons,this.programTests,this.counts);
 }
 finish(){
   const m=this.model;
   if(!m||this.visited.size<2)return;
   for(const [kind,local]of m.samples){
     const records=m.conflicts.includes(kind)?[]:(this.memory.get(kind)??[]);
     const distinct=new Map(records.map(r=>[key(r),r]));
     for(const {tuple,result}of local)distinct.set(key({tuple,result}),{tuple,result});
     this.memory.set(kind,[...distinct.values()]);
   }
 }
}
export function network(s,trial,memory,options){
 const g=wiring(s,trial);
 if(!g||g.incoming.some(t=>t.length>8))return;
 const n=new Network(g,memory,options);
 return n.learn(s)?n:undefined;
}

export function reroute(course,left){
 const {net,trial}=course;
 const plan=net.plan(left);
 if(!plan)return false;
 const source=trial.addresses;
 course.steps=plan.path.map(({factor,state,ordinal})=>({factor,to:state,ordinal,
   command:{d:6,p:net.g.inputs[factor]},box:source[factor],stable:source.filter((_,j)=>j!==factor)}));
 course.proof.network=plan.proof;
 return true;
}

export function closing(net,state,film){
 const {g}=net;
 return witness(film,s=>{
   const row=evidence(g,s);
   if(!row)return;
   const at=index(row.input.map(c=>Number(c!==g.off)));
   if(net.settings?at===net.model?.current:at!==state)return;
   return row;
 },t=>JSON.stringify([t.input,t.inside,t.output.map(c=>c!==g.off),t.source,t.sink]));
}
export function checkNetwork(net,prediction,scene,credit,confirmed,film){
 if(!net||!prediction)return;
 const expected=prediction.supported.every(Boolean)?prediction.outputs.every(x=>x===1):
   prediction.outputs.some((x,j)=>x===0&&prediction.supported[j])?false:undefined;
 const result={expected,credit,invariant:prediction.invariant.every(Boolean),...expected!=null&&{matched:credit===expected}};
 if(net.counts)net.counts.chosen++;
 if(!confirmed)return result;
 if(net.counts){
   net.counts.confirmed++;
   if(expected!=null&&result.invariant){net.counts.expected++;if(expected===credit)net.counts.matched++}
 }
 if(credit){
   const end=closing(net,prediction.state,film);
   if(!end){
     if(expected!==false)net.finish();
     return result;
   }
   result.frames=end.indices;
   scene=end.scene;
 }
 const from=net.model?.current;
 const m=net.learn(scene);
 if(!m||m.current!==prediction.state)return {...result,lost:true};
 if(net.settings&&from!=null){
   net.settings.push({from,to:m.current});
   if(credit)result.revision=consolidate(net,m);
 }
 if(credit)net.finish();
 const actual=m.observed.slice(net.g.inputs.length);
 const old=[...prediction.gates,...prediction.outputs];
 const claims=[...prediction.explicit,...prediction.supported];
 const checked=claims.filter(Boolean).length;
 const misses=actual.flatMap((v,i)=>claims[i]&&v!==old[i]?[i]:[]);
 return {...result,checked,misses,actual};
}
