import {readings} from './result-readings.mjs';
import {indices,distinct} from './collections.mjs';
import {distinctions,distinction,contextsForContrast} from './continuation-classes.mjs';
import {bindings} from './variable-arguments.mjs';
import {relationsOf,timeLaws,parameterQuestions} from './mutable-conditions.mjs';
import {catalogue} from './possible-analogies.mjs';
import {hypothetical} from './prior-possibilities.mjs';

// A question about equality of two possible results can itself be the
// output of a rule. Re-open the variables shared by several premises,
// including those absent from both the question and the conclusion.
const args=text=>text.split(' ').slice(1);
function joints(t){
  const clauses=t.si.map(args);
  const shown=[t.essai,t.attente,...(t.alternatives??[])].flatMap(args);
  const variables=[];
  for(const x of distinct(clauses.flat())){
    const slots=[];
    for(const [i,row] of clauses.entries()){
      const j=row.indexOf(x);
      if(j>=0)slots.push([i,j]);
    }
    if(slots.length<2)continue;
    const neighbours=distinct(slots.flatMap(([i])=>clauses[i])).filter(v=>v!==x);
    variables.push({x,slots,hidden:!shown.includes(x),neighbours,
      different:t.distinct.filter(([a,b])=>neighbours.includes(a)&&neighbours.includes(b))});
  }
  return {pattern:hypothetical(t),variables};
}
export function opportunities(contracts,patterns){
  const rules=patterns.map(joints),laws=catalogue(contracts);
  const {entries}=parameterQuestions(contracts),relations=relationsOf(contracts);
  const uses=new Set();
  const consumers=new Map(laws.map(x=>[x.law,[]]));
  for(const {reference,questions} of entries){
    if(uses.has(reference))continue;
    uses.add(reference);
    for(const q of questions){
      for(const t of q.bridges)consumers.get(t.source).push([reference,q.argument,t.suggestedBy]);
      for(const t of q.direct)consumers.get(t).push([reference,q.argument]);
    }
  }
  const questions=bindings(contracts).map((b,i)=>{
    const code=entries[i].reference;
    const sameOutput=relations.filter(t=>t.source===code&&t.column==='y');
    const immediate=laws.filter(t=>t.x===b.output).map(t=>t.law);
    const input=['input',...b.settings.map(s=>s.argument)];
    const mutable=b.inquiry.filter(t=>t.kind==='reasoning').map(t=>t.argument);
    const fixed=b.inquiry.filter(t=>t.kind!=='reasoning').map(t=>t.argument);
    return {code,model:{operator:b.contract.formula,input,output:b.output},
      inquiry:{operator:b.contract.method,mutable,fixed},
      readout:readings(b.output),
      immediate,additional:consumers.get(code),sameOutput:sameOutput[0],
      status:'question'};
  });
  return {rules,questions};
}
// These are all binary functions, not example levels or observed
// frequencies. A variable is distinguished by the possible difference
// between two answers. The truth tables remain independent of any
// named goal, action or observed outcome.
export function contextAtlas(maxWidth=3){
  if(!Number.isSafeInteger(maxWidth)||maxWidth<0||maxWidth>3)throw Error('Invalid exact census');
  return indices(maxWidth+1).map(width=>{
    const size=2**width,total=2**(size*2);
    const minimum=indices(width+1).map(()=>0);
    let never=0,alternatives=0;
    for(let id=0;id<total;id++){
      const rows=indices(size).map(k=>[(id>>(2*k))&1,(id>>(2*k+1))&1]);
      const {minimal}=contextsForContrast(rows,0,width);
      if(!minimal.length)never++;
      else minimum[minimal[0].changed.length]++;
      if(minimal.length>1)alternatives++;
    }
    return {variables:width+1,total,minimum,never,alternatives};
  });
}
// The state consists of just two consecutive truth values. An input
// selects a Boolean update. The observable is a separate Boolean law.
// Enumerate all unordered pairs of updates including repeated ones.
export function memoryAtlas(){
  const laws=timeLaws(),states=indices(4);
  const totals=[],examples=[],pairs=[];
  let systems=0;
  for(const seen of laws)for(const a of laws)for(const b of laws.slice(a.index)){
    const inputs=[a.index,b.index],read=x=>seen.values[x];
    const step=(x,op)=>(x>>1)+2*Number(laws[op].values[x]);
    const result=distinctions({states,inputs,step,read});
    if(result.status!=='stable')throw Error('Exhaustiveness lost');
    const depth=result.rounds.length-1;
    totals[depth]=(totals[depth]??0)+1;
    systems++;
    for(const i of states)for(const j of states.slice(i+1)){
      const d=distinction(result,i,j);
      const k=d.status==='equivalent'?0:d.depth+1;
      pairs[k]=(pairs[k]??0)+1;
      if(!examples[k])examples[k]={seen:seen.index,inputs,i,j,d};
    }
  }
  return {systems,totals,pairs,examples};
}
