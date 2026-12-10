import type { NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import type { ChoiceRationale } from './choice-rationale.ts';
import type { ReceptionDisplayFacts } from './choice-reception-clarity.ts';
import type { ReceptionChoiceFacts } from './choice-delivery-rationales.ts';
import { exposureBearings } from './coupled-exposure.ts';
import { action, check, color, count, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Facts = ReceptionChoiceFacts & { display?: ReceptionDisplayFacts };
type Guard = { readonly matched: boolean | null; readonly reason: string | null };
const at=([x,y]:Point)=>site(x+1,y+1);
const valid=(p:Point)=>Array.isArray(p) && p.length===2 && p.every(n=>Number.isSafeInteger(n) && n>=0);
const ink=(n:number)=>Number.isSafeInteger(n) && n>=0;
const same=(a:Point,b:Point)=>a[0]===b[0] && a[1]===b[1];
const step=(a:Point,b:Point)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
const to=(term:Term)=>({preposition:'to' as const,term});
const beam=()=>noun('beam');
const piece=(c:number,pos?:Point)=>noun('piece',{ink:c,...(pos?{location:at(pos)}:{})});
const cursor=(p:Point,q:Point)=>same(p,q)
  ? action('stay',{subject:noun('cursor'),location:at(q),tense:'past'})
  : action('move',{subject:noun('cursor'),origin:at(p),destination:to(at(q)),tense:'past'});
const matching=(filled:number,total:number)=>total===1&&filled===0
  ? action('hold',{subject:noun('receiver'),negative:true,object:noun('piece',{modifier:'matching',article:'a'})})
  : action('hold',{subject:count('receiver',filled,total),
  object:noun('piece',{modifier:'matching',plural:filled===1?undefined:true,article:filled===1?'a':undefined})});

function direction([x,y]:Point): ReturnType<typeof action>['manner'] {
  return y<0 ? x<0?'up and left':x>0?'up and right':'up'
    : y>0 ? x<0?'down and left':x>0?'down and right':'down'
    : x>0?'right':x<0?'left':undefined;
}

// Replace only a bearing tied to this command and this cursor origin.
// Keep all other checks (including the projected color and match count).
export function withReceptionBearing<T extends ChoiceRationale|undefined>(choice:T):T {
  if(!choice?.criterion.startsWith('reception_detail.reception.') || choice.invalid || !choice.expected)return choice;
  const facts=choice.facts as unknown as Facts, e=facts.exposure;
  if(facts.kind==='orient' && facts.receiver && facts.target && facts.direction && facts.dial && facts.display?.expectedPiece
    && facts.display.expectedActor && same(facts.display.expectedActor,facts.actor)
    && same(facts.display.controlPoint??[-1,-1],facts.dial.point)
    && facts.direction.every((n,i)=>n===Math.sign(facts.dial!.vector[i]!))
    && Math.abs(facts.direction[0])+Math.abs(facts.direction[1])===1
    && facts.distance && facts.distance>1 && Number.isInteger(facts.distance)
    && facts.target.color!==facts.receiver.color && facts.display.expectedPiece.color===facts.receiver.color
    && facts.direction.every((n,i)=>facts.target!.pos[i]!+n*facts.distance! ===facts.receiver!.pos[i]!
      && facts.target!.pos[i]!+n===facts.display!.expectedPiece!.pos[i]!)) {
    const source=piece(facts.target.color,facts.target.pos);
    const target=noun('receiver',{ink:facts.receiver.color,location:at(facts.receiver.pos)});
    const manner=direction(facts.direction);
    const clause=sentences(action('move',{subject:source,tense:'must',manner,extent:count('square',facts.distance),
      purpose:action('reach',{object:target})}),
      action('point',{object:beam(),manner,purpose:check(relate('and',
        action('move',{subject:noun('piece'),destination:to(at(facts.display.expectedPiece.pos))}),
        action('become',{subject:noun('piece',{article:'this'}),object:color(facts.display.expectedPiece.color)})))}));
    return JSON.parse(JSON.stringify({...choice,clause}));
  }
  if(!e || facts.kind!=='exposure' || !valid(e.afterActor) || !same(facts.actor,e.beforeActor))return choice;
  const vector=exposureBearings[e.afterFacing];
  if(!vector || !vector[0] || !vector[1])return choice;
  const manner=direction(vector);
  const target=at([e.afterActor[0]+vector[0],e.afterActor[1]+vector[1]]);
  const refine=(c:Clause):Clause=>{
    if(c.kind==='sentences')return sentences(...c.clauses.map(refine));
    if(c.kind==='test')return {...c,prediction:refine(c.prediction)};
    if(c.kind==='action' && c.verb==='point' && c.subject?.kind==='noun' && c.subject.head==='beam'
      && c.destination?.preposition==='toward' && JSON.stringify(c.destination.term)===JSON.stringify(target))
      return action('point',{subject:beam(),manner,...(c.tense?{tense:c.tense}:{})});
    return c;
  };
  let clause=refine(choice.clause);
  const changes=facts.display?.changes;
  if(e.continuedFrom && e.omission?.result==='incomplete' && e.next?.matches.length===1 && e.next.after>0
    && e.beforeFacing!==e.afterFacing && same(e.beforeActor,e.afterActor)
    && !e.lostMatches.length && !e.newMatches.length && changes?.length===1 && clause.kind==='sentences'){
    const first=clause.clauses.find(c=>c.kind==='link' && c.relation==='so');
    const last=clause.clauses.at(-1);
    const c=changes[0]!;
    if(first && last?.kind==='action' && last.negative && same(c.before.pos,c.after.pos) && c.before.color!==c.after.color){
      clause=sentences(first,relate('so',action('point',{object:beam(),manner}),
        action('become',{subject:piece(c.before.color,c.before.pos),tense:'can',object:color(c.after.color)})),
        action('produce',{subject:noun('route'),tense:'should',object:noun('match',{article:'a',location:at(e.next.matches[0]!)}),
          destination:{preposition:'after',term:count('command',e.next.after,undefined,'additional')}}),last);
    }
  }
  return JSON.parse(JSON.stringify({...choice,clause,expected:refine(choice.expected)}));
}

// The single-piece follow and beam guards verify the actual cursor, piece
// position and color. Only the beam guard also confirms its orientation.
function observedSingle(f:Facts,reason:string|null):Clause|undefined {
  const before=f.target, after=f.display?.expectedPiece, end=f.display?.expectedActor, receiver=f.receiver;
  if(!before || !after || !end || !f.direction || !receiver || !valid(before.pos) || !valid(after.pos)
    || !valid(end) || !valid(receiver.pos) || !ink(before.color) || !ink(after.color)
    || !step(before.pos,after.pos) || !f.direction.every((d,i)=>before.pos[i]!+d===after.pos[i]))return;
  const total=matching(Number(same(receiver.pos,after.pos) && receiver.color===after.color),1);
  if(f.kind==='follow' && reason==='adjacent_piece_kept_its_offset' && before.color===after.color
    && step(f.actor,before.pos) && f.direction.every((d,i)=>f.actor[i]!+d===end[i]))
    return sentences(cursor(f.actor,end),relate('and',
      action('move',{subject:piece(before.color),origin:at(before.pos),destination:to(at(after.pos)),tense:'past'}),
      action('keep',{object:noun('offset',{article:'its'}),tense:'past'})),total);
  if(f.kind==='orient' && reason==='light_moved_piece_while_cursor_stayed' && same(f.actor,end)
    && before.color!==after.color && after.color===receiver.color && direction(f.direction))
    return sentences(cursor(f.actor,end),action('point',{subject:beam(),tense:'past',manner:direction(f.direction)}),
      relate('and',action('move',{subject:piece(before.color),origin:at(before.pos),destination:to(at(after.pos)),tense:'past'}),
        action('become',{object:color(after.color),tense:'past'})),total);
}

// The named native guard is the result of observeExposure -> exposureMatches:
// it checks the visible cursor, dial, every colored piece and every receiver
// against the retained state. A generic positive check or a level transition
// cannot supply that evidence. Never read the next board as a winning frame.
export function observedReception(choice:ChoiceRationale|undefined, guard:Guard|null|undefined, won=false):Clause|undefined {
  if(won || guard?.matched!==true || !choice?.criterion.startsWith('reception_detail.reception.')
    || choice.invalid || !choice.evidence.length)return;
  const f=choice.facts as unknown as Facts, e=f.exposure, changes=f.display?.changes;
  if(!valid(f.actor))return;
  if(!e)return observedSingle(f,guard.reason);
  if(f.kind!=='exposure' || guard.reason!=='cursor_exposure_and_piece_positions_confirmed' || !changes
    || !valid(e.beforeActor) || !same(f.actor,e.beforeActor) || !valid(e.afterActor)
    || !exposureBearings[e.beforeFacing] || !exposureBearings[e.afterFacing]
    || !Number.isSafeInteger(e.total) || e.total<1 || ![e.filledBefore,e.filledAfter].every(n=>Number.isInteger(n)&&n>=0&&n<=e.total)
    || e.filledAfter===e.total || e.filledAfter!==e.filledBefore+e.newMatches.length-e.lostMatches.length
    || ![...e.newMatches,...e.lostMatches,...e.recolored,...e.moved].every(valid)
    || changes.some(c=>!valid(c.before.pos) || !valid(c.after.pos) || !ink(c.before.color) || !ink(c.after.color)
      || c.requiredColor!==undefined&&!ink(c.requiredColor)))return;
  const points=(cells:readonly Point[])=>new Set(cells.map(p=>p.join(','))).size===cells.length;
  const sameSet=(a:readonly Point[],b:readonly Point[])=>a.length===b.length && points(a) && points(b) && a.every(p=>b.some(q=>same(p,q)));
  if(!points(changes.map(c=>c.before.pos)) || !points(changes.map(c=>c.after.pos))
    || !points([...e.lostMatches,...e.newMatches]) || changes.length>e.total)return;
  // A chain that reoccupies a square does not justify identifying a
  // translated individual from the visible color at that square.
  if(!sameSet(changes.filter(c=>!same(c.after.pos,c.before.pos)).map(c=>c.after.pos),e.moved)
    || !sameSet(changes.filter(c=>same(c.after.pos,c.before.pos) && c.before.color!==c.after.color).map(c=>c.after.pos),e.recolored)
    || changes.some(c=>!same(c.after.pos,c.before.pos) && (!step(c.before.pos,c.after.pos)
      || changes.some(d=>same(d.before.pos,c.after.pos))))
    || !sameSet(changes.filter(c=>c.requiredColor===c.after.color).map(c=>c.after.pos),e.newMatches)
    || e.lostMatches.some(p=>!changes.some(c=>same(c.before.pos,p))))return;
  const clauses:Clause[]=[cursor(e.beforeActor,e.afterActor)];
  if(e.beforeFacing!==e.afterFacing)
    clauses.push(action('point',{subject:beam(),tense:'past',manner:direction(exposureBearings[e.afterFacing]!)}));
  if(!changes.length) clauses.push(action('remain',{subject:pair(noun('position',{plural:true}),
    noun('color',{plural:true,of:noun('piece',{plural:true})})),state:'unchanged',tense:'past'}));
  for(const {before,after,requiredColor} of changes){
    const moved=!same(before.pos,after.pos), recolored=before.color!==after.color;
    if(!moved && !recolored)return;
    const movement=action('move',{subject:piece(before.color),origin:at(before.pos),destination:to(at(after.pos)),tense:'past'});
    const shade=action('become',{...(!moved?{subject:piece(before.color,after.pos)}:{}),object:color(after.color),tense:'past'});
    const effect=moved && recolored?relate('and',movement,shade):moved?movement:shade;
    if(requiredColor===after.color)clauses.push(relate('so',effect,action('match',{subject:noun('piece',{article:'this'}),
      object:noun('receiver')}),'comma'));
    else {
      clauses.push(effect);
      if(requiredColor!==undefined)clauses.push(action('require',{subject:noun('receiver',{location:at(after.pos)}),
        object:piece(requiredColor)}));
    }
  }
  for(const p of e.lostMatches)clauses.push(action('lose',{subject:noun('receiver',{location:at(p)}),
    object:noun('match',{article:'its'}),tense:'past'}));
  return sentences(...clauses,matching(e.filledAfter,e.total));
}
