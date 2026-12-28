import {PrincipleEpisode,PrincipleMemory} from './principle-episode.mjs';
import {ObservationLab} from './observation-lab.mjs';
import {sample,transition,congruent} from './method-memory.mjs';
import {inverse} from './identity-inquiry.mjs';
import {at,unit} from './factors/scene.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';

const same=(a,b)=>a.every((v,i)=>v===b[i]);

export class ObservationMemory extends PrincipleMemory {
  constructor(snapshot,options){
    if(snapshot?.version!==6)throw Error('expected version 6 observation memory');
    super(snapshot.methods,new ObservationLab(snapshot.observations,options));
  }
  checkpoint(){
    const {methods,principles:observations}=super.checkpoint();
    return {version:6,methods,observations};
  }
}

// A second transport must displace a distinct neighbour into the vacated
// site. The inverse must turn the leading pattern while leaving the other
// pattern there. Never accept immobility alone as evidence of control.
export class ObservationEpisode extends PrincipleEpisode {
  follow(b,h,ticket,offer){
    const command=h.command;
    const prediction=at(h.dest,unit[+command.at(-1)],h.d);
    const question=expectationFor('C13',b.o.observation_ref,
      ['prévoit','joint-transport',command,prediction.join()],
      ['prévoit','stationary',command,h.dest.join()],['disponible',command]);
    this.test=this.repair=undefined;
    this.stage='end';
    this.pair={h,ticket,expected:b.o.frame_hash,refs:[]};
    return this.pending={stage:'follow-contrast',command,question,prediction,principle:ticket,
      displaced:{stage:offer.stage,command:offer.command,prediction:h.centre}};
  }
  suggest(b,menu,prior){
    if(!this.pair)return super.suggest(b,menu,prior);
    const {h,ticket,expected,out}=this.pair;
    const command=inverse(h.command);
    if(this.pending||!out||!menu.includes(command)||b.o.frame_hash!==expected||b.left<1||
       this.extra>=this.search.budget.experiments)return;
    const question=expectationFor('C17',b.o.observation_ref,['transition',ticket.source,expected,h.command],
      ['opposé',h.command,command],['disponible',command]);
    return this.pending={stage:'follow-return',command,question,principle:ticket,prediction:out.dest};
  }
  review(b,command,next,credit){
    if(!this.pair)return super.review(b,command,next,credit);
    const session=this.pair,offer=this.pending;
    this.pair=this.pending=undefined;
    const {h,ticket,expected,out,refs}=session;
    if(!offer||offer.command!==command||credit||expected!==b.o.frame_hash||!next.o?.frame_hash||
       next.rows?.length!==b.rows.length||b.rows.some((r,i)=>r.length!==next.rows[i]?.length))
      return {status:'interrupted'};
    this.extra++;
    refs.push(next.o.frame_hash);
    let supported=false;
    if(!out){
      const front=transition(b.rows,next.rows,h.dest,h.d,command);
      const back=transition(b.rows,next.rows,h.centre,h.d,command);
      if(front?.support>=3&&back?.support>=3&&same(front.carried,h.carried)&&
        !congruent(front.carried,back.carried)&&!congruent(sample(next.rows,h.centre,h.d,command),back.carried)){
        this.pair={...session,expected:refs[0],out:front,back};
        return {status:'follow-testing',continueSearch:true,front,back};
      }
    }else{
      const face=sample(next.rows,out.dest,h.d,command);
      const prior=sample(b.rows,out.dest,h.d,command);
      const trailing=sample(next.rows,h.dest,h.d,h.command);
      supported=same(face,h.carried)&&!same(prior,face)&&same(trailing,session.back.carried)&&
        !congruent(trailing,h.carried)&&refs[0]!==refs[1];
    }
    const outcome=supported?'verified':'failed';
    const review=this.memory.lab.observe(ticket,{outcome,refs});
    if(supported)this.representation={origin:h.centre,centre:out.dest,scope:'joint transport and isolated turn'};
    return {status:supported?'follow-supported':'follow-unverified',...(supported?this.representation:{}),
      principleReview:{attempts:ticket.plan.slice(0,refs.length),outcome,review},refs};
  }
}
