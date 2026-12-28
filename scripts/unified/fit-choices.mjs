// Greedy, exact improvement of conditional log score. The denominator is
// the actual variable-size menu, including tied alternatives. Every donor
// has equal total mass. No arbitrary item order is a learned convention.
import assert from 'node:assert/strict';
import {language} from '../../src/gsa/factors/priority-votes.mjs';

function compress({target,terms},dim){
  if(target<0||terms.length<2)return;
  const chosen=terms[target],other=Array(dim).fill(0);
  const options=new Map();
  for(const row of terms){
    for(let g=0;g<dim;g++)other[g]|=row[g]^chosen[g];
    const id=row.slice(0,dim).join('/');
    const old=options.get(id);
    if(old)old.n++;
    else options.set(id,{row,n:1});
  }
  if(options.size===1)return;
  const fields=[];
  function active(row){
    const q=[];
    for(let g=0;g<dim;g++){
      let bits=row[g]&other[g];
      while(bits){
        const bit=bits&-bits;
        q.push(32*g+31-Math.clz32(bit));
        bits^=bit;
      }
    }
    return q;
  }
  fields.push(...active(other));
  return {fields,chosen,bag:[...options.values()].map(({row,n})=>({row,v:n,active:active(row)}))};
}
function gains(games,width,unit){
  const out=new Float64Array(2*width),support=new Int32Array(2*width);
  const prob=new Float64Array(width),local=new Float64Array(2*width);
  for(const {questions,n}of games){
    local.fill(0);
    for(const {fields,chosen,bag}of questions){
      for(const k of fields)prob[k]=0;
      let total=0;
      for(const {v,active}of bag){
        total+=v;
        for(const k of active)prob[k]+=v;
      }
      for(const k of fields){
        const p=prob[k]/total;
        const value=Number(!!(chosen[k>>>5]&(1<<(k&31))));
        local[2*k]+=unit*value-Math.log2(1+p*(2**unit-1));
        local[2*k+1]+=-unit*value-Math.log2(1+p*(2**(-unit)-1));
      }
    }
    for(let j=0;j<local.length;j++){
      out[j]+=local[j]/n;
      if(local[j]>1e-10)support[j]++;
    }
  }
  return {out,support};
}
export function fitChoices(material,names,{steps=32,minSources=3,unit=1}={}){
  language(names);
  assert(unit>0&&unit<=1);
  assert(Number.isSafeInteger(steps)&&steps>0&&steps<=64);
  const width=32*names.length;
  const games=material.map(cases=>({n:cases.length,questions:cases.map(t=>compress(t,names.length)).filter(Boolean)}))
    .filter(t=>t.questions.length);
  const path=[],units=new Map();
  for(let i=0;i<steps;i++){
    const {out,support}=gains(games,width,unit);
    let best=-1,high=1e-8;
    for(let j=0;j<out.length;j++)if(out[j]>high&&support[j]>=minSources){
      best=j;high=out[j];
    }
    if(best<0)break;
    const index=best>>>1,g=index>>>5,b=index&31,sign=best%2?-1:1;
    const name=names[g][b],multiplier=2**(sign*unit);
    units.set(name,(units.get(name)??0)+sign);
    path.push({name,sign,advantage:high/games.length,support:support[best]});
    for(const {questions}of games)for(const t of questions){
      if(!t.fields.includes(index))continue;
      for(const u of t.bag)if(u.row[g]&(1<<b))u.v*=multiplier;
    }
  }
  const votes=[...units].filter(([,n])=>n).sort(([a],[b])=>a<b?-1:a>b?1:0);
  return {votes,path};
}
