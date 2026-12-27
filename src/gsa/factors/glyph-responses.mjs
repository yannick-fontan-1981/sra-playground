// A consequence need not be a number. For each public command, learn a
// separate indicator of an observed activation. Never add or average
// identifiers. Only causally identified responses may supply a label.
import {GlyphEffects,glyph} from './glyph-effects.mjs';
import {tokenPoints} from './glyph-parts.mjs';

const itemCache=new WeakMap();
export function printed(t){
  if(!itemCache.has(t))itemCache.set(t,{points:tokenPoints(t)});
  return itemCache.get(t);
}
function target(t){
  const g=glyph(t);
  if(g?.slots.length===1)return g.slots[0].address;
}
export class GlyphResponses{
  constructor(options={}){
    this.models=new Map();
    this.options=options;
    this.sources=new Map();
  }
  observe(t,command,activated,ref){
    const a=target(t);
    if(a==null||typeof activated!=='boolean')return;
    if(!this.models.has(command))this.models.set(command,new GlyphEffects(this.options));
    const study=this.models.get(command);
    const key=JSON.stringify([command,glyph(t).shape,this.options.literal?a:null]);
    if(this.sources.get(key)?.activated===activated)return;
    this.sources.set(key,{ref,activated});
    return study.teach([t],[[a,Number(activated)]],ref);
  }
  response(t,menu){
    const address=target(t);
    if(address==null)return;
    const readings=menu.map(d=>({d,result:this.models.get(d)?.predict([t],address)?.result}));
    const matches=readings.filter(v=>v.result?.value===1);
    if(matches.length===1){
      const {d,result}=matches[0];
      return {d,basis:result.name,ref:result.proof[0].source.ref,witnesses:result.proof};
    }
  }
  // A cyclic key may conflate several orientations. Demand agreement
  // across all occurrences with a structural reading.
  bindings(lines,moves,prior,failed){
    const signals=new Map(),opposed=new Set();
    for(const line of lines)for(const [i,t]of line.items.entries()){
      const letter=line.word[i],result=this.response(printed(t),moves);
      if(!result||failed.get(letter)?.has(result.d))continue;
      const known=signals.get(letter)??prior.get(letter);
      if(known&&known.d!==result.d)opposed.add(letter);
      else signals.set(letter,result);
    }
    for(const key of opposed)signals.delete(key);
    return new Map([...prior,...signals]);
  }
  learn(lines,at,letter,d,outcome,ref){
    for(const [i,line]of lines.entries()){
      if(line.word[at[i]]===letter)this.observe(printed(line.items[at[i]]),d,outcome,ref);
    }
  }
}
