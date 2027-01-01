// Keep the question and its closing condition *before* its first probe.
// A second observation about an already tested control may be valuable
// even when its isolated contribution was zero.
import {compileQuestion} from './question-methods.mjs';

const rationale=compileQuestion([
  ['testable-difference','covered-action','unseen-context'],
  ['testable-difference','untested-action','prior-support'],
  ['preserve','observed-progress','continuing-effect'],
  ['preserve','permanent-control'],
  ['missing-explanation','open-effect','covered-action'],
  ['missing-explanation','no-valid-interpretation'],
  ['contrast','testable-difference','preserve','missing-explanation'],
  ['contrast','assigned-contrast']
]);

export const repeatQuestion=(rejected,readouts)=>({
  premise:'a-measured-change-may-require-a-second-condition',
  readouts,avoid:[...rejected],
  close:'reachable-agreement-or-exhausted-contrasts'
});

const distance=(a,b)=>a.reduce((s,v,i)=>s+(v===b[i]?0:1),0);
const key=a=>a.join('');
// Use the previous changes as a prediction, with an explicit rival.
// Exclude any intervention which the current model expects to erase
// a useful effect. Do not trust a failed extrapolation on the next turn.
export function contrasts(m,laws,cost,options,g,trace,remaining){
  const out=[];
  const goal=m.rejected.length===1?1-m.rejected[0]:null;
  if(goal===null||!m.test||!cost.budget.probes||!remaining)return out;
  const open=m.signals.flatMap((x,i)=>x===goal?[]:[i]);
  if(!open.length||open.length===m.signals.length)return out;
  const seen=new Set(m.effects.map(t=>key(t.input)));
  const width=m.inputs.length+2*m.signals.length;
  if(!g.spend('inspected',width*(1+m.effects.length)))return out;
  for(const [i,h]of laws.entries()){
    if(!h.samples||!h.default||!g.spend('comparisons',width*m.effects.length))continue;
    if(h.default.some(j=>m.signals[j]===goal))continue;
    const next=m.inputs.map((v,j)=>i===j?1-v:v);
    if(seen.has(key(next)))continue;
    const novelty=Math.min(...m.effects.map(v=>distance(v.input,next)));
    const context=Math.min(...m.effects.filter(t=>t.index===i).map(t=>
      distance(t.input.map((v,j)=>j===i?m.inputs[j]:v),m.inputs)));
    if(!context)continue;
    out.push({path:[i],contrast:{index:i,open,goal,novelty,context,
      rival:'newly-reachable-effect',question:m.test}});
  }
  if(!out.length||g.stats.cuts.length)return [];
  const q={known:['covered-action','unseen-context','open-effect','observed-progress','continuing-effect'],
    relation:'contrast',subject:open.join(','),remaining};
  const a=rationale(q,cost,{join:!options.shortContrast,equipped:options.directRecall,
    flat:options.flatRecall,reverse:options.reverseRecall},1);
  trace.contrast={question:q,offers:out.map(t=>t.contrast),way:a.way??null,path:a.path??[],
    work:a.work,...a.proof&&{composition:a.proof.work}};
  return a.permission?out:[];
}
