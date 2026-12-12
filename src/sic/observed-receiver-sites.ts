import type { NativePoint as Point, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { ReceptionChoiceFacts } from './choice-delivery-rationales.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { captureChoiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import { receptionClarityChoice, type ReceptionDisplayFacts } from './choice-reception-clarity.ts';
import { exposureBearings } from './coupled-exposure.ts';
import { action, color, count, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';

const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
const natural = (n:number) => Number.isSafeInteger(n) && n>=0;
const point = (p:Point) => Array.isArray(p) && p.length===2 && p.every(natural);
const cell = ([x,y]:Point) => site(x+1,y+1);
const unique = (ps:readonly Point[]) => ps.every(point) && new Set(ps.map(p=>p.join(','))).size===ps.length;
const equalSites = (a:Point[],b:readonly Point[]) =>
  a.length===b.length && unique(a) && unique(b) && a.every(p=>b.some(q=>same(p,q)));
type Boards = {before: NativeRows; after: NativeRows; frames?: readonly NativeRows[]};

// exposureMatches checks the returned cursor, dial, full piece/color set and
// goals. Those are positions, not identities. Compare the two occupants of
// each site, even when the model moved another piece into a vacated square.
export function observedReceiverSites(c:CapturedChoiceRationale,r:DirectionalReturn,boards:Boards):Clause|undefined {
  if(!c.criterion.startsWith('reception_detail.reception.') || c.invalid || c.continuation || !c.expected
    || r.nativeCheck?.family!=='sic_directional_reception' || r.nativeCheck.matched!==true || r.nativeCheck.reason!=='cursor_exposure_and_piece_positions_confirmed'
    || r.fromLevel!==r.toLevel || r.restart || r.gameOver || !boards.frames?.length
    || boards.frames.length!==r.frameCount || !same(boards.frames.at(-1),boards.after) || same(boards.before,boards.after))return;
  const f=c.facts as unknown as ReceptionChoiceFacts & {display:ReceptionDisplayFacts};
  const e=f.exposure, shifts=f.display?.changes;
  if(f.kind!=='exposure'|| !f.measured || !e || !shifts?.length || f.display.startComparison
    || !e.continuedFrom || e.continuedFrom!==c.capturedAt.observationRef || !c.evidence.includes(e.continuedFrom)
    || f.command!=='ACTION'+r.command || !same(r.clickPosition,f.display.controlPoint)
    || (r.command===6 ? !r.clickPosition || !point(r.clickPosition) : !!r.clickPosition || ![1,2,3,4].includes(r.command))
    || !point(e.beforeActor) || !point(e.afterActor) || !same(f.actor,e.beforeActor)
    || !exposureBearings[e.beforeFacing] || !exposureBearings[e.afterFacing]
    || ![e.filledBefore,e.filledAfter,e.total].every(natural) || e.filledBefore>e.total
    || e.filledAfter>=e.total || shifts.length>e.total
    || ![e.newMatches,e.lostMatches,e.moved,e.recolored].every(Array.isArray)
    || !e.newMatches.length || e.filledAfter<e.newMatches.length || !unique([...e.newMatches,...e.lostMatches])
    || e.filledBefore<e.lostMatches.length || e.filledAfter!==e.filledBefore+e.newMatches.length-e.lostMatches.length
    || !unique(shifts.map(t=>t.before.pos)) || !unique(shifts.map(t=>t.after.pos))
    || shifts.some(t=>!natural(t.before.color) || !natural(t.after.color)
      || t.requiredColor!==undefined && !natural(t.requiredColor))) return;
  const [dx,dy]=exposureBearings[e.afterFacing]!;
  if(dx && dy)return;
  const gain:Point[]=[], loss:Point[]=[], arrivals:Point[]=[], recolored:Point[]=[];
  let reoccupied=false;
  const lines:Clause[]=[
    same(e.beforeActor,e.afterActor)
      ? action('stay',{subject:noun('cursor'),tense:'past',location:cell(e.afterActor)})
      : action('move',{subject:noun('cursor'),tense:'past',origin:cell(e.beforeActor),
        destination:{preposition:'to',term:cell(e.afterActor)}}),
    action('point',{subject:noun('beam'),tense:'past',manner:dx<0?'left':dx>0?'right':dy<0?'up':'down'})
  ];
  for(const {before,after,requiredColor:required} of shifts){
    const p=after.pos, old=shifts.find(t=>same(t.before.pos,p))?.before;
    if(!same(before.pos,p)){
      if(Math.abs(before.pos[0]-p[0])+Math.abs(before.pos[1]-p[1])!==1)return;
      if(old)reoccupied=true;
    }else if(before.color===after.color)return;
    const at=cell(p), receiver=noun('receiver',{location:at});
    const was=required!==undefined && old?.color===required, now=after.color===required;
    if(!old)arrivals.push(p);
    else if(old.color!==after.color)recolored.push(p);
    if(was && now){
      lines.push(action('keep',{subject:receiver,tense:'past',object:noun('match',{article:'its'})}));
      continue;
    }
    if(old?.color===after.color)continue;
    const effect=old ? action('change',{subject:noun('color',{location:at}),tense:'past',
      origin:color(old.color),destination:{preposition:'to',term:color(after.color)}})
      : action('occupy',{subject:noun('piece',{article:'a',ink:after.color}),object:at,tense:'past'});
    if(now){
      gain.push(p);
      lines.push(relate('so',effect,action('match',{subject:noun('piece'),object:noun('receiver')}),'comma'));
    }else if(was){
      loss.push(p);
      lines.push(relate('so',effect,action('lose',{subject:noun('receiver'),tense:'past',
        object:noun('match',{article:'its'})}),'comma'));
    }else lines.push(effect);
  }
  if(!reoccupied || !equalSites(gain,e.newMatches) || !equalSites(loss,e.lostMatches)
    || !equalSites(arrivals,e.moved) || !equalSites(recolored,e.recolored))return;
  const copy=captureChoiceRationale(receptionClarityChoice(f,c.evidence,f.display),c.capturedAt);
  if(!copy || copy.criterion!==c.criterion || !same(copy.facts,c.facts)
    || !same(copy.clause,c.clause) || !same(copy.expected,c.expected))return;
  return sentences(...lines,action('hold',{subject:count('receiver',e.filledAfter,e.total),
    object:noun('piece',{article:e.filledAfter===1?'a':undefined,modifier:'matching',plural:e.filledAfter===1?undefined:true})}));
}
