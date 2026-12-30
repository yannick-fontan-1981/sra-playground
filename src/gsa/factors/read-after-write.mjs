// Which earlier contributions survive an overwrite? Maintain rival
// explanations side by side. A bit designates a possible source in the
// current episode, never a world, role or fixed location.
import {move,key,vector,sameCommand} from './scene.mjs';
import {opKey} from './effects.mjs';
import {UseOfEdits,sweep} from './use-of-edits.mjs';

export const inheritance=['last','same','reverse','mapping','shared','any','broadcast'];
export class Correspondence{
  constructor(){this.forward=new Map();this.back=new Map();this.conflict=false}
  observe(a,b){
    if(this.forward.has(a)&&this.forward.get(a)!==b||this.back.has(b)&&this.back.get(b)!==a)this.conflict=true;
    this.forward.set(a,b);this.back.set(b,a);
    return !this.conflict&&this.forward.size>1;
  }
}
const slots=names=>Object.fromEntries(names.map(k=>[k,0n]));
const compatible=(a,b)=>a&&b&&a.h===b.h&&a.w===b.w;
export class Contributions{
  constructor(){this.clear()}
  clear(){
    this.sites=new Map();this.laws=new Map();this.operations=[];
  }
  // Also record a command which leaves a previously tested site alone.
  update(s,c,n,at){
    if(!compatible(s,n)||!Number.isSafeInteger(c.d)||c.d<1||c.d>6){this.clear();return}
    const source=move(c.d)?0n:1n<<BigInt(this.operations.length);
    if(source)this.operations.push(at);
    const id=opKey(c),laws=this.laws.get(id)??new Map();
    this.laws.set(id,laws);
    const pending=new Map();
    let shared=source,broadcast=source;
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
      const a=s.rows[y][x],b=n.rows[y][x],i=y*s.w+x;
      let rule=laws.get(i);
      if(a===b){
        if(rule)rule.observe(a,b);
        continue;
      }
      if(!rule){rule=new Correspondence();laws.set(i,rule)}
      const injective=rule.observe(a,b);
      const previous=this.sites.get(i);
      const entry={prior:a,command:c,values:slots(inheritance)};
      for(const method of inheritance)entry.values[method]=source;
      if(previous){
        const same=sameCommand(previous.command,c),reversed=same&&previous.prior===b;
        if(same)entry.values.same|=previous.values.same;
        if(reversed)entry.values.reverse|=previous.values.reverse;
        if(injective){
          entry.values.mapping|=previous.values.mapping;
          shared|=previous.values.shared;
        }
        entry.values.any|=previous.values.any;
        broadcast|=previous.values.broadcast;
      }
      pending.set(i,entry);
    }
    for(const [i,entry]of pending){
      entry.values.shared=shared;
      entry.values.broadcast=broadcast;
      this.sites.set(i,entry);
    }
  }
  read(positions){
    const result=[];
    for(const i of positions){
      const t=this.sites.get(i);
      if(!t?.values.broadcast)continue;
      result.push({i,mask:inheritance.map(name=>t.values[name].toString(16))});
    }
    return result;
  }
}
export function decode(reading,operations){
  const output=new Map();
  for(const {i,mask}of reading){
    const selected=mask.map(t=>BigInt('0x'+t));
    let active=selected.at(-1);
    for(let n=0;active;n++,active>>=1n)if(active&1n){
      const source=operations[n];
      if(source===undefined)throw Error('Contribution outside episode');
      const bundle=output.get(source)??{};
      for(const [j,name]of inheritance.entries())
        if((selected[j]>>BigInt(n))&1n)(bundle[name]??=[]).push(i);
      output.set(source,bundle);
    }
  }
  return output;
}
export class ReadAfterWrite{
  constructor(){
    this.memory=new Contributions();
    this.reader=new UseOfEdits();
  }
  propose(s,c){
    const plans=this.reader.propose(s,c);
    const reads=plans.map(t=>({id:t.id,v:t.v,sites:this.memory.read(sweep(s,s.all[t.id],t.v))}));
    return {plans,reads};
  }
  observe(s,c,n,at,prediction){
    const taken=[],changed=[];
    if(compatible(s,n)&&move(c.d)){
      for(const {id,v}of prediction.reads){
        const t=s.all[id],after=n.kinds.get(t.kind);
        if(after?.length===1&&key(vector(t.p,after[0].p))===key(v))taken.push(id);
      }
      for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(s.rows[y][x]!==n.rows[y][x])changed.push(y*s.w+x);
    }
    const changes=this.memory.read(changed),operations=this.memory.operations.slice();
    this.reader.observe(s,c,n,at,prediction.plans);
    this.memory.update(s,c,n,at);
    return {taken,changes,operations};
  }
}
