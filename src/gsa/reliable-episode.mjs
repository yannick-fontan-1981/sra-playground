import {MemoryEpisode} from './memory-episode.mjs';
import {ReliabilityMemory} from './reliability-memory.mjs';
import {enumerate,returned,transition,pattern,congruent,sample} from './method-memory.mjs';
import {residual} from './model-deficit.mjs';
import {at,unit} from './factors/scene.mjs';
import {inverse} from './identity-inquiry.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';

const same=(p,q)=>p.every((v,i)=>v===q[i]);
const move=(h,c)=>at(h.centre,unit[+c.at(-1)],h.d);
const apart=(a,b)=>a.centre.some((v,i)=>Math.abs(v-b.centre[i])>=(a.d+b.d)/2);
const inside=(a,b)=>a.centre.every((v,i)=>Math.abs(v-b.centre[i])<=(b.d-a.d)/2);

export function inspectReturn(path,origin,record,budget){
  const [out,back]=path;
  const {before,after,command}=out;
  const {matches,limit}=enumerate(residual(before,after,command),before,after,budget,
    h=>h.support>=Math.max(3,record.support-1)&&returned(h,back.after).hit);
  const prior=matches.filter(h=>same(h.centre,origin)&&h.layout===record.layout);
  if(limit||prior.length!==1)return {state:'incomplete',limit:limit??'unresolved scale',matches};
  const [body]=prior,nested=matches.filter(h=>h!==body&&inside(h,body));
  const rivals=matches.filter(h=>apart(h,body));
  const ambiguous=matches.length!==rivals.length+nested.length+1;
  return {state:ambiguous?'incomplete':rivals.length?'competing':'isolated',body,nested,rivals};
}

// Compare the square exposed by departure with each proposed destination.
// Prefer a second axis where the candidates encounter different surroundings.
function affinity(h,command,exposed,rows){
  const [x,y]=h.centre,[u,v]=move(h,command),r=(h.d-1)/2;
  let match=0;
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const value=rows[v+j]?.[u+i];
    if(value===undefined)return;
    match+=Number(exposed[y+j][x+i]===value);
  }
  return match/(h.d*h.d);
}
// Missing visibility is not negative evidence. Require the competitor to
// remain at its origin, or a majority of its predicted samples to newly
// appear at the destination. Neither outcome proves physical agency.
function visibility(model,command,before,after){
  const site=move(model,command);
  const old=sample(before,site,model.d,command),now=sample(after,site,model.d,command);
  const stationary=congruent(model.carried,sample(after,model.centre,model.d,command));
  const gained=now.filter((v,i)=>v===model.carried[i]&&v!==old[i]).length;
  return {site,stationary,gained,observed:stationary||2*gained>now.length};
}
function contrasts(audit,b,menu){
  const choices=[];
  for(const command of menu){
    if(!/^ACTION[1-4]$/.test(command)||!menu.includes(inverse(command))||
       audit.tried.includes(command))continue;
    const predictions=audit.bodies.map(h=>({origin:h.centre,to:move(h,command),expected:h.carried,
      affinity:affinity(h,command,audit.exposed,b.rows)}));
    const scores=predictions.map(p=>p.affinity);
    if(scores.includes(undefined))continue;
    const score=Math.max(...scores)-Math.min(...scores);
    choices.push({command,predictions,score});
  }
  return choices.sort((a,b)=>b.score-a.score);
}

// Compare commitments made before intervention. A missing signature is
// not proof of immobility. Resolve only after a unique complete round trip.
export class ReliableEpisode extends MemoryEpisode {
  constructor(memory=new ReliabilityMemory(),{recall=true,adapt=true,probe=true,link=true,requireVisible=true}={}){
    super(memory,recall,adapt);
    this.probe=probe;
    this.link=link;
    this.requireVisible=requireVisible;
  }
  suggest(b,menu,prior){
    const a=this.audit;
    if(!a)return super.suggest(b,menu,prior);
    if(this.pending)return;
    const back=a.out;
    if(b.o.frame_hash!==a.source||b.left<(back?1:2)||a.spent+(back?1:2)>this.search.budget.experiments){
      this.audit=undefined;
      return;
    }
    if(back){
      const command=inverse(back.command);
      if(!menu.includes(command))return;
      const question=expectationFor('C17',b.o.observation_ref,['transition',back.from,back.to,back.command],
        ['opposé',back.command,command],['disponible',command]);
      if(question)this.pending={stage:'attribution-return',command,question,
        predictions:back.hits.map(({index,h})=>({index,origin:h.dest,to:h.centre,expected:h.carried}))};
    }else{
      const choices=contrasts(a,b,menu);
      if(!choices.length)return;
      const {command,predictions}=choices[0];
      const question=expectationFor('C13',b.o.observation_ref,
        ['prévoit','attributed',command,predictions[0].to.join()],
        ['prévoit','alternative',command,predictions[1].to.join()],['disponible',command]);
      if(question)this.pending={stage:'attribution-contrast',command,question,choices};
    }
    return this.pending;
  }
  review(b,command,next,credit){
    if(this.audit)return this.verifyAttribution(b,command,next,credit);
    const result=super.review(b,command,next,credit);
    const record=result.learned;
    if(!record)return result;
    const origin=result.actor??result.centre;
    const check=inspectReturn(this.path,origin,record,this.search.budget);
    const rivals=check.rivals?.length??0;
    const rating=this.memory.assess({...record,state:check.state,rivals});
    result.reliability={check,rating};
    if(check.state==='isolated'&&rating.eligible)return result;
    // The displacement remains observed. Withdraw only the inference of
    // control and any application awaiting that inference.
    this.representation=undefined;
    this.repair=undefined;
    this.stage='end';
    if(check.state==='competing'&&this.probe&&rivals===1){
      const out=this.path[0];
      this.audit={record,bodies:[check.body,...check.rivals],exposed:out.after,
        source:next.o.frame_hash,tried:[out.command,inverse(out.command)],spent:0};
    }
    return {status:'attribution-suspended',local:result,learned:record,reliability:result.reliability,
      withdraw:origin,continueSearch:!!this.audit};
  }
  verifyAttribution(b,command,next,credit){
    const a=this.audit,offer=this.pending;
    this.pending=undefined;
    this.audit=undefined;
    if(!offer||command!==offer.command||credit||b.o.frame_hash!==a.source||
       !next.o?.frame_hash||next.rows?.length!==b.rows.length||b.rows.some((r,i)=>r.length!==next.rows[i]?.length))
      return {status:'interrupted'};
    a.spent++;
    const from=a.source,to=next.o.frame_hash;
    a.source=to;
    if(!a.out){
      const hits=a.bodies.flatMap((model,index)=>{
        const h=transition(b.rows,next.rows,model.centre,model.d,command);
        return h&&h.support>=3&&same(h.carried,model.carried)?[{index,h}]:[];
      });
      a.tried.push(command);
      if(!hits.length){
        const changes=residual(b.rows,next.rows,command).changes;
        const stable=a.bodies.every(h=>congruent(h.carried,sample(next.rows,h.centre,h.d,command)))&&
          changes.every(t=>a.bodies.some(h=>inside({centre:t.p,d:1},h)));
        if(stable&&a.spent+2<=this.search.budget.experiments)this.audit=a;
        return {status:'attribution-open',hits,stable,changes:changes.length,continueSearch:!!this.audit};
      }
      a.out={from,to,command,before:b.rows,after:next.rows,hits};
      this.audit=a;
      return {status:'attribution-testing',hits,continueSearch:true};
    }
    const out=a.out;
    const checks=out.hits.map(({index,h})=>({index,...returned(h,next.rows)}));
    const verified=checks.filter(t=>t.hit);
    if(verified.length!==1||out.hits.length!==1){
      if(verified.length===a.bodies.length&&a.spent+2<=this.search.budget.experiments)this.audit={...a,out:null};
      return {status:'attribution-open',checks,continueSearch:!!this.audit};
    }
    const index=verified[0].index,winner=a.bodies[index],witness=[out.from,out.to,to];
    const rival=visibility(a.bodies[1-index],out.command,out.before,out.after);
    if(this.requireVisible&&!rival.observed)
      return {status:'attribution-open',reason:'unobserved-rival',checks,rival};
    const path=[out,{command,from,to,before:b.rows,after:next.rows}];
    const revised={status:'role-revised',centre:winner.centre,displaced:move(winner,out.command)};
    const proof=this.memory.learn(path,revised);
    if(!proof||pattern(winner.carried)!==proof.layout)return {status:'attribution-open',checks};
    const rating=this.memory.assess({...a.record,state:index?'replaced':'retained',witness,rivals:1});
    const confirmation=this.memory.assess({...proof,state:'confirmed',witness:this.link?a.record.refs:witness,rivals:1});
    if(rating.role==='conflict'||!confirmation.eligible)return {status:'attribution-open',checks,rating,confirmation};
    this.representation={centre:winner.centre,scope:'unique reversible response on second axis'};
    return {...this.representation,status:index?'attribution-revised':'attribution-retained',
      previous:a.bodies[0].centre,checks,proof,rating,confirmation,...(this.requireVisible?{rival}:{})};
  }
}
