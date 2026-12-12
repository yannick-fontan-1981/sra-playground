// CR03 separates the goal of a plan from the operation that the player will actually see.
// All decisions below depend on available offers, choices, and past returns only.
import assert from 'node:assert/strict';
import {review,repeat,reuse,fields} from './common.mjs';
import {publicActionLabels as label} from '../../../../src/sic/public-command-label.ts';
import {digest,isolated} from './ss11-native.mjs';

const loc=cell=>'row '+(cell[1]+1)+', column '+(cell[0]+1);
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const revisions=ref=>ref.slice(ref.indexOf(':revision:')+10);
function route(offer,startFrame){
  const last=offer.steps.at(-1);
  if(!last?.contact||last.contact!==offer.target)return null;
  const terminal=last.action?.action_ref??null;
  return {key:digest([startFrame,last.actor,offer.target,last.tile,last.from,
    offer.steps.slice(0,-1).map(s=>[s.from,s.to,s.action])]),
    terminal,test:terminal&&offer.test?digest(offer.test):null};
}

// The final frame of a PAST approach supplies the comparable stance. Do not inspect
// the future return of the current plan. A physically equivalent earlier trial can have another purpose.
export function compare(offer,startFrame,history){
  const candidate=route(offer,startFrame);
  if(!candidate)return null;
  const previous=history.filter(r=>r.completed?.key===candidate.key);
  const sameStance=previous.length>0&&previous.every(p=>p.startFrame===previous[0].startFrame);
  const physical=sameStance ? history.filter(r=>r.startFrame===previous[0].startFrame
    &&r.command===candidate.terminal&&r.facts.actor===offer.ink) : [];
  const known=physical.filter(r=>r.effect.matched&&same(r.effect.from,r.facts.from)&&same(r.effect.to,r.facts.to)&&r.facts.to?.join(',')===offer.target&&r.facts.kind!==offer.kind);
  const repeated=previous.length>0;
  const local=repeat({repeated,terminal:candidate.test,tried:previous.map(r=>r.completed.test),gain:null,comparable:sameStance});
  const exposure=repeat({repeated,terminal:candidate.terminal?digest(candidate.terminal):null,tried:physical.map(r=>digest(r.command)),gain:null,comparable:sameStance});
  return {candidate,previous,physical,known,local,exposure};
}

export function assess(p,e){
  const terminal=!!p.offer.steps[p.index]?.contact;
  const [scope,stamp]=p.before.split(':revision:');
  const next=Number(stamp?.split(':')[0])+1;
  const shared=e.after===scope+':revision:'+next+':frame:'+e.endFrame.slice(0,16)&&p.facts.command===p.command
    &&p.facts.actor===p.offer.steps[p.index]?.actor&&p.before!==e.after;
  const identified=p.facts.actor!=null&&(!terminal||same(e.from,p.facts.from)&&!!e.to);
  const contactBound=terminal&&p.facts.contact?.at.join(',')===p.offer.steps[p.index].contact
    &&same(p.facts.contact.stance,p.facts.from);
  return review({premises:{bound:shared,identified,visible:typeof e.pixels==='number',contactBound},
    claims:[{id:'immediate',needs:['bound','identified','visible'],tested:true,witness:e.matched},
      {id:'testPerformed',needs:terminal?['bound','identified','contactBound']:['bound'],tested:terminal,witness:!!e.after},
      {id:'entry',needs:terminal?['bound','identified','contactBound']:['bound'],tested:terminal,
        witness:terminal?same(e.to,p.facts.contact?.at):null},
      {id:'goal',needs:['bound'],tested:e.credit,witness:e.credit}],
    goal:'goal',boundary:p.index===p.released.length-1||e.matched!==true,
    handled:e.matched===true&&shared&&identified&&(!terminal||contactBound)});
}

function questionBefore(c,p){
  if(!c?.local.trigger)return null;
  const command=label[c.candidate.terminal],past=c.previous.map(r=>label[r.command]+' at A'+r.n).join(' and ');
  const where=loc(p.facts.contact.stance);
  const question='I have taken this route before. What would I try from '+where+'?';
  if(c.exposure.verdict==='unknown'&&c.known.length)return {question,
    answer:'The plan ends with '+command+'. I tried '+past+' as a contact test. At A'+c.known[0].n+', '+command+' already took this piece onto the mark from the same view.',
    revision:'Check whether testing contact here would reveal anything beyond that earlier entry.'};
  if(c.exposure.verdict==='new')return {question,
    answer:'I tried '+past+'. The plan now ends with '+command+', a command I have not tried from that view.',
    revision:'Keep the approach. Wait for the final command before judging the test.'};
  return {question,answer:'The route repeats. I cannot establish a new effect from this plan alone.'};
}

function questionAfter(p,e,a,history){
  if(!a.trigger)return null;
  if(a.trigger==='premise'||a.trigger==='uncertain')return {
    question:'Can I bind this return to the intended test?',answer:'There is insufficient evidence to decide.',
    revision:'Check the binding before drawing a conclusion.'};
  if(e.pixels!==0)return {question:'What did the failed check rule out?',
    answer:'The board changed, but the expected effect was not confirmed.'};
  const cmd=label[p.command];
  if(p.facts.to)return {question:'Did this stop disprove the entire route?',
    answer:cmd+' left the piece at '+loc(p.facts.from)+'. It did not reach '+loc(p.facts.to)+'. The remaining steps have not been tested in this plan.',
    revision:'Reconsider this step and leave the destination open.'};
  const prior=history.findLast(r=>r.startFrame===p.startFrame&&r.facts.actor===p.facts.actor&&r.effect.matched
    &&r.command!==p.command&&same(r.effect.to,p.facts.contact?.at)&&same(r.effect.from,p.facts.from));
  return {question:'Does staying here rule out reaching the mark?',
    answer:cmd+' left the piece at '+loc(p.facts.from)+'.'+(prior?' At A'+prior.n+', '+label[prior.command]+' took the piece onto the mark from this same view.':' Only this command was tested now.'),
    revision:'Keep the result specific to this command and position. Leave access to the mark open.'};
}

// CR11. The original offer, selected piece and the validated observation must agree.
// This is used to continue an offer, even when the same route can be recomputed.
export function selectionLink(prev,p){
  if(!prev?.effect.selection||!p.facts.continuesSelection)return 'none';
  const id=ref=>ref.split(':epoch:')[0], scope=ref=>ref.split(':revision:')[0];
  const fact={session:id(prev.before),scope:scope(prev.before),subject:String(prev.facts.select),
    property:'selection',version:digest(prev.offer.test),before:prev.before,after:prev.effect.after,order:prev.n,
    verdict:prev.effect.matched?'confirmed':'unknown'};
  const reads=p.facts.knownSelection===p.before&&same(prev.offer.steps.slice(1).map(s=>s.action.action_ref),p.released)
    ?[{session:id(p.before),scope:scope(p.before),subject:String(p.facts.actor),property:'selection',
       version:digest(p.offer.test),before:prev.before,after:p.facts.knownSelection}]:[];
  return reuse(fact,{session:id(p.before),scope:scope(p.before),order:p.n,citations:p.evidence,reads});
}

export function voice(){
  const history=[];
  let current;
  return {history,
    prepare(p){
      assert.ok(!current);
      const c=!p.index&&p.facts.select===undefined&&p.facts.contact?compare(p.offer,p.startFrame,history):null;
      const dialogue=questionBefore(c,p);
      const prev=history.at(-1);
      if(selectionLink(prev,p)==='used')prev.usedAt=p.n;
      const forecast=c&&{at:p.n,terminal:label[c.candidate.terminal],stance:p.facts.contact.stance,target:p.facts.contact.at,
        testedAsContact:c.previous.map(r=>r.n),samePhysicalInput:c.physical.map(r=>r.n),
        underPlan:c.local.verdict,physicalNovelty:c.exposure.verdict};
      current={...p,forecast,dialogue,phase:dialogue?'before':null};
    },
    acquire(effect){
      const p=current,proposal=assess(p,effect);
      if(!p.dialogue){
        p.dialogue=questionAfter(p,effect,proposal,history);
        if(p.dialogue)p.phase='after';
      }
      const first=history[p.n-p.index-1]??p;
      const completed=p.index===p.offer.steps.length-1&&p.offer.steps[p.index]?.contact&&
        first.binding===p.binding&&first.offer.test===p.offer.test&&p.command===p.offer.steps[p.index].action.action_ref
        ?route(first.offer,first.startFrame):null;
      history.push({...p,proposal,effect,completed});
      current=null;
    },
    render(triplets){
      return history.map(p=>({n:p.n,before:revisions(p.before),after:revisions(p.effect.after),
        cited:p.evidence.map(revisions),...p.forecast?{forecast:p.forecast}:{},
        from:p.effect.from,to:p.effect.to,verdicts:p.proposal.verdicts,phase:p.phase,revision:p.dialogue?.revision?'proposed':null,
        fields:fields({...triplets[p.n-1],...p.dialogue,usedAt:p.usedAt?
          'A'+p.usedAt+' used the confirmed selection to resume the planned test.':null})}));
    }};
}

// Single, reversible laboratory intervention. This stronger hypothesis is unsafe
// in general. It treats entry under a different purpose as sufficient evidence.
// Only modify a disposable owner's memory BEFORE native arbitration and all its guards.
export function experiment(observer,mask=false){
  const events=[];
  return {events,async intervene(copy){
    if(events.length)return;
    const p=await isolated(copy);
    if(!p?.offer?.steps.at(-1).contact)return;
    const f=digest(copy.rows);
    const c=compare(p.offer,f,observer.history);
    if(c?.local.verdict!=='new'||c.exposure.verdict!=='unknown'||c.known.length!==1||c.physical.length!==1)return;
    const prior=c.known[0], filtered=mask?observer.history.filter(r=>r!==prior):observer.history;
    const afterMask=compare(p.offer,f,filtered);
    const apply=afterMask.known.length===1&&afterMask.exposure.verdict==='unknown';
    events.push({at:observer.history.length+1,source:prior.n,terminal:label[c.candidate.terminal],
      evidence:revisions(prior.effect.after),masked:mask,applied:apply});
    if(apply){
      const h=structuredClone(copy.h);
      h.guarded.push(p.offer.test);
      return h;
    }
  }};
}
