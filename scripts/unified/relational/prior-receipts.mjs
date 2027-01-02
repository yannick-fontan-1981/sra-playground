// Synthetic teacher outside the isolated evaluator. Choose a single
// syllabus before selecting any target, separating pairs of primitive
// contracts by observed acceptance. All rules see the same questions.
import {specialize} from '../../../src/gsa/knowledge/common/service-domains.mjs';
import {plansFor,answerFor} from './service-cases.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
export const rules=name=>specialize(name).candidates;

function* ledger(){
  const stocks=[[0],[1],[0,0],[1,1],[0,1],[1,1,0]];
  for(const a of stocks)for(const b of stocks)
    for(const origins of [[0,1,2],[0,0,1],[0,1,0]])
      for(const need of [[1,1],[2,0],[0,1],[1,0],[0,2],[2,1],[1,2]]){
        const offers=[a,b,[1]];
        const x={offers,origins,need,budget:3,required:[]};
        const options=rules('allocate').map(t=>new Set(plansFor(x,t).split('.').filter(s=>s.length).map(Number)));
        for(const left of [1,2,3])for(const right of [0,1,2,3]){
          const chosen=[left,right,0];
          const key=left*16+right*4;
          yield {event:{offers,origins,need,chosen},values:options.map(v=>v.has(key))};
        }
      }
}
function* custody(){
  const groups=range(8).map(k=>range(3).map(i=>(k>>i)&1));
  for(const start of [1,3])for(const u of groups)for(const v of groups)for(const w of groups)
    for(const authority of [[],[[0,1],[1,2]],[[1,0],[2,1]]]){
      const event={frames:[groups[start],u,v,w],original:0,authority};
      yield {event,values:rules('maintain').map(t=>answerFor(event,t)==='yes')};
    }
}

export function separate(rows){
  const unique=new Map();
  for(const r of rows){
    const id=r.values.map(Number).join('');
    if(!unique.has(id))unique.set(id,r);
  }
  const opportunities=[...unique.values()];
  const indices=range(opportunities[0].values.length);
  let pairs=indices.flatMap(i=>indices.slice(i+1).map(j=>[i,j]));
  const questions=[];
  while(pairs.length){
    let best=0,selected;
    for(const row of opportunities){
      const score=pairs.filter(([i,j])=>row.values[i]!==row.values[j]).length;
      if(score>best){best=score;selected=row}
    }
    if(!selected)break;
    questions.push(selected);
    pairs=pairs.filter(([i,j])=>selected.values[i]===selected.values[j]);
  }
  return {questions,pairs};
}

export function syllabus(){
  const offer=separate(ledger()),time=separate(custody());
  function examples(i,j){
    const groups=[[offer,i],[time,j]];
    const rows=[];
    for(const k of range(Math.max(...groups.map(([s])=>s.questions.length))))
      for(const [s,h] of groups)if(s.questions[k]){
        const {event,values}=s.questions[k];
        rows.push({...event,received:values[h]?'yes':'no'});
      }
    return rows;
  }
  return {examples,offer,time};
}
