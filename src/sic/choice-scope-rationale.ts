import type { PredictionContrast } from './coherence-probe.ts';
import type { SearchComparison } from './inner-voice-information.ts';
import { assessHypothesisPartition } from './discriminating-experiment.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

export type ScopeChoiceBasis = 'known_split' | 'dense_probe' | 'known_navigation' | 'unknown_access' | 'single_candidate' | 'first_candidate';
export interface ScopeOptionFacts {
  point: readonly [number, number];
  shape?: string;
  color?: number;
  group: readonly number[];
  inside: number;
  outside: number;
  worstRemaining: number;
  mode: 'test' | 'navigate' | 'unmeasured' | 'candidate';
  effectRef?: string;
  markPixels?: number;
  markColumns?: number;
  density?: number;
}
export interface ScopeChoiceFacts {
  basis: ScopeChoiceBasis;
  objective: 'find_global_response_member';
  hypothesis: 'one_member_causes_global_response';
  selected: ScopeOptionFacts;
  /** The exact eligible ordering considered by the selecting branch. */
  compared: readonly ScopeOptionFacts[];
  possible: readonly number[];
  focus: readonly number[];
  totalSites: number;
  knownSplits: number;
  contrast?: PredictionContrast;
  search?: SearchComparison & { via: ScopeOptionFacts };
  posterior?: { ref: string; previousCount: number; response: 'LOCAL' | 'GLOBAL' };
}

export function scopeOptionFacts(choice: Omit<ScopeOptionFacts, 'inside' | 'outside' | 'worstRemaining'> & { worstRemaining?: number },
  possible: readonly number[]): ScopeOptionFacts {
  const inside = possible.filter(member => choice.group.includes(member)).length, outside = possible.length - inside;
  return { ...choice, inside, outside, worstRemaining: choice.worstRemaining ?? assessHypothesisPartition([inside, outside])?.remaining ?? 0 };
}

/** The chosen command and its native ordering are inputs, never recomputed here.
 * A missing effect receipt stays a diagnostic gap; it cannot become a claim of
 * learned behavior merely because a shape or a phrase is recognizable. */
export function scopeChoiceRationale(f: ScopeChoiceFacts, evidence: readonly string[]) {
  const chosen = f.selected, remaining = f.possible.length;
  if (f.objective !== 'find_global_response_member' || f.hypothesis !== 'one_member_causes_global_response') return undefined;
  if ((f.basis === 'known_split' || f.basis === 'known_navigation')
    && (!chosen.effectRef || !evidence.includes(chosen.effectRef))) return undefined;
  const control = noun('control', { modifier: 'selected', ink: chosen.color, location: site(chosen.point[0] + 1, chosen.point[1] + 1, 'pixel') });
  const group = noun('group', { modifier: 'selected' });
  const cell = noun('cell', { modifier: 'selected', location: site(chosen.point[0] + 1, chosen.point[1] + 1, 'pixel') });
  const command = noun('click');
  const clauses: Clause[] = [];
  if (f.basis === 'dense_probe') {
    clauses.push(action('be', { subject: noun('hypothesis', { modifier: 'current' }), content: action('produce', {
      subject: count('cell', 1), object: noun('response', { article: 'a' }), tense: 'can',
      destination: { preposition: 'from', term: count('cell', f.totalSites, f.totalSites) } }) }));
    clauses.push(action('find', { subject: such('SIC'), object: noun('cell', { article: 'this' }), tense: 'must' }));
  }
  const allRespond = action('reach', { subject: noun('response'), object: count('cell', f.totalSites, f.totalSites) });
  const staysInside = action('stay', { subject: noun('response'), destination: { preposition: 'within', term: chosen.mode === 'candidate' ? noun('cell', { modifier: 'selected' }) : group } });
  const individual = f.basis === 'first_candidate' && f.knownSplits===0 && f.posterior && evidence.includes(f.posterior.ref);
  // The outcomes of a one-cell test follow from membership in the current
  // candidate set. They do not require a receipt from a previous click.
  const singleCandidateProbe = f.basis === 'first_candidate' && chosen.mode === 'candidate'
    && chosen.group.length === 1 && f.possible.includes(chosen.group[0]!) && new Set(f.possible).size === remaining
    && chosen.inside === 1 && remaining > 1 && chosen.outside === remaining - 1;
  const noKnownSplit = action('divide', {
    subject: individual ? noun('groupTest',{article:'no',modifier:'known'}) : { ...count('groupTest', f.knownSplits, undefined, 'available'), ...(f.knownSplits === 0 ? { quantity: 'no' as const } : {}) },
    object: individual ? such('them') : noun(f.basis === 'first_candidate' ? 'candidate' : 'answerCell', { modifier: 'remaining', plural: true }), destination: { preposition: 'in', term: individual ? noun('view',{article:'this'}) : noun('view', { modifier: 'current' }) },
  });
  if (individual && f.posterior) {
    clauses.push(action('leave',{
      subject:noun('response',{modifier:f.posterior.response === 'GLOBAL' ? 'board-wide' : 'local'}),
      object:count('candidate',remaining,f.posterior.previousCount),
      destination:{preposition:'under',term:singleCandidateProbe ? noun('singleTriggerHypothesis') : noun('hypothesis',{article:'this'})}
    }));
  } else if (f.posterior && evidence.includes(f.posterior.ref)) clauses.push(relate('so',
    f.posterior.response === 'GLOBAL'
      ? action('reach', { subject: noun('response', { modifier: 'earlier' }), object: count('cell', f.totalSites, f.totalSites), tense: 'past' })
      : action('stay', { subject: noun('response', { modifier: 'earlier' }), destination: { preposition: 'within', term: noun('group', { modifier: 'tested' }) }, tense: 'past' }),
    action('keep', { subject: such('SIC'), object: count(f.basis === 'first_candidate' ? 'candidate' : 'answerCell', remaining, f.posterior.previousCount),
      destination: { preposition: 'under', term: noun('hypothesis', { modifier: 'current' }) } })));
  if (chosen.mode !== 'candidate') clauses.push(action('share', {
    subject: control, object: such('the same color'), destination: { preposition: 'with', term: noun('group', { article: 'a', containing: count('answerCell', chosen.inside, remaining) }) },
  }));
  if (f.search) {
    const { coverage, sources, via } = f.search;
    if (!Object.values(sources).every(ref => evidence.includes(ref)) ||
        via.effectRef !== sources.preparation || via.mode !== 'navigate' || coverage.worlds !== remaining) return;
    if (coverage.dominates) {
      clauses.push(action('require', { subject: noun('search', { modifier: 'direct' }),
        object: { ...count('click', remaining), quantity: 'at most' }, tense: 'would' }));
      clauses.push(action('cost', { subject: noun('preparation'),
        object: count('click', coverage.preparation), tense: 'would' }));
      clauses.push(action('require', { subject: noun('search', { modifier: 'worst-case', with: noun('preparation') }),
        object: { ...count('click', coverage.earliestFull), quantity: 'at least' }, tense: 'would' }));
    }
  }
  const next = f.compared[1];
  let expected: Clause;
  const keepInside = relate('when', action('keep', { subject: such('SIC'), object: count('answerCell', chosen.inside), destination: { preposition: 'within', term: group } }), allRespond);
  const keepOutside = relate('when', action('keep', { subject: such('SIC'), object: count('answerCell', chosen.outside), destination: { preposition: 'outside', term: group } }), staysInside);
  const preserveOnViewChange = relate('when', action('keep', { subject: such('SIC'), object: count('answerCell', remaining, remaining) }),
    action('change', { subject: command, object: noun('view') }));
  if (f.basis === 'known_split') {
    clauses.push(action('test', { subject: noun('control', { article: 'a', with: noun('shape', { modifier: 'same' }) }), object: noun('group', { article: 'a' }), tense: 'past' }));
    if (!next) clauses.push(action('find', { subject: such('SIC'), object: count('groupTest', 1, undefined, 'available'), destination: { preposition: 'in', term: noun('view', { modifier: 'current' }) }, tense: 'past' }));
    clauses.push(action('leave', { subject: noun('response', { modifier: 'either', article: undefined }), object: { ...count('answerCell', chosen.worstRemaining), quantity: 'at most' },
      destination: { preposition: 'under', term: noun('hypothesis', { modifier: 'current' }) } }));
    if (next) {
      clauses.push(action('minimize', { subject: noun('test', { modifier: 'selected' }), object: noun('count', { modifier: 'worst-case', of: noun('answerCell', { plural: true }) }),
        destination: { preposition: 'among', term: count('groupTest', f.compared.length, undefined, 'available') } }));
      if (chosen.worstRemaining === next.worstRemaining) clauses.push(action('resolve', { subject: noun('testOrder', { modifier: 'current' }), object: noun('tie') }));
    }
    const forecast = (size: number, side: 'within' | 'outside', response: 'local' | 'board-wide') =>
      action('leave', { subject: noun('response', { article: 'a', modifier: response }), object: count('candidate', size),
        destination: { preposition: side, term: group }, tense: 'would' });
    expected = sentences(check(relate('or', allRespond, staysInside)), forecast(chosen.inside, 'within', 'board-wide'),
      forecast(chosen.outside, 'outside', 'local'));
  } else if (f.basis === 'dense_probe') {
    clauses.push(action('be', { subject: noun('effect', { of: noun('control', { article: 'this' }) }), state: 'unknown' }));
    clauses.push(relate('because', action('rank', { subject: noun('testOrder', { modifier: 'current' }), object: noun('control', { article: 'this' }), state: 'first' }),
      action('have', { subject: noun('mark', { article: 'its' }), object: noun('pixelDensity', { modifier: 'highest' }),
        destination: { preposition: 'among', term: count('control', f.compared.length, undefined, 'untested') } })));
    if (next && chosen.density === next.density) clauses.push(action('resolve', { subject: noun('testOrder', { modifier: 'current' }), object: noun('tie') }));
    expected = sentences(check(relate('or', action('change', { subject: command, object: noun('group', { modifier: 'visible' }) }),
      action('respond', { subject: group }))),
      preserveOnViewChange, keepInside, keepOutside);
  } else if (f.basis === 'known_navigation' || f.basis === 'unknown_access') {
    clauses.push(noKnownSplit);
    if (f.basis === 'known_navigation') clauses.push(relate('so',
      action('change', { subject: noun('control', { article: 'a', with: noun('shape', { modifier: 'same' }) }), object: noun('view'), tense: 'past' }),
      action('use', { subject: such('SIC'), object: noun('control', { modifier: 'selected' }), purpose: action('reveal', { object: noun('group', { article: 'a', modifier: 'different' }) }) })));
    else clauses.push(action('test', { subject: such('SIC'), object: noun('control', { modifier: 'unmeasured' }), purpose: action('measure', { object: noun('effect') }) }));
    if (f.compared.length > 1) clauses.push(action('rank', { subject: noun('control', { modifier: 'selected' }), state: 'first',
      destination: { preposition: 'in', term: noun('testOrder', { modifier: 'current' }) } }));
    const reveal = action('reveal', { subject: command, object: noun('group', { article: 'a', modifier: 'different' }) });
    expected = sentences(check(f.basis === 'known_navigation' ? reveal : relate('or', reveal, action('respond', { subject: group }))), preserveOnViewChange);
  } else {
    if (!f.posterior) clauses.push(singleCandidateProbe
      ? action('leave', { subject: noun('singleTriggerHypothesis'), object: count('candidate', remaining) })
      : action('keep', { subject: noun('hypothesis', { modifier: 'current' }), object: count('answerCell', remaining) }));
    if (f.basis === 'first_candidate') {
      // Describe the selector's actual order. Some producers enumerate a different order.
      const byRow = f.compared.length > 1 && f.compared.every(({ point: [x,y], mode }, i, options) => {
        if (mode !== 'candidate') return false;
        if (!i) return x === chosen.point[0] && y === chosen.point[1];
        const [px,py] = options[i-1]!.point;
        return y > py || (y === py && x > px);
      });
      if (byRow) clauses.push(relate('so', noKnownSplit, action('test', { subject: such('SIC'),
        object: noun('cell', { modifier: 'first untested', location: site(chosen.point[0] + 1, chosen.point[1] + 1, 'pixel') }),
        destination: { preposition: 'in', term: noun('rowOrder') } }), 'comma'));
      else clauses.push(noKnownSplit, relate('so', action('rank', { subject: cell, state: 'first',
        destination: { preposition: 'in', term: noun('testOrder', { modifier: 'current' }) } }),
        action('test', { subject: such('SIC'), object: noun('cell', { modifier: 'selected' }) })));
    } else clauses.push(action('test', { subject: such('SIC'), object: cell, purpose: action('confirm', { object: noun('answerCell', { modifier: 'remaining' }) }) }));
    expected = singleCandidateProbe
      ? sentences(check(relate('or', action('respond', { subject: count('cell', f.totalSites, f.totalSites) }),
          action('respond', { subject: noun('cell', { location: site(chosen.point[0] + 1, chosen.point[1] + 1, 'pixel') }),
            manner: 'alone' }))),
        action('leave', { subject: noun('reply', { article: 'a', modifier: 'local' }), object: count('candidate', chosen.outside, remaining),
          destination: { preposition: 'under', term: noun('singleTriggerHypothesis') }, tense: 'would' }),
        check(action('advance', { subject: noun('game') })))
      : sentences(check(relate('or', allRespond, staysInside)),
      relate('when', action('exclude', { subject: noun('hypothesis', { modifier: 'current' }), object: noun('cell', { modifier: 'selected' }) }), staysInside),
      check(action('advance', { subject: noun('game') })));
  }
  return choiceRationale('scope.' + f.basis, sentences(...clauses), { ...f }, evidence, { expected });
}
