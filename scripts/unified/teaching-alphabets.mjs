// Separate the arrangement of typed words, the editable unit and the
// operator that advances it. Learn from factual observations only.
// A fork measures a forecast but never teaches the next decision.
import assert from 'node:assert/strict';
import {scan,unit} from '../../src/gsa/factors/scene.mjs';
import {encoded,sameSequence} from '../../src/gsa/factors/collections.mjs';
import {viewpoint,alphabet,tablet} from '../../src/gsa/factors/reconstruction.mjs';
import {paths,transduce,inferWord} from '../../src/gsa/factors/equations.mjs';
import {record,successor,adjustments} from '../../src/gsa/factors/operators.mjs';
import {digest} from './harness.mjs';

export function inscription(frame){
  const item=viewpoint(scan(frame));
  if(!item)return;
  const {z,focus:{word,affected}}=item;
  const widths=z.words.map(w=>w.members.length),types=z.words.map(w=>w.kind);
  const words=z.words.map(w=>w.members.map(t=>t.orbit));
  const focus=[word,affected];
  const mapping=!z.question.includes(word);
  const references=mapping?z.links.flat():[word];
  const size=mapping?references.length:widths[word];
  const index=mapping?references.indexOf(word):affected[0];
  const value=affected.map(j=>words[word][j]);
  const kind=types[word];
  const layout={types,widths,axis:z.axis,arcs:z.links,ends:z.question};
  return {z,layout,index,focus,word,affected,kind,value,words,mapping,size};
}
export const mark=t=>digest([t.layout,t.focus,t.words]);
export function derivations(t,words=t.words){
  const {z,layout:{ends:[from,to]}}=t,read=i=>words[i];
  const routes=paths(z.links,z.words,z.words[from].kind,z.words[to].kind);
  const proofs=[];
  for(const path of routes){
    const result=transduce(read(from),path,read);
    if(result.cut)return;
    for(const a of result.answers)if(sameSequence(a.word,read(to)))proofs.push(a.visits);
  }
  return proofs;
}
function expected(t,d,store){
  const move=unit[d][t.layout.axis];
  if(move)return {index:(t.index+t.size+move)%t.size,mutation:false,width:0,accepted:false};
  const out=t.value.map(g=>successor(store,d,g));
  const prediction={index:t.index,mutation:true,width:t.value.length};
  if(out.every(Boolean)){
    const next=out.map(g=>g.v);
    const words=t.words.map(w=>w.slice());
    t.affected.forEach((j,k)=>words[t.word][j]=next[k]);
    const answer=derivations(t,words);
    prediction.inferredInverse=out.some(g=>g.assumed);
    prediction.value=digest(next);
    if(answer)prediction.accepted=answer.length>0;
  }
  return prediction;
}
function measure(t,frame,credit){
  if(credit)return {accepted:true};
  const n=inscription(frame);
  if(!n||encoded(t.layout)!==encoded(n.layout))return {layout:false,accepted:false};
  const changed=t.words.flatMap((a,i)=>a.flatMap((v,j)=>n.words[i][j]!==v?[[i,j]]:[]));
  const inside=changed.every(([i,j])=>i===t.word&&t.affected.includes(j));
  return {accepted:false,index:n.index,width:changed.length,layout:true,inside,
    mutation:!!changed.length,value:digest(n.value)};
}
function state(p,v){
  if(v.accepted)return 'credit';
  return [v.layout,v.inside,v.index,v.width,...p.value?[v.value]:[]];
}
export function alphabets(){
  const memory=tablet();
  let current;
  return {
    propose({before}){
      const t=current=inscription(before.frame);
      assert(t);
      const [d]=before.command,store=alphabet(memory,t.kind);
      const edit=expected(t,d,store);
      const source=t.layout.ends.find(j=>j!==t.word);
      const solution=t.mapping?undefined:inferWord(t.z,'orbit',source,t.word);
      const target=solution&&t.affected.map(j=>solution.desired[j]);
      const periods=edit.mutation?adjustments(store,before.menu.filter(i=>!unit[i][t.layout.axis]),t.value,target):[];
      const facts={layout:t.layout,mapping:t.mapping,index:t.index,focus:t.focus,
        reading:mark(t),kind:t.kind,edit,periods,
        goal:target&&digest(target),derivation:solution?.visits,
        matches:solution&&solution.desired.map((v,i)=>v===t.words[t.word][i])};
      const proposals=[];
      if(edit.accepted!=null)proposals.push({id:'acceptance',expected:edit.accepted});
      if(!edit.accepted){
        proposals.push({id:'where',expected:edit.index},{id:'amount',expected:edit.width},
          {id:'outside',expected:true});
        if(edit.value)proposals.push({id:'successor',expected:edit.value});
      }
      const controls={};
      for(const a of before.alternatives){
        const p=expected(t,a.command[0],store);
        controls[a.kind]=p;
        proposals.push({id:a.kind,expected:state(p,{...p,inside:true,layout:true})});
      }
      return {facts,proposals,controls};
    },
    observe({before,initial,after,predictions}){
      const t=current;
      const actual=measure(t,after.frame,after.credit);
      const results={acceptance:actual.accepted,where:actual.index,amount:actual.width,
        outside:actual.inside,successor:actual.value};
      for(const a of after.alternatives)
        results[a.kind]=state(initial.controls[a.kind],measure(t,a.frame,a.credit));
      if(actual.inside&&actual.index===t.index&&actual.width===t.value.length){
        const n=inscription(after.frame);
        record(alphabet(memory,t.kind),before.command[0],t.value,n.value,before.index);
      }
      return {actual,returns:predictions.map(({id})=>({id,actual:results[id]}))};
    }
  };
}
