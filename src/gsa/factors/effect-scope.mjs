// Which visible relationship makes a proposed consequence hold?
// The caller names the tests and opportunities. No fixed output is
// preferred, including a visual match. The same diagnosis can govern
// a model prediction or the applicability of an action.
import {conditions} from './conditional-worlds.mjs';
import {valueOfTests} from './decision-value.mjs';
const bases=new Map();
function basis(width){
  if(!bases.has(width))bases.set(width,conditions(width));
  return bases.get(width);
}
const binary=v=>typeof v==='boolean';
export function testsAt(fields,facts){
  let mask=0,bits=0;
  for(let i=0;i<fields.length;i++){
    const t=facts?.[fields[i]];
    if(t==null)continue;
    if(!binary(t))throw Error('Expected a visible test or an unknown');
    mask|=1<<i;
    if(t)bits|=1<<i;
  }
  return {mask,bits};
}
// A partial reading constrains a law only if every completion gives
// the same result. This includes absorbing cases like false AND ?.
export function projected(law,{bits,mask}){
  const v=law.output[bits];
  const i=(1<<law.a)&~mask,j=(1<<law.b)&~mask;
  if(i&&v!==law.output[bits|i]||j&&v!==law.output[bits|j]||
     i&&j&&v!==law.output[bits|i|j])return;
  return Boolean(v);
}

export class EffectScope{
  constructor(fields,{single=false}={}){
    if(!Array.isArray(fields)||fields.some(x=>typeof x!=='string'||!x)||
      new Set(fields).size!==fields.length)throw Error('Duplicate or invalid test');
    this.fields=fields.slice();
    this.catalog=basis(fields.length).filter(h=>!single||h.factors.length<=1);
    this.reset();
  }
  reset(){
    this.possible=this.catalog.slice();this.proofs=[];this.excluded=[];
  }
  witness(facts,outcome,ref){
    if(!binary(outcome))return;
    const cell=testsAt(this.fields,facts);
    const proof={cell,outcome,ref};this.proofs.push(proof);
    const survivors=[];
    let undecided=0;
    for(const h of this.possible){
      const v=projected(h,cell);
      if(v==null)undecided++;
      if(v==null||v===outcome)survivors.push(h);
      else this.excluded.push({law:h,proof});
    }
    const removed=this.possible.length-survivors.length;
    this.possible=survivors;
    return {removed,undecided,retained:survivors.length,conflict:!survivors.length};
  }
  forecast(facts){
    const cell=testsAt(this.fields,facts);
    let yes=0,no=0;
    for(const h of this.possible){
      const t=projected(h,cell);yes+=+(t===true);no+=+(t===false);
    }
    const n=this.possible.length;
    return {yes,no,unknown:n-yes-no,conflict:!n,
      value:!n?undefined:yes===n?true:no===n?false:undefined};
  }
  // Selecting a test without defining the eventual choice would
  // reward surprising but irrelevant changes. No new action is issued
  // here. The caller may keep its viable plan or test the returned one.
  advise({menus,probes,remaining=Infinity,reserve=0,joint}){
    const cells=new Map();
    const read=q=>{
      if(!cells.has(q))cells.set(q,testsAt(this.fields,q.facts));
      return cells.get(q);
    };
    const compare=(h,q)=>{
      const value=projected(h,read(q));
      return value==null?undefined:value===(q.want??true);
    };
    const advice=valueOfTests({hypotheses:this.possible,targets:menus,probes,
      observe:(h,q)=>projected(h,read(q)),achieves:compare,remaining,reserve,joint});
    return {...advice,conflict:!this.possible.length};
  }
  // Express only what is required by all surviving laws in this
  // context. Unknown variables cannot manufacture a sufficient setting.
  requirement(facts,key,want=true){
    if(!this.fields.includes(key)||!binary(want))throw Error('Unbound condition');
    const first=this.forecast({...facts,[key]:false});
    const second=this.forecast({...facts,[key]:true});
    if(first.conflict||first.value==null||second.value==null||first.value===second.value)return;
    return second.value===want;
  }
}
