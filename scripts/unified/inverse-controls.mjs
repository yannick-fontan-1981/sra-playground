// Compare every inverse image with an independent Cartesian enumeration
// of the *public* model retained at each level opening. No decisions are
// supplied to the agent and no successful trajectory is used as a solver.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,save,sum} from './harness.mjs';
import {preimages} from '../../src/gsa/factors/superposition.mjs';

export function exhaustive({table,target},relation){
 const n=table.reduce((p,t)=>p*t.length,1);
 assert(n>0&&n<=1000000,'enumeration would exceed audit scope');
 assert(['sum','direction'].includes(relation));
 const expected=new Set();
 for(let id=0;id<n;id++){
   let index=id;
   const choice=table.map(t=>{
     const k=index%t.length;
     index=Math.floor(index/t.length);return k;
   });
   const ok=target.every((y,j)=>{
     if(y==null)return true;
     let total=0;
     for(const [i,k]of choice.entries())total+=table[i][k][j];
     return (relation==='direction'?Math.sign(total):total)===y;
   });
   if(ok)expected.add(choice.join());
 }
 return {expected,n};
}

export function audit({records,proof}){
 assert.equal(digest(records),proof);
 const cases=[];
 for(const {source,code,levels,rows,proof:trace,stats}of records){
   assert(stats.contributions);
   assert.equal(trace,digest({levels,rows}));
   for(const model of levels){
     const {level,i,table,target}=model;
     const {proof:first}=rows[i];
     assert.equal(rows[i].level,level);
     assert.deepEqual(first.target,target);
     assert.deepEqual(first.terms,table.map(x=>x.length));
     const controls=[];
     for(const relation of ['sum','direction']){
       const {expected,n}=exhaustive(model,relation);
       const current=preimages(model,relation);
       assert(current);
       assert.deepEqual(current.result,expected);
       const witness=digest([...expected].sort());
       controls.push({relation,evaluated:n,count:expected.size,states:current.inspected,witness});
     }
     const active=controls.find(q=>q.relation===first.relation);
     assert.equal(active.count,first.goals);
     cases.push({source,code,level,controls,law:first.relation,
       original:first.inspected,current:active.states,count:active.count});
   }
 }
 assert(cases.length);
 const totals={levels:cases.length,assignments:sum(cases,q=>sum(q.controls,r=>r.evaluated)),
   goals:sum(cases,q=>q.count),original:sum(cases,q=>q.original),current:sum(cases,q=>q.current)};
 return {source:proof,totals,cases,proof:digest(cases)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [file,out]=process.argv.slice(2),result=audit(read(file));
 console.log(result.totals);
 if(out)save(out,result);
}
