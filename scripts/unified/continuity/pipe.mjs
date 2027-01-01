import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {launch} from './isolate.mjs';
import {scene} from './arena.mjs';

export const stamp=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const debit=(left,spent)=>Object.fromEntries(Object.keys(left).map(k=>[k,left[k]-spent[k]]));
const initial={search:60000,walks:8,edges:300000,investigations:3,probes:11,tests:12288};
export function line(ticket,feedback){
  const decision=ticket.result,result=feedback.result,step=decision.trail;
  const q=step.inquiry;
  const region=step.prior;
  return {
    ...decision.command&&{command:decision.command},origin:decision.origin,
    ...decision.preserve!=null&&{preserve:decision.preserve},
    ...step.reading&&{role:step.reading.role,facts:step.reading.facts},
    ...region?.assessment&&{attached:region.attached,forecast:region.assessment.direction,
      grounds:region.assessment.reason},
    ...q&&{need:q.ask.affected,chain:q.path??[],possible:!!q.possible},
    ...result.revision&&{revision:result.revision.status,version:result.revision.revision},
    consult:stamp([step.reading,region]),observation:stamp(step),before:decision.evaluation.spent,spent:result.evaluation.spent,
    preBranches:decision.evaluation.branches,branches:result.evaluation.branches,cuts:result.evaluation.cuts,
    perceived:step.work?.inspected??0,built:region?.work?.formed??0,
    constructed:q?.work?.formed??0,questions:q?.questions??0,
    compared:q?.work?.comparisons??0,peak:q?.work?.peak??0,
    invalidations:result.revision?.work?.invalidations??0,
    fittingPeak:result.revision?.work?.peak??0,
    fit:result.revision?.work?.formed??0,seal:stamp([decision,result])};
}
export async function run(bundle,cases,params){
  const reader=await launch(bundle,params),rows=[],measures=[];
  try{
    for(const entry of cases){
      const game=scene(entry,entry.view);
      let current=game.input,left={...initial},end=false,credit=false;
      const history=[],images=[];
      do{
        const ticket=await reader.send({input:current});
        const p=ticket.result;
        const trial=game.submit(p.command);
        const feedback=await reader.send({feedback:{end:trial.end,credit:!!trial.credit,observed:!!trial.observed}});
        const result=feedback.result;
        assert.deepEqual(debit(left,p.evaluation.spent),p.evaluation.left);
        assert.deepEqual(debit(left,result.evaluation.spent),result.evaluation.left);
        assert(p.evaluation.branches<=result.evaluation.branches&&result.evaluation.branches<=32);
        left=result.evaluation.left;
        assert(Object.values(left).every(v=>v>=0));
        history.push(line(ticket,feedback));images.push(stamp(current));
        measures.push([ticket.ms,feedback.ms,ticket.cpu+feedback.cpu]);
        credit=!!trial.credit;end=trial.end;current=trial.next;
      }while(!end);
      assert(history.length<=entry.limit);
      rows.push({history,images,credit});
    }
    const {state,...timing}=await reader.finish();
    return {rows,state,measures,timing};
  }finally{reader.abort()}
}
