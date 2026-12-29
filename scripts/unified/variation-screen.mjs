// Development selection. Every condition uses local model evidence,
// never the performance or observations of a native test environment.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {runAll} from './variation-coding.mjs';
import {proofKey,unpack} from './variation-selection.mjs';

const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const known=x=>x!=null&&(typeof x!=='object'||Object.values(x).every(known));
export const signature=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const gate=(formula,y)=>formula==='cover'||formula==='path'?y.filter(t=>t!==-1).length:y.length;

export function screenProfiles(programs){
  return programs.map(t=>{
    const contexts=[0,1].map(b=>{
      const rows=t.worlds.map(r=>r.slice(2*b,2*b+2));
      const observed=rows.every(([a,z])=>known(a.actual)&&known(z.actual)&&!eq(a.actual,z.actual));
      const both=rows.every(([a,z])=>a.value!==z.value);
      const sensitive=rows.some((p,i)=>i&&p.some((x,k)=>!eq(x.actual,rows[0][k].actual)));
      return {observed,both,sensitive};
    });
    return {id:t.id,contexts,response:t.response};
  });
}
export function impactProfile(w){
  const [x,y]=w.expected,formula=w.contract.formula;
  const [a,b]=[x,y].map(t=>gate(formula,t));
  const witnesses=Array.from({length:Math.max(x.length,y.length)},(_,i)=>i)
    .filter(i=>x[i]!==y[i]);
  return {witnesses,changeOfFeasibility:(!a)!==(!b),
    cardinality:a!==b,redundant:witnesses.length>1};
}
export function screen(catalog,selection,anchors,programs=runAll()){
  const {book,map,entries}=catalog;
  const profiles=screenProfiles(programs),effects=book.map(impactProfile);
  const supported=new Set(anchors.both);
  const summary={considered:0,paired:0,between:0,priorAgreement:0,active:0,readable:0,sensitive:0};
  const accepted=[];
  for(const {w,z,start,role,codes} of selection.blocks){
    const from=entries[w];
    for(let j=0;j<codes.length;j++){
      const i=start+j;
      summary.considered++;
      if(!supported.has(i))continue;
      summary.paired++;
      if(book[w].source.code===book[z].source.code)continue;
      summary.between++;
      const [a,b]=unpack(codes[j]),left=map.get(a),right=map.get(b);
      const u=profiles[a],v=profiles[b];
      assert.equal(left.id,u.id);assert.equal(right.id,v.id);
      if(!u.response.every(t=>t===left.bits)||!v.response.every(t=>t===right.bits))continue;
      summary.priorAgreement++;
      const proof=selection.proofs[proofKey(left.bits,right.bits,from.p.neg,role)];
      const A=u.contexts[proof.left],B=v.contexts[proof.right];
      if(!A.both||!B.both)continue;
      summary.active++;
      if(!A.observed||!B.observed)continue;
      summary.readable++;
      if(A.sensitive||B.sensitive)summary.sensitive++;
      const source=effects[w],target=effects[z];
      const contextChange=Number(!u.contexts[1-proof.left].both)+Number(!v.contexts[1-proof.right].both);
      const coverage=Number(A.sensitive)+Number(B.sensitive);
      const feasibility=Number(target.changeOfFeasibility);
      const multiplicity=Number(target.cardinality);
      const redundancy=Number(source.redundant)+Number(target.redundant);
      const different=Number(left.axis!==right.axis)+Number(book[w].contract.formula!==book[z].contract.formula)+
        Number(book[w].contract.method!==book[z].contract.method);
      const features={feasibility,multiplicity,contextChange,coverage,redundancy,different};
      // Weight only controls we can compute. The score is a priority
      // for examination, never evidence of an additional win.
      const weight=4*feasibility+2*multiplicity+3*contextChange+2*coverage+redundancy+different;
      accepted.push({i,w,z,a,b,role,kind:from.p.out,weight,features});
    }
  }
  accepted.sort((a,b)=>b.weight-a.weight||a.i-b.i);
  return {summary,accepted};
}
