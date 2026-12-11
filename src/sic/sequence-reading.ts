import {gripPixels} from './object-intent.ts';
// The only return visible to a decision is the one that already happened.
// A missing sample, a different board, or a changed level breaks that link.
import { at, key, name, prose, units, ensure, ink, type Point } from './intent-language.ts';
import type { Sample, Reading } from './return-evidence.ts';
import type { SlotTransferFacts } from './choice-slot-transfer-rationale.ts';
import type { BranchAlignmentFacts } from './choice-branch-alignment-rationale.ts';
import type { LightRouteFacts } from './choice-spatial-rationales.ts';
import type { SurfaceCopyChoiceFacts } from './choice-surface-copy-rationale.ts';

type Row=Sample & {sequence:number;publicAfter:{level:number}};
type Before=Pick<Row,'choice'|'publicBefore'|'command'|'sequence'|'palette'>;
type Click={command:{action_ref:string;data:{x:number;y:number}};shape:{area:number;color:number};box:number[]};
type Trial={depth:number;target:Click;peer:Click;previousChange?:{action:string;evidence:string};
  comparison:{probe:string;alternative:string;witnessedReturns:number;alternativeReturns:number;criterion:string}};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
function trial(x:Before,prev:Row):Reading{
  const {target:a,peer:b,depth,comparison:c,previousChange:last}=x.choice.facts as unknown as Trial;
  const click=(p:Click):Point=>[p.command.data.x,p.command.data.y];
  const clickKey=(p:Click)=>p.command.action_ref+':'+click(p).join(',');
  ensure(depth===0&&c.criterion==='encounter_order'&&c.witnessedReturns===0&&c.alternativeReturns===0);
  ensure(c.probe===key(x.command)&&clickKey(a)===c.probe&&clickKey(b)===c.alternative&&c.probe!==c.alternative);
  ensure(last?.action===key(prev.command)&&x.choice.evidence.includes(last.evidence)&&
    !same(prev.publicBefore.frame,x.publicBefore.frame));
  const larger=x.choice.criterion==='input.encounter_order.larger_shape';
  ensure(a.shape.area>0&&b.shape.area>0&&(larger?a.shape.area>b.shape.area:a.shape.area===b.shape.area));
  const first=ink(a.shape.color,x.palette)+' shape at '+at(click(a));
  const second=a.shape.color===b.shape.color&&click(a)[1]===click(b)[1]?'one in column '+(1+click(b)[0]):
    ink(b.shape.color,x.palette)+' shape at '+at(click(b));
  const lead=prev.command.data?.x!==undefined?'the board changed after the last click':'the board changed after '+name(key(prev.command));
  const prior=(prev.choice.facts as unknown as Trial).comparison;
  const next=prior?.alternative===c.probe;
  const order=larger?'try the '+first+' because it is larger than the '+second+
    ' ('+a.shape.area+' pixels versus '+b.shape.area+')':
    'at '+a.shape.area+' pixels each, the shapes tie in size, so test order puts the '+first+' before the '+second;
  return {
    reason:prose(lead,next?'the other option from the last test now comes first':'both options are untested on this board',order),
    expectation:prose('watch the '+first+' and the surrounding shapes during the click',
      'compare what remains after the animation and check whether the available commands change')
  };
}
function waitForRepeat(x:Before,prev:Row):Reading{
  const a=prev.choice.facts as unknown as LightRouteFacts,b=x.choice.facts as unknown as LightRouteFacts;
  const first=a.timing as {samples:unknown[]},next=b.timing as {samples:unknown[]};
  ensure(a.kind==='sample'&&b.kind==='sample'&&a.period===null&&b.period===null&&a.samples>0&&
    a.pauseFrames&&b.pauseFrames&&a.samples+a.pauseFrames===b.samples&&same(a.origin,b.origin)&&same(b.origin,b.target));
  ensure(prev.receipt.nativeCheck.matched===true&&key(prev.command)===key(x.command));
  ensure(first.samples.length===a.samples&&next.samples.length===b.samples&&same(first.samples,next.samples.slice(0,a.samples)));
  return {reason:prose('the last wait extended the record to '+units(b.samples,'observation')+' without confirming a repeat',
    'use '+name(key(x.command))+' to watch another '+units(b.pauseFrames,'frame')+' from '+at(b.origin as Point)+' before timing a crossing')};
}
function selected(x:Before,prev:Row):Reading{
  const a=prev.choice.facts as unknown as SlotTransferFacts,b=x.choice.facts as unknown as SlotTransferFacts;
  ensure(a.stage==='select_matching_token'&&b.stage==='place_selected_token'&&prev.receipt.nativeCheck.matched===true);
  ensure(a.source!==undefined&&a.slot!==undefined&&a.source===b.source&&a.slot===b.slot&&b.slotBox&&b.active===a.source&&
    a.expectedActive===b.active&&same(a.contents,b.contents)&&b.contents.indexOf(null)===b.slot&&
    same(a.targets,b.targets)&&same(a.slotBox,b.slotBox)&&a.matchingSources?.includes(a.source));
  const t=b.targets[b.slot],box=b.slotBox,click=x.command.data;
  ensure(typeof t==='number'&&click?.x!==undefined&&click.y!==undefined&&click.x>=box[0]&&click.x<=box[2]&&click.y>=box[1]&&click.y<=box[3]);
  const token=ink(t,x.palette),n=b.slot+1;
  return {reason:prose('the '+token+' token is selected, but slot '+n+' is still empty',
    'the reference calls for '+token+' there, so click '+at([click.x,click.y])+' to place it')};
}
function place(x:Before,prev:Row):Reading{
  const a=prev.choice.facts as unknown as BranchAlignmentFacts,b=x.choice.facts as unknown as BranchAlignmentFacts;
  const p=b.step?.piece,q=a.step?.piece,turn=b.step?.deflection;
  ensure(b.variant==='directed'&&prev.receipt.nativeCheck.matched===true&&b.phase==='move'&&b.step?.command===key(x.command));
  ensure(p?.shape==='turn'&&p.landing&&p.target&&p.shape===q?.shape&&turn?.exits.length===1&&same(turn.obstacle,p.target));
  ensure(same(p.target,q.target)&&same(p.from,a.phase==='select'?q.from:q.landing)&&b.moves&&b.moves>0);
  ensure(b.final===b.total&&b.remainingPieces===0&&b.total>0);
  const lead=a.phase==='select'?'the corner piece at '+at(p.from)+' is now selected':
    'the corner piece reached '+at(p.from)+' as planned';
  ensure((b.moves===1)===same(p.target,p.landing));
  return {reason:prose(lead,name(key(x.command))+(b.moves===1?' should finish the last turn at ':' aims for ')+at(p.landing),
    b.moves>1?'the last turn is '+units(b.moves,'move')+' away at '+at(p.target):undefined,
    'at launch the corner should guide the flow toward '+at(turn.exits[0]!))};
}
function copy(x:Before,prev:Row):Reading{
  const a=prev.choice.facts as unknown as SurfaceCopyChoiceFacts,b=x.choice.facts as unknown as SurfaceCopyChoiceFacts;
  ensure(a.phase==='control'&&b.phase==='control'&&a.models>b.models&&b.models>1&&b.agreed&&b.pose===b.desired&&b.active===b.color);
  ensure(a.pose!==b.pose&&same(a.current[2],b.current[2])&&a.active===b.active&&a.beforeMismatch===b.beforeMismatch);
  ensure(b.command.action_ref===key(x.command)&&a.command.action_ref===key(prev.command)&&b.afterMismatch!==null&&b.afterMismatch<b.beforeMismatch);
  return {reason:prose(name(key(prev.command))+' positioned the tool without changing the copy',
    'that leaves '+b.models+' of the '+a.models+' possible explanations for how the tool works',
    'all predict that '+name(key(x.command))+' will apply '+ink(b.color,x.palette)+' and cut the mismatch from '+b.beforeMismatch+' to '+units(b.afterMismatch,'pixel'))};
}
function link(x:Before,prev:Row):Reading{
  const k=x.choice.criterion;
  if(k==='reactive-target.response-hypotheses-and-contact-prerequisites.v1'&&x.choice.facts.mechanism==='release')return gripPixels(x);
  if(k==='input.encounter_order.input_order'||k==='input.encounter_order.larger_shape')return trial(x,prev);
  if(k==='slots.place_selected_token'&&prev.choice.criterion==='slots.select_matching_token')return selected(x,prev);
  if(prev.choice.criterion!==k)return {};
  if(k==='lit-route.exposure-ranking-and-measured-phase.v1')return waitForRepeat(x,prev);
  if(k==='branch-alignment.flow-geometry-and-placement-access.v1')return place(x,prev);
  if(k==='surface-copy.stroke-fit-and-control-information.v1')return copy(x,prev);
  return {};
}
export function createSequenceReading(){
  let last:Row|undefined;
  return (sample:Row):Reading=>{
    const prev=last;last=undefined;
    const {choice,command,sequence,publicBefore,palette}=sample;
    if(!choice?.evidence?.length)return {};
    let reading:Reading={};
    if(prev&&prev.sequence+1===sequence&&prev.publicBefore.level===publicBefore.level&&prev.publicAfter.level===publicBefore.level
        &&same(prev.publicAfter.frame,publicBefore.frame)&&same(prev.publicAfter.availableActionIds,publicBefore.availableActionIds)){
      try{reading=link({choice,command,sequence,publicBefore,palette},prev);}
      catch(err){if(!(err instanceof RangeError||err instanceof TypeError))throw err;}
    }
    if(sample.publicAfter.frames.length&&same(sample.publicAfter.frames.at(-1),sample.publicAfter.frame))last=sample;
    return reading;
  };
}
