import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeRows, NativeBox } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, input, noun, pair, sentences, site, type Clause } from './reasoning-english.ts';
import { shiftedMask } from './probe-mask.ts';
import { validRestoration } from './restored-regions.ts';
import { readInputReturn } from './input-return.ts';

/** Recompute from both settled boards. A changed drawing is not a displacement. */
export function probeRegionFinding(choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  { before, after }: { before: NativeRows; after: NativeRows }): Clause | undefined {
  const framed = choice.criterion === 'frames.identify_unmeasured_rigid_control';
  const recall = choice.criterion === 'panel.recheck_prior_level_direction';
  if (!recall && !framed && !choice.criterion.startsWith('input.')) return;
  const key = 'ACTION' + receipt.command, ref = receipt.nativeCheck?.observationRef;
  if (!ref || receipt.command < 1 || receipt.command > 4 || receipt.translation || receipt.restart || receipt.gameOver
    || receipt.fromLevel !== receipt.toLevel || receipt.fromLevel !== choice.capturedAt.level
    || !before.length || before.length !== after.length || before.some((r,i) => r.length !== after[i]?.length || r.length !== before[0]!.length)) return;
  const f = choice.facts;
  if (recall) {
    const remembered = (f.source as { recalledDirection?: { inputs?: string[] } })?.recalledDirection;
    if ((f.command as { action_ref?: string })?.action_ref !== key || !remembered?.inputs?.includes(key)) return;
    const changes = measureChangedRegions(before, after);
    if (changes.totalPixels !== receipt.changes?.totalPixels || changes.regions.length !== receipt.changes.regionCount) return;
    return shiftedMask(before, after);
  }
  const proof = readInputReturn(receipt.nativeCheck?.observationFacts, choice.capturedAt.observationRef, ref);
  if (framed ? !f.priorEdit || f.input !== key : !proof || proof.command !== key || f.depth !== 0
      || (f.comparison as { probe?: string })?.probe !== key || !proof.sameCommands) return;
  const { regions, totalPixels } = measureChangedRegions(before, after);
  if (!regions.length || regions.length > (framed ? 4 : 3) || totalPixels !== receipt.changes?.totalPixels
    || regions.length !== receipt.changes.regionCount) return;
  const at = (x: number,y: number) => site(x+1,y+1,'pixel');
  if (framed) {
    const boxes = (f.model as { pair?: { sites?: NativeBox[] } })?.pair?.sites;
    if (!boxes || boxes.length !== 2 || !boxes.every(b => b.length === 4 && b.every(Number.isSafeInteger)
      && b[0] >= 0 && b[1] >= 0 && b[2] < before[0]!.length && b[3] < before.length && b[2] >= b[0] && b[3] >= b[1])) return;
    const [changed, stable] = boxes;
    if (!changed || !stable || !(changed[2] < stable[0] || stable[2] < changed[0] || changed[3] < stable[1] || stable[3] < changed[1])) return;
    if (regions.length === 4 && regions.every(({box:[l,t,r,b]}) => boxes.every(
      ([x,y,u,v]) => l>u || r<x || t>v || b<y))) {
      return sentences(action('change',{subject:input(receipt.command),object:count('pixel',totalPixels),
          destination:{preposition:'in',term:count('region',regions.length,undefined,'separate')},tense:'past'}),
        action('stay',{subject:noun('pattern',{modifier:'both'}),state:'unchanged',tense:'past'}),
        action('remain',{subject:noun('movement',{of:noun('piece',{article:'a'})}),state:'unconfirmed'}));
    }
    if (regions.length > 3 || !regions.every(({box:[l,t,r,b]}) => l >= changed[0] && t >= changed[1] && r <= changed[2] && b <= changed[3])) return;
    const pattern = (b: NativeBox) => noun('pattern', { location: at(b[0],b[1]) });
    return sentences(action('change', { subject: input(receipt.command), object: pattern(changed), tense: 'past',
      extent: count('pixel',totalPixels) }),
      action('stay', { subject: pattern(stable), state: 'unchanged', tense: 'past' }),
      action('remain', { subject: noun('movement', { of: noun('piece', { article: 'a' }) }), state: 'unconfirmed' }));
  }
  if (!proof || proof.changedPixels !== totalPixels || proof.changedRegions !== regions.length) return;
  const changes = regions.map(({box:[l,t,r,b],pixels}) => pixels === 1
    ? action('change', { subject: at(l,t), origin:color(before[t]![l]!),
        destination:{preposition:'to',term:color(after[t]![l]!)}, tense:'past' })
    : action('change', { subject:count('pixel',pixels,undefined,'connected'), destination: { preposition:'between', term:pair(at(l,t),at(r,b)) },
        tense:'past' }));
  const restored = proof.restored;
  if (restored && regions.some(region=>validRestoration(restored,proof.beforeRef,region,before,after))) {
    changes.push(action('reverse', { subject:input(receipt.command), tense:'past',
      object:noun('colorChange',{plural:true}), origin:input(Number(restored.original.slice(6))),
      destination:{preposition:'on',term:count('pixel',restored.pixels,restored.pixels)} }));
  }
  return sentences(...changes, action('stay', { subject:noun('command',{modifier:'available',plural:true}), state:'unchanged', tense:'past' }));
}
