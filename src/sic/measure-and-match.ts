import { contrastParticipation, resolveParticipation, type Participation } from './inner-voice-participation.ts';
import { explainSelection, explainReturn } from './explain-linked-displays.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeFamily, NativeProposal, NativeCommand, NativeObservation, NativeRows, NativeRecord } from '../logos-engine/v6-native-types.ts';
import { action, noun, site } from './reasoning-english.ts';
import { choiceRationale } from './choice-rationale.ts';
import { sicNeedId } from './need-identity.ts';
import { phasePlan } from './decision-phases.ts';
import { studyPort, measurePort, bindAccess, avoidRepeat, updatePortResults, type AccessRole, type Port, type Study, type Result as PortResult } from './inner-voice-port-evidence.ts';
import { chooseReading, reviewReading, type ReadingChoice } from './inner-voice-readings.ts';
import { acceptMeasurement, missingSources, separationOutcome, type Fact, type Scene, type Trial, type EvidenceMask } from './expected-coherence.ts';
import { fieldState, locateDisplays, observeLinks, portSignature, reading, type Interface } from './linked-displays.ts';

export const measurementId='sic_measure_and_match';
type Transfer=AccessRole;
type Local={ epoch:number; layout:Interface; facts:Fact[]; tried:Record<string,string[]>; reports?:PortResult[]; last?:string; halted?:boolean };
type State={ local?:Local; changedLink?:Transfer };
type Offer=NativeProposal & {participation?:Participation; layout:Interface; trial:Trial; readingProof:ReadingChoice['proof']; context:string; prior?:Transfer|null; study?:Study; preference?:ReturnType<typeof avoidRepeat>};
const point=(key:string)=>key.split(',').map(Number) as [number,number];
const keyOf=(c:NativeCommand)=>[c.data.x,c.data.y].join(',');
const keyFor=(s:Scene,facts:Fact[])=>JSON.stringify([s.links,s.requests,facts.map(f=>f.source)]);
const singleClick=(o:NativeObservation)=>o.available_action_refs.length===1 && o.available_action_refs[0]==='ACTION6';

function visiblePorts(rows:NativeRows,m:Interface,s:Scene):Port[]{
  if(s.choices.length || s.requests.length || s.links.length!==m.ports.length || s.sources.length!==2 ||
    s.links.some(l=>!s.sources.includes(l.source)) || fieldState(rows,m).includes(-1))return [];
  return s.links.map(l=>({input:l.control,site:l.source,mark:portSignature(rows,m,l.control)??''}));
}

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
  const trial={source:b.observation_ref,input:q.control,subject:q.source};
  const observed=before.includes(-1)||after.includes(-1)?null:before.map((v,j)=>Number(v!==after[j])).join('');
  const participants=p.participation && resolveParticipation(p.participation,trial,a.observation_ref,observed);
  if(!participants)return {status:'unreadable',facts:q.known};
  const affected=prior.sources.filter((_,j)=>participants[j]==='1');
  if(q.kind==='reconfigure') {
    if(!next.choices.length && affected.length===1 && affected[0]===q.source) {
      const check=acceptMeasurement(q.known,q.source,affected,reading(second,m),b.observation_ref,a.observation_ref);
      if(check.status==='conflict') return check;
    }
    const reachable=(s:Scene,id:string)=>s.links.some(l=>l.source===id &&
      s.links.filter(c=>c.control===l.control).length===1);
    const unlocked=missingSources(next,q.known).some(id=>!reachable(prior,id) && reachable(next,id));
    return {status:unlocked?'access':'contradicted',facts:q.known};
  }
  // A response bank can highlight an already measured field. Only a
  // source still awaiting a reading can explain the newly acquired value.
  const touched=next.choices.length?affected.filter(id=>!q.known.some(f=>f.source===id)):affected;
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
    const ports=visiblePorts(rows,m,scene);
    const candidate=mask==='without-transfer'||observedControl||facts.length?undefined:state.changedLink;
    const recalled=candidate && bindAccess(candidate,o.observation_ref,ports);
    const rank=(first:string)=>[...scene.links.filter(l=>l.control===first),...scene.links.filter(l=>l.control!==first)];
    // An observed command is evidence about its own target.
    const links=observedControl?scene.links.filter(l=>l.control===observedControl):recalled?rank(recalled):scene.links;
    const compare=(order:Scene['links'])=>chooseReading(o.observation_ref,{...scene,links:order},facts,rejected,mask);
    let decision=compare(links);
    if(!decision)return null;
    let preference:ReturnType<typeof avoidRepeat>;
    if(reviseLinkedSource && !observedControl && decision.trial.kind!=='reply') {
      const {alternatives,control,kind}=decision.trial;
      const gain=alternatives.find(a=>a.control===control)!.gain;
      const eligible=alternatives.filter(a=>a.gain===gain && (kind==='measure')===!facts.some(f=>f.source===a.source));
      const tie=avoidRepeat(o.observation_ref,ports,local?.reports??[],control,
        kind==='measure'?'reading':'separation',eligible.map(a=>a.control));
      if(tie){
        const retry=compare(rank(tie.alternative));
        if(retry?.trial.control===tie.alternative){
          decision=retry;
          preference=tie;
        }
      }
    }
    const {trial,proof:readingProof}=decision;
    const prior=candidate && trial.control===recalled ? candidate:null;
    if(prior)readingProof.rules.push('C01');
    if((prior||preference)&&!readingProof.rules.includes('C24'))readingProof.rules.push('C24');
    const study=trial.kind!=='reply' && studyPort(o.observation_ref,ports,trial.control,trial.kind==='measure');
    const participation=trial.kind==='reply'?undefined:contrastParticipation(
      {source:o.observation_ref,input:trial.control,subject:trial.source},scene.sources.length,bits=>bits.join(''));
    return {trial,readingProof,context,layout:m,prior,local,...(participation?{participation}:{}),...(study?{study}:{}),...(preference?{preference}:{})};
  }

  function learn(b:NativeObservation,a:NativeObservation,first:NativeRows,second:NativeRows,p:Offer) {
    const {trial:q,layout:m,context}=p;
    const result=evaluate(p,b,a,first,second);
    const local:Local=state.local?.epoch===b.level_epoch?state.local:{epoch:b.level_epoch,layout:m,facts:[],tried:{}};
    const prior=observeLinks(first,m), next=b.level_epoch===a.level_epoch?observeLinks(second,m):null;
    const review = reviewReading({trial:q,proof:p.readingProof}, a.observation_ref, next, result.facts,
      !['unreadable','conflict'].includes(result.status));
    const study=p.study;
    if(study && prior && next && study.source===b.observation_ref && study.port.input===q.control &&
        study.port.site===q.source && b.levels_completed===a.levels_completed &&
        !fieldState(second,m).includes(-1) && m.ports.every(({x,y})=>{
          const id=[x,y].join(',');
          return portSignature(first,m,id)===portSignature(second,m,id);
        })) {
      const split=separationOutcome(prior,next);
      const {reports,role}=measurePort(study,a.observation_ref,{
        reading:review?.acquired??null,
        separation:split==='confirmed'?true:split==='contradicted'?false:null,
      });
      if(reviseLinkedSource && mask!=='without-retention')local.reports=updatePortResults(local.reports??[],reports);
      if(role && mask!=='without-transfer' && (reviseLinkedSource||result.status==='confirmed'||result.status==='access'))
        state.changedLink=role;
      else if(state.changedLink?.signature===study.port.mark && (
        (!q.known.length && reports.some(r=>r.property==='separation' && !r.verified)) ||
        (!reviseLinkedSource && q.kind==='measure' && result.status==='contradicted')))
        delete state.changedLink;
    }
    if(a.level_epoch!==b.level_epoch || a.levels_completed>b.levels_completed) {
      delete state.local;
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
      const {trial,readingProof,context,layout:m,prior,local,study,preference}=offer;
      const [x,y]=point(trial.control), [sx,sy]=point(trial.source);
      const command={action_ref:'ACTION6',data:{x,y}};
      if(execution?.knownFatalCommand?.(command)!==undefined) return null;
      const ref=o.observation_ref, parent='G_official_completion';
      const evidence=[...new Set([ref,...trial.known.flatMap(f=>[f.prior,f.returned]),
        ...(prior?[prior.before,prior.after]:[]),
        ...(preference?[preference.against.before,preference.against.after]:[]),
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
      const explanation=explainSelection(m,trial,prior,local?.tried[context]??[],local?.last,preference?.against);
      const goal=reply?action('match',{object:noun('response'),destination:{preposition:'to',term:noun('measurement',{of:source})}}):
        access?action('test',{object:noun('connection',{of:source})}):action('identify',{object:noun('measurement',{of:source})});
      const choice=choiceRationale('coherence.'+trial.kind,clause,{...trial,prior,mask,...(preference?{preference}:{})},evidence,{goal});
      const witness=await ObservedInputDomain.makeLocusWitness(o,rows,[x,y],{reason:label,evidence});
      const phases=readingProof.rules.length?phasePlan(measurementId,ref,ref,evidence,[command],[{
        phase:access?'preparation':'intervention',question:trial.kind+'/'+trial.source,rules:readingProof.rules,
      }]):undefined;
      return {status:'proposed',facts:{current_interface:true},kind:measurementId,layout:m,trial,readingProof,context,prior,...(offer.participation?{participation:offer.participation}:{}),...(study?{study}:{}),...(preference?{preference}:{}),coherenceForecast:choice.facts,actions:[command],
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
