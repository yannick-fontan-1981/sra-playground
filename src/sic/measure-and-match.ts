import { explainSelection, explainReturn } from './explain-linked-displays.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeFamily, NativeProposal, NativeCommand, NativeObservation, NativeRows, NativeRecord } from '../logos-engine/v6-native-types.ts';
import { action, noun, site } from './reasoning-english.ts';
import { choiceRationale } from './choice-rationale.ts';
import { sicNeedId } from './need-identity.ts';
import { phasePlan } from './decision-phases.ts';
import { chooseReading, reviewReading, type ReadingChoice } from './inner-voice-readings.ts';
import { acceptMeasurement, missingSources, separationOutcome, type Fact, type Scene, type Trial, type EvidenceMask } from './expected-coherence.ts';
import { fieldState, locateDisplays, observeLinks, portSignature, reading, type Interface } from './linked-displays.ts';

export const measurementId='sic_measure_and_match';
type Transfer={
  signature:string; before:string; after:string;
  initialOnly?:{ epoch:number; contrast?:{ before:string; after:string } };
};
type Local={ epoch:number; layout:Interface; facts:Fact[]; tried:Record<string,string[]>; last?:string; halted?:boolean };
type State={ local?:Local; changedLink?:Transfer };
type Offer=NativeProposal & {layout:Interface; trial:Trial; readingProof:ReadingChoice['proof']; context:string; prior?:Transfer|null};
const point=(key:string)=>key.split(',').map(Number) as [number,number];
const keyOf=(c:NativeCommand)=>[c.data.x,c.data.y].join(',');
const keyFor=(s:Scene,facts:Fact[])=>JSON.stringify([s.links,s.requests,facts.map(f=>f.source)]);
const changed=(s:Scene,t:Scene)=>JSON.stringify(s.links)!==JSON.stringify(t.links);
const singleClick=(o:NativeObservation)=>o.available_action_refs.length===1 && o.available_action_refs[0]==='ACTION6';

function evaluate(p:Offer,b:NativeObservation,a:NativeObservation,first:NativeRows,second:NativeRows) {
  const {layout:m,trial:q}=p;
  const boundary=a.levels_completed>b.levels_completed;
  const prior=observeLinks(first,m), next=a.level_epoch===b.level_epoch && !boundary ? observeLinks(second,m):null;
  if(q.kind==='reply') {
    const advanced=next?.requests.length===1 && next.requests[0]!==q.source;
    return {status:boundary?'credit':advanced?'next_request':next?'contradicted':'unreadable',facts:q.known};
  }
  if(!prior || !next) return {status:'unreadable',facts:q.known};
  const before=fieldState(first,m), after=fieldState(second,m);
  if(q.kind==='reconfigure') {
    const touched=prior.sources.filter((_,j)=>before[j]!==after[j]);
    if(!next.choices.length && touched.length===1 && touched[0]===q.source) {
      const check=acceptMeasurement(q.known,q.source,touched,reading(second,m),b.observation_ref,a.observation_ref);
      if(check.status==='conflict') return check;
    }
    const reachable=(s:Scene,id:string)=>s.links.some(l=>l.source===id &&
      s.links.filter(c=>c.control===l.control).length===1);
    const unlocked=missingSources(next,q.known).some(id=>!reachable(prior,id) && reachable(next,id));
    return {status:unlocked?'access':'contradicted',facts:q.known};
  }
  if(after.includes(-1)) return {status:'unreadable',facts:q.known};
  // A newly opened response bank may highlight a field already read.
  // Its change of emphasis must not be credited as a second measurement.
  const touched=prior.sources.filter((id,j)=>before[j]!==after[j] &&
      (!next.choices.length || !q.known.some(f=>f.source===id)));
  return acceptMeasurement(q.known,q.source,touched,reading(second,m),b.observation_ref,a.observation_ref);
}

export function createMeasureAndMatch(mask:EvidenceMask='all', reviseLinkedSource=true):NativeFamily<Offer> {
  let state:State={};
  const cache=new WeakMap<NativeRows,Interface|null>();
  function layout(rows:NativeRows) {
    if(!cache.has(rows)) cache.set(rows,locateDisplays(rows));
    return cache.get(rows);
  }
  function plan(o:NativeObservation,rows:NativeRows,observedControl?:string) {
    if(!singleClick(o)) return null;
    const local=state.local?.epoch===o.level_epoch?state.local:undefined;
    const m=local?.layout??layout(rows);
    if(!m || local?.halted) return null;
    const scene=observeLinks(rows,m);
    if(!scene) return null;
    const facts=local?.facts??[], context=keyFor(scene,facts);
    const rejected=new Set(local?.tried[context]??[]);
    const candidate=mask==='without-transfer'?undefined:state.changedLink;
    const scope=candidate?.initialOnly;
    const role=scope && !scope.contrast && scope.epoch!==o.level_epoch?undefined:candidate;
    // An earlier successful switch breaks ties between aliases only.
    // The current link, not the remembered point, determines its source.
    const recalled=role && !facts.length && !scene.choices.length && new Set(scene.links.map(l=>l.source)).size===1
      ?scene.links.filter(l=>portSignature(rows,m,l.control)===role.signature):[];
    const prior=recalled.length===1 && !rejected.has(recalled[0]!.control)?role:null;
    const ranked=prior?[recalled[0]!,...scene.links.filter(l=>l!==recalled[0])]:scene.links;
    // When observing another family's action, test its actual addressed
    // source, even if the experiment we would have proposed was different.
    const links=observedControl?ranked.filter(l=>l.control===observedControl):ranked;
    const decision=chooseReading(o.observation_ref,{...scene,links},facts,rejected,mask);
    if(!decision)return null;
    const {trial,proof:readingProof}=decision;
    return {trial,readingProof,context,layout:m,prior:trial.control===recalled[0]?.control?prior:null,local};
  }

  function learn(b:NativeObservation,a:NativeObservation,first:NativeRows,second:NativeRows,p:Offer) {
    const {trial:q,layout:m,context}=p;
    const result=evaluate(p,b,a,first,second);
    const local:Local=state.local?.epoch===b.level_epoch?state.local:{epoch:b.level_epoch,layout:m,facts:[],tried:{}};
    const signature=portSignature(first,m,q.control);
    const prior=observeLinks(first,m), next=b.level_epoch===a.level_epoch?observeLinks(second,m):null;
    const review = reviewReading({trial:q,proof:p.readingProof}, a.observation_ref, next, result.facts,
      !['unreadable','conflict'].includes(result.status));
    const previous=state.changedLink;
    if(signature && prior && next && q.kind!=='reply' && !next.choices.length &&
      new Set(prior.links.map(l=>l.source)).size===1 && changed(prior,next) &&
      review?.access===true && (result.status==='confirmed'||result.status==='access'))
      state.changedLink={signature,before:b.observation_ref,after:a.observation_ref};
    else if(signature && state.changedLink?.signature===signature && q.kind==='measure' &&
      (!q.known.length && (!next || !prior || !changed(prior,next)) || result.status==='contradicted'))
      delete state.changedLink;
    // A failed reading can still establish that two connections separated.
    // Transfer that preference across a boundary only after a contrast.
    if(reviseLinkedSource && mask!=='without-transfer' && previous && signature===previous.signature &&
      (p.prior?.after===previous.after || previous.initialOnly?.epoch===b.level_epoch) && q.kind==='measure' && prior && next &&
      b.observation_ref!==a.observation_ref && b.levels_completed===a.levels_completed &&
      [first,second].every(rows=>portSignature(rows,m,q.control)===signature &&
        m.ports.filter(({x,y})=>portSignature(rows,m,[x,y].join(','))===signature).length===1 &&
        !fieldState(rows,m).includes(-1))) {
      const separation=separationOutcome(prior,next);
      if(result.status==='contradicted' && separation==='confirmed' && !q.known.length) {
        state.changedLink={signature,before:b.observation_ref,after:a.observation_ref,
          initialOnly:{epoch:b.level_epoch}};
      } else if(previous.initialOnly && separation==='untested' && !state.changedLink) {
        state.changedLink=previous;
      } else if(previous.initialOnly && result.status==='contradicted' &&
        separation==='contradicted' && q.known.length) {
        state.changedLink={...previous,initialOnly:{...previous.initialOnly,
          contrast:{before:b.observation_ref,after:a.observation_ref}}};
      }
    }
    if(a.level_epoch!==b.level_epoch || a.levels_completed>b.levels_completed) {
      delete state.local;
      if(state.changedLink?.initialOnly && !state.changedLink.initialOnly.contrast) delete state.changedLink;
    } else {
      local.tried[context]=[...(local.tried[context]??[]),q.control];
      local.facts=mask==='without-retention'?[]:[...result.facts];
      local.last=a.observation_ref;
      if(result.status==='conflict' || (q.kind==='reply' && result.status!=='next_request')) local.halted=true;
      state.local=local;
    }
    return {status:result.status,review};
  }
  return {
    id:measurementId,
    async propose(o,rows,_inputs,remaining,execution) {
      if(remaining<1) return null;
      const offer=plan(o,rows);
      if(!offer) return null;
      const {trial,readingProof,context,layout:m,prior,local}=offer;
      const [x,y]=point(trial.control), [sx,sy]=point(trial.source);
      const command={action_ref:'ACTION6',data:{x,y}};
      if(execution?.knownFatalCommand?.(command)!==undefined) return null;
      const ref=o.observation_ref, parent='G_official_completion';
      const evidence=[...new Set([ref,...trial.known.flatMap(f=>[f.prior,f.returned]),
        ...(prior?[prior.before,prior.after]:[]),
        ...(prior?.initialOnly?.contrast?[prior.initialOnly.contrast.before,prior.initialOnly.contrast.after]:[]),
        ...(local?.last?[local.last]:[])])];
      const query={kind:'resolve_source_obligation',scope:ref,subjects:[trial.source,trial.control],
        parentObjective:parent,satisfactionContract:trial.expected};
      const need={...query,id:sicNeedId(query),status:'assigned',evidence};
      const reply=trial.kind==='reply', access=trial.kind==='reconfigure';
      const label=reply?'Match the requested source to its measured symbol while the choices are open':
        access?'Test whether a different connection exposes an unread source':
        'Test which value the linked source displays';
      const source=noun('source',{location:site(sx+1,sy+1,'pixel')});
      const clause=reply?action('match',{subject:noun('response'),object:noun('measurement',{of:source})}):
        access?action('test',{object:noun('connection',{of:source})}):action('measure',{object:source});
      const explanation=explainSelection(m,trial,prior,local?.tried[context]??[],local?.last);
      const goal=reply?action('match',{object:noun('response'),destination:{preposition:'to',term:noun('measurement',{of:source})}}):
        access?action('test',{object:noun('connection',{of:source})}):action('identify',{object:noun('measurement',{of:source})});
      const choice=choiceRationale('coherence.'+trial.kind,clause,{...trial,prior,mask},evidence,{goal});
      const witness=await ObservedInputDomain.makeLocusWitness(o,rows,[x,y],{reason:label,evidence});
      const phases=readingProof.rules.length?phasePlan(measurementId,ref,ref,evidence,[command],[{
        phase:access?'preparation':'intervention',question:trial.kind+'/'+trial.source,rules:readingProof.rules,
      }]):undefined;
      return {status:'proposed',facts:{current_interface:true},kind:measurementId,layout:m,trial,readingProof,context,prior,coherenceForecast:choice.facts,actions:[command],
        ...(phases?{phasePlan:phases}:{}),
        steps:[{action:command,point_binding:witness,expected_after:{test:trial.expected},resolutionExplanation:{choice,...explanation,purpose:label,...(!reply?{mode:'measurement'}:{})}}],
        binding:{observation_ref:ref,level_epoch:o.level_epoch,frame_hash:o.frame_hash},
        sicSituationCard:{strategy:measurementId,need:label,mode:'exploration',situation:label,evidence,agenda:[]},
        compositions:[{id:need.id,observed:false,open_question:label,relations:['contributes_to:'+parent]}],
        question:{reason:label,hypothesis_refs:evidence},route_refs:evidence,
        sicLocalDecision:{strategy:measurementId,objective:{id:need.id,label,parent},need},
        bundle_template:{operation_key:'OP18',composition_ref:need.id,objective_ref:parent,purpose:label,evidence,
          preconditions:{current_interface:true},preserve_refs:[],actions:[command],outcome_guard:{path:['value'],contains:need.id}}};
    },
    before(p,i,_packet,o) {
      const admitted=i===0 && p.binding?.observation_ref===o.observation_ref && p.binding?.frame_hash===o.frame_hash &&
        p.binding?.level_epoch===o.level_epoch && singleClick(o);
      return {admitted,reason:admitted?'linked_interface_bound':'changed_interface'};
    },
    after(p,_i,b,a,first,second) {
      const {status}=evaluate(p,b,a,first,second);
      return {matched:status==='unreadable'?null:!['contradicted','conflict'].includes(status),
        reason:'coherence_'+status,seal_prefix:true,observed:explainReturn(p.layout,p.trial,status,first,second),
        resolutionObservation:{status,source:p.trial.source,
          value:status==='confirmed'?reading(second,p.layout):null}};
    },
    record(b,a,_command,first,second,p) {
      const {status,review}=learn(b,a,first,second,p);
      return {events:[{kind:'sic_coherence_result',trial:p.trial.kind,source:p.trial.source,status,...(review?{review}:{}),
        known:state.local?.facts.map(f=>f.source)??[],before:b.observation_ref,after:a.observation_ref}]};
    },
    observePublicOutcome(b,a,c,first,second) {
      if(c.action_ref!=='ACTION6' || !singleClick(b)) return;
      const p=plan(b,first,keyOf(c));
      if(p && p.trial.control===keyOf(c)) learn(b,a,first,second,{...p,kind:measurementId,status:'proposed',actions:[c]});
      else if(state.local) {
        const m=state.local.layout;
        if(b.level_epoch!==a.level_epoch || a.levels_completed>b.levels_completed || !observeLinks(second,m))
          delete state.local;
        else if(b.frame_hash!==a.frame_hash) {
          const prior=fieldState(first,m), next=fieldState(second,m);
          const affected=new Set(m.fields.flatMap((f,i)=>prior[i]===next[i]?[]:[[f.x,f.y].join(',')]));
          state.local.facts=state.local.facts.filter(f=>!affected.has(f.source));
        }
      }
    },
    state:()=>state,
    restore(value:NativeRecord){state=structuredClone(value as State);}
  };
}
