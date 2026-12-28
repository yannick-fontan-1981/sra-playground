// Analogy between envelopes of a shared body. A/B, A/C and D/B can
// suggest D/C. A meaning is conjectured only if each field can be
// explained by an independently repeated observation and all admissible
// readings predict the same value. Never teach from a conjecture.
import {sameEncoding as same} from './collections.mjs';
import {glyph} from './glyph-effects.mjs';
import {glyphCells} from './glyph-parts.mjs';
import {GlyphVariations} from './glyph-covariation.mjs';
const signature=JSON.stringify;

// Read the actual strokes. A terminal section is a whole strip, with
// empty locations and references to local arguments. A single stroke
// may be both ends and the body. Do not pool a missing middle with it.
export function profiles(mark){
  const sign=glyph(mark);
  if(!sign)return [];
  const cells=glyphCells(sign);
  const slots=new Map(sign.slots.map((t,i)=>[t.address,i]));
  const axes=[sign.patch.a,sign.patch.b];
  const output=[];
  for(const axis of [0,1]){
    const n=axes[axis],w=axes[1-axis];
    if(n===2||n*w>4096)continue;
    const strips=Array.from({length:n},()=>Array(w).fill(-1));
    for(const p of cells)strips[p[axis]][p[1-axis]]=slots.get(p[2]);
    const center=n===1?strips:strips.slice(1,-1);
    const core=signature([slots.size,axis,center]);
    output.push({core,axis,first:signature(strips[0]),last:signature(strips.at(-1))});
  }
  return output;
}

const features={first:s=>s.first,last:s=>s.last,agreement:s=>s.first===s.last};
function solve(samples,q,field,options){
  const fits=[];
  for(const [name,index]of Object.entries(features)){
    if(name==='agreement'&&options.noAgreement)continue;
    const table=new Map(),support=[];
    let valid=true;
    for(const r of samples){
      const key=index(r),value=r.outcome[field];
      if(table.has(key)&&!same(table.get(key),value)){valid=false;break}
      if(key===index(q))support.push(r.witness);
      table.set(key,value);
    }
    // An injective dictionary is memorization. The rule must at least
    // have covered one new combination represented by a different sign.
    if(!valid||table.size===samples.length||!support.length)continue;
    fits.push({name,value:table.get(index(q)),support});
  }
  if(!fits.length||fits.some(r=>!same(r.value,fits[0].value)))return;
  return {value:fits[0].value,fits};
}
function rectangle(samples,q){
  for(const a of samples)if(a.first===q.first&&a.last!==q.last)
    for(const b of samples)if(b.last===q.last&&b.first!==q.first){
      const c=samples.find(t=>t.first===b.first&&t.last===a.last);
      if(c)return [a,b,c].map(t=>t.witness);
    }
}

// A response can have independent attributes, for example an impulse
// on one or more arguments and a decision to install a recurring effect.
export class GlyphFamilies{
  constructor(options={}){
    this.options=options;
    if(options.covariation)this.changes=new GlyphVariations();
    this.groups=new Map();
    this.measured=new Set();
  }
  record(mark,outcome,source){
    const sign=glyph(mark);
    if(!sign||!outcome||!Object.keys(outcome).length)return;
    const form=sign.shape;
    this.measured.add(form);
    this.changes?.record(mark,outcome,source);
    if(this.options.noProfiles)return;
    for(const p of profiles(sign)){
      if(!this.groups.has(p.core))this.groups.set(p.core,new Map());
      const group=this.groups.get(p.core),old=group.get(form);
      if(old){
        if(!same(old.outcome,outcome))old.conflict=true;
      }else group.set(form,{...p,outcome,witness:{form,source}});
    }
  }
  propose(mark,fields){
    const sign=glyph(mark);
    if(!sign||!fields.length||this.measured.has(sign.shape))return;
    // Keep both explanations when they agree. The inferred parts
    // must have been acquired without using the queried raster.
    const supported=this.changes?.readings(sign,fields)??[];
    for(const q of this.options.noProfiles?[]:profiles(sign)){
      const group=this.groups.get(q.core);
      if(!group||group.size<3)continue;
      const samples=[...group.values()];
      if(samples.some(t=>t.conflict||fields.some(k=>t.outcome[k]===undefined)))continue;
      const witnesses=rectangle(samples,q);
      if(!witnesses)continue;
      const proof={},prediction={};
      for(const field of fields){
        const result=solve(samples,q,field,this.options);
        if(!result)break;
        prediction[field]=result.value;proof[field]=result.fits;
      }
      if(Object.keys(prediction).length===fields.length)
        supported.push({profile:q,witnesses,proof,prediction});
    }
    if(!supported.length||supported.some(t=>!same(t.prediction,supported[0].prediction)))return;
    return {form:sign.shape,conjecture:true,outcome:supported[0].prediction,readings:supported};
  }
}
