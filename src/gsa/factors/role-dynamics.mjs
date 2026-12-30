// Construct possible couplings from the displacement of a reference,
// the place it will occupy and the place it has just released. No
// remembered contact law or other planner's prediction is an input.
import {instrument,answer,memberships} from './common-probe.mjs';
import {mechanisms} from './relativity.mjs';
import {transition,identify,compare,configure,indexWorld,challenge} from './processes.mjs';
import {readOccupants,uncover,receiveFaces,simultaneous} from './disclosures.mjs';
import {Connections} from './cohorts.mjs';
import {survey,skeleton} from './grounds.mjs';
import {terrain} from './terrain.mjs';
import {move} from './scene.mjs';

export const codeOf=x=>JSON.stringify([x.from,x.to,x.range,x.area,x.chain]);
export function couplings(g,i){
  const proposals=[{}];
  const s=g.base;
  const others=s.agents.length-1+s.crates.length+s.mirrors.length+s.threats.length+s.bridges.length;
  if(!others)return proposals;
  // Bind a neighbouring place to either displacement of the anchor.
  // Its occupant may copy the displacement or take the vacated place.
  // Collapse equivalent constructions before they can vote.
  const unique=new Map();
  for(const x of [-1,1]){
    for(const y of [x+1,0]){
      const [law]=mechanisms([{from:[x,0],to:[y,0]}]);
      if(!law.translation&&!law.permute)continue;
      unique.set(codeOf(law),law);
      if(law.permute){
        const near={...law,range:1};
        unique.set(codeOf(near),near);
      }
      const radius=g.areas?.get(g.tones[i])??(i===s.turn?g.range:undefined);
      if(radius&&x>0&&law.translation){
        const scoped={...law,area:radius};
        unique.set(codeOf(scoped),scoped);
      }
    }
  }
  return proposals.concat([...unique.values()]);
}

export function registration(s,menu,roles,memory={}){
  if(![1,2,3,4].every(d=>menu.includes(d)))return;
  const view=survey(s,roles,memory.d?memory:undefined);
  if(!view)return;
  const structure=skeleton(view,roles,menu,memory);
  if(!structure?.bodies.length||structure.bodies.length>8)return;
  return indexWorld(terrain(structure));
}

export function publicOperation(g,s,c){
  if(move(c.d)||c.d===5)return c.d;
  if(!c.p)return;
  const i=s.agents.indexOf(g.m.cells.indexOf(g.m.hit(c.p)));
  if(i!==-1)return -1-i;
}
export function commandOf(g,s,op){
  return op<0?{d:6,p:g.cells[s.agents[-op-1]].source}:{d:op};
}
const collective=['crates','threats','mirrors','bridges','covered'];
export function placement(s,sets=false){
  const facts={turn:s.turn};
  for(const [i,p]of s.agents.entries())facts['participant'+i]=p;
  for(const group of collective)
    facts[group]=sets?(s[group]??[]):JSON.stringify(s[group]??[]);
  return facts;
}
export function projection(g,s,d,op){
  const rules=[];rules[s.turn]=op;
  const watch={};
  // Do not let a speculative reflection change the real board's
  // interpretation of subsequent proposals.
  const next=transition(d===5?{...g}:g,s,d,rules,watch)??s;
  return {state:next,risk:watch.risk,reading:placement(next)};
}

function conditional(g,connections){
  const candidates=connections.candidates();
  const first=candidates[0];
  // Completeness is an optimistic competing goal while activity of a
  // collective mark has not yet been observed. It is always revisable.
  const full=candidates.find(t=>t.op==='all');
  return !first.sources&&full.errors===first.errors&&full.hits===first.hits?full:first;
}

export class RoleDynamics{
  constructor(g,{strict=false,connections=new Connections([]),prior,separate=false,calibrate=false}={}){
    this.separate=separate;this.calibrate=calibrate;
    this.g=g;this.state=g.base;this.version=0;this.strict=strict;
    this.connections=connections;
    this.candidates=g.tones.map((_,i)=>couplings(g,i));
    this.live=this.candidates.map((list,i)=>{
      const previous=prior?.get(g.tones[i]);
      const reuse=list.filter(q=>previous?.includes(codeOf(q)));
      return reuse.length?reuse:list;
    });
    configure(g,this.state,conditional(g,connections));
  }
  forecast(s,op){
    const list=move(op)?this.candidates[s.turn]:[{}];
    const models=move(op)?this.live[s.turn]:list;
    const projections=list.map(rule=>projection(this.g,s,op,rule));
    const split=this.separate&&memberships(projections.map(p=>placement(p.state,true)),collective);
    const rows=split?.rows??projections.map(x=>x.reading);
    const indices=models.map(x=>list.indexOf(x));
    const question=instrument(rows);
    const local=instrument(indices.map(i=>rows[i]));
    return {question,local,list,indices,models,projections,op,source:identify(s),version:this.version,
      ...split&&{measure:s=>split.measure(placement(s,true))}};
  }
  compare(forecast,reading){
    if(forecast.version!==this.version||forecast.source!==identify(this.state)||
      move(forecast.op)&&forecast.models!==this.live[this.state.turn])throw Error('Stale motion question');
    const old=this.state;
    const measured=forecast.measure?.(reading.state)??placement(reading.state);
    const required=['turn','participant'+old.turn];
    const response=answer(forecast.question,measured,{required,strict:this.strict});
    const matched=answer(forecast.local,measured,{required,strict:this.strict});
    const explained=forecast.indices.some(k=>identify(forecast.projections[k].state)===identify(reading.state));
    const prior=forecast.models.length;
    const result={status:matched.status,prior,left:prior,explained,
      tested:forecast.local.status==='contrast',invalid:matched.invalid?.length??0};
    if(!move(forecast.op))return result;
    if(response.status==='narrowed'){
      const labels=new Set(response.indices.map(i=>forecast.list[i]));
      const retained=forecast.models.filter(op=>labels.has(op));
      if(retained.length){
        result.left=retained.length;
        this.live[old.turn]=retained;
      }else if(response.complete){
        // An earlier assumption is refuted. Start with the explanations
        // of this observation. Do not silently erase contradictory data.
        result.status='reopened';
        this.live[old.turn]=[...labels];result.left=labels.size;
      }
    }
    return result;
  }
  receive(forecast,observed){
    const {g,state:old,connections}=this;
    if(!observed)return {status:'missing'};
    const result=forecast?this.compare(forecast,observed):{status:'outside'};
    this.version++;
    const {state:s}=observed;
    compare(g,old,observed,connections);
    const revealed=uncover(g,observed,old);
    result.revealed=revealed.length;
    const law=conditional(g,connections);
    result.revised=g.relation.op!==law.op;
    configure(g,s,law);
    this.state=s;
    const prior=receiveFaces(g,observed.faces);
    if(this.calibrate){
      const previous=g.simultaneous;
      if(forecast?.op===5&&!result.explained)challenge(g,old,s,prior);
      if(!g.simultaneous&&observed.map&&simultaneous(g,observed))g.simultaneous=true;
      if(g.simultaneous!==previous){result.revised=true;result.concurrent=true}
      // An outline might become visible only after a change of control.
      if(observed.outline){
        const i=s.turn,tone=g.tones[i],size=observed.outline.radius;
        (g.outlines??=new Map()).set(tone,observed.outline);
        if((g.areas?.get(tone)??(i===g.base.turn?g.range:0))!==size){
          (g.areas??=new Map()).set(tone,size);
          this.candidates[i]=couplings(g,i);
          this.live[i]=this.candidates[i];
          result.scope=true;result.revised=true;
        }
      }
    }
    return result;
  }
  read(n,prior){return n&&readOccupants(this.g,n,prior)}
}
