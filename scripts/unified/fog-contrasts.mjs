import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {TimedReception} from '../../src/gsa/timed-reception.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';
import {signals} from '../../src/gsa/veiled-field.mjs';
import {step,scheduleRisk} from '../../src/gsa/passage-clocks.mjs';
const [code,file]=process.argv.slice(2);
function analyze(m,b,c,a,credit){
  const q=step(m,m.pos,m.axes.indexOf(numberOf(c))+1),t=m.time+1;
  const risk=scheduleRisk(m)(q,1);
  const role=m.forbidden.has(q)?'marked':m.docks.has(q)?m.active.includes(q)?'open':'unlit':
    m.lever===q?'contact':q===m.pos?'hold':m.hidden.has(q)?'veiled':'other';
  const v=!credit&&signals(m,a.rows,q);
  const initial=!credit&&v.phase===0&&v.carriers.includes(m.start)&&!v.done.some(Boolean)&&
    (q!==m.start||t%m.clocks.length!==0);
  const result=credit?'credit':initial?'restart':v.active.length&&!m.active.length?'switch':
    v.done.some((s,i)=>s&&!m.tracks[i].done)?'partial':v.phase!==t%m.clocks.length?'clock-difference':
    v.carriers.includes(q)?'seen':v.carriers.length?'unexpected':'unseen';
  return {role,q,t,risk:Number.isFinite(risk)?risk:'exclude',served:m.served.size,result,
    phase:v?.phase,carriers:v?.carriers,levers:v?.levers,done:v?.done,active:v?.active};
}
const out=await intervene(code,TimedReception,m=>m.axes.map(d=>act(d)),analyze);
const totals={};
for(const e of out.trials.concat(out.path)){
  const label=e.role+'/'+e.result;
  totals[label]=(totals[label]??0)+1;
}
console.log(out.path.length,out.trials.length,out.undo,out.rebuilt,totals);
if(file)save(file,{...out,totals});
