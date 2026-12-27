import {expectationFor} from '../sic/expected-coherences.ts';
import {examine} from './grid-inquiry.mjs';
import {diagnoseIdentity,contrastBook,inferIdentity,inverse,recoverMotion} from './identity-inquiry.mjs';
import {at,unit,key} from './factors/scene.mjs';

export const liveBook={...contrastBook,rules:[...contrastBook.rules,
  {id:'unchanged-image',when:['identical'],then:'stationary'},
  {id:'verified-return',when:['restored','carried-back'],then:'replicated'},
  {id:'recover-without-grid',when:['unlocated','mobile','replicated'],then:'rebind'},
  {id:'test-new-frame',when:['unlocated','mobile'],then:'test-reversal'}]};
export const recoveryBook={...liveBook,readers:['arrival','composite']};
export const localBook={...recoveryBook,rules:[...recoveryBook.rules,
  {id:'return-of-entity',when:['unique-inverse','matched-body'],then:'replicated'},
  {id:'retain-support',when:['rebind','unchanged-surroundings'],then:'reuse-support'}]};
const equal=(a,b)=>a.length===b.length&&a.every((r,y)=>r.length===b[y].length&&r.every((v,x)=>v===b[y][x]));
const directional=c=>/^ACTION[1-4]$/.test(c);
const goal=(m,c)=>at(m.centre,unit[Number(c.at(-1))],m.d);

// Learn a possible support from what the departing actor uncovered.
// No target effects are available at ranking time.
function support(open,exposed,m,command){
  const [u,v]=goal(m,command),[x,y]=m.centre,h=(m.d-1)/2;
  let match=0;
  for(let j=-h;j<=h;j++)for(let i=-h;i<=h;i++){
    const value=open[v+j]?.[u+i];
    if(value===undefined)return null;
    if(value===exposed[y+j][x+i])match++;
  }
  return {command,match,total:m.d*m.d,target:[u,v]};
}

// Bounded, uninterrupted episode. Any override, boundary or discontinuity
// invalidates the pending intervention, even if a later screen looks familiar.
export class IdentityEpisode {
  constructor(policy=liveBook){this.policy=policy;}
  stage='start';
  trials=[];
  turns=[];
  suggest(b,available,prior){
    const menu=available.filter(directional);
    if(this.expected && !equal(b.rows,this.expected))this.stage='end';
    if(this.stage==='end'||!menu.length||b.left<1||this.pending)return;
    const first=this.stage==='start';
    let offer;
    if(first||this.stage==='vary'){
      if(first){
        if(!menu.includes(prior))return;
        this.open=b.rows;
        this.plan=examine(b.rows,menu);
      }
      const fresh=menu.filter(c=>![...this.trials,...this.turns].some(t=>t.command===c));
      // At equal visible support prefer a new axis. A reversal can
      // translate the object which was in contact during the failed push.
      const previous=this.trials.at(-1)?.command??this.turns.at(-1)?.command;
      const score=c=>2*Number(c.predictions.ground==='step')-
        Number(!!previous && c.command===inverse(previous));
      const option=this.plan.candidates.filter(c=>fresh.includes(c.command))
        .sort((a,b)=>score(b)-score(a))[0];
      const cmd=first?prior:option?.command??fresh[0];
      if(!cmd)return;
      const q=first?undefined:expectationFor('C13',b.o.observation_ref,
        ['prévoit','direction-dependent',cmd,'motion'],['prévoit','stationary',cmd,'still'],['disponible',cmd]);
      if(!first&&!q)return;
      offer={stage:this.stage,command:cmd,question:q};
    }else if(this.stage==='reverse'){
      const back=inverse(this.motion.command);
      if(!menu.includes(back))return;
      const q=expectationFor('C17',b.o.observation_ref,
        ['transition',this.source,b.o.frame_hash,this.motion.command],
        ['opposé',this.motion.command,back],['disponible',back]);
      if(!q)return;
      offer={stage:this.stage,command:q.probe[1],question:q,prediction:this.motion.centre};
    }else if(this.stage==='transfer'){
      const options=menu.filter(c=>!this.trials.some(t=>t.command===c))
        .map(c=>support(this.open,this.exposed,this.motion,c)).filter(Boolean).sort((a,b)=>b.match-a.match);
      if(!options.length)return;
      offer={stage:this.stage,command:options[0].command,prediction:options[0].target,
        actor:this.motion.centre,options};
    }
    this.pending=offer;
    return offer;
  }
  review(b,command,next,credit){
    const offer=this.pending;
    this.pending=undefined;
    this.stage='end';
    if(!offer||command!==offer.command||credit||!next.rows?.length||
       next.rows.length!==b.rows.length||b.rows.some((r,i)=>r.length!==next.rows[i].length))
      return {status:'interrupted'};
    this.expected=next.rows;
    if(offer.stage==='transfer'){
      const witness=recoverMotion(b.rows,next.rows,command,this.policy.readers).find(t=>
        key(t.centre)===key(offer.actor)&&key(t.dest)===key(offer.prediction));
      const unchanged=equal(b.rows,next.rows);
      return {status:witness?'prediction-supported':unchanged?'blocked':'unverified',witness,
        ...(unchanged?{blocked:[command],actor:offer.actor,withdraw:'support implies passage',
          goal:'vary the destination or the contact'}:{})};
    }
    if(offer.stage==='reverse'){
      const restored=equal(this.open,next.rows);
      // Under occlusion the outbound component can be incomplete on the way back.
      // Check the original mask against both images in the original orientation.
      const carried=recoverMotion(next.rows,b.rows,this.motion.command,this.policy.readers).some(t=>
        key(t.centre)===key(this.motion.centre)&&key(t.dest)===key(this.motion.dest));
      const facts=[...this.facts];
      if(restored)facts.push(['restored',next.o.observation_ref]);
      if(carried)facts.push(['carried-back',next.o.observation_ref]);
      // A reverse displacement may restore the binding but change a
      // neighbour. Never transfer the uncovered support in that case.
      const local=this.policy.rules.some(r=>r.when.includes('unique-inverse'));
      let inverseWitness;
      if(local&&!restored){
        const motion=this.motion;
        const returns=recoverMotion(b.rows,next.rows,command,this.policy.readers);
        const t=returns.length===1?returns[0]:null;
        if(t&&t.d===motion.d&&key(t.centre)===key(motion.dest)&&key(t.dest)===key(motion.centre)){
          inverseWitness=t;
          const ref=next.o.observation_ref;
          facts.push(['unique-inverse',ref]);
          const [u,v]=motion.centre,h=(motion.d-1)/2;
          const palette=rows=>rows.slice(v-h,v+h+1).flatMap(row=>row.slice(u-h,u+h+1)).sort().join(',');
          if(t.area===motion.area&&t.mark===motion.mark&&t.color===motion.color&&
            palette(this.open)===palette(next.rows))facts.push(['matched-body',ref]);
          if(this.open.every((row,y)=>row.every((p,x)=>p===next.rows[y][x]||
            (Math.abs(x-u)<=h&&Math.abs(y-v)<=h))))facts.push(['unchanged-surroundings',ref]);
        }
      }
      const g=inferIdentity(this.source,facts,this.policy.rules);
      const accepted=g.holds('rebind')&&((restored&&carried)||!!inverseWitness);
      if(accepted&&((restored&&carried)||g.holds('reuse-support')))this.stage='transfer';
      return {status:accepted?'rebound':'suspended',restored,carried,
        ...(local?{inverseWitness,reuseSupport:this.stage==='transfer'}:{}),facts,...g.report(),
        actor:accepted?this.motion.centre:null,blocked:accepted&&g.holds('blocked')?this.stops:[],
        journal:g.memory.checkpoint()};
    }
    this.trials.push({command,after:next.rows});
    const result=diagnoseIdentity(this.open,this.plan,this.trials,this.policy);
    const last=result.readings.at(-1);
    // Turning can change pixels inside a marker without changing its
    // centre. Do not pool these screens as independent reset trials.
    if(this.turns.length && result.actor && this.turns.every(t=>key(t.centre)===key(result.actor.centre)&&t.d===result.actor.d)){
      result.facts.push(['stationary',this.turns.map(t=>t.ref).join('+')]);
      const check=inferIdentity(b.o.frame_hash,result.facts,this.policy.rules);
      Object.assign(result,check.report(),{turns:this.turns});
      if(check.holds('blocked'))result.blocked.push(...this.turns.map(t=>t.command));
    }
    const facts=[...result.facts];
    if(equal(b.rows,next.rows))facts.push(['identical',next.o.observation_ref]);
    if(!this.plan.anchor)facts.push(['unlocated',b.o.observation_ref]);
    const g=inferIdentity(b.o.frame_hash,facts,this.policy.rules);
    if(g.holds('test-reversal')&&last.motions.length===1&&!result.conflict){
      this.motion={...last.motions[0],command};
      this.exposed=next.rows;
      this.source=b.o.frame_hash;
      this.facts=facts;
      this.stops=result.blocked;
      this.stage='reverse';
    }else if(this.trials.length+this.turns.length<4){
      if(equal(this.open,next.rows)&&g.holds('vary-direction'))this.stage='vary';
      else if(g.holds('vary-direction')&&last.state==='stay'&&!last.motions.length){
        const {centre,d}=this.plan.anchor;
        const [u,v]=centre,h=Math.floor(d/2);
        const local=b.rows.every((r,y)=>r.every((p,x)=>p===next.rows[y][x]||
          (Math.abs(x-u)<=h&&Math.abs(y-v)<=h)));
        const updated=local&&examine(next.rows,this.plan.candidates.map(c=>c.command));
        if(updated?.anchor?.d===d&&key(updated.anchor.centre)===key(centre)){
          this.turns.push(...this.trials.map(t=>({command:t.command,centre,d,ref:b.o.observation_ref+'/'+t.command})));
          this.trials=[];
          this.open=next.rows;
          this.plan=updated;
          this.stage='vary';
        }
      }
    }
    return {status:this.stage,diagnosis:result,reasoning:g.report()};
  }
}
