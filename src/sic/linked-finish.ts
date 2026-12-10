import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { action, count, noun, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

const same = (a: unknown,b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(v => Number.isSafeInteger(v) && v >= 0);
const at = (p: NativePoint) => site(p[0]+1,p[1]+1,'pixel');

/** The native guard distinguishes a verified pose from a visible change in a target.
 * The latter can close a level before the predicted alignment. Never substitute
 * the settled board of the next level for the recorded animation frame. */
export function linkedFinish(f: Readonly<Record<string,unknown>>, choice: CapturedChoiceRationale, afterRef: string,
  before: NativeRows, frames: readonly NativeRows[]): Clause | undefined {
  const {goal,frame,marks,earlier}=f, facts=choice.facts;
  if (f.schema!=='sic.linked-finish.v1' || f.beforeRef!==choice.capturedAt.observationRef || f.afterRef!==afterRef
    || !point(goal) || !same(goal,facts.goal) || typeof frame!=='number' || !Number.isSafeInteger(frame)) return;
  const image=frames[frame];
  if (!image || image[goal[1]]?.[goal[0]] === undefined) return;
  const source=reference('frame',frame+1);
  const done=action('complete',{subject:such('SIC'),object:reference('level',choice.capturedAt.level),tense:'past'});
  const piece=noun('piece',{modifier:'central'});
  if (f.kind==='midpoint') {
    const {active,passive}=f;
    if (choice.criterion!=='linked_marker.align' || facts.dotted!==true || !point(active) || !point(passive)
      || !same(facts.target,active) || !same(facts.passive,passive) || !same(facts.prediction,goal)
      || !active.every((v,i)=>Math.floor((v+passive[i]!)/2)===goal[i])) return;
    return sentences(action('show',{subject:source,content:action('reach',{subject:piece,tense:'past',
      object:noun('destination',{modifier:'dotted',location:at(goal)})})}),
      action('be',{subject:noun('center',{article:'its'}),tense:'past',
        location:noun('midpoint',{of:count('marker',2,2)})}),done);
  }
  if (!choice.criterion.startsWith('linked_group.') || facts.selecting!==false || facts.pickupQuarters!==null
    || !Array.isArray(marks) || !marks.length || !marks.every(point) || new Set(marks.map(p=>p.join(','))).size!==marks.length
    || !Array.isArray(earlier) || !earlier.every(point) || !same(earlier,facts.earlierContacts)
    || !marks.every(([x,y])=>before[y]?.[x]!==undefined && image[y]?.[x]!==undefined)) return;
  const changed=marks.filter(([x,y])=>before[y]![x]!==image[y]![x]).length;
  if (!changed) return;
  const held=earlier.length ? [action('stay',{subject:count('contact',earlier.length,undefined,'earlier'),state:'unchanged',tense:'past'})] : [];
  const target=noun('destination',{location:at(goal)});
  if (f.kind==='contact' && same(goal,facts.nextCenter) && new Set(marks.map(([x,y])=>image[y]![x])).size===1)
    return sentences(action('show',{subject:source,content:relate('and',
      action('reach',{subject:piece,object:target,tense:'past'}),
      action('change',{subject:noun('mark',{plural:true,article:'its'}),object:noun('color',{article:undefined}),tense:'past'}))}),...held,done);
  const {overlap,predicted}=f;
  if (f.kind!=='reaction' || !earlier.length || changed!==f.changed || !point(predicted) || !same(predicted,facts.nextCenter)
    || same(goal,predicted) || typeof overlap!=='number' || !Number.isSafeInteger(overlap) || overlap<1 || overlap>marks.length) return;
  return sentences(action('change',{subject:count('mark',changed),object:noun('color',{article:undefined}),tense:'past',
    location:target,destination:{preposition:'in',term:source}}),...held,
    action('cover',{subject:noun('footprint',{modifier:'projected',location:at(predicted)}),object:count('mark',overlap),tense:'would'}),
    action('advance',{subject:noun('game'),tense:'past',destination:{preposition:'before',term:noun('alignment',{modifier:'projected'})}}),
    action('remain',{subject:noun('contact'),state:'unconfirmed'}),
    relate('but',done,action('remain',{subject:noun('position',{modifier:'final',of:piece}),state:'unknown'}),'comma'));
}
