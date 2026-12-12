import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { action, count, noun, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

/** Return facts retained in the recorder that actually changed the candidate set.
 * Navigation and hypothesis-dependent elimination have different consequences. */
export interface SubsetExperimentReturn {
  readonly [key: string]: unknown;
  readonly schema: 'sic.subset-experiment-return.v1';
  readonly beforeRef: string; readonly afterRef: string;
  readonly point: NativePoint; readonly total: number;
  readonly candidatesBefore: number; readonly candidatesAfter: number;
  readonly completedLevel: number | null;
  readonly phase: 'navigation' | 'feedback';
  readonly navigation?: { readonly visibleBefore: number; readonly visibleAfter: number; readonly newlyVisible: number };
  readonly feedback?: { readonly response: 'LOCAL' | 'GLOBAL'; readonly firstGroup: number;
    readonly example: NativePoint;
    readonly matchesChosenGroup: boolean; readonly modelRefuted: boolean;
    readonly firstFrame: number | null; readonly lastFrame: number | null;
    readonly onlyCandidate: NativePoint | null };
}
const pixel = (p: NativePoint) => site(p[0] + 1, p[1] + 1, 'pixel');
const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2
  && v.every(n => Number.isSafeInteger(n) && n >= 0 && n < 64);
const integer = (n: unknown, min = 0) => Number.isSafeInteger(n) && Number(n) >= min;

export function readSubsetExperimentReturn(value: unknown, beforeRef: string, afterRef: string): SubsetExperimentReturn | undefined {
  if (!value || typeof value !== 'object') return;
  const f = value as SubsetExperimentReturn;
  if (f.schema !== 'sic.subset-experiment-return.v1' || !beforeRef || !afterRef || f.beforeRef !== beforeRef || f.afterRef !== afterRef
    || !point(f.point) || !integer(f.total, 1) || !integer(f.candidatesBefore, 1) || !integer(f.candidatesAfter, 1)
    || f.candidatesBefore > f.total || f.candidatesAfter > f.candidatesBefore
    || (f.completedLevel !== null && !integer(f.completedLevel, 1))) return;
  if (f.phase === 'navigation') {
    const n = f.navigation;
    if (!n || f.feedback !== undefined || !integer(n.visibleBefore, 1) || !integer(n.visibleAfter, 1)
      || n.visibleBefore > f.total || n.visibleAfter > f.total || !integer(n.newlyVisible)
      || n.newlyVisible > n.visibleAfter || f.candidatesAfter !== f.candidatesBefore || f.completedLevel !== null) return;
  } else if (f.phase === 'feedback') {
    const b = f.feedback;
    if (!b || f.navigation !== undefined || !['LOCAL', 'GLOBAL'].includes(b.response)
      || !integer(b.firstGroup, 1) || b.firstGroup > f.total || !point(b.example)
      || typeof b.matchesChosenGroup !== 'boolean' || typeof b.modelRefuted !== 'boolean'
      || (b.firstFrame !== null && !integer(b.firstFrame, 1)) || (b.lastFrame !== null && !integer(b.lastFrame, 1))
      || (b.firstFrame !== null && (b.lastFrame === null || b.lastFrame < b.firstFrame))
      || (b.modelRefuted && f.candidatesAfter !== f.candidatesBefore)
      || (b.onlyCandidate !== null && (!point(b.onlyCandidate) || f.candidatesAfter !== 1 || b.modelRefuted))) return;
  } else return;
  return f;
}

/** Candidate for common renderer integration; no admission is granted here. */
export function composeSubsetExperimentReturn(f: SubsetExperimentReturn): Clause {
  const clauses: Clause[] = [];
  if (f.phase === 'navigation') {
    const n = f.navigation!;
    clauses.push(action('change', { subject: noun('control', { location: pixel(f.point) }),
      object: noun('group', { modifier: 'visible' }), origin: count('cell', n.visibleBefore),
      destination: { preposition: 'to', term: count('cell', n.visibleAfter) }, tense: 'past' }));
    if (n.newlyVisible) clauses.push(action('appear', { subject: count('cell', n.newlyVisible, undefined, 'new'), tense: 'past' }));
    clauses.push(action('keep', { subject: such('SIC'), object: count('candidate', f.candidatesAfter, f.candidatesBefore),
      tense: 'past', destination: { preposition: 'after', term: noun('change', { of: noun('view') }) } }));
    clauses.push(action('use', { subject: such('SIC'), object: noun('control', { location: pixel(f.point) }),
      tense: 'can', purpose: action('change', { object: noun('view') }) }));
  } else {
    const b = f.feedback!;
    const timedSpread = b.response === 'GLOBAL' && b.matchesChosenGroup && !b.modelRefuted
      && b.firstFrame !== null && b.lastFrame !== null && b.firstFrame < b.lastFrame;
    const atClick = b.firstGroup === 1 && b.example[0] === f.point[0] && b.example[1] === f.point[1];
    const localCell = b.response === 'LOCAL' && b.matchesChosenGroup && !b.modelRefuted && atClick
      && b.firstFrame === null && f.candidatesAfter === f.candidatesBefore - 1;
    const single = (timedSpread && atClick) || localCell;
    if (b.firstFrame !== null) clauses.push(action('respond', { subject: single
      ? noun('cell', { modifier: 'selected', location: pixel(b.example) }) : count('cell', b.firstGroup),
      destination: { preposition: 'in', term: reference('frame', b.firstFrame) }, tense: 'past' }));
    if (timedSpread) clauses.push(action('respond', { subject: count('cell', f.total, f.total),
      destination: { preposition: 'by', term: reference('frame', b.lastFrame!) }, tense: 'past' }));
    else clauses.push(b.response === 'GLOBAL'
      ? action('reach', { subject: noun('response'), origin: count('cell', b.firstGroup),
        object: count('cell', f.total, f.total),
        ...(b.lastFrame !== null ? { location: reference('frame', b.lastFrame) } : {}), tense: 'past' })
      : action('stay', { subject: noun('response'), destination: { preposition: 'within', term: localCell
        ? noun('cell', { modifier: 'selected', location: pixel(b.example) }) : count('cell', b.firstGroup, undefined, 'initial') }, tense: 'past' }));
    if (!single) clauses.push(action('contain', { subject: noun('group', { modifier: 'initial' }),
      object: noun('cell', { location: pixel(b.example) }) }));
    if (!b.matchesChosenGroup) clauses.push(action('match', { subject: noun('group', { modifier: 'initial' }),
      object: noun('group', { modifier: 'selected' }), negative: true, tense: 'past' }));
    if (b.modelRefuted) {
      clauses.push(action('contradict', { subject: noun('response'), object: noun('hypothesis', { modifier: 'current' }), tense: 'past' }));
      clauses.push(action('keep', { subject: such('SIC'), object: count('candidate', f.candidatesBefore),
        destination: { preposition: 'for', term: noun('test', { article: 'a', modifier: 'new' }) } }));
    } else {
      if (localCell) clauses.push(relate('if', action('remain', { subject: count('candidate', f.candidatesAfter, f.candidatesBefore) }),
        action('trigger', { subject: noun('cell', { article: 'a', modifier: 'single' }),
          object: noun('response', { article: 'a', modifier: 'board-wide' }) })));
      else if (timedSpread) clauses.push(relate('if', action('keep', { subject: such('SIC'),
        object: count('candidate', f.candidatesAfter, f.candidatesBefore),
        destination: { preposition: 'within', term: noun('group', { modifier: 'initial' }) } }),
        action('trigger', { subject: noun('cell', { article: 'a', modifier: 'single' }),
          object: noun('response', { article: 'a', modifier: 'board-wide' }) })));
      else clauses.push(relate('if', action('remain', { subject: count('candidate', f.candidatesAfter, f.candidatesBefore),
        destination: { preposition: b.response === 'GLOBAL' ? 'within' : 'outside', term: noun('group', { modifier: 'initial' }) } }),
        action('produce', { subject: count('cell', 1), object: noun('response', { of: count('cell', f.total, f.total) }) })));
      if (b.onlyCandidate && f.completedLevel === null) clauses.push(action('test', { subject: such('SIC'),
        object: noun('cell', { location: pixel(b.onlyCandidate) }), tense: 'can' }));
    }
  }
  if (f.completedLevel !== null) clauses.push(action('complete', { subject: such('SIC'), object: reference('level', f.completedLevel), tense: 'past' }));
  return sentences(...clauses);
}
