// The original request is captured at selection. It cannot be reconstructed from a later delivery.
import {createHash} from 'node:crypto';
import {review,reuse} from './common.mjs';
import {ordinaryPresentation} from '../../../../src/sic/decision-reading.ts';
import {currentTypedMarks,typedChildPresent,typedLocalChildMark,typedMaterialDigest as digest,
  typedMaterialRequests,rotatedTypedMarks} from '../../../../src/logos-engine/v6-typed-material-observation.ts';
import {pythonEqual as same} from '../../../../src/logos-engine/v6-operations.ts';

export const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const shape=([l,t,r,b])=>[r-l,b-t];
const patch=(rows,[l,t,r,b])=>rows.slice(t,b+1).map(row=>row.slice(l,r+1));
const owner=ref=>ref.split(':epoch:')[0];
const afterRef=(obs,after)=>owner(obs.observation_ref)+':epoch:'+after.level+':revision:'+(obs.revision+1)+':frame:'+hash(after.frame).slice(0,16);
const requests=(p,rows)=>typedMaterialRequests(rows,p.binding,p.local.filled.map(shape))
  .filter(req=>!p.local.filled.some(box=>same(box,req.bbox)));
const equalRequest=(a,b)=>!!a && !!b && a.id===b.id && same(a.bbox,b.bbox) && same(a.descriptor,b.descriptor);
export const matching=(p,rows,request)=>requests(p,rows).filter(r=>same(r.descriptor,request.descriptor));

function selection(x,after){
  const {proposal:p,before,obs}=x, {child,request,recalled}=p.choice;
  if(!child || !request || !recalled || !typedLocalChildMark(child,before.frame,after.frame)) return null;
  return {child:child.id,request,model:recalled,selected:x.n,ref:afterRef(obs,after),scope:p.needId};
}

// The consumer must read these marks from the selected child and match them to the same retained model.
export function consumer(x){
  const {proposal:p,decision,n,obs}=x, {child,recalled,request}=p.choice, c=decision.resolutionEvidence.choice;
  const pair=p.local.rotation?.evidence.slice(-2)??[], [before,after]=pair;
  const fact={session:owner(obs.observation_ref),scope:p.needId,subject:child.id,property:request.id,
    version:digest(c.facts.marks),before,after};
  const matches=p.strategy==='deliver_produced_piece' && p.local.selected?.id===child.id &&
    same(p.local.selected.marks,c.facts.marks) && same(c.facts.marks,child.marks) &&
    typedChildPresent(child,x.before.frame) && recalled?.core===fact.version && same(recalled.destination,request.descriptor) &&
    c.facts.strategy===p.strategy && c.capturedAt.observationRef===after && obs.observation_ref===after &&
    recalled.evidence.every(ref=>c.evidence.includes(ref) && x.knownEvidence.includes(ref));
  return {session:fact.session,scope:fact.scope,order:n,citations:c.evidence,reads:matches?[fact]:[]};
}

export function prepare(x,initial){
  const {proposal:p,decision,obs,before,action,n}=x, {child,request,recalled}=p.choice;
  const source=decision.resolutionEvidence, choice=source.choice, facts=choice.facts;
  const current=obs.observation_ref;
  const selection=p.local.selectionWitness;
  const identity=initial.child===child.id && p.local.selected?.id===child.id && selection?.pieceId===child.id &&
    selection.afterRef===initial.ref && same(facts.marks,child.marks) && typedChildPresent(child,before.frame);
  const cited=current===choice.capturedAt.observationRef && current===p.binding.observation_ref &&
    choice.evidence.includes(current) && facts.strategy===p.strategy && same(p.actions[0].data,action.data);
  const model=cited && facts.recalled && !!recalled && same(recalled,initial.model) &&
    same(initial.model.destination,initial.request.descriptor) &&
    recalled.evidence.every(ref=>choice.evidence.includes(ref) && x.knownEvidence.includes(ref));
  const original=p.needId===initial.scope && equalRequest(request,initial.request) &&
    requests(p,before.frame).filter(r=>equalRequest(r,initial.request)).length===1;
  const render=(field,clause,legacy)=>ordinaryPresentation({field,clause,legacy,choice,
    gameCode:before.gameCode,palette:before.palette,knownEvidence:new Set(x.knownEvidence)});
  const pre={why:render('reason',choice.clause,source.why),check:render('expectation',choice.expected,source.expected)};
  return {initial,x,n,identity,model,original,pre,turn:facts.strategy==='orient_produced_core',expected:facts.measuredTurn};
}

function arrival({child,request},filled,first,frames){
  const [l,t,r,b]=request.bbox, destination={...child,center:[(l+r)/2,(t+b)/2]};
  if(typedChildPresent(destination,first)) return null;
  const index=frames.findIndex(frame=>!typedChildPresent(child,frame) && typedChildPresent(destination,frame) &&
    filled.every(box=>same(patch(first,box),patch(frame,box))));
  return index===-1?null:index;
}

export function assess(input,after) {
  const {x,turn,expected,identity,model,original,initial,n}=input;
  const {proposal:p,before,obs}=x, {child}=p.choice;
  const marks=turn?currentTypedMarks(child,after.frame):child.marks;
  const candidates=turn?matching(p,after.frame,initial.request):[];
  const request=original && (!turn || candidates.filter(q=>equalRequest(q,initial.request)).length===1);
  const piece=identity && !!marks;
  const turns=turn && marks?[1,2,3].filter(i=>same(rotatedTypedMarks(child.marks,i),marks)):[];
  const aligned=marks && digest(marks)===initial.model.core;
  const rotated=turns.length===1 && (expected===null || expected===turns[0]);
  const arrivalFrame=turn?null:arrival(p.choice,p.local.filled,before.frame,after.frames);
  const premises={piece,model,request};
  const claims=[
    ...(turn?[{id:'turn',needs:['piece'],tested:true,witness:rotated}]:[]),
    {id:'fit',needs:['piece','model'],tested:true,witness:aligned},
    {id:'delivery',needs:['piece','model','request'],tested:!turn,witness:arrivalFrame!==null?true:null}];
  // A verified intermediate turn with marks still short of the goal calls for no interruption.
  const handled=turn && rotated && piece && model && request && !aligned;
  const result=review({premises,claims,goal:'delivery',boundary:true,handled});
  const ref=afterRef(obs,after);
  const fact=turn && result.verdicts.fit==='confirmed' && result.verdicts.turn==='confirmed' && request?
    {session:owner(ref),scope:initial.scope,subject:initial.child,property:initial.request.id,version:digest(marks),
      before:obs.observation_ref,after:ref,order:n,verdict:'confirmed'}:null;
  const summary={n,selected:initial.selected,request:initial.request.id,model:initial.model.core,
    source:obs.frame_hash,return:hash(after.frame).slice(0,16),candidates:turn?candidates.length:null,
    measured:turn?turns[0]??null:null,arrivalFrame,credit:after.levelsCompleted>before.levelsCompleted,
    verdicts:result.verdicts,trigger:result.trigger};
  return {summary,result,fact};
}

export function dialogue({result,summary}){
  if(result.trigger==='partial' && result.verdicts.fit==='confirmed' && result.verdicts.delivery==='not-tested')
    return {question:'The marks now fit. Have I filled the original frame?',
      answer:'The piece is still where I selected it. The original frame is still open.',
      revision:'Keep the match. Check for the marks inside that frame when I deliver the piece.'};
  if(result.trigger==='premise' && result.missing.fit.includes('piece'))
    return {question:'Can I still identify the selected piece?',
      answer:'I cannot verify its internal marks.',revision:'Suspend both the match and the delivery.'};
  if(result.trigger==='premise' && result.missing.fit.includes('model'))
    return {question:'Which earlier delivery established this match?',
      answer:'I cannot link the current marks to the earlier delivery.',revision:'Keep the turn separate and check the pairing again.'};
  if(result.trigger==='premise' && result.missing.delivery.includes('request'))
    return {question:'Is this still the frame I chose?',
      answer:summary.candidates>1?'Two frames match the pattern. Neither is the original frame.':
        'The matching pattern is visible elsewhere. The original frame is gone.',
      revision:'Keep the observed match. Suspend delivery until I can identify the original frame.'};
  if(result.trigger) return {question:'What is still missing?',answer:'I cannot verify the expected result.'};
  return {};
}

export function observer(){
  let initial=null, pending=null, ms=0;
  const episodes=[], uses=[];
  let first=null;
  const hook={
    before(x){
      const start=performance.now();
      try{
        const {proposal:p}=x;
        if(p.strategy==='select_produced_piece') {
          initial=null;
          return p.choice.reorient?{selection:x}:null;
        }
        if(!initial || !['orient_produced_core','deliver_produced_piece'].includes(p.strategy)) return null;
        if(pending) {
          const decision=consumer(x), status=reuse(pending,decision);
          uses.push({from:pending.order,to:x.n,status});
          if(first && !first.consumer) Object.assign(first,{consumer:x,decision});
          pending=null;
        }
        return prepare(x,initial);
      } finally {ms+=performance.now()-start;}
    },
    after(input,after){
      const start=performance.now();
      try {
        if(!input) return;
        if(input.selection) {initial=selection(input.selection,after);return;}
        const {summary,fact,result}=assess(input,after);
        if(!input.turn) initial=null;
        pending=fact;
        if(fact && !first) first={input,after,fact};
        episodes.push({summary,pre:input.pre,dialogue:dialogue({result,summary})});
      } finally {ms+=performance.now()-start;}
    }
  };
  return {hook,report:()=>({episodes,uses,first,ms})};
}
