// Matched comparisons exist only inside the masked examiner. For the
// three intermediate arms retain just a vector of public credit counts,
// in the same volatile buffer as the baseline. Authenticate each vector
// against the published receipt before use. No recipient identity escapes.
import assert from 'node:assert/strict';
import {digest,read,evidence} from './harness.mjs';
import {compareBaseline} from './compare-baseline.mjs';

const sequence=[
  ['U350c','choicecontrol'],['U350p','choiceprior'],
  ['U350g','choicegrowth'],['U350b','choiceboth']
];
export function interactions(values,limits){
  assert.equal(values.length,4);assert(values.every(t=>t.length===limits.length));
  function measure(outcome){
    let delta=0,positive=0,negative=0,requiresBoth=0,lostWithBoth=0;
    for(let i=0;i<limits.length;i++){
      const [base,a,b,ab]=values.map(t=>outcome(t[i],limits[i]));
      const interaction=ab-a-b+base;
      delta+=interaction;positive+=Math.max(0,interaction);negative+=Math.max(0,-interaction);
      requiresBoth+=Math.max(0,ab-Math.max(a,b,base));
      lostWithBoth+=Math.max(0,Math.min(a,b,base)-ab);
    }
    return {delta,positive,negative,requiresBoth,lostWithBoth};
  }
  return {levels:measure(x=>x),games:measure((x,n)=>Number(x===n))};
}
const receipt=tag=>read(evidence+tag+'-verdict.json');
export function compareArms(arm,rows,reference,session,tag,load=receipt){
  const n=rows.length,history=session.floor??[];
  const temporary={floor:history.length?history.slice(0,n):undefined};
  const report=compareBaseline(arm,rows,reference,temporary);
  const index=sequence.findIndex(([k])=>k===tag);
  if(index===-1){
    if(!session.floor)session.floor=temporary.floor;
    if(history.length===2*n+1){
      const key=history[n];
      assert.match(key,/^U\d+[a-z]+$/);
      const incumbent=load(key);
      const defended=compareBaseline(arm,rows,incumbent,{floor:history.slice(n+1)});
      report.incumbent={key,...defended};
      if(report.accepted&&defended.accepted&&defended.better>0){
        assert.match(tag,/^U\d+[a-z]+$/);
        const wins=rows.slice().sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0).map(t=>t.won);
        session.floor=temporary.floor.concat(tag,wins);
        history.fill(0);
      }
    }else assert.equal(history.length===0||history.length===n,true);
    return report;
  }
  const sorted=rows.slice().sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0);
  const observed=sorted.map(t=>t.won);
  const validate=(v,i,input)=>{
    assert.equal(v.policy,'counted-factored'+sequence[i][1]);
    assert.equal(v.source,arm.source);
    assert.equal(v.code.manifest,arm.code.manifest);
    assert.equal(v.reference,arm.reference);
    assert.equal(v.examined,arm.examined);
    assert.equal(input.length,n);
    assert.equal(digest(sorted.map((r,k)=>[r.code,input[k]])),v.footprint);
  };
  validate(arm,index,observed);
  const arms=sequence.slice(0,index).map(([stage],i)=>{
    const input=history.slice(n*(i+1),n*(i+2));
    validate(load(stage),i,input);
    return input;
  });
  arms.push(observed);
  if(arms.length===4){
    report.interactions=interactions(arms,sorted.map(t=>t.levels));
    // After unblinding aggregate results, defend every credit gained
    // by a qualifying single arm. Never pool incompatible victories.
    // The historical reference remains fixed for all future reports.
    let next=temporary.floor;
    for(const i of [1,2,3]){
      const v=i===3?arm:load(sequence[i][0]),points=arms[i];
      const before=next.length===n?next:next.slice(n+1);
      if(v.lostGames||v.lostLevels||!points.every((x,j)=>x>=before[j])||
        !points.some((x,j)=>x>before[j]))continue;
      next=temporary.floor.concat(sequence[i][0],points);
    }
    session.floor=next;
    if(next.length>n)report.protected=next[n];
  }else session.floor=temporary.floor.concat(...arms);
  history.fill(0);
  return report;
}
