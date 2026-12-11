import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, noun, pair, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

type XY = readonly [number, number];
type ConfigurationSite = { readonly site: XY; readonly from: number; readonly expected: number; readonly target: number; readonly actual: number | null };
export interface ConfigurationReturnFacts {
  readonly schema: 'sic.configuration-return.v1';
  readonly beforeRef: string;
  readonly afterRef: string;
  readonly sites: readonly ConfigurationSite[];
  readonly observedIn: 'settled_board' | 'old_board_animation';
  readonly combinationVerified: boolean;
  readonly unchangedFrames?: number;
  readonly changedElsewhere?: { readonly box: readonly [number, number, number, number]; readonly pixels: number; readonly others: number };
  readonly completion?: { readonly level: number; readonly animationFrame?: number };
}
export interface PreviewReturnFacts {
  readonly schema: 'sic.preview-return.v1';
  readonly beforeRef: string;
  readonly afterRef: string;
  readonly from: XY;
  readonly indicated: XY;
  readonly actual: XY | null;
  readonly status: 'realized' | 'contradicted' | 'unobserved';
  readonly peers: number;
  readonly counts?: { readonly before: number; readonly after: number };
  readonly outline?: { from: readonly number[]; to: readonly number[]; ink: number; other: number };
}
type PreparedReturnFacts = ConfigurationReturnFacts | PreviewReturnFacts;
const coordinate = (value: unknown): value is XY => Array.isArray(value) && value.length === 2 && value.every(Number.isSafeInteger);

/** These facts retain the actual configuration/arrival check. In particular,
 * an official boundary does not prove an expected old-board arrangement. */
export function readPreparedReturn(value: unknown, beforeRef: string, afterRef: string): PreparedReturnFacts | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const f = value as PreparedReturnFacts;
  if (f.beforeRef !== beforeRef || f.afterRef !== afterRef) return;
  if (f.schema === 'sic.preview-return.v1') {
    if (!coordinate(f.from) || !coordinate(f.indicated) || f.actual !== null && !coordinate(f.actual)
      || !['realized', 'contradicted', 'unobserved'].includes(f.status)
      || !Number.isSafeInteger(f.peers) || f.peers < 0
      || f.status !== 'unobserved' && f.actual === null || f.status === 'unobserved' && f.actual !== null
      || f.status === 'realized' && f.actual?.every((v, index) => v === f.from[index])) return;
    if (f.outline !== undefined) {
      const o = f.outline;
      const centered = (b: readonly number[], p: XY) => Array.isArray(b) && b.length === 4 && b.every(Number.isSafeInteger)
        && b[0] + b[2] === p[0] && b[1] + b[3] === p[1] && b[2] - b[0] >= 3 && b[3] - b[1] >= 3;
      if (!o || f.status !== 'realized' || f.peers || !f.actual || !f.actual.every((v, i) => v === f.indicated[i])
        || !centered(o.from, f.from) || !centered(o.to, f.indicated) || !Number.isSafeInteger(o.ink)
        || !Number.isSafeInteger(o.other) || o.ink === o.other) return;
    }
    return f;
  }
  if (f.schema !== 'sic.configuration-return.v1' || !Array.isArray(f.sites) || f.sites.length < 2 || f.sites.length > 10
    || !f.sites.every(part => part && coordinate(part.site) && [part.from, part.expected, part.target].every(Number.isSafeInteger)
      && (part.actual === null || Number.isSafeInteger(part.actual)))
    || f.sites.filter(part => part.from !== part.expected).length !== 1
    || !['settled_board', 'old_board_animation'].includes(f.observedIn) || typeof f.combinationVerified !== 'boolean'
    || f.combinationVerified && !f.sites.every(part => part.actual === part.expected)
    || f.unchangedFrames !== undefined && (!Number.isSafeInteger(f.unchangedFrames) || f.unchangedFrames < 1
      || f.sites.some(part => part.actual !== part.from))) return;
  if (f.completion && (!Number.isSafeInteger(f.completion.level) || f.completion.level < 1
    || f.completion.animationFrame !== undefined && (!Number.isSafeInteger(f.completion.animationFrame) || f.completion.animationFrame < 1)
    || f.observedIn !== 'old_board_animation')) return;
  if (f.changedElsewhere && (!Array.isArray(f.changedElsewhere.box) || f.changedElsewhere.box.length !== 4
    || !f.changedElsewhere.box.every(Number.isSafeInteger) || !Number.isSafeInteger(f.changedElsewhere.pixels) || f.changedElsewhere.pixels < 1
    || !Number.isSafeInteger(f.changedElsewhere.others) || f.changedElsewhere.others < 0)) return;
  return f;
}

// The public return records the first changed image only when the two
// settled boards match. Its frame numbers start at one. Do not treat a
// changed patch as evidence that the piece crossed the mark.
function temporaryChange(r: DirectionalReturn, f: PreviewReturnFacts): Clause[] {
  const t=r.publicResponse?.transient, region=t?.changes.samples[0];
  if (!t || !region || r.nativeCheck?.observationRef!==f.afterRef || r.fromLevel!==r.toLevel
    || r.gameOver || r.restart || r.translation || r.changes?.totalPixels!==0
    || !Number.isSafeInteger(t.frame) || t.frame<1 || (r.frameCount!==undefined && t.frame>r.frameCount)
    || !Number.isSafeInteger(t.changes.regionCount) || t.changes.regionCount<1
    || !Number.isSafeInteger(region.pixels) || region.pixels<1 || region.pixels>t.changes.totalPixels
    || region.box.length!==4 || !region.box.every(n=>Number.isSafeInteger(n)&&n>=0)) return [];
  const [x,y,u,v]=region.box;
  if (u<x || v<y || region.pixels>(u-x+1)*(v-y+1)) return [];
  const first=site(x+1,y+1,'pixel'), last=site(u+1,v+1,'pixel');
  return [action('show',{subject:reference('frame',t.frame),tense:'past',
    object:noun('change',{modifier:'temporary',article:'a'})}),
    action('change',{subject:count('pixel',region.pixels,undefined,'connected'),tense:'past',
      destination:region.pixels===1?{preposition:'at',term:first}:{preposition:'between',term:pair(first,last)}}),
    ...(t.changes.regionCount>1?[action('change',{subject:count('region',t.changes.regionCount-1,undefined,'other'),tense:'past'})]:[])];
}
export function composePreparedReturn(f: PreparedReturnFacts, receipt?: DirectionalReturn): Clause {
  const clauses: Clause[] = [];
  if (f.schema === 'sic.preview-return.v1') {
    const point = (xy: XY) => site(xy[0] / 2 + 1, xy[1] / 2 + 1, 'pixel');
    if (f.outline) return sentences(
      action('move', { subject: noun('outline', { ink: f.outline.ink, modifier: 'selection' }), tense: 'past',
        origin: point(f.from), destination: { preposition: 'to', term: point(f.indicated) } }),
      action('stay', { subject: noun('symbol', { plural: true, of: noun('button', { modifier: 'both' }) }),
        manner: 'in place', tense: 'past' }));
    const subject = noun('piece', { modifier: 'tracked', location: point(f.from) });
    if (!f.actual) return sentences(action('identify', { subject: such('SIC'), object: subject,
      destination: { preposition: 'in', term: noun('board', { modifier: 'return' }) }, negative: true, tense: 'past' }),
    action('remain', { subject: noun('arrival', { modifier: 'predicted', location: point(f.indicated) }), state: 'unconfirmed' }));
    const moved = f.from.some((v, index) => v !== f.actual![index]);
    clauses.push(moved ? action('move', { subject, destination: { preposition: 'to', term: point(f.actual) }, tense: 'past' })
      : action('stay', { subject, manner: 'in place', tense: 'past' }));
    // An unmoved subject on the mark has made no new arrival. Away
    // from the mark the prediction really did miss its indicated position.
    clauses.push(!moved && f.status === 'contradicted' && f.from.every((v,i)=>v===f.indicated[i])
      ? action('predict', { subject: noun('mark', { location: point(f.indicated) }), object: noun('arrival', { article: 'a', modifier: 'new' }), negative: true, tense: 'past' })
      : action('cover', { subject: such('it'), object: noun('position', { modifier: 'indicated', location: point(f.indicated) }),
        ...(f.status === 'contradicted' ? { negative: true as const } : {}), tense: 'past' }));
    if (!f.peers && f.counts?.before === 1 && f.counts.after === 1 && f.status !== 'unobserved') {
      clauses.push(action('show', { subject: noun('board', { modifier: 'both', plural: true }), tense: 'past',
        object: count('piece', f.counts.after, undefined, 'matching') }));
    }
    if (!moved && f.status==='contradicted' && receipt) clauses.push(...temporaryChange(receipt,f));
    if (f.status === 'realized' && f.peers) clauses.push(action('stay', {
      subject: count('piece', f.peers, undefined, 'matching'), manner: 'in place', tense: 'past' }));
    return sentences(...clauses);
  }
  const addressed = f.sites.find(part => part.from !== part.expected)!;
  const position = site(addressed.site[0] + 1, addressed.site[1] + 1, 'pixel');
  const subject = noun('site', { modifier: 'targeted', location: position });
  clauses.push(action('expect', { subject: such('SIC'), object: color(addressed.expected), location: position, tense: 'past' }));
  if (addressed.actual === null) clauses.push(action('identify', { subject: such('SIC'), object: subject,
    destination: { preposition: 'in', term: noun('board', { modifier: 'return' }) }, negative: true, tense: 'past' }));
  else clauses.push(action(addressed.actual === addressed.from ? 'stay' : 'become', { subject, object: color(addressed.actual), tense: 'past',
    ...(f.unchangedFrames ? { destination: { preposition: 'in' as const, term: count('frame', f.unchangedFrames, f.unchangedFrames, 'observed') } } : {}) }));
  const peers = f.sites.filter(part => part !== addressed);
  if (peers.every(part => part.actual === part.from)) clauses.push(action('keep', {
    subject: noun('site', { modifier: 'other', plural: true }), object: noun('color', { article: 'their', plural: true }), tense: 'past' }));
  else for (const part of peers.filter(part => part.actual !== null && part.actual !== part.from)) clauses.push(action('become', {
    subject: noun('site', { location: site(part.site[0] + 1, part.site[1] + 1, 'pixel') }), object: color(part.actual!), tense: 'past' }));
  if (f.completion) {
    if (f.changedElsewhere) clauses.push(action('change', { subject: count('pixel', f.changedElsewhere.pixels, undefined, 'connected'),
      location: site(f.changedElsewhere.box[0] + 1, f.changedElsewhere.box[1] + 1, 'pixel'), tense: 'past' }),
    ...(f.changedElsewhere.others ? [action('change', { subject: count('region', f.changedElsewhere.others, undefined, 'other'), tense: 'past' })] : []));
    clauses.push(action('complete', { subject: such('SIC'), object: reference('level', f.completion.level), tense: 'past' }));
    if (!f.combinationVerified) clauses.push(action('confirm', { subject: noun('animation'), object: noun('combination', { modifier: 'expected' }), negative: true, tense: 'past' }));
  } else if (!f.combinationVerified && addressed.actual !== null) clauses.push(action('differ', {
    subject: noun('color', { modifier: 'observed', plural: true }), destination: { preposition: 'from', term: noun('combination', { modifier: 'expected' }) } }));
  return sentences(...clauses);
}
