import assert from 'node:assert/strict';
import {launch} from './isolate.mjs';
import {stamp} from './pipe.mjs';
import {task} from './signals.mjs';

const available={search:60000,walks:8,edges:300000,investigations:3,probes:11,tests:12288};
const minus=(left,spent)=>Object.fromEntries(Object.keys(left).map(k=>[k,left[k]-spent[k]]));
export async function play(app,cases,params){
  const child=await launch(app,params);
  const rows=[],times=[];
  try{
    for(const entry of cases){
      const game=task(entry),history=[];
      let input=game.input,left={...available},credit=false;
      do{
        const x=await child.send({input});
        const r=x.result;
        const actual=game.submit(r.command);
        const y=await child.send({feedback:{end:actual.end,credit:!!actual.credit,
          ...actual.next&&{next:actual.next.frame}}});
        const f=y.result;
        const {contact,method,context,inquiry,role,predicates,hit}=r.trail;
        const cost=f.evaluation;
        assert.deepEqual(minus(left,r.evaluation.spent),r.evaluation.left);
        assert.deepEqual(minus(left,cost.spent),cost.left);
        assert(r.evaluation.branches<=cost.branches&&cost.branches<=32);
        assert(Object.values(cost.left).every(n=>n>=0));
        assert.equal(cost.spent.probes,Number(actual.method!=null));
        assert.equal(cost.spent.investigations,cost.spent.probes);
        left=cost.left;
        history.push({source:stamp(input),forecast:stamp(r),receipt:stamp(f),
          work:stamp(r.trail),origin:r.origin,command:r.command,hit,role,predicates,context,
          need:inquiry?.need,possible:inquiry?.options.length,pick:inquiry?.prepared?.index,
          means:method?.rates.map(t=>[t.count,t.yes,t.value]),
          current:contact?.immediate,resolved:contact?.after,caseCount:contact?.witnesses.length,
          best:contact?.best,path:inquiry?.composition?.path,asked:inquiry?.composition?.tried,
          compatible:inquiry?.composition?.considered,complexity:inquiry?.composition?.work,
          change:f.revision?.status,fit:f.revision?.work?.formed,revision:f.revision?.revision,
          read:f.read,method:actual.method,address:actual.address,disposition:actual.disposition,
          before:r.evaluation.spent,pre:r.evaluation.branches,branches:cost.branches,
          cuts:cost.cuts,spent:cost.spent});
        times.push([x.ms,y.ms,x.cpu+y.cpu]);
        credit=!!actual.credit;
        input=actual.next;
      }while(input);
      assert(history.length<=entry.limit);
      rows.push({history,credit});
    }
    const {state,...timing}=await child.finish();
    return {rows,state,times,timing};
  }finally{child.abort()}
}
