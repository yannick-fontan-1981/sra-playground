// Experimental recipient only. Neither the caller nor the sender knows
// whether another planner will use the interpreted scene. The only hook
// occurs after the ordinary sensing pass, before that planner's search.
import assert from 'node:assert/strict';
import {acceptMotion,bindMotion} from '../../src/gsa/knowledge/common/motion-message.mjs';
const styles=['retained','vetoed','simple','direct'];
function direct(message,tones,known){
  if(tones.length!==message.population.length||new Set(tones).size!==tones.length||
    message.population.some(s=>!tones.includes(s)))return [];
  const effects=[];
  for(const v of message.effects){
    if(known.has(v.sign))continue;
    const rule={from:[v.initial,0],to:[v.final,0],translation:v.final===v.initial+1,
      permute:v.initial===1&&v.final===0,axial:true};
    for(const key of ['range','area','chain'])if(v[key]!==null)rule[key]=v[key];
    effects.push({sign:v.sign,rule});
  }
  return effects;
}

export function receiveMotion(a,offer){
  assert.deepEqual(Object.keys(offer).sort(),['message','style']);
  const {style}=offer;
  assert(styles.includes(style));
  const message=acceptMotion(offer.message);
  const out={consulted:false,applicable:[],applied:[],checks:0,branches:0};
  if(!message.effects.length)return out;
  const recipients=a.inferences?.probes.filter(t=>t.constructor.name==='Relative')??[];
  if(recipients.length!==1)return out;
  const [reader]=recipients;
  const original=reader.setup;
  reader.setup=function(...args){
    const value=original.apply(this,args);
    // One chance, even when no stable local interpretation is available.
    delete this.setup;
    if(this.setup!==original)this.setup=original;
    out.consulted=true;
    const g=this.scene;
    if(!g)return value;
    const start=performance.now();
    const rows=(style==='direct'?direct:bindMotion)(message,g.tones,this.confirmed);
    out.applicable=rows;
    out.checks=g.tones.length*message.population.length+message.effects.length;
    out.branches=message.effects.length;
    for(const {sign,rule}of rows){
      if(style==='vetoed')continue;
      // Fixed positive displacement is a declared weak comparator.
      const law=style==='simple'?
        {from:[1,0],to:[2,0],translation:true,permute:false,axial:true}:rule;
      this.confirmed.set(sign,structuredClone(law));
      out.applied.push({sign,rule:structuredClone(law)});
    }
    out.bindingMs=performance.now()-start;
    return value;
  };
  return out;
}