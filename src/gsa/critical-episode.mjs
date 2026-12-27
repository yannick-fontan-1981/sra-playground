import {TemporalEpisode} from './temporal-episode.mjs';
import {extended} from './reflective-episode.mjs';
import {recoverMotion,inverse} from './identity-inquiry.mjs';
import {at,key,unit} from './factors/scene.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';

const same=(a,b)=>key(a)===key(b);
const to=(body,command)=>at(body.centre,unit[Number(command.at(-1))],body.d);
const signature=t=>key(t.centre)+'/'+t.d;

// Keep an independent body hypothesis even when the reversible
// colour mask was unique. It might be a passenger.
export function alternatives(incident,restored,readers){
  const {before,exposed,command}=incident;
  const forward=recoverMotion(before,exposed,command,readers);
  const back=recoverMotion(exposed,restored,inverse(command),readers);
  return forward.filter(m=>back.some(t=>same(m.centre,t.dest)&&same(m.dest,t.centre)));
}
export class CriticalEpisode extends TemporalEpisode {
  constructor(){super(extended);}
  suggest(b,menu,prior){
    if(this.verify){
      const v=this.verify;
      if(this.pending||b.left<1||this.extra>=this.search.budget.experiments||
        !menu.includes(v.command)||v.source!==b.o.frame_hash)return;
      const question=expectationFor('C17',b.o.observation_ref,
        ['transition',v.before,v.source,v.outward],['opposé',v.outward,v.command],['disponible',v.command]);
      if(!question)return;
      this.pending={stage:'verify-role',question,command:v.command,prediction:v.candidate.centre};
      return this.pending;
    }
    const offer=super.suggest(b,menu,prior);
    if(offer?.stage==='cross-axis'){
      const rivals=alternatives(this.incident,b.rows,this.policy.readers)
        .filter(m=>!same(m.centre,offer.origin));
      if(rivals.length){
        offer.rivals=rivals.map(m=>({centre:m.centre,d:m.d,prediction:to(m,offer.command)}));
        offer.controlTest=expectationFor('C13',b.o.observation_ref,
          ['prévoit','reversible-fragment',offer.command,key(offer.prediction)],
          ['prévoit','tracked-body',offer.command,key(offer.rivals[0].prediction)],['disponible',offer.command]);
      }
    }
    return offer;
  }
  review(b,command,next,credit){
    const offer=this.pending;
    if(this.verify){
      const v=this.verify;
      this.verify=undefined;
      this.pending=undefined;
      this.extra++;
      if(!offer||command!==offer.command||credit||b.o.frame_hash!==v.source||
         next.rows?.length!==b.rows.length||b.rows.some((r,i)=>r.length!==next.rows[i]?.length))
        return {status:'interrupted'};
      const back=recoverMotion(b.rows,next.rows,command,this.policy.readers);
      const matches=back.filter(t=>same(t.dest,v.candidate.centre)&&same(t.centre,v.candidate.prediction));
      if(matches.length!==1)return {status:'role-open',back};
      const revision={previous:v.previous,current:v.candidate.centre,scope:'two-axis response',
        support:v.support,returnWitness:matches[0]};
      this.representation=revision;
      return {status:'role-revised',revision,centre:revision.current};
    }
    const result=super.review(b,command,next,credit);
    if(result.status==='marker-miss'){
      this.representation=undefined;
      return {...result,withdraw:'fixed origin for the next command',goal:'test a moving reference frame'};
    }
    if(!offer?.controlTest||result.status!=='unverified')return result;
    const motions=recoverMotion(b.rows,next.rows,command,this.policy.readers);
    const supported=offer.rivals.filter(c=>motions.some(m=>signature(m)===signature(c)&&same(m.dest,c.prediction)));
    if(supported.length!==1||motions.some(m=>same(m.centre,offer.origin)))return result;
    this.representation=undefined;
    this.verify={candidate:supported[0],previous:offer.origin,source:next.o.frame_hash,
      before:b.o.frame_hash,command:inverse(command),outward:command,support:motions};
    return {...result,status:'role-suspended',withdraw:offer.origin,rival:supported[0],
      continueSearch:true};
  }
}
