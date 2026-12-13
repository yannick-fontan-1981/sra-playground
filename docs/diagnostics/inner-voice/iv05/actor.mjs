// Selection, return and consumption remain distinct. Nothing here chooses a
// command. Both proposals are produced by fresh copies of the native owner.
import assert from 'node:assert/strict';
import {voice,compare} from '../iv03/ss11-voice.mjs';
import {isolated,digest} from './ss11-native.mjs';
import {compareTest,revise,removeEach} from './control.mjs';
import {publicActionLabels as labels} from '../../../../src/sic/public-command-label.ts';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const terminal=o=>o.steps.at(-1);
const parts=ref=>ref.split(':revision:')[0].split(':epoch:');
const clean=ref=>ref.split(':revision:').at(-1);
const describe=o=>o.steps.map(s=>labels[s.action.action_ref]);
function selected(p) {
  const last=terminal(p.offer);
  const contact=!!last.contact;
  return {goal:p.offer.kind,parent:'official-completion',property:contact?'entry-and-visible-external-change':'immediate',
    terminal:last.action.action_ref,actor:last.actor,stance:last.from,target:last.contact,tile:last.tile,
    rivals:contact?[['enters','stays-out'],['outside-change','outside-unchanged']]:[['matches','misses']],
    cost:p.offer.steps.length,released:p.released.length,remaining:p.remaining,
    origin:clean(p.before),when:p.index,selection:p.facts.select!==undefined};
}
function assess(p,e) {
  const terminal=p.offer.steps[p.index],attempt=!!terminal?.contact;
  const [id,seq]=p.before.split(':revision:');
  const bound=e.after===id+':revision:'+(Number(seq.split(':')[0])+1)+':frame:'+e.endFrame.slice(0,16)
    && p.command===p.facts.command && p.command===terminal?.action.action_ref;
  const identified=!!e.from && !!e.to && same(e.from,p.facts.from) && terminal?.actor===p.facts.actor;
  const contact=attempt&&p.facts.contact?.at.join(',')===terminal.contact && same(p.facts.contact.stance,e.from);
  const shared=['bound','identified'],base=[...shared,'contact'];
  return {goal:'entry',premises:{bound,identified,contact:!!contact,visible:Array.isArray(e.otherChanges),
    check:typeof e.matched==='boolean',destination:!!e.to},
    claims:[{id:'immediate',needs:[...shared,'check'],tested:true,witness:e.matched},
      {id:'performed',needs:base,tested:attempt,witness:!!e.after},
      {id:'entry',needs:[...base,'destination'],tested:attempt,witness:same(e.to,p.facts.contact?.at)},
      {id:'external',needs:[...base,'visible'],tested:attempt,witness:!!e.otherChanges?.length}]};
}

// The reader knows a stance only from an earlier completed approach.
// The past command can have a different goal. Check the two predicates
// independently on its return before proposing a replacement.
function rationale(copy,p,c,prior,optionCount) {
  const last=terminal(p.offer),f=prior.facts,e=prior.effect;
  const [session,epoch]=parts(copy.o.observation_ref);
  const [s,k]=parts(prior.before);
  const test={session,epoch,subject:String(last.actor),view:c.previous[0].startFrame,
    command:last.action.action_ref,conditions:digest([last.from,last.contact,last.tile]),
    goal:p.offer.kind,cost:p.offer.steps.length,remaining:copy.remaining,purpose:'information',alternatives:optionCount};
  const past={session:s,epoch:k,subject:String(f.actor),view:prior.startFrame,command:prior.command,
    conditions:digest([e.from?.join(','),e.to?.join(','),prior.offer.steps[prior.index]?.tile]),
    goal:prior.offer.kind,source:e.after,verified:assess(prior,e).premises.bound&&assess(prior,e).premises.identified&&e.matched===true};
  const rows=[{...past,property:'entry',value:e.to?.join(',')===last.contact},
    {...past,property:'external',value:Array.isArray(e.otherChanges)?e.otherChanges.length>0:null}];
  const review=history=>rows.map(({property})=>compareTest({...test,property},history));
  const all=review(rows),cut=review([]),restored=review(structuredClone(rows));
  assert.deepEqual(all,restored);
  const eligible=verdicts=>verdicts.every(v=>v.decision==='avoid');
  const oneAtATime=rows.map((_,i)=>review(rows.filter((_,j)=>i!==j)));
  assert.ok(oneAtATime.every(v=>!eligible(v)));
  return {test,all,cut,restored,oneAtATime,eligible:eligible(all)&&rows[0].value===true&&rows[1].value===false};
}

export function monitor(mode) {
  const v=voice(),events=[],contracts=[],reviews=[],opportunities=[];
  let pending;
  function prepare(p) {
    pending=structuredClone(p);
    if(!p.index)contracts.push({at:p.n,...selected(p)});
    v.prepare(p);
  }
  function acquire(e) {
    const p=pending;
    v.acquire(e);
    if(p.offer.steps[p.index]?.contact||e.matched===false){
      const input=assess(p,e),result=revise(input);
      reviews.push({at:p.n,contract:input,review:result,ablations:removeEach(input),
        from:e.from,to:e.to,changes:e.otherChanges,command:p.command,goal:p.offer.kind});
    }
    pending=null;
  }
  async function intervene(copy) {
    if(events.length)return; // one isolated opportunity only
    const p=await isolated(structuredClone(copy)),o=p?.offer;
    if(!o?.test||!terminal(o)?.contact||o.testsAccessTo?.length||o.experiment||
      o.exchangeScope||o.contactContrast||o.steps.some(s=>s.select!==undefined))return;
    const history=v.history,frame=digest(copy.rows);
    const c=compare(o,frame,history);
    if(!c?.previous.length)return;
    const n=history.length+1, summary={at:n,command:labels[c.candidate.terminal],prior:c.physical.map(r=>r.n)};
    opportunities.push(summary);
    if(c.local.verdict!=='new'||c.known.length!==1||c.physical.length!==1)return;
    const prior=c.known[0];
    const changed=structuredClone(copy);
    changed.h.guarded.push(o.test);
    const other=await isolated(structuredClone(changed));
    if(!other?.offer?.test||other.offer.steps.length>o.steps.length)return;
    const alt=compare(other.offer,frame,history);
    if(!alt || alt.candidate.key!==c.candidate.key || alt.exposure.verdict!=='new')return;
    const r=rationale(copy,p,c,prior,2);
    if(!r.eligible)return;
    // Match the intervention site on the intact prefix. Give the same
    // authority to every active arm, including both individual withdrawals.
    // Only the comparisons that survive the assigned mask may enable it.
    const decision=mode==='withdraw'?r.cut:mode==='restore'?r.restored:
      mode==='withoutEntry'?r.oneAtATime[0]:mode==='withoutExternal'?r.oneAtATime[1]:r.all;
    const applied=mode!=='observe' && decision.length===2 &&
      decision.every(item=>item.decision==='avoid'&&item.sources.length===1&&item.sources[0]===prior.effect.after);
    const event={...summary,source:prior.n,oldGoal:prior.facts.kind,candidate:describe(o),
      replacement:describe(other.offer),rationale:r,applied,temporary:mode!=='persistent',
      decision};
    events.push(event);
    if(applied){
      assert.ok(event.decision.every(d=>d.decision==='avoid'));
      return {state:changed.h,temporary:event.temporary?o.test:null};
    }
  }
  return {history:v.history,prepare,acquire,events,opportunities,contracts,reviews,intervene,
    render(triplets){
      if(mode==='mute')return [];
      const rows=v.render(triplets);
      for(const e of events){
        const row=rows[e.at-1],origin=rows[e.source-1];
        const actual=describe(v.history[e.at-1].offer);
        assert.deepEqual(actual,e.applied?e.replacement:e.candidate);
        if(!e.applied && mode!=='observe')continue;
        const word=x=>({status:'orange',text:x});
        row.fields.question=word('What could '+e.candidate.at(-1)+' still tell me after the earlier entry?');
        row.fields.answer=word('At A'+e.source+' the piece entered the mark. No other square changed on the final board. I still cannot see what lies under the piece.');
        row.fields.revision=word(e.applied?'I set this option aside. The new plan tests '+actual.at(-1)+' after the same approach.':
          'Consider a different test after this approach. The current plan still ends with '+actual.at(-1)+'.');
        row.revision=e.applied?'applied':'proposed';
        if(e.applied)origin.fields.usedAt=word('A'+e.at+' used this entry and the unchanged surrounding board to compare two tests.');
      }
      return rows;
    }};
}
