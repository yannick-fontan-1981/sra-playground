import { colorName } from './contact-discoveries.ts';
import { publicActionLabels } from './public-command-label.ts';

const nouns = {
  actor: 'actor', sprite: 'sprite', object: 'object', reflector: 'reflector', mark: 'mark', square: 'square',
  passage: 'passage', foothold: 'foothold', region: 'region', destination: 'destination', preview: 'preview',
  landing: 'landing', board: 'board', game: 'game', trial: 'trial', level: 'level', position: 'position',
  pattern: 'pattern', highlight: 'highlight', command: 'command', plate: 'plate', route: 'route',
  indicator: 'indicator', return: 'return', control: 'control', crossing: 'crossing', effect: 'effect', transfer: 'transfer',
  spriteShape: 'shape', water: 'water', positionCue: 'position cue', floor: 'floor', border: 'border',
  pixel: 'pixel', prediction: 'prediction', step: 'step', budget: 'budget', sequence: 'sequence',
  observation: 'observation', arrangement: 'arrangement', access: 'access', plan: 'plan', test: 'test',
  action: 'action', limit: 'limit', contact: 'contact', holder: 'holder', movement: 'movement', response: 'response',
  appearance: 'appearance', obstacle: 'obstacle', cell: 'cell', connection: 'connection', exit: 'exit',
} as const;

const verbs = {
  appear: ['appear', 'appears', 'appeared'], approach: ['approach', 'approaches', 'approached'],
  carry: ['carry', 'carries', 'carried'], change: ['change', 'changes', 'changed'], close: ['close', 'closes', 'closed'],
  border: ['border', 'borders', 'bordered'], affect: ['affect', 'affects', 'affected'],
  compare: ['compare', 'compares', 'compared'], complete: ['complete', 'completes', 'completed'],
  confirm: ['confirm', 'confirms', 'confirmed'], disappear: ['disappear', 'disappears', 'disappeared'],
  continue: ['continue', 'continues', 'continued'], cross: ['cross', 'crosses', 'crossed'],
  end: ['end', 'ends', 'ended'], enter: ['enter', 'enters', 'entered'], follow: ['follow', 'follows', 'followed'],
  form: ['form', 'forms', 'formed'], hold: ['hold', 'holds', 'held'], keep: ['keep', 'keeps', 'kept'],
  leave: ['leave', 'leaves', 'left'], match: ['match', 'matches', 'matched'], move: ['move', 'moves', 'moved'],
  mark: ['mark', 'marks', 'marked'],
  lose: ['lose', 'loses', 'lost'], become: ['become', 'becomes', 'became'],
  open: ['open', 'opens', 'opened'], occupy: ['occupy', 'occupies', 'occupied'],
  pull: ['pull', 'pulls', 'pulled'], push: ['push', 'pushes', 'pushed'], reach: ['reach', 'reaches', 'reached'],
  release: ['release', 'releases', 'released'], reserve: ['reserve', 'reserves', 'reserved'],
  reset: ['reset', 'resets', 'reset'], undo: ['undo', 'undoes', 'undid'],
  select: ['select', 'selects', 'selected'], share: ['share', 'shares', 'shared'], stay: ['stay', 'stays', 'stayed'],
  test: ['test', 'tests', 'tested'], transfer: ['transfer', 'transfers', 'transferred'], use: ['use', 'uses', 'used'],
  avoid: ['avoid', 'avoids', 'avoided'],
  rank: ['rank', 'ranks', 'ranked'], prepare: ['prepare', 'prepares', 'prepared'],
  identify: ['identify', 'identifies', 'identified'], need: ['need', 'needs', 'needed'], lead: ['lead', 'leads', 'led'],
  connect: ['connect', 'connects', 'connected'],
  reveal: ['reveal', 'reveals', 'revealed'], distinguish: ['distinguish', 'distinguishes', 'distinguished'],
  record: ['record', 'records', 'recorded'], repeat: ['repeat', 'repeats', 'repeated'],
  require: ['require', 'requires', 'required'], issue: ['issue', 'issues', 'issued'],
  support: ['support', 'supports', 'supported'], contradict: ['contradict', 'contradicts', 'contradicted'],
  revise: ['revise', 'revises', 'revised'],
  stop: ['stop', 'stops', 'stopped'], restore: ['restore', 'restores', 'restored'],
  verify: ['verify', 'verifies', 'verified'], show: ['show', 'shows', 'showed'],
} as const;

type Noun = keyof typeof nouns;
type Modifier = 'active' | 'adjacent' | 'brightest' | 'closed' | 'expected' | 'marked' | 'matching' | 'movable'
  | 'nearby' | 'open' | 'paired' | 'planned' | 'repeated' | 'reserved' | 'selected' | 'visible' | 'highlighted'
  | 'both' | 'all' | 'upper-right' | 'verified' | 'earlier' | 'lost' | 'preparatory' | 'new' | 'unmeasured' | 'first' | 'projected';
export type Term = { kind: 'noun'; head: Noun; article?: 'the' | 'a'; modifier?: Modifier; plural?: true; ink?: number; of?: Term; location?: Term }
  | { kind: 'input'; command: number; point?: readonly [number, number] }
  | { kind: 'reference'; unit: 'level' | 'frame' | 'action'; index: number }
  | { kind: 'site'; column: number; row: number; unit: 'cell' | 'pixel' }
  | { kind: 'count'; count: number; total?: number; head: Noun; modifier?: Modifier; state?: 'active'; literal?: true }
  | { kind: 'such'; value: 'SIC' | 'it' | 'its place' | 'the same color' | 'level completion' }
  | { kind: 'pair'; left: Term; right: Term };

type Action = {
  kind: 'action'; subject?: Term; verb: keyof typeof verbs; object?: Term;
  manner?: 'in place' | 'one cell' | 'elsewhere' | 'away';
  state?: 'open' | 'closed' | 'unclear' | 'active' | 'complete' | 'visible' | 'first';
  origin?: Term;
  instrument?: Term;
  location?: Term;
  extent?: Term;
  purpose?: Clause;
  destination?: { preposition: 'at' | 'onto' | 'to' | 'from' | 'through' | 'beyond' | 'on' | 'with' | 'after' | 'before' | 'among'; term: Term };
  tense?: 'past' | 'present' | 'can' | 'may'; negative?: true;
};

export type Clause = Action
  | { kind: 'test'; prediction: Clause; certainty: 'whether' | 'that' }
  | { kind: 'link'; relation: 'because' | 'when' | 'while' | 'and' | 'or' | 'so' | 'to'; lead: Clause; follow: Clause };

export const noun = (head: Noun, fields: Omit<Extract<Term, { kind: 'noun' }>, 'kind' | 'head'> = {}): Term =>
  ({ kind: 'noun', head, article: 'the', ...fields });
export const input = (command: number, point?: readonly [number, number]): Term => ({ kind: 'input', command, point });
export const reference = (unit: 'level' | 'frame' | 'action', index: number): Term => ({ kind: 'reference', unit, index });
export const site = (column: number, row: number, unit: 'cell' | 'pixel' = 'cell'): Term => ({ kind: 'site', column, row, unit });
export const count = (head: Noun, count: number, total?: number, modifier?: Modifier, state?: 'active'): Extract<Term, { kind: 'count' }> =>
  ({ kind: 'count', head, count, total, modifier, state });
export const such = (value: Extract<Term, { kind: 'such' }>['value']): Term => ({ kind: 'such', value });
export const pair = (left: Term, right: Term): Term => ({ kind: 'pair', left, right });
export const action = (verb: Action['verb'], fields: Omit<Action, 'kind' | 'verb'> = {}): Action => ({ kind: 'action', verb, ...fields });
export const check = (prediction: Clause, certainty: 'whether' | 'that' = 'whether'): Clause => ({ kind: 'test', prediction, certainty });
export const relate = (relation: Extract<Clause, { kind: 'link' }>['relation'], lead: Clause, follow: Clause): Clause =>
  ({ kind: 'link', relation, lead, follow });

export function renderTerm(value: Term, palette: readonly string[] = []): string {
  switch (value.kind) {
    case 'such': return value.value;
    case 'input': {
      const name = publicActionLabels['ACTION' + value.command] ?? 'command ' + value.command;
      return value.point ? name + ' at ' + renderTerm(site(value.point[0] + 1, value.point[1] + 1, 'pixel'), palette) : name;
    }
    case 'reference': return value.unit + ' ' + value.index;
    case 'pair': return renderTerm(value.left, palette) + ' and ' + renderTerm(value.right, palette);
    case 'site': return value.unit === 'cell' ? `row ${value.row}, column ${value.column}` : `pixel (${value.column}, ${value.row})`;
    case 'count': {
      const quantity = value.count === value.total && value.count > 1 ? (value.count === 2 ? 'both' : `all ${value.count}`)
        : value.total === undefined ? String(value.count) : `${value.count} of ${value.total}`;
      return [quantity, value.modifier, nouns[value.head] + (value.total !== undefined || value.count !== 1 ? 's' : ''), value.state].filter(Boolean).join(' ');
    }
    case 'noun': {
      const ink = value.ink !== undefined && palette[value.ink] ? colorName(value.ink, palette) : undefined;
      const quantifier = value.modifier === 'both' || value.modifier === 'all';
      const earlyModifier = quantifier || value.modifier === 'brightest' || value.modifier === 'selected';
      const body = [earlyModifier ? value.modifier : undefined, ink, earlyModifier ? undefined : value.modifier,
        nouns[value.head] + (value.plural || quantifier ? 's' : '')].filter(Boolean).join(' ');
      const article = value.article === 'a' && /^[aeiou]/i.test(body) ? 'an' : value.article;
      return [quantifier ? undefined : article, body, value.of && `of ${renderTerm(value.of, palette)}`, value.location && 'at ' + renderTerm(value.location, palette)].filter(Boolean).join(' ');
    }
  }
}

function plural(value: Term | undefined): boolean {
  return value?.kind === 'pair' || value?.kind === 'count' && value.count !== 1
    || value?.kind === 'noun' && (value.plural === true || value.modifier === 'both' || value.modifier === 'all');
}

export function renderClause(clause: Clause, palette: readonly string[] = []): string {
  if (clause.kind === 'test') return `check ${clause.certainty} ${renderClause(clause.prediction, palette)}`;
  if (clause.kind === 'link') return `${renderClause(clause.lead, palette)} ${clause.relation} ${renderClause(clause.follow, palette)}`;
  const { subject, object, origin, destination, tense, negative, state, manner, instrument, location, extent, purpose } = clause;
  const [base, singular, past] = verbs[clause.verb];
  const verb = tense === 'may' ? `may${negative ? ' not' : ''} ${base}` : tense === 'can' ? `can${negative ? 'not' : ''} ${base}`
    : negative ? `${tense === 'past' ? 'did' : plural(subject) ? 'do' : 'does'} not ${base}`
      : tense === 'past' ? past : subject && !plural(subject) ? singular : base;
  return [subject && renderTerm(subject, palette), verb, object && renderTerm(object, palette), state, manner,
    origin && `from ${renderTerm(origin, palette)}`,
    destination && `${destination.preposition} ${renderTerm(destination.term, palette)}`,
    extent && 'over ' + renderTerm(extent, palette), location && 'at ' + renderTerm(location, palette), instrument && 'with ' + renderTerm(instrument, palette),
    purpose && 'to ' + renderClause(purpose, palette)].filter(Boolean).join(' ');
}

export function renderSentence(clause: Clause, palette: readonly string[] = []): string {
  const text = renderClause(clause, palette);
  return text.charAt(0).toUpperCase() + text.slice(1) + '.';
}

function hasBoundTerm(term: Term, palette: readonly string[]): boolean {
  switch (term.kind) {
    case 'site': case 'reference': case 'input': return true;
    case 'count': return !term.literal;
    case 'noun': return (term.ink !== undefined && Boolean(palette[term.ink])) || Boolean(term.of && hasBoundTerm(term.of, palette)) || Boolean(term.location && hasBoundTerm(term.location, palette));
    case 'pair': return hasBoundTerm(term.left, palette) || hasBoundTerm(term.right, palette);
    case 'such': return false;
  }
}

/** Counts values visible in the sentence. Choosing a fixed proposition from a return does not bind a term. */
export function hasBoundWording(clause: Clause, palette: readonly string[] = []): boolean {
  switch (clause.kind) {
    case 'test': return hasBoundWording(clause.prediction, palette);
    case 'link': return hasBoundWording(clause.lead, palette) || hasBoundWording(clause.follow, palette);
    case 'action': return [clause.subject, clause.object, clause.origin, clause.destination?.term, clause.instrument, clause.location, clause.extent]
      .some(term => term && hasBoundTerm(term, palette)) || Boolean(clause.purpose && hasBoundWording(clause.purpose, palette));
  }
}
