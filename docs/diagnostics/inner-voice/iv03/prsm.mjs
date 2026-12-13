// A diagnostic adapter. Only the isolated experiment below can amend a session's
// single changedLink slot, after the ordinary record, never the command or guard.
import assert from 'node:assert/strict';
import {ask,assess} from '../revision.mjs';
import {review,repeat,reuse,fields} from './common.mjs';
import {fieldState, observeLinks, portSignature} from '../../../../src/sic/linked-displays.ts';

const key = p => [p.x,p.y].join(',');
function side(cells, id) {
  const a=cells.find(c=>key(c)===id), b=cells.find(c=>c!==a);
  assert.ok(a && b && cells.length===2);
  return a.y===b.y?(a.x<b.x?'left':'right'):(a.y<b.y?'upper':'lower');
}
const scope='initial tie in a session';
const ref=(session,role)=>({session,scope,subject:role.signature,property:'split',
  version:role.after,before:role.before,after:role.after});
const sameRole=(a,b)=>!!a && !!b && a.signature===b.signature && a.before===b.before && a.after===b.after;

// There are two independent predictions and two scopes for the second one.
// None of these verdicts attributes a symbol to an unread source.
export function effects({bound, scoped, identity, reading, split, empty, boundary, handled}) {
  const both=['bound','scoped','identity'];
  const witness=v=>v==='confirmed'?true:v==='contradicted'?false:null;
  return review({premises:{bound,scoped,identity},goal:'reading',boundary,handled,
    claims:[
      {id:'reading',needs:both,tested:true,witness:witness(reading)},
      {id:'split',needs:both,tested:split!=='not-tested',witness:witness(split)},
      {id:'initial',needs:both,tested:empty && split!=='not-tested',witness:witness(split)}
    ]});
}

export function observer(mode) {
  const history=[], rows=[], links=[];
  let pending=null, tracked=null;
  const apply=['initial','no-proof','no-link','no-identity','mute'].includes(mode);
  const voice=mode!=='mute';
  function prepare(p,first,session,twin) {
    assert.ok(!pending);
    const reason=structuredClone(p.steps[0].resolutionExplanation), q=reason.choice.facts;
    assert.deepEqual(q,p.coherenceForecast);
    assert.equal(q.control,key(p.actions[0].data));
    const m=p.layout, source=side(m.fields,q.source);
    const evidence=reason.primaryEvidence.filter(r=>mode!=='no-link'||r!==q.prior?.after);
    const turn=ask(q,history,p.binding.level_epoch,evidence);
    const pre={why:reason.why,check:reason.expected};
    const n=history.length+1;
    let comparison=null, link=null;
    if(turn?.question==='repeat'){
      const previous=history.at(-1);
      // The repeated option is always the previous control. Compare the current
      // source it would address with the facts that are actually still known.
      const candidate=q.alternatives.find(a=>a.control===previous.control);
      comparison=repeat({repeated:true,terminal:candidate?.source,tried:q.known.map(f=>f.source),
        gain:candidate?.gain===1,comparable:!!candidate});
      const keep=comparison.verdict==='progress';
      assert.equal(keep,turn.repeat);
      pre.question='Should I click the same reader again?';
      pre.answer=keep?'Yes. It now points to the unread '+source+' source.':
        'No. It would measure the same source again. The other reader points to the unread '+source+' source.';
    }
    if(turn?.recalled) {
      const origin=history[turn.from-1], role=turn.recalled;
      assert.ok(origin.n<n && sameRole(role,twin?.removed));
      const fact={...ref(origin.session,origin),order:origin.n,verdict:origin.separation};
      const choice={session,scope,order:n,citations:evidence,reads:[ref(session,q.prior)],
        budget:twin.budget,context:p.binding.frame_hash,alternatives:options(q),command:q.control};
      const grade=reuse(fact,choice,{...twin,removed:ref(session,twin.removed)});
      assert.ok(grade==='changed'||grade==='used');
      link={from:origin.n,to:n,grade,command:q.control,without:twin.command,budget:twin.budget,
        before:p.binding.observation_ref,evidence:role.after};
      links.push(link);
      pre.question='Why try this shape first when both readers point to one source?';
      pre.answer='At action '+origin.n+' it separated the connections. I still need a separate sign that the source gave a reading.';
    }
    const signature=q.kind==='measure'?portSignature(first,m,q.control):null;
    pending={pre:Object.freeze(pre),q,m,session,comparison,link,n,source,
      before:p.binding.observation_ref,epoch:p.binding.level_epoch,turn,signature,
      previous:tracked,scene:observeLinks(first,m),evidence};
    return pre;
  }

  function record({b,a,first,second,ordinary,existing,status,value,put}) {
    const {pre,q,m,session,comparison,link,n,source,before,epoch,turn,signature,previous,scene,evidence}=pending;
    assert.equal(before,b.observation_ref);
    const after=a.observation_ref, scoped=b.level_epoch===a.level_epoch && b.levels_completed===a.levels_completed;
    const separation=assess(scene,scoped?observeLinks(second,m):null);
    const unique=frame=>m.ports.filter(c=>portSignature(frame,m,key(c))===signature).length===1 &&
      portSignature(frame,m,q.control)===signature && !fieldState(frame,m).includes(-1);
    const identity=!!signature && signature===existing?.signature && mode!=='no-identity' &&
      unique(first) && unique(second);
    const bound=before!==after && !!before && !!after;
    const recalled=!!turn?.recalled && sameRole(existing,turn.recalled);
    const checking=!!previous && sameRole(existing,previous) && signature===previous.signature;
    let proposed=null, applied=false, decision=null, post=null;
    if(recalled || checking) {
      const split=mode==='no-proof'?'unknown':separation;
      const input={bound,scoped,identity,reading:status,split,empty:q.known.length===0,
        boundary:true,handled:status==='confirmed' && separation==='confirmed'};
      decision={input,...effects(input)};
      const v=decision.verdicts;
      // Reopen the failed measurement. Do not overwrite a new role.
      if(!ordinary.changedLink && v.reading==='contradicted') {
        if(recalled && v.initial==='confirmed'){
          proposed={signature,before,after};
          post={question:'Did the failed reading also rule out the switch?',
            answer:'The readers now point to different sources. The '+source+' source gave no verified reading.',
            revision:'Keep this shape as a possible switch when both readers point to one source and no reading is known.'};
        } else if(checking && v.initial==='not-tested' && ['not-tested','contradicted'].includes(v.split)){
          proposed=previous;
          post=v.split==='not-tested'?{
            question:'Did this click test the switch again?',
            answer:'The readers already pointed to different sources before the click.',
            revision:'Keep the earlier result until the readers point to the same source again.'}:{
            question:'Does this shape always separate the connections?',
            answer:'No. They stayed together. This time I already had a reading.',
            revision:'Drop the broader claim. Keep the initial tie-break only when no reading is known.'};
        }
      }
      if(!post && decision.trigger==='premise') post={
        question:'Can I attribute this result to the same reader?',
        answer:'The evidence does not establish that link. Leave the attribution open.'};
      if(!post && decision.trigger==='uncertain') post={
        question:'Can I verify the change in connections?',
        answer:'I lack an independent witness for the split.'};
      if(proposed && apply){ put(proposed); applied=true; }
      if(v.initial==='contradicted' && checking && sameRole(previous,ordinary.changedLink) && apply) {
        put(null);applied=true;
      }
    }
    tracked=applied?proposed:(sameRole(previous,ordinary.changedLink)?previous:null);
    const common={n,epoch,before,after,kind:q.kind,control:q.control,source:q.source,signature,status,value,separation,session};
    history.push(common);
    rows.push({n,before,after,source,status,separation,pre:voice?pre:{why:pre.why,check:pre.check},
      evidence,comparison,link,decision,post:voice?post:null,
      proposal:proposed?.after??null,applied,ordinaryRole:ordinary.changedLink?.after??null,
      retained:tracked?.after??null});
    pending=null;
  }
  return {prepare,record,links,rows};
}
export const options=q=>JSON.stringify(q.alternatives.map(x=>x.control).sort());

// Reuse only appears in a retrospective view once the consuming decision exists.
export function projection(rows,timeline,upto=rows.length) {
  return rows.slice(0,upto).map(r=>{
    const step=timeline[r.n-1], use=rows.slice(0,upto).find(x=>x.link?.from===r.n);
    assert.equal(step.rationale,r.pre.why);
    assert.equal(step.expected,r.pre.check);
    const usedAt=use?'A'+use.n+' · '+(use.link.grade==='changed'?'Removing the role changed the proposed reader.':
      'The proposal read this role. Removing it left the same choice.'):null;
    const text=fields({...r.pre,...r.post,observed:step.result,usedAt});
    const before=r.pre.question?fields(r.pre):null;
    return {...r,phase:r.post?'after':r.pre.question?'before':null,
      revision:r.post?.revision?(r.applied?'applied':'proposed'):null,
      fields:text,alsoBefore:r.post?before:null};
  });
}
