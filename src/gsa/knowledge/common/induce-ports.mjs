// Isolated C. Acquire which end of a two-contact operation is an
// input, and whether it remains available, from occupancy contrasts.
// No frame, objective, service name or pair is present during learning.
import {measure} from '../atlas/address-effort.mjs';
import {generation} from './generation.mjs';
const bits=n=>Array.from({length:5},(_,i)=>n>>i&1);
const size=m=>bits(m).reduce((a,b)=>a+b,0);
const usable=b=>b.length===5&&b.every(t=>t===0||t===1);
const code=b=>b.reduce((s,x,i)=>s+(x<<i),0);
const no=reason=>({reason});
export function interpret(rows){
  if(!Array.isArray(rows)||rows.length!==4)return no('incomplete');
  const table=new Map();
  for(const {before,after}of rows){
    if(!Number.isInteger(before)||!Number.isInteger(after)||before<0||before>3||after<0||after>3||
       table.has(before))return no('unmeasured');
    table.set(before,after);
  }
  if(table.get(0)!==0)return no('spontaneous');
  const activations=[1,2].filter(k=>table.get(k)&(3-k));
  if(activations.length!==1)return no('ambiguous');
  const p=activations[0],out=table.get(p);
  if(table.get(3-p)!==3-p||table.get(3)!==out)return no('depends-on-occupancy');
  return {input:p-1,spent:+!(out&p)};
}
function resolve(laws,mark){
  const answers=laws.map(t=>t.values[t.mask&mark]);
  if(!answers.length||answers.some(t=>t!==answers[0]))return;
  return answers[0];
}
export function retrieve(memory,marks){
  if(!memory||!usable(marks))return no('no-contract');
  const m=code(marks),input=resolve(memory.input,m),spent=resolve(memory.spent,m);
  if(input==null||spent==null)return no('undecided');
  return {input,spent};
}

// A facet must make an unambiguous prediction on the entire projected
// alphabet. All smallest facets are retained; disagreement means unknown.
export function induce(examples,memory,limit){
  const ledger=measure({...limit},{direct:true});
  const g=generation(ledger,'observed-ports');
  const output=v=>({...v,charge:ledger.report(),effort:g.stats});
  if(!examples.length||examples.length>14)return output(no('sample-limit'));
  const observations=[],domains=new Set();
  for(const example of examples){
    if(!usable(example.marks)||!g.spend('inspected',5+4*6))return output(no('invalid-sample'));
    const observed=interpret(example.trials);
    if(observed.reason)return output(observed);
    domains.add(example.marks[4]);
    observations.push({cue:code(example.marks),...observed});
  }
  // Replay only a compressed hypothesis on the former public context.
  // No original trials or identities can cross the process boundary.
  if(memory){
    const weight=memory.input.length+memory.spent.length;
    for(let i=0;i<32;i++){
      if(!memory.domains.includes(i>>4)||domains.has(i>>4))continue;
      if(!g.spend('comparisons',6+weight))return output(no('capacity'));
      const result=retrieve(memory,bits(i));
      if(!result.reason)observations.push({cue:i,...result});
    }
    for(const v of memory.domains)domains.add(v);
  }
  const model={domains:[...domains].sort(),input:[],spent:[]};
  const admitted=(field,width)=>!model[field].length||size(model[field][0].mask)===width;
  for(let width=0;width<=5;width++)for(let mask=0;mask<32;mask++){
    if(size(mask)!==width)continue;
    const fields=['input','spent'].filter(f=>admitted(f,width));
    if(!fields.length)continue;
    if(!g.spend('formed',6+fields.length*observations.length,1))return output(no('capacity'));
    for(const f of fields){
      const values={};let conflict=false;
      for(const entry of observations){
        const k=entry.cue&mask,v=entry[f];
        if(values[k]!=null&&values[k]!==v){conflict=true;break}
        values[k]=v;
      }
      if(!conflict&&Object.keys(values).length===2**width)model[f].push({mask,values});
    }
  }
  if(!model.input.length||!model.spent.length)return output(no('unresolved'));
  return output({memory:model});
}

// Only the public features of each isolated tool are used here.
// Binding a provider to a need remains the existing shortlist's job.
export function compileProfiles(tools,memory,limit,control={}){
  const meter=measure({...limit},{direct:true});
  const g=generation(meter,'bind-observed-ports');
  const catalog=[],interpretations=[];
  const lookups=memory?memory.input.length+memory.spent.length:0;
  for(const tool of tools){
    if(!g.spend('inspected',15+lookups))return {reason:'capacity',charge:meter.report()};
    const {marks,ports,id,duration,lag}=tool;
    const observed=retrieve(memory,marks);
    interpretations.push({id,...observed});
    if(observed.reason)continue;
    const input=control.mirror?1-observed.input:observed.input;
    const spent=control.keep?0:control.reverse?1-observed.spent:observed.spent;
    const needs=[ports[input]];
    catalog.push({id,duration,lag,needs,gives:[ports[1-input]],removes:spent?needs.slice():[]});
  }
  return {catalog,interpretations,charge:meter.report(),effort:g.stats};
}
