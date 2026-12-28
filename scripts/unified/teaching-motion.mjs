// Offline instrument for a sequence of public decisions. Reconstruct the
// scene in the order it was experienced. A successful prefix does not license
// the observer to inspect the next screen while constructing its forecasts.
import assert from 'node:assert/strict';
import {read,evidence,digest} from './harness.mjs';
import {archive} from './teaching-sources.mjs';
import {checkSigned} from './teaching-claims.mjs';
import {Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {closed,copy,transition,wins,images,configure} from '../../src/gsa/factors/processes.mjs';
import {mechanisms} from '../../src/gsa/factors/relativity.mjs';
import {compareImages,assessImages} from '../../src/gsa/factors/image-tests.mjs';
import {contacts} from '../../src/gsa/factors/contact-evidence.mjs';
import {scopeTest,discriminate} from '../../src/gsa/factors/scope.mjs';
import {scan,move,unit} from '../../src/gsa/factors/scene.mjs';

let banks;
export function initialMemory(c){
  banks??=['U141','U142'].map(tag=>read(evidence+tag+'-inferences.json.gz').folds);
  return banks.flatMap(rows=>rows.find(f=>f.test.includes(c)).models.inferences);
}
const same=(a,b)=>digest(a)===digest(b);
function control(g,s,[d,x,y]){
  if(d!==6)return d;
  const pos=g.m.cells.indexOf(g.m.hit([x,y]));
  const target=s.agents.indexOf(pos);
  return target===-1?null:-1-target;
}
function possibilities(g,s,d,radius){
  if(!move(d))return {};
  if(radius)return scopeTest(g,s,d,radius);
  return Object.fromEntries(Object.entries(contacts).map(([key,rule])=>{
    const rules=[];rules[s.turn]=rule;
    return [key,transition(g,s,d,rules)??s];
  }));
}
function branches(g,s,d,model){
  const watch={};
  const result=d==null?undefined:transition(g,s,d,model,watch);
  return {risk:watch.risk,allowed:!!result,state:copy(result??s),credit:!!result&&wins(g,result)};
}
function assign(x,g,s,q){
  return g.tones.map((tone,i)=>{
    const rule=q?.rules?.[i],known=x.confirmed.get(tone);
    let model=rule?mechanisms([{from:rule[0],to:rule[1]}])[0]:known??{};
    if(known&&rule&&same(known.from,rule[0])&&same(known.to,rule[1]))model={...known};
    if(x.single.has(tone)&&model.translation)model.chain=false;
    if(q?.area&&i===s.turn)model.area=q.area;
    return model;
  });
}
const comparable=s=>s&&{...s,covered:s.covered??[]};
function dependentActions(t){
  let [x,y]=t.actor;
  const path=[];
  for(const [[u,v]] of t.future){
    const d=unit.findIndex(([dx,dy])=>u-x===t.stride*dx&&v-y===t.stride*dy);
    if(!(d>0))return;
    path.push(d);x=u;y=v;
  }
  return t.aim.some(([u,v])=>x===u&&y===v)?path:undefined;
}
const position=(g,s,i)=>g.cells[s.agents[i]].p;
function description(g,s){
  return {width:g.w,height:g.h,agents:g.tones,targets:g.sites,outline:g.frame.outline?.radius,receivers:g.conditions.map(c=>
    ({positions:c.plates.slice(),linked:c.linked.map(t=>[t.i,closed(s,t)])})),
    known:g.gates.map(t=>[t.i,closed(s,t)])};
}
function status(g,s){
  return g.gates.filter(t=>t.condition).map(t=>[t.i,closed(s,t)]);
}
export class Projection {
  constructor(memory){
    this.probe=new Relative(memory);
  }
  start(before){
    const board=scan(before.frame),q=before.message.plan?.inference;
    const x=this.probe;
    if(this.level!==before.level){
      this.level=before.level;this.first=before;
      x.boundary();x.setup(board,before.menu);
    }
    const g=x.scene,s=x.state;
    assert(g,'Registration '+before.index);
    if(q?.activation)configure(g,s,q.activation);
    const [a,u,v]=before.command;
    if(a==='reset')return {reset:true,at:copy(s),returning:copy(g.base),opening:digest(this.first.frame)};
    const command=a===6?{d:a,p:[u,v]}:{d:a};
    const d=control(g,s,before.command),model=assign(x,g,s,q);
    const radius=q?.area??x.outlines.get(g.tones[s.turn])?.radius;
    const candidates=possibilities(g,s,d,radius);
    const imagesTest=d===5?compareImages(g,s,model):undefined;
    const main=branches(g,s,d,model);
    const future=main.allowed?main.state:undefined;
    const others=before.alternatives.filter(t=>Number.isInteger(t.command[0])).map(t=>{
      const c=control(g,s,t.command);
      return {...t,d:c,...branches(g,s,c,model),rivals:possibilities(g,s,c,radius)};
    });
    this.plan={board,command,q,model,future,forecasts:radius&&move(d)?candidates:undefined};
    return {at:copy(s),site:position(g,s,s.turn),world:description(g,s),beforeGates:status(g,s),afterGates:status(g,main.state),
      step:d,model,radius,phase:q?.phase,route:q?.remaining,induced:q?.local,
      contact:before.message.role,via:q?.via,stages:q?.plan,mirrored:d===5?images(g,s):undefined,
      simultaneous:g.simultaneous,question:q?.relay,held:q?.requiredTogether,
      sameActor:!q?.before||same(q.before,s.agents),prior:q?.projection,credit:q?.terminal,main,imagesTest,candidates,others};
  }
  finish(b,after,f){
    const x=this.probe;
    if(f.reset){
      x.state=x.scene.base;x.path=undefined;
      return {reset:digest(after.frame),retained:x.revised,observed:copy(x.state)};
    }
    const {board,command,q,model,future,forecasts}=this.plan;
    const g=x.scene;
    const alternatives=f.others.map(v=>{
      const t=after.alternatives.find(t=>t.kind===v.kind&&same(t.command,v.command));
      assert(t);
      const r=t.credit?undefined:readOccupants(g,scan(t.frame),v.d<0?board.rows:undefined);
      return {credit:t.credit,state:r&&copy(r.state),radius:r?.outline?.radius,
        matches:r&&discriminate(v.rivals,r.state).matches};
    });
    const next=after.credit?undefined:scan(after.frame);
    let seenLinks;
    if(next&&g.gates.length){
      const visible=readOccupants(g,next,command.d===6?board.rows:undefined);
      if(visible){
        const s=visible.state;
        const occupied=s.agents.concat(s.mirrors,s.crates,s.threats,s.bridges);
        seenLinks=f.afterGates.map(([i])=>{
          const t=g.barrier[i],cell=visible.map.cells[i];
          if(!cell||!t||cell.flat||cell.center==null||occupied.includes(i))return null;
          const open=t.submerged?cell.ends.every(b=>b===g.signal)
            :cell.center===g.floor||!!t.layered&&cell.center===t.key;
          return [i,!open];
        });
      }
    }
    const feedback=x.observe(board,next,command,after.credit,{proof:q??{},future,terminal:f.main.credit,model,forecasts});
    assert(x.scene,'Lost '+b.index);
    if(after.credit)return {credit:true,alternatives};
    const observed=copy(x.state);
    const separate=f.imagesTest&&assessImages(f.imagesTest,observed);
    return {observed,separate,feedback,alternatives,credit:false,matches:discriminate(f.candidates,x.state).matches,
      gates:status(x.scene,x.state),seenLinks};
  }
}
// Pick an object of inquiry from the current projection, without seeing
// the response. An author can narrow the question in the level program.
const distinct=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
export function focus(f){
  if(f.reset)return '@';
  const a=f.at,b=f.main.state;
  const switched=f.step<0,changed=k=>distinct(a[k],b[k]);
  if(f.main.credit||f.credit)return 'E';
  if(f.phase==='contrast')return '?';
  if(f.phase==='unexplained')return 'U';
  if(switched)return 'C';
  if(f.step===5)return 'S';
  if(distinct(f.beforeGates,f.afterGates))return 'G';
  if(changed('bridges'))return 'B';
  if(a.agents.some((t,i)=>i!==a.turn&&b.agents[i]!==t))return 'R';
  if(changed('threats'))return 'T';
  if(changed('mirrors'))return 'M';
  if(changed('crates'))return 'P';
  if(!f.main.allowed)return 'X';
  return '.';
}

// The retained program names one priority question at each decision. Score
// the other simultaneous effects too, including conflicting predictions.
function mechanism(f){
  const t=f.model[f.at.turn];
  return t.area?'area':t.permute?'swap':t.translation?(t.from[0]<0?'pull':'push'):'unknown';
}
export function motion(code,{forecasts=true}={}){
  const simulator=new Projection(initialMemory(code));
  const offers=forecasts?read(archive+'offers/'+code+'.json.gz'):undefined;
  if(offers)assert.equal(offers.proof,digest(offers.rows));
  return {
    propose({before,role,law}){
      const f=simulator.start(before);
      const token=focus(f);
      assert.equal(token,law.kind??role,'question '+before.index+' '+role);
      if(law.interaction)assert.equal(law.interaction,mechanism(f));
      if(f.reset)return {facts:f,proposals:[{id:'restored',expected:f.opening}]};
      assert(f.sameActor);
      const a=f.at,z=f.main.state;
      const proposals=[{id:'credit',expected:f.main.credit}];
      if(!f.main.credit){
        proposals.push({id:'actors',expected:z.agents},{id:'selection',expected:z.turn});
        for(const k of ['crates','threats','mirrors','bridges','covered']){
          if(a[k]?.length||z[k]?.length)proposals.push({id:k,expected:z[k]??[]});
        }
        if(f.radius&&move(f.step)&&a.agents[a.turn]!==z.agents[z.turn])
          proposals.push({id:'outline',expected:true});
      }
      if(!f.main.credit)for(const [j,gate]of f.afterGates.entries()){
        if(f.beforeGates[j][1]!==gate[1])proposals.push({id:'link/'+j,expected:gate});
      }
      if(f.prior&&distinct(f.prior,z.agents))proposals.push({id:'other-plan',expected:f.prior});
      const q=before.message;
      if(!q.plan?.inference){
        for(const h of q.questions)if(h.expected!==undefined)
          proposals.push({id:'historical/'+h.id,reference:h.id,name:h.relation,expected:h.expected,compare:'archived'});
      }
      for(const [j,t]of f.others.entries()){
        if(t.risk)continue;
        proposals.push({id:'alternate/'+j,expected:t.credit?'credit':comparable(t.state)});
      }
      const offer=offers?.rows[before.index-1];
      if(offer)assert.equal(offer.source,before.before);
      const plan=offer?.intention;
      const itinerary=q.plan?.dependent?dependentActions(q.plan.dependent):undefined;
      return {facts:f,lookAhead:plan?{mode:plan.mode,choice:plan.command,end:plan.terminal,
          depth:plan.path?.length,issued:offer.matches}:undefined,
        trajectory:plan?.terminal?plan.path:itinerary,proposals};
    },
    observe({before,after,initial,predictions}){
      const f=initial.facts;
      const v=simulator.finish(before,after,f);
      if(f.reset)return {returns:[{id:'restored',actual:v.reset}],recovery:v};
      const returns=[{id:'credit',actual:v.credit},...checkSigned(predictions,after)];
      const z=v.observed;
      const results={actors:z?.agents,selection:z?.turn,crates:z?.crates,threats:z?.threats,mirrors:z?.mirrors,
        bridges:z?.bridges,covered:z&&(z.covered??[]),outline:v.feedback?.contest?.follows,'other-plan':z?.agents};
      for(const {id}of predictions){
        if(Object.hasOwn(results,id))returns.push({id,actual:results[id]});
        if(id.startsWith('link/'))returns.push({id,actual:v.seenLinks?.[Number(id.split('/')[1])]});
        if(id.startsWith('alternate/')){
          const a=v.alternatives[Number(id.split('/')[1])];
          returns.push({id,actual:a.credit?'credit':comparable(a.state)});
        }
      }
      const {alternatives,credit,...facts}=v;
      return {returns,...facts,alternatives};
    }
  };
}
