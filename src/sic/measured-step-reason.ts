import { splitReason } from './split-material-step.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CodeProgramFacts } from './choice-program-rationales.ts';
import { action, color, count, noun, reference, sentences, site, type Clause } from './reasoning-english.ts';

const natural = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const point = (p: unknown): p is [number, number] => Array.isArray(p) && p.length === 2 && p.every(natural);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// Reconstruct a single edit from the captured words, never from the
// command's return. The instruction is executed only on a subsequent run.
export function measuredEdit(c: CapturedChoiceRationale) {
  if (c.criterion !== 'code.prepare_measured_route') return;
  const f = c.facts as unknown as CodeProgramFacts & { settingCount: number; settingBox: number[] };
  const { program, wanted, column, bit, remainingEdits, selected, nextOn, effect, settingCount: width, settingBox: box } = f;
  if (f.phase !== 'edit' || f.waiting || f.hazard || f.restart || f.routeSelection?.kind !== 'fewest_edits'
    || !natural(width) || !width || width > 24 || !point(selected) || !natural(column) || !natural(bit)
    || !Array.isArray(box) || box.length !== 4 || !box.every(natural) || box[0]! > box[2]! || box[1]! > box[3]!
    || !same(selected,[Math.floor((box[0]! + box[2]!)/2),Math.floor((box[1]! + box[3]!)/2)])
    || !Array.isArray(program) || !Array.isArray(wanted) || program.length !== f.columns || wanted.length !== program.length
    || column >= f.columns || bit >= width || typeof nextOn !== 'boolean' || !natural(remainingEdits)
    || !natural(f.routeSelection.edits) || f.routeSelection.edits < remainingEdits
    || !effect?.ref || !c.evidence.includes(effect.ref) || !Array.isArray(f.effects)
    || !point(f.target) || !!f.projected !== !!c.continuation) return;
  const prior = c.continuation;
  if (prior && (prior.matched !== true || prior.guard !== 'current_program_bound' || prior.reason !== 'program_edit_observed'
    || prior.observationRef !== c.capturedAt.observationRef || prior.action !== c.capturedAt.sequence)) return;
  const measured = f.effects.filter(e => e?.word === wanted[column]);
  const e = measured[0];
  if (measured.length !== 1 || !e || e.ref !== effect.ref || !same(e.motion, effect.motion) || e.hue !== effect.hue
    || e.turn !== effect.turn || e.resize !== effect.resize || !Array.isArray(e.motion) || e.motion.length !== 2
    || !e.motion.every(Number.isSafeInteger)) return;
  let edits = 0, current = 0;
  for (let i=0; i<program.length; i++) {
    const a = Number(program[i]), b = Number(wanted[i]);
    if (String(a) !== program[i] || String(b) !== wanted[i] || !natural(a) || !natural(b) || Math.max(a,b) >= 2 ** width) return;
    for (let j=0; j<width; j++) {
      const mask = 2 ** (width - j - 1);
      if (!((a ^ b) & mask)) continue;
      if (!edits && (i !== column || j !== bit || !!(b & mask) !== nextOn)) return;
      edits++;
      if (i === column) current++;
    }
  }
  if (edits !== remainingEdits || !current) return;
  return { f, selected, nextOn, effect, width, current, stage: reference('step',column+1),
    target: site(f.target[0]+1,f.target[1]+1) };
}

function programReason(c: CapturedChoiceRationale) {
  const edit = measuredEdit(c);
  if (!edit) return;
  const { f, selected, nextOn, effect, width, current, stage, target } = edit;
  const [dx,dy] = effect.motion as [number,number];
  const { turn, resize, hue } = effect;
  const shift = Math.abs(dx) + Math.abs(dy);
  if ([!!shift, !!turn, !!resize, hue !== undefined].filter(Boolean).length !== 1) return;
  const piece = noun('piece');
  const aim = noun('target', { location: target });
  let why: Clause;
  if (hue !== undefined) {
    if (width < 2 || !natural(hue) || f.goalPose?.hue !== hue || !nextOn || f.wanted?.[f.column!] !== String(2 ** width - 1)) return;
    why = action('require', { subject: noun('instruction', { location: stage }), object: count('switch', width, width, undefined, 'active'),
      purpose: action('match', { object: noun('target', { ink: hue }) }) });
  } else if (shift === 1) {
    why = action('require', { subject: stage, object: noun('move', { article: 'a',
      modifier: dx < 0 ? 'leftward' : dx > 0 ? 'rightward' : dy < 0 ? 'upward' : 'downward' }),
      purpose: action('reach', { object: aim }) });
  } else if (turn === 1) {
    why = action('rotate', { subject: stage, tense: 'should', object: piece, manner: 'clockwise',
      destination: { preposition: 'by', term: count('turn',1,undefined,'quarter') },
      purpose: f.goalPose ? action('match', { object: noun('orientation',{of:aim}) }) : action('reach',{object:aim}) });
  } else if (resize === -1 || resize === 1) {
    why = action(resize < 0 ? 'reduce' : 'increase', { subject: stage, tense: 'should', object: noun('size',{of:piece}),
      destination: { preposition: 'by', term: count('cell',1) }, purpose: f.goalPose ? action('match',{object:noun('size',{of:aim})}) : action('reach',{object:aim}) });
  } else return;
  const control = reference('switch', f.bit! + 1);
  return sentences(why, action('remain', { subject: count('edit',current),
    destination: { preposition: 'in', term: noun('instruction', {article:'this'}) } }),
    action(nextOn ? 'activate' : 'deactivate', { object: control, location: site(selected[0]+1, selected[1]+1),
      ...(current > 1 ? {} : {purpose:action('complete',{object:noun('pattern',{modifier:'measured'})})}) }));
}

// Agreement on a repair is independent of the number of earlier clicks
// that actually produced this color. Never count a projected prefix.
function repairReason(c: CapturedChoiceRationale) {
  const f = c.facts;
  if (c.continuation || f.continuation || !f.unchangedSources || !point(f.point) || !natural(f.expected)
    || !natural(f.before) || f.before === f.expected || !natural(f.fits) || f.fits < 2 || f.support !== f.fits
    || !Array.isArray(f.sources) || f.sources.length !== f.support || !f.sources.every(s => point(s?.point) && s.value === f.expected)
    || new Set([f.point,...f.sources.map(s=>s.point)].map(p=>p.join())).size !== f.fits+1
    || !Array.isArray(f.candidates) || f.candidates.length < 2 || !same(f.candidates[0]?.point,f.point)
    || !Array.isArray(f.priorRewrites) || !f.effectSupportScope) return;
  const [x,y] = f.point;
  if (!f.candidates.every(o => o?.support === f.support && point(o.point)
    && (o.point[0] > x || o.point[0] === x && o.point[1] >= y))
    || new Set(f.candidates.map(o=>o.point.join())).size !== f.candidates.length) return;
  const trials = f.priorRewrites;
  if (!trials.every(t => t?.address && t.ref && c.evidence.includes(t.ref) && natural(t.expected) && t.actual === t.expected
    && t.expected !== f.before && Array.isArray(t.hypotheses) && t.hypotheses.includes('observed_local_rewrite'))
    || new Set(trials.map(t=>t.address)).size !== trials.length) return;
  const matches = trials.filter(t=>t.expected === f.expected).length;
  if (matches !== f.sameColor || f.stepEffectKnown !== (trials.length >= 2 && matches > 0)) return;
  const selected = noun('cell',{ink:f.before,location:site(x+1,y+1,'pixel')});
  return sentences(action('predict',{subject:count('model',f.fits,undefined,'retained'),object:color(f.expected),
      destination:{preposition:'for',term:selected}}),
    action('rank',{subject:noun('boardOrder',{article:undefined}),object:noun('cell',{article:'this'}),state:'first',
      destination:{preposition:'among',term:count('repair',f.candidates.length,undefined,'tied')}}),
    ...(trials.length === 1 ? [action('produce', { subject: noun('click', { article: 'a', modifier: 'earlier' }),
      object: color(trials[0].expected), origin: color(f.before), tense: 'past' })]
      : trials.length ? [action('produce', { subject: count('click', matches, trials.length > matches ? trials.length : undefined, 'earlier'),
        object: color(f.expected), origin: color(f.before), tense: 'past' })] : []),
    f.stepEffectKnown ? action('use',{object:noun('change',{modifier:'measured'}),purpose:action('restore',{object:noun('pattern')})})
      : action('test',{subject:noun('click',{article:'this'}),object:noun('change',{modifier:'predicted'}),manner:'in place'}));
}

export function measuredStepReason(c: CapturedChoiceRationale): Clause | undefined {
  if (c.criterion === 'merge-for-demand.material-compatibility-and-preservation.v1') return splitReason(c);
  if (c.criterion === 'code.prepare_measured_route') return programReason(c);
  if (c.criterion === 'field-repair.model-consensus-and-independent-rewrite.v1') return repairReason(c);
}
