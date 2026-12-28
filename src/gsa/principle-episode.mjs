import {ConditionalEpisode,ConditionalMemory} from './conditional-episode.mjs';
import {CriterionLab} from './criterion-lab.mjs';
import {PrincipleLab} from './principle-lab.mjs';
import {pattern,sample} from './method-memory.mjs';
import {inverse} from './identity-inquiry.mjs';

export class PrincipleMemory extends ConditionalMemory {
  constructor(snapshot,lab){
    super(snapshot?.version===4?snapshot.methods:snapshot);
    this.lab=lab??new PrincipleLab(snapshot?.version===4?snapshot.principles:undefined);
  }
  checkpoint(){return {version:4,methods:super.checkpoint(),principles:this.lab.checkpoint()};}
}

export class CriterionMemory extends PrincipleMemory {
  constructor(snapshot){
    if(snapshot?.version!==5)throw Error('expected version 5 criterion checkpoint');
    super(snapshot.methods,new CriterionLab(snapshot.criteria));
  }
  checkpoint(){
    const {methods,principles:criteria}=super.checkpoint();
    return {version:5,methods,criteria};
  }
}

// Everything in this description is known before the return is attempted.
function describe(t,patch){
  const {h}=t;
  return {
    uniform:new Set(patch).size===1,
    centreUnique:!patch.slice(1).includes(patch[0]),
    bilateral:patch[1]===patch[2]&&patch[3]===patch[4],
    matchesBody:pattern(patch)===h.layout,
    samePalette:patch.some(v=>h.carried.includes(v)),
    complete:h.support===5,
    directional:h.carried[1]!==h.carried[2],
    multiple:t.gap==='multiple-sources',
    alternative:!!t.adapted,
    previousMiss:t.condition.refs.length>0
  };
}

export class PrincipleEpisode extends ConditionalEpisode {
  constructor(memory=new PrincipleMemory()){super(memory);}
  suggest(b,menu,prior){
    const offer=super.suggest(b,menu,prior);
    if(!offer)return;
    if(this.tracking){
      offer.principle=this.tracking.ticket;
      return offer;
    }
    const t=offer.transfer;
    // Preserve mandatory reversals and verification of an existing role.
    // Compare strategies only where both complete experiments are possible.
    if(!t||t.previous||!['method-return','separate'].includes(offer.stage)||b.left<2||
       this.extra+2>this.search.budget.experiments||!menu.some(c=>/^ACTION[1-4]$/.test(c)&&
       c!==t.h.command&&c!==inverse(t.h.command)&&menu.includes(inverse(c))))return offer;
    const patch=sample(b.rows,t.h.centre,t.h.d,offer.command);
    const {lab}=this.memory,facts=describe(t,patch);
    const ticket=lab.inspect?lab.inspect(b.o.frame_hash,facts,{h:t.h,rows:b.rows,before:this.path.at(-1)?.before,
      side:menu.find(c=>/^ACTION[1-4]$/.test(c)&&c!==t.h.command&&c!==inverse(t.h.command)&&menu.includes(inverse(c)))}):
      lab.decide(b.o.frame_hash,facts);
    if(ticket.strategy==='follow'&&menu.includes(t.h.command)&&menu.includes(inverse(t.h.command)))
      return this.follow(b,t.h,ticket,offer);
    this.tracking={ticket,refs:[],attempts:[],expected:b.o.frame_hash};
    if(!ticket.experiment){
      offer.principle=ticket;
      return offer;
    }
    // Move the previously successful recovery ahead of the suspect step.
    // The ordinary C13 and C17 checks remain in force.
    this.local={source:b.o.frame_hash,h:t.h,patch};
    this.pending=undefined;
    const alternative=super.suggest(b,menu,prior);
    if(!alternative||alternative.stage!==ticket.plan[0]){
      this.local=undefined;
      this.tracking=undefined;
      this.pending=offer;
      return offer;
    }
    this.test=undefined;
    this.repair=undefined;
    this.stage='end';
    alternative.principle=ticket;
    alternative.displaced={stage:offer.stage,command:offer.command,prediction:t.h.centre};
    return alternative;
  }
  review(b,command,next,credit){
    const session=this.tracking,offer=this.pending;
    const result=super.review(b,command,next,credit);
    if(!session)return result;
    this.tracking=undefined;
    const {ticket,refs,attempts}=session;
    if(!offer||offer.command!==command||credit||result.status==='interrupted'||
       b.o.frame_hash!==session.expected||!next.o?.frame_hash)return result;
    refs.push(next.o.frame_hash);
    attempts.push(offer.stage);
    if(this.local&&result.continueSearch){
      if(!ticket.experiment&&refs.length===1)session.retained=!!result.scope;
      session.expected=next.o.frame_hash;
      this.tracking=session;
      return result;
    }
    const success=result.status==='local-response-supported';
    const outcome=ticket.experiment?(success?'verified':'failed'):
      result.transfer?.hit?'restore':session.retained||result.scope?.patch?'retained':'unknown';
    const repair=!ticket.experiment&&success&&session.retained?attempts.slice(1):[];
    if(ticket.experiment&&success){
      result.scope='verified transverse response';
      this.representation.scope=result.scope;
    }
    const review=this.memory.lab.observe(ticket,{outcome,refs,repair});
    return {...result,principleReview:{attempts,outcome,review}};
  }
}
