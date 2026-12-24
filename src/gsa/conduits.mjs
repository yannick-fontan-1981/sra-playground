// The assignment and the connectivity proof are separate. Test each
// opening on the public raster, including effects remote from the click.
import { Lessons } from './lessons.mjs';
import { explainDemands } from './assignments.mjs';
import { regularNetwork } from './regular-network.mjs';
import { keyOf, region, routeNetwork } from './network-plan.mjs';

const pixels=(m,rows,p)=>{
  const {x,y}=m.cells.get(p);
  return rows.slice(y,y+m.s).flatMap(r=>r.slice(x,x+m.s));
};
const same=(x,y)=>x.length===y.length&&x.every((c,i)=>c===y[i]);
const available=(b,id)=>b.o.available_action_refs.includes('ACTION'+id);
const sameRows=(x,y)=>x.length===y.length&&x.every((r,i)=>same(r,y[i]));
const places=x=>x.map(q=>q.p);

function prediction(m,opened,step,plan) {
  const area=region(m,opened,step.p);
  const participants=m.sources.filter(a=>area.has(a.p));
  const others=m.sources.filter(a=>!area.has(a.p));
  const assignment=plan.summary.assignments[step.group];
  const targets=m.goals.filter(g=>area.has(g.p));
  const inputs=participants.map(q=>q.body);
  const expected=inputs.length>1?assignment.result:(inputs[0]??m.ground);
  const independent=opened.size>0&&others.length>0&&participants.length>0&&
    others.some(z=>z.body!==expected);
  return {p:step.p,inputs,participants:places(participants),others:places(others),
    targets:places(targets),independent,expected,rule:assignment.proof};
}

// Derive the persistent part of the source symbol from the original
// mask. In a mixture the centre may preserve the original attribute.
function readOpening(m,before,after,t){
  const tile=pixels(m,after,t.p);
  if(!tile.every(c=>c===tile[0]))return {findings:[],agrees:false};
  const result=tile[0];
  const mask=m.sources.find(q=>q.mask).mask.split('.').map(Number);
  const marker=m.sources.find(q=>q.mask).ink;
  const unchanged=t.others.every(p=>same(pixels(m,before,p),pixels(m,after,p)));
  const stable=t.participants.every(p=>{
    const next=pixels(m,after,p);
    const mark=mask.every(i=>next[i]===marker);
    const body=next.filter((c,i)=>!mask.includes(i));
    const rest=body.filter(c=>c!==result);
    return mark&&body.length>1&&rest.length<=1&&rest.every(c=>c===m.cells.get(p).body);
  });
  const receptions=t.targets.every(p=>{
    const goal=m.cells.get(p);
    const values=pixels(m,after,p);
    if(goal.ink===result)return values.filter(c=>c!==result).length<=1;
    const preserved=goal.mask.split('.').map(Number);
    return values.every((c,i)=>c===(preserved.includes(i)?goal.ink:result));
  });
  const shared=t.inputs.length>1&&new Set(t.inputs).size===t.inputs.length&&stable&&unchanged;
  const findings=[];
  if(shared)findings.push('shared-result');
  if(t.independent&&stable&&!shared&&unchanged)findings.push('distinct-results');
  if(!unchanged&&t.inputs.length===1&&stable)findings.push('shared-result');
  return {findings,agrees:unchanged&&stable&&receptions&&t.expected===result,result,shared,receptions};
}

// Infer offers from the mismatch between distinct demands, repeated
// receivers and possible causes. The equality and exclusivity assumptions
// apply only within a hypothesised connected region.
function derive(m,known,lab){
  const r=explainDemands(m.sources.map(x=>x.body),m.goals.map(g=>g.ink),(values,outcome)=>{
    const observed=known.get(keyOf(values));
    return observed===undefined?0:observed.result===outcome?1:-1;
  });
  if(!r)return;
  // This observer knows direct transmission and convergence. A lone
  // non-identity conversion would require a different visual experiment.
  const {properties:p,requests,bindings}=r;
  if(p.missing!==p.surplus)return;
  const propositions=[
    p.surplus>0&&lab.infer('excess-suppliers',['sources','required'],'shared-result',['distinct-results']),
    p.receivers>1&&lab.infer('total-coverage',['receivers','required'],'credit',['incomplete']),
    p.classes>1&&lab.infer('exclusive-results',['receivers','different'],'distinct-results',['shared-result']),
  ];
  const candidates=bindings.map(solution=>solution.map((slots,i)=>{
    const sources=slots.map(j=>m.sources[j]);
    const {receivers,label}=requests[i];
    return {sources,goals:receivers.map(j=>m.goals[j].p),ink:label,
      rule:known.get(keyOf(sources.map(x=>x.body)))?.id};
  }));
  return {properties:p,propositions,candidates};
}

export class Conduits {
  constructor(world) {
    this.k=world.knowledge;
    this.options=world.options;
    this.lessons=new Lessons(this.k,this.options.teachers);
    this.meanings=new Map();
    this.boundary();
  }
  boundary() {
    this.field=undefined;
    this.first=undefined;
    this.plan=undefined;
    this.pending=undefined;
    this.opened=new Set();
    this.lessons.reset();
    this.recover=false;
    this.stopped=false;
    this.tested=false;
  }
  laws(){
    const known=new Map();
    if(!this.options.retainMixtures)return known;
    for(const [key,claims]of this.meanings){
      const yes=claims.filter(q=>this.k.status(q.id).state==='supported');
      if(yes.length===1)known.set(key,yes[0]);
    }
    return known;
  }
  claim(inputs,result){
    const key=keyOf(inputs);
    let candidates=this.meanings.get(key);
    if(!candidates)this.meanings.set(key,candidates=[]);
    const q=candidates.find(x=>x.result===result);
    if(q)return q.id;
    const id=this.k.expect({subject:{inputs:inputs.slice().sort((a,b)=>a-b)},
      relation:'common-attribute',object:result,scope:'universe',
      when:{condition:'connected and marked'},alternative:'coincidence or nonpersistent'});
    candidates.push({id,result});
    return id;
  }
  prepare(b){
    if(!this.tested){
      this.tested=true;
      if(b.left<2||!available(b,6)||[1,2,3,4].some(n=>available(b,n)))return;
      this.field=regularNetwork(b.rows,this.options.completeMark);
      if(!this.field)return;
      this.first=b.rows;
    }
    if(!this.first||this.plan)return;
    const cues=[
      ['opening','persistent','sources'],
      ['required','receivers','complete'],
      ['endpoints','different','separate'],
    ];
    const known=this.laws();
    const derivation=this.options.abduce?derive(this.field,known,this.lessons):undefined;
    const [mix,cover,isolate]=cues.map((c,i)=>{
      const external=this.lessons.ask(c,'connected','network');
      const internal=derivation?.propositions[i];
      return external.concat(internal||[]).filter(x=>x.admissible);
    });
    const supported=derivation?.propositions.every(t=>!t||t.admissible);
    const plan=routeNetwork(this.field,known,{mix:!!mix.length,all:!!cover.length,isolate:!!isolate.length,
      bindings:supported?derivation.candidates:undefined,probe:this.options.contrastMixtures},b.left);
    if(!plan){this.stopped=true;return}
    const m=this.field,from=b.o.observation_ref;
    const assumptions=[...mix,...cover,...isolate].map(t=>({id:t.id,origin:t.origin,prior:t.prior}));
    this.plan={...plan,from,mix,cover,isolate,index:0,inference:{method:'partition',from,
      pitch:m.s,ground:m.ground,masked:m.sources.filter(q=>!q.mask).map(q=>q.p),
      ...(supported?{derivation:derivation.properties}:{}),assumptions,tests:[{method:'partition',cost:plan.steps.length}],...plan.summary}};
  }
  propose(b){
    this.pending=undefined;
    if(this.stopped)return;
    const source=b.o.observation_ref;
    if(this.recover){
      if(!available(b,7)||b.left<=1)return;
      const command={action_ref:'ACTION7'};
      this.pending={source,reset:true};
      return {command,rule:'test-reversal',cost:1,support:5,operations:[],
        induction:{intent:{inference:{method:'reversal',from:source,trigger:this.recover}}},
        test:a=>sameRows(a.rows,this.first)};
    }
    this.prepare(b);
    const m=this.field,v=this.plan;
    if(!v||!available(b,6))return;
    const step=v.steps[v.index],cost=v.steps.length-v.index;
    if(!step||cost>b.left)return;
    const cell=m.cells.get(step.p);
    const data={x:cell.x+(m.s>>1),y:cell.y+(m.s>>1)};
    const command={action_ref:'ACTION6',data};
    const expected=prediction(m,this.opened,step,v);
    const {participants,inputs}=expected;
    const joining=inputs.length>1&&!region(m,this.opened,participants[0]).has(participants[1]);
    const complete=cost===1&&v.summary.assignments.flatMap(a=>a.goals).length===m.goals.length;
    const prompts=[...(joining?v.mix:[]),...(inputs.length===1&&expected.independent?v.isolate:[]),
      ...(complete?v.cover:[])];
    const trials=this.lessons.predict(prompts,source);
    const claim=joining?this.claim(inputs,expected.expected):undefined;
    this.pending={source,expected,joining,complete,claim,data,combination:v.mix.map(q=>q.id)};
    const inference={...v.inference,forecast:{source,expected,joining,complete,claim,trials}};
    const check=a=>readOpening(m,b.rows,a.rows,expected).agrees;
    return {command,rule:'partition',operations:[],support:2+Math.min(m.goals.length,6),
      cost,induction:{intent:{inference}},test:check};
  }
  observe({before,after,trial,credit}) {
    const t=this.pending;
    if(!t||t.source!==trial.source)return;
    this.pending=undefined;
    const ref=after.o.observation_ref,action=trial.action;
    if(t.reset){
      const restored=action.action_ref==='ACTION7'&&!credit&&sameRows(after.rows,this.first);
      if(!restored)this.stopped=true;
      this.recover=false;
      this.plan=undefined;
      this.opened.clear();
      return {restored};
    }
    const {x,y}=action.data??{};
    if(x!==t.data.x||y!==t.data.y||action.action_ref!=='ACTION6'){
      this.lessons.receive(t.source,ref,[]);
      if(!sameRows(before.rows,after.rows))this.stopped=true;
      return;
    }
    if(credit)return {credit:true,tests:this.lessons.receive(t.source,ref,[],true)};
    const z=readOpening(this.field,before.rows,after.rows,t.expected);
    if(t.complete&&z.agrees)z.findings.push('incomplete');
    const tests=this.lessons.receive(t.source,ref,z.findings);
    if(t.joining&&z.shared&&tests.some(s=>t.combination.includes(s.id)&&s.yes)){
      const witness={kind:'coalescence',source:t.source,ref,sites:t.expected.participants,
        gate:t.expected.p,output:z.result,other:t.expected.others};
      const id=this.claim(t.expected.inputs,z.result);
      this.k.justify(id,true,witness);
      if(t.claim!==id)this.k.justify(t.claim,false,witness);
    }
    if(!z.agrees){
      if(t.joining&&z.shared&&this.options.retainMixtures&&this.laws().get(keyOf(t.expected.inputs))?.result===z.result){
        this.recover=ref;
      }else this.stopped=true;
    }else{
      this.opened.add(t.expected.p);
      this.plan.index++;
      if(this.plan.index===this.plan.steps.length)this.stopped=true;
    }
    return {agrees:z.agrees,tests,result:z.result,receptions:z.receptions};
  }
}
