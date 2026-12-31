import {SharedAccess} from './access-beliefs.mjs';
import {duty,resolveAccess} from './access-future.mjs';
import {agrees} from './public-learner.mjs';

export class AccessArbiter extends SharedAccess{
  before(input,provide,challenge){
    const out=super.before(input,provide);
    const {candidate,ordinary}=input;
    const packet=this.pending.packet;
    if(!packet||this.options.noObligation||this.options.noFacts)return out;
    const distinct=ordinary?.command&&candidate?.command&&!agrees(ordinary.command,candidate.command);
    const limit=Math.min(12,32-8-4-packet.cost.branches-(candidate.proof.cost?.branches??32));
    let forCandidate=false,blocked=false;
    const q={...input,at:this.at,bindEntry:!!this.options.bindEntry};
    for(const [i,x]of packet.items.entries()){
      const row=out.rows[i];
      const need=duty(x,this.at);
      const active=need==='maintain'||need==='establish';
      if(x.visited&&x.predictions.length&&x.predictions.every(t=>t.progress==='beyond')){
        row.release='after observed exit';
      }
      row.duty=need;
      if(!active||!distinct)continue;
      if(!row.fact||row.evidence!=='confirmed'||row.disjoint||packet.cost.truncated||
        out.cost.limited||limit<1||!challenge){
        blocked=true;row.conclusion='unverified';continue;
      }
      const future=challenge(x,q,out.cost,limit);
      row.future=future;
      const conclusion=resolveAccess(x,q,future);
      row.conclusion=conclusion.reason;
      if(conclusion.proposed)forCandidate=true;
      else if(!['available','replaceable later'].includes(conclusion.reason))blocked=true;
    }
    // No trade-off between independently necessary passages by item order.
    if(forCandidate){
      const other=out.rows.some((r,i)=>{
        if(!['maintain','establish'].includes(r.duty))return false;
        const p=packet.items[i].predictions;
        return !p.length||p.some(t=>t.coverage!=='live'||(!t.open&&t.progress!=='via'));
      });
      const possible=!blocked&&!other;
      out.nomination=possible;
      out.prefer=possible&&!!this.options.nominate;
      out.reason=out.prefer?'necessary access':possible?'authority withheld':'incompatible needs';
    }
    return out;
  }
  receive(review,credit){
    const {rows}=this.pending;
    const actual=this.command;
    const result=super.receive(review,credit);
    for(const [i,r]of result.entries()){
      const row=rows[i],reading=review?.version===1&&review.at===this.at-1&&!credit?
        review.items.find(t=>t.id===r.id):undefined;
      if(row.release)r.release=reading?.status==='crossed'?'observed':'unproved';
      if(!row.future)continue;
      const live=[...row.future.candidate,...row.future.ordinary].filter(t=>agrees(t.command,actual));
      if(credit||!reading?.position||!live.length){r.verdict='unmeasured';continue}
      const possible=live.filter(t=>t.position?.[0]===reading.position[0]&&t.position?.[1]===reading.position[1]);
      r.verdict=!possible.length?'refuted':
        reading.open==null?(reading.progress==='via'||reading.status==='crossed'?'position':'unmeasured'):
        possible.some(t=>t.open===reading.open)?'confirmed':'refuted';
    }
    return result;
  }
}
