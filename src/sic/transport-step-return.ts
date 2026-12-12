import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { bodiesAt, type CoverageMovementStep } from './observed-coverage.ts';
import { readTravelGrid, type ObservedTravel } from './observed-travel-frontier.ts';
import { action, count, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

const cell = (at:string) => { const [x,y] = at.split(',').map(Number); return site(x!+1,y!+1,'pixel'); };
type Leg = Pick<CoverageMovementStep,'before'|'after'|'reading'>;
type Facts = { grid?:ObservedTravel['grid']; actor:string; command?:string; target:string; departure?:string;
  projection?:Leg; step?:CoverageMovementStep; landing?:string };

// Read the returned grid afresh. Never look for the actor only at the
// predicted destination. A change of level needs its own animation witness.
export function transportStepReturn(choice:CapturedChoiceRationale, r:DirectionalReturn, won:boolean,
  boards?: {before:NativeRows;after:NativeRows}):Clause|undefined {
  const travel = ['travel.approach_separation','travel.test_separation','travel.rank_contact'].includes(choice.criterion);
  if (!travel && !choice.criterion.startsWith('coverage.')) return;
  const f=choice.facts as unknown as Facts, at=choice.capturedAt, receipt=r.nativeCheck;
  const leg=f.step??f.projection, reading=leg?.reading, grid=travel?f.grid:reading?.grid;
  if (!boards || !choice.expected || !grid || !Number.isSafeInteger(grid.pitch) || grid.pitch<=0 || !grid.phase
    || won || r.restart || r.gameOver || at.level!==r.fromLevel || r.toLevel!==r.fromLevel || r.sequence!==at.sequence+1
    || receipt?.family!=='sic_public_input_exploration' || !receipt.observationRef || receipt.observationRef===at.observationRef
    || !choice.evidence.length || (f.step?.command?.action_ref??f.command)!=='ACTION'+r.command) return;
  const initial=readTravelGrid(boards.before,grid), returned=readTravelGrid(boards.after,grid);
  const start=initial.pieces[0], end=returned.pieces[0];
  if (initial.pieces.length!==1 || returned.pieces.length!==1 || !start || !end || start===end
    || start!==(travel?f.actor:leg?.before?.actor) || end!==(travel?f.landing:leg?.after?.actor)) return;
  const move=action('move',{subject:noun('piece',{modifier:'controlled'}),tense:'past',
    origin:cell(start),destination:{preposition:'to',term:cell(end)}});
  if (travel) {
    if (!initial.cells.has(f.target)) return;
    if (choice.criterion==='travel.rank_contact') return sentences(move, end===f.target
      ? action('reach',{subject:noun('piece',{modifier:'controlled'}),object:noun('target',{location:cell(f.target)}),tense:'past'})
      : action('be',{subject:noun('target',{modifier:'projected'}),location:cell(f.target)}));
    const object=initial.cells.get(f.target)!, now=returned.cells.get(f.target), vacated=returned.cells.get(start);
    if (!now || !vacated || new Set(object).size<2 || object.join()!==now.join() || object.join()===vacated.join()) return;
    const unchanged=action('stay',{subject:noun('pattern',{location:cell(f.target)}),manner:'in place',tense:'past'});
    if (choice.criterion==='travel.approach_separation') return sentences(move,unchanged);
    if (f.departure!==start || receipt.matched!==false || !vacated.every(ink=>ink===grid.floor)) return;
    return sentences(move,relate('and',unchanged,action('follow',{negative:true,subject:noun('object'),
      destination:{preposition:'into',term:cell(start)},tense:'past'})));
  }
  if (!reading?.layout || !reading.body || !leg?.before || !leg.after || receipt.matched===false) return;
  const {body,layout}=reading;
  const before=bodiesAt(initial.cells,body,layout), after=bodiesAt(returned.cells,body,layout);
  if (!before.length || before.length!==after.length || before.slice().sort().join(';')!==leg.before.arrangement.split(';').sort().join(';')
    || after.slice().sort().join(';')!==leg.after.arrangement.split(';').sort().join(';')) return;
  const left=before.filter(p=>!after.includes(p)), entered=after.filter(p=>!before.includes(p));
  if (left.length>1 || entered.length!==left.length) return;
  const pieces=noun('piece',{modifier:'movable',plural:true});
  const displacement=left.length ? action('move',{subject:noun('piece',{modifier:'movable',article:'a'}),
    tense:'past',origin:cell(left[0]!),destination:{preposition:'to',term:cell(entered[0]!)}})
    : action('stay',{subject:pieces,manner:'in place',tense:'past'});
  const held=layout.marks.filter(p=>after.includes(p));
  return sentences(move,displacement,action('occupy',{subject:pieces,tense:'past',object:count('mark',held.length,layout.marks.length),
    ...(held.length?{location:held.length===1?cell(held[0]!):termList(...held.map(cell))}:{})}));
}
