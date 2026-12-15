import { applyPoints } from '../../../../src/sic/algebra/point-procedures.ts';
import { applyApplicability } from '../../../../src/sic/algebra/applicability.ts';
import { discontinuous } from '../../../../src/sic/algebra/grid-permanence.ts';
import { same } from '../../../../src/sic/access-terrain.ts';
import { reader as original } from '../07/reader.mjs';

const names=['from','to','now','pastCorner','corner'];
const bindings=names.flatMap(a=>names.flatMap(b=>names.filter(c=>new Set([a,b,c]).size===3).map(c=>[a,b,c])));

// No equality filter, nearest-neighbour choice or jump exclusion upstream.
// Use the same visible role and epoch as 07, including all retained examples.
export function candidates(model,history,before,box,prior,allowed=bindings) {
  return history.map(t=>{
    const [from,to]=prior.get(t.source);
    const [x,y,r,b]=t.origin.split(',').map(Number);
    const now=box.slice(0,2);
    const points={from,to,now,pastCorner:[r,b],corner:box.slice(2)};
    const facts={
      command:t.before.input===before.input, terrain:t.before.ahead===before.ahead,
      size:r-x===box[2]-box[0] && b-y===box[3]-box[1],
      origin:same(from,now), destination:same(to,now), recent:t===history.at(-1),
      moved:!same(from,to), jump:discontinuous(history,t),
    };
    const values={};
    for(const keys of allowed){
      const p=applyPoints(model,keys.map(k=>points[k]));
      if(p)values[keys.join('/')]=JSON.stringify(p);
    }
    return {source:t.source,facts,values};
  });
}

export function reader({points,applicability},consume,observe) {
  let options,prediction;
  const allowed=applicability && [...new Set(applicability.rules.map(r=>r.binding))].map(k=>k.split('/'));
  const base=original(points,undefined,({procedure,output})=>{
    if(options)consume?.({options,prediction,baseline:procedure && JSON.stringify(procedure),
      outcome:output && JSON.stringify(output)});
  },(all,before,box,prior)=>{
    options=candidates(points,all,before,box,prior,allowed);
    if(applicability)prediction=applyApplicability(applicability,options);
    observe?.(options,box,before,prior);
  });
  return {
    reset:base.reset,
    prepare(ticket,board) {
      options=undefined;
      prediction=undefined;
      const step=base.prepare(ticket,board);
      return {...step,issued:{...step.issued,selection:prediction??null}};
    },
  };
}
