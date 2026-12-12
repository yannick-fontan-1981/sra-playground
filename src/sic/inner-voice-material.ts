/** Preserve the exact open request across selection and turns. A fit, a
 * witnessed arrival and official credit are three separate observations. */
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { currentTypedMarks, rotatedTypedMarks, typedChildPresent, typedLocalChildMark, typedMaterialDigest as digest,
  typedMaterialRequests } from '../logos-engine/v6-typed-material-observation.ts';
import { pythonEqual as same } from '../logos-engine/v6-operations.ts';
import { materialAssemblyId, learnMaterialAssemblyId, type createSicMaterialAssembly } from './material-assembly.ts';
import { review, type Dialogue, type VoiceAdapter, type VoiceRead } from './inner-voice-common.ts';

type Proposal = Parameters<ReturnType<typeof createSicMaterialAssembly>['before']>[0];
type Child = NonNullable<Proposal['choice']['child']>;
type Model = NonNullable<Proposal['choice']['recalled']>;
export type MaterialRequest = {id:string; bbox:NativeBox; descriptor:unknown};
type Selection = {session:string; scope:string; request:MaterialRequest; child:Child; model:Model;
  before:string; after:string};

const sameRequest=(a:MaterialRequest,b:MaterialRequest)=>a.id===b.id && same(a.bbox,b.bbox) && same(a.descriptor,b.descriptor);
function requests(rows:NativeRows,p:Proposal) {
  return typedMaterialRequests(rows,p.binding!,p.local.filled.map(([l,t,r,b])=>[r-l,b-t]))
    .filter(q=>!p.local.filled.some(box=>same(box,q.bbox))) as MaterialRequest[];
}

/** This question also exists when the owner withholds its next proposal.
 * It requires only the retained request and the current open frames. */
export function materialSuspension(original:MaterialRequest,open:readonly MaterialRequest[]):Dialogue|undefined {
  const matches=open.filter(q=>same(q.descriptor,original.descriptor));
  const exact=matches.filter(q=>sameRequest(q,original)).length;
  if(exact===1) return;
  const answer=exact>1?'I cannot tell which frame is the original.':
    matches.length>1?'Several frames match the pattern. None is the original frame.':
    matches.length===1?'The matching pattern is visible elsewhere. The original frame is gone.':
    'I cannot find the original frame with its pattern.';
  return {suspended:true,question:'Is this still the frame I chose?',answer,
    revision:'Suspend delivery until I can identify the original frame.'};
}

const patch=(rows:NativeRows,[l,t,r,b]:NativeBox)=>rows.slice(t,b+1).map(row=>row.slice(l,r+1));
function arrived(child:Child,request:MaterialRequest,filled:NativeBox[],before:NativeRows,frames:readonly NativeRows[]) {
  const [l,t,r,b]=request.bbox, center=[(l+r)/2,(t+b)/2] as const;
  const destination={...child,center};
  if(!typedChildPresent(child,before) || typedChildPresent(destination,before) ||
    child.marks.some(([,dx,dy])=>{
      const x=Math.trunc(center[0]+dx!), y=Math.trunc(center[1]+dy!);
      return x<=l || x>=r || y<=t || y>=b;
    })) return false;
  return frames.some(frame=>!typedChildPresent(child,frame) && typedChildPresent(destination,frame) &&
    filled.every(box=>same(patch(before,box),patch(frame,box))));
}

function factRef(session:string,p:Proposal,child:Child,request:MaterialRequest,version:string,before:string,after:string):VoiceRead {
  return {session,scope:p.needId,subject:child.id,property:request.id,version,before,after};
}

export function createMaterialVoice():VoiceAdapter {
  let selected:Selection|undefined;
  // A model must correspond to a measured arrival in this session. Even an
  // exact citation of a prior click is insufficient without matching marks.
  const deliveries=new Map<string,Model>();
  return ({session,n,level,ref,index,before,proposal,plan})=>{
    if((proposal.kind!==materialAssemblyId && proposal.kind!==learnMaterialAssemblyId) || index!==0 ||
       proposal.binding?.observation_ref!==ref || proposal.binding.level_epoch!==level) return;
    const p=proposal as Proposal, c=plan.resolutionEvidence?.choice;
    const selection=p.strategy==='select_produced_piece', turn=p.strategy==='orient_produced_core';
    if((!selection && !turn && p.strategy!=='deliver_produced_piece') || !p.choice || !p.local) return;
    const {child,recalled}=p.choice, request=p.choice.request as (MaterialRequest & {point:readonly number[]})|undefined;
    const cmd=p.actions[index]?.data;
    if(!child?.marks.length || !request?.id || !cmd || !same([cmd.x,cmd.y],p.choice.piece.point) ||
       !c || c.capturedAt.observationRef!==ref || !c.evidence.includes(ref) || c.facts.strategy!==p.strategy) return;
    const initial=selected, witness=p.local.selectionWitness, open=requests(before,p);
    const present=same(c.facts.marks,child.marks) && typedChildPresent(child,before);
    const bound=(after?:string)=>!!after && after!==ref && after.startsWith(session+':epoch:');
    if(selection) return {acquire({after,outcome,credit}){
      selected=undefined;
      const returned=outcome.observationRef;
      if(!credit && returned && bound(returned) && outcome.family===p.kind &&
        p.choice.reorient && recalled && present && !materialSuspension(request,open) &&
        typedLocalChildMark(child,before,after))
        selected=structuredClone({session,scope:p.needId,child,request,model:recalled,before:ref,after:returned});
      return undefined;
    }};

    const tracking=initial?.session===session && initial.scope===p.needId;
    const piece=!!tracking && present && child.id===initial.child.id && same(child.bbox,initial.child.bbox) &&
      same(child.center,initial.child.center) && p.local.selected?.id===child.id && same(p.local.selected.marks,child.marks) &&
      witness?.pieceId===child.id && witness.beforeRef===initial.before && witness.afterRef===initial.after;
    const model=!!tracking && !!recalled && c.facts.recalled===true && same(recalled,initial.model) &&
      same(recalled.destination,initial.request.descriptor) && same(deliveries.get(recalled.evidence.at(-1)!),recalled) &&
      recalled.evidence.every(id=>c.evidence.includes(id));
    const target=!!tracking && sameRequest(request,initial.request) && !materialSuspension(initial.request,open);
    const [prior,returned]=p.local.rotation?.evidence.slice(-2)??[];
    const version=digest(child.marks);
    const aimsAtFrame=!turn && same(p.choice.piece.point,request.point);
    const read=aimsAtFrame && piece && model && target && version===recalled?.core &&
      prior && returned===ref && c.evidence.includes(prior) ?
      factRef(session,p,child,request,version,prior,returned):undefined;
    return {read,use:read ? 'The delivery compares these marks with the model for the original frame.' : undefined,acquire({after,frames,outcome,credit}){
      const receipt=outcome.observationRef;
      if(!receipt || !bound(receipt) || outcome.family!==p.kind) return;
      const arrival=aimsAtFrame && present && !materialSuspension(request,open) &&
        arrived(child,request,p.local.filled,before,frames);
      if(arrival) deliveries.set(receipt,{core:version,destination:p.choice.request!.descriptor,evidence:[child.source_ref,ref,receipt]});
      if(!turn) selected=undefined;
      if(!tracking) return;
      const marks=turn && !credit ? currentTypedMarks(child,after) : turn ? null : child.marks;
      const turns=turn && marks ? [1,2,3].filter(i=>same(rotatedTypedMarks(child.marks,i),marks)) : [];
      const rotated=turns.length===1 && (c.facts.measuredTurn===null || c.facts.measuredTurn===turns[0]);
      const fit=!!marks && digest(marks)===initial.model.core;
      const suspension=turn && !credit ? materialSuspension(initial.request,requests(after,p)) : undefined;
      const premises={piece:piece && !!marks,model,request:target && !suspension};
      const {verdicts:v,trigger}=review({premises,goal:'delivery',boundary:true,
        handled:turn && rotated && !fit && premises.piece && model && premises.request,claims:[
          ...(turn?[{id:'turn',needs:['piece'],tested:true,witness:rotated}]:[]),
          {id:'fit',needs:['piece','model'],tested:true,witness:fit},
          {id:'delivery',needs:['piece','model','request'],tested:!turn,witness:arrival?true:null}]});
      if(v.turn==='confirmed' && v.fit==='confirmed' && v.delivery==='not-tested')
        return {verdicts:v,fact:{...factRef(session,p,child,initial.request,digest(marks!),ref,receipt),order:n,verdict:'confirmed'},
          after:{question:'The marks now fit. Have I filled the original frame?',
            answer:'The piece is still where I selected it. The original frame is still open.',
            revision:'Keep the match. Check for the marks inside that frame when I deliver the piece.'}};
      let dialogue:Dialogue|undefined;
      if(trigger==='premise') dialogue=!premises.piece ?
        {suspended:true,question:'Can I still identify the selected piece?',answer:'I cannot verify its internal marks.'} : !model ?
        {suspended:true,question:'Which earlier delivery established this match?',answer:'I cannot link the current marks to the earlier delivery.'} :
        suspension ?? materialSuspension(initial.request,open) ??
        {suspended:true,question:'Is this still the frame I chose?',answer:'I cannot link the proposed frame to the original request.'};
      else if(trigger) dialogue=turn ?
        {suspended:true,question:'Did the marks turn as expected?',answer:'I cannot verify the expected turn.'} :
        {suspended:true,question:'Did the marks reach the frame?',answer:'I cannot verify their arrival in the original frame.'};
      return {verdicts:v,after:dialogue};
    }};
  };
}
