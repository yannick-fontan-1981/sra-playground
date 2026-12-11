// Give a comparison one set of visual anchors, and keep the current command
// distinct from the next test. Only captured pre-command data is inspected.
import {observeSurface, surfaceCrop} from '../logos-engine/v6-surface-program.ts';
import {at, ensure, ink, key, list, name, natural, point, prose, units, type Point} from './intent-language.ts';
import {createChoiceEvidenceReading} from './choice-evidence-reading.ts';
import {pressureIntent} from './pressure-intent.ts';
import type {SurfaceCopyChoiceFacts} from './choice-surface-copy-rationale.ts';
import type {MaskedPiecesChoice} from './choice-masked-pieces-rationale.ts';
import type {Sample, Reading} from './return-evidence.ts';

type Before=Pick<Sample,'choice'|'command'|'palette'|'publicBefore'>;
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const sectors=['right','lower right','bottom','lower left','left','upper left','top','upper right'];
const direction=(p:Point,q:Point)=>{
  const dx=q[0]-p[0],dy=q[1]-p[1];
  ensure((dx===0)!==(dy===0));
  return dx===0?dy<0?'ACTION1':'ACTION2':dx<0?'ACTION3':'ACTION4';
};
const difference=(a:readonly number[],b:readonly number[])=>{
  ensure(a.length===b.length);return a.filter((v,i)=>b[i]!==v).length;
};
const centre=([l,t,r,b]:readonly number[]):Point=>[Math.floor((l!+r!)/2),Math.floor((t!+b!)/2)];

function tool(x:Before):Reading{
  const f=x.choice.facts as unknown as SurfaceCopyChoiceFacts;
  const {current,expected,predictions,goal,workBox:work,referenceBox:ref,alternative:other}=f;
  ensure(f.phase==='control'&&!f.attachment&&!f.initialObservation&&f.command.action_ref===key(x.command));
  ensure(natural(f.models)>0&&f.active===f.color&&current[0]===f.pose&&current[1]===f.active);
  ensure(natural(f.pose)<sectors.length&&natural(f.desired)<sectors.length&&f.commandsCompared>1);
  ensure(same(surfaceCrop(x.publicBefore.frame,ref).flat(),goal)&&
    difference(current[2],goal)===f.beforeMismatch&&f.beforeMismatch>0);
  const scene={ref,work,swatches:{},palette:[...new Set([...goal,...current[2],f.active,f.color])]};
  ensure(same(observeSurface(x.publicBefore.frame,scene),current));
  ensure(predictions.length&&new Set(predictions.map(s=>JSON.stringify(s))).size===predictions.length);
  const continuation=(x.choice as typeof x.choice & {continuation?:{matched:boolean;observationRef:string};capturedAt?:{observationRef:string}});
  if(continuation.continuation)ensure(continuation.continuation.matched&&
    continuation.continuation.observationRef===continuation.capturedAt?.observationRef);
  const origin='the copy around '+at(centre(work));
  const cmd=name(key(x.command));
  if(f.agreed){
    ensure(expected&&predictions.length===1&&same(predictions[0],expected)&&f.variants===1);
    ensure(expected[0]!==f.pose&&natural(expected[0])<sectors.length&&expected[1]===f.active&&
      same(expected[2],current[2])&&f.afterMismatch===f.beforeMismatch);
    ensure(other&&other.command.action_ref!==key(x.command)&&f.gain!==null&&f.gain>other.gain);
    const reach=expected[0]===f.desired?'the position needed':
      'the '+sectors[expected[0]]+', on the way to the position needed';
    const models=f.models===1?'the remaining model predicts':f.models===2?'both remaining models predict':'all '+f.models+' remaining models predict';
    return {
      reason:prose(continuation.continuation&&'the previous move matched its prediction',
        'the tool is at the '+sectors[f.pose]+' of '+origin+', but the next '+ink(f.color,x.palette)+' mark needs it at the '+sectors[f.desired],
        models+' that '+cmd+' reaches '+reach+' without painting',
        cmd+' ranks ahead of '+name(other.command.action_ref)+' for progress toward this position'),
      expectation:prose('look for the tool at the '+sectors[expected[0]]+' of '+origin,
        'the copy should stay unchanged')
    };
  }
  ensure(!expected&&f.afterMismatch===null&&f.models===2&&f.variants===2&&predictions.length===2&&f.pose===f.desired);
  const outcomes=predictions.map(s=>{
    ensure(s[0]===f.pose&&s[1]===f.active);
    const changed=difference(current[2],s[2]),remaining=difference(goal,s[2]);
    ensure(changed>0&&remaining<f.beforeMismatch);
    return {changed,remaining};
  });
  ensure(!same(outcomes[0],outcomes[1]));
  return {expectation:prose('compare '+origin+' with the reference around '+at(centre(ref)),
    'after '+cmd+', the two predictions are '+outcomes[0]!.changed+' pixels changed with '+outcomes[0]!.remaining+
    ' mismatches remaining, or '+outcomes[1]!.changed+' changed with '+outcomes[1]!.remaining+' remaining',
    'count the mismatches across all '+units(goal.length,'reference pixel'))};
}

function selection(x:Before):Reading{
  // This certificate checks the click, two distinct pieces, the vacancy,
  // the next projected move and the complete match at the final opening.
  ensure(createChoiceEvidenceReading()(x).reason);
  const f=x.choice.facts as unknown as MaskedPiecesChoice & {from:Point;to:Point;movingIndex:number};
  ensure(f.kind==='select');
  const body=f.scene.bodies[f.movingIndex]!;
  const next=direction(f.from,f.to);
  return {expectation:prose('look for the highlight on the '+ink(body.color,x.palette)+' piece at '+at(f.from)+
    ', with every piece still in place',
    'the following '+name(next)+' move to '+at(f.to)+' would test whether this piece responds')};
}

type Pressure={before:{actor:string;pieces:string[];threats?:string[]};step:{action:{action_ref:string};after:{actor:string;pieces:string[];threats?:string[]}};
  swap:boolean;threatSwap:boolean;pressureTarget:string;pressureHeld:boolean;pressureHeldAfter:boolean;
  opening:string[];closing:string[];openBefore:string[];doors:Record<string,{controls:string[]}>};
function openings(x:Before):Reading{
  ensure(pressureIntent(x.choice,x.command)?.expectation);
  const f=x.choice.facts as unknown as Pressure,{before:a,step:{after:b},opening}=f;
  ensure(!f.swap&&!f.threatSwap&&!f.pressureHeld&&f.pressureHeldAfter&&b.actor===f.pressureTarget&&
    same(a.pieces,b.pieces)&&same(a.threats??[],b.threats??[])&&!f.closing.length);
  ensure(direction(point(a.actor),point(b.actor))===key(x.command));
  ensure(opening.length>=3&&new Set(opening).size===opening.length&&
    opening.every(p=>!f.openBefore.includes(p)&&same(f.doors[p]?.controls,[f.pressureTarget])));
  const sites=opening.map(point);
  const row=sites.every(p=>p[1]===sites[0]![1]),column=sites.every(p=>p[0]===sites[0]![0]);
  ensure(row!==column);
  const shared=(row?'row ':'column ')+(sites[0]![row?1:0]+1);
  const other=list(sites.map(p=>String(p[row?0:1]+1)));
  return {expectation:prose('check that '+name(key(x.command))+' takes the controlled piece from '+at(a.actor)+' to '+at(b.actor),
    a.pieces.length>0&&(a.pieces.length===1?'the movable piece':'all '+units(a.pieces.length,'movable piece'))+' should stay in place',
    'look for all '+opening.length+' linked passages to open on '+shared+', at '+(row?'columns ':'rows ')+other)};
}

export function createDecisionLinkReading(){
  return ({choice,command,palette,publicBefore}:Before):Reading=>{
    try{
      ensure(choice?.evidence?.length&&publicBefore.availableActionIds.includes(command.id));
      const x={choice,command,palette,publicBefore};
      switch(choice.criterion){
        case 'surface-copy.stroke-fit-and-control-information.v1':return tool(x);
        case 'masked-pieces.route-vacancy-and-control-test.v1':return selection(x);
        case 'exchange.prepare_linked_pressure':return openings(x);
        default:return {};
      }
    }catch(error){
      if(error instanceof TypeError||error instanceof RangeError)return {};
      throw error;
    }
  };
}
