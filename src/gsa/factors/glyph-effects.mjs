// An observation links one or more signs to measurable consequences.
// Each argument is a local referent supplied by the scene. A part can
// be recognized in a new combination without assuming that a particular
// pigment, orientation or sign always has the same effect across worlds.
import {decompose} from './glyph-parts.mjs';
import {EffectBasis} from './effect-basis.mjs';

const cache=new WeakMap();
export function glyph(t){
  if(t.slots)return t;
  if(cache.has(t))return cache.get(t);
  const reading=decompose(t.points);
  if(reading)cache.set(t,reading);
  return reading;
}

function facets(g,i){
  const {parts}=g.slots[i];
  const strokes=parts.flatMap(t=>t.strokes.map(([,,dx,dy,n])=>[dx,dy,n].join()));
  const positions=parts.flatMap(t=>t.strokes.map(([x,y,dx,dy,n])=>[
    dx,dy,n,2*x+dx*(n-1)+1-t.size[0],2*y+dy*(n-1)+1-t.size[1]
  ].join()));
  return {
    literal:[JSON.stringify([g.shape,g.slots.map(t=>t.address),i])],
    relation:[g.shape+'#'+i],
    fragments:parts.map(t=>t.shape),
    positions,strokes
  };
}

export function expression(signs,address){
  const terms={literal:[],relation:[],fragments:[],positions:[],strokes:[]};
  for(const t of signs){
    const g=glyph(t);
    if(!g)return;
    for(const [i,s]of g.slots.entries())if(s.address===address){
      const u=facets(g,i);
      for(const name of Object.keys(terms))terms[name].push(...u[name]);
    }
  }
  if(terms.relation.length)return terms;
}
const sumId=v=>JSON.stringify(v.slice().sort());
const same=(a,b)=>Math.abs(a-b)<1e-9;
const active=['relation','fragments','positions','strokes'];

// A structural rival must earn the right to extrapolate. First predict
// a fresh combination *before* learning its consequence. Repeated visits
// to the very same combination cannot raise this score.
export class GlyphEffects{
  constructor({literal=false,parts=true}={}){
    this.views=(literal?['literal']:parts?active:['relation']).map(name=>({
      name,basis:new EffectBasis(),confirmed:new Set(),refuted:new Set()
    }));
    this.seen=new Set();
    this.forms=new Set();
  }
  predict(signs,address){
    const terms=expression(signs,address);
    if(!terms)return;
    const models=[],possible=[];
    for(const {name,basis,confirmed,refuted}of this.views){
      const reading=basis.query(terms[name]);
      if(!reading)continue;
      const tested=confirmed.size,errors=refuted.size;
      const model={name,...reading,tested,errors};
      possible.push(model);
      if(name===this.views[0].name||tested>0&&!errors)models.push(model);
    }
    const [first,...others]=models;
    const disputed=!!first&&others.some(t=>!same(t.value,first.value));
    const result=!disputed&&first?first:undefined;
    return {result,disputed,possible};
  }
  teach(signs,measurements,ref){
    const fresh=[];
    for(const [address,value]of measurements){
      const terms=expression(signs,address);
      if(!terms||!Number.isFinite(value))continue;
      fresh.push({address,value,terms,id:sumId(terms.relation),prior:this.predict(signs,address)});
    }
    const outcomes=[];
    // Score the whole packet before any of its observations are learned.
    for(const {address,value,terms,prior,id}of fresh){
      const source={ref,address},newCombination=!this.seen.has(id);
      // New sums of known letters validate addition, not extrapolation
      // to a sign outside the learned alphabet. Never certify a split
      // by reusing other equations from the same observation.
      const newSign=terms.relation.some(k=>!this.forms.has(k.split('#')[0]));
      const reports=[];
      for(const view of this.views){
        const {name,basis,confirmed,refuted}=view;
        const prediction=prior.possible.find(t=>t.name===name)?.value;
        if(prediction!=null){
          if(!same(prediction,value))refuted.add(id);
          else if(newSign)confirmed.add(id);
        }
        const update=basis.observe(terms[name],value,source);
        reports.push({name,prediction,update});
      }
      outcomes.push({address,value,newCombination,newSign,reports});
    }
    for(const q of fresh){
      this.seen.add(q.id);
      for(const k of q.terms.relation)this.forms.add(k.split('#')[0]);
    }
    return outcomes;
  }
  // Distinguish a missing measurement from an unresolved attribution.
  // Prefer interventions on an actual disagreement over novelty alone.
  question(signs){
    const addresses=new Set(signs.flatMap(t=>glyph(t)?.slots.map(s=>s.address)??[]));
    let disputed=0,unknown=0;
    for(const address of addresses){
      const c=this.predict(signs,address);
      if(c?.possible.some(q=>!same(q.value,c.possible[0].value)))disputed++;
      if(!c?.result)unknown++;
    }
    return {disputed,unknown};
  }
}
