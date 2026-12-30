import {record} from './catalogue.mjs';
import {normalize} from './contracts.mjs';
import {bounds} from './scenarios.mjs';
import {inquire} from './inquiry.mjs';

// An offer says that this datum can be read on the current occasion. It
// describes a measurement channel, not its answer. Values are calculated from
// each hypothesis by the same typed resolver as the main question.
const reserved=term=>term.startsWith('rights.')||term.startsWith('public.');
const component={seq:'z',bits:'z',line:'r',path:'p',rows:'seq',sets:'set',grid:'seq',matrix:'line',windows:'i'};
const statusOf=(descriptor,value)=>{
  if(descriptor.item===undefined)return value;
  return value[descriptor.item];
};

export function investigate(atlas,context,task,options={}) {
  record(task,['goal','cases','sensors']);
  record(task.goal,['term','expected']);
  const {goal,cases,sensors}=task;
  const {limit}=bounds(atlas,options,['horizon','strategy']);
  const {horizon=2,strategy='index',withdraw=[]}=options;
  const type=atlas.properties(goal.term).type;
  if(reserved(goal.term)||!atlas.find('effect',goal.term).length||
     !Array.isArray(cases)||!cases.length||cases.length>32||
     !Array.isArray(sensors)||sensors.length>14||
     !Number.isInteger(horizon)||horizon<0||horizon>10)throw Error('Invalid investigation');
  const expected=normalize(type,goal.expected);
  const descriptors=sensors.map(row=>{
    record(row,['term','access'],['item']);
    const {term,access,item}=row,t=atlas.properties(term).type;
    if(reserved(term)||term.startsWith('model.')||term===goal.term||
       !['available','blocked','unknown'].includes(access)||
       Object.hasOwn(row,'item')&&(!component[t]||!Number.isInteger(item)||item<0))
      throw Error('Invalid sensor');
    return {term,access,type:item===undefined?t:component[t],...item!==undefined&&{item}};
  });
  const channel=x=>JSON.stringify([x.term,x.item]);
  if(new Set(descriptors.map(channel)).size!==descriptors.length)throw Error('Duplicate sensor');
  const enabled=descriptors.filter(s=>s.access==='available');
  const terms=[...new Set(enabled.map(s=>s.term))];
  const alternatives=cases.map(row=>{
    record(row,['assume'],['retract']);
    const {assume,retract=[]}=row;
    if(!Array.isArray(assume)||assume.length>128||!Array.isArray(retract)||retract.length>128)
      throw Error('Invalid hypothesis');
    const add=assume.map(item=>{
      record(item,['term','value']);
      const {term,value}=item;
      if(term===goal.term||reserved(term))throw Error('Protected or circular hypothesis');
      return {term,value:normalize(atlas.properties(term).type,value),
        kind:term.startsWith('model.')?'assumption':'simulation'};
    });
    return {add,retract};
  });

  const traces=[],used=new Set(),labels=[],panels=[],decoders=enabled.map(()=>new Map());
  const cost={branches:0,simulations:0,search:0,actions:0};
  const report=(status,extra={})=>({status,simulation:true,cost,goal:{term:goal.term,expected},
    tests:descriptors,contexts:traces,dependencies:[...used],...extra});
  for(const {add,retract} of alternatives) {
    const {child,translate}=context.branch();
    child.revise({retract:retract.map(h=>translate(h)),add});
    const q=child.ask([{term:goal.term,expected},...terms],{limit:limit-cost.branches,strategy,withdraw});
    cost.branches+=q.cost.branches;
    cost.simulations++;
    traces.push(q);
    for(const k of q.dependencies)used.add(k);
    const [answer,...others]=q.answers;
    const different=answer.status==='incompatible'&&answer.reason==='contradicted'&&
      Object.hasOwn(answer,'value');
    if(answer.status!=='found'&&!different)
      return report(answer.status,{reason:answer.reason??answer.term});
    // Never pass off evidence injected at the root as a derived answer.
    const root=q.proof[answer.index];
    if(!root.alternatives[0]?.supports.some(s=>s.id))
      return report('missing',{reason:'unproved-root'});
    labels.push(Number(!different));
    // If a channel cannot be evaluated in one scenario, it is unavailable
    // across the entire comparison. Its missing result is not an observation.
    const answers=new Map(others.map(x=>[x.term,x]));
    const readings=[];
    for(const [i,s] of enabled.entries()){
      const f=answers.get(s.term);
      if(f.status==='budget')return report('budget',{reason:'sensor-evaluation'});
      const value=f.status==='found'?statusOf(s,f.value):undefined;
      if(value===undefined){readings.push(undefined);continue}
      const code=JSON.stringify(normalize(s.type,value)),map=decoders[i];
      if(!map.has(code))map.set(code,map.size);
      readings.push(map.get(code));
    }
    panels.push(readings);
  }
  const columns=enabled.flatMap((_,i)=>panels.every(row=>row[i]!==undefined)?[i]:[]);
  const complete=panels.map(row=>columns.map(i=>row[i]));
  const plan=inquire(atlas,complete,labels,{limit:limit-cost.branches,horizon,withdraw});
  cost.search=plan.cost.branches;
  cost.branches+=cost.search;
  const unavailable=enabled.filter((_,i)=>!columns.includes(i));
  const examined={plan,labels,columns:columns.map(i=>enabled[i]),unavailable};
  if(plan.status!=='found') {
    const unknown=unavailable.length||descriptors.some(d=>d.access==='unknown');
    if(plan.status==='incompatible'&&unknown&&horizon)
      return report('missing',{...examined,reason:'unmeasured-channel'});
    return report(plan.status,{...examined,reason:plan.reason});
  }

  const alive=context.lease(used);
  function next(past=[]) {
    if(!alive())return {status:'expired'};
    if(!Array.isArray(past)||past.length>horizon)throw Error('Invalid measurement prefix');
    let node=plan.tree;
    for(const reading of past) {
      record(reading,['term','value'],['item']);
      if(!node.outcomes) return {status:'incompatible',reason:'extra-reading'};
      const i=columns[node.read],s=enabled[i];
      if(reading.term!==s.term||reading.item!==s.item||Object.hasOwn(reading,'item')!==Object.hasOwn(s,'item'))
        return {status:'incompatible',reason:'wrong-channel'};
      const code=JSON.stringify(normalize(s.type,reading.value));
      node=node.outcomes.find(o=>o.value===decoders[i].get(code))?.then;
      if(!node)return {status:'incompatible',reason:'unpredicted-reading'};
    }
    if(!node.outcomes)return {status:'found',satisfied:!!node.value};
    return {status:'missing',sensor:enabled[columns[node.read]]};
  }
  return report('found',{...examined,next});
}
