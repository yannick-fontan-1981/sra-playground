import { colorName as baseColorName } from './contact-discoveries.ts';
import { publicActionLabels } from './public-command-label.ts';
import { refillForecast } from './refill-forecast-english.ts';

function rankWord(n: number): string {
  const small = ['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
  if (small[n]) return small[n]!;
  const form = new Intl.PluralRules('en',{type:'ordinal'}).select(n);
  return n + (form==='one'?'st':form==='two'?'nd':form==='few'?'rd':'th');
}
// Distinguish blue from cyan only for terms requesting that contrast.
function distinctInk(ink: number, palette: readonly string[], contrast?: boolean | 'swatch', distinguishTint?: true) {
  const name = colorName(ink,palette,distinguishTint);
  if (!contrast || (name !== 'cyan' && !(contrast==='swatch' && name==='light gray'))) return name;
  const rgb = palette[ink]!;
  const [r,g,b] = [1,3,5].map(i=>parseInt(rgb.slice(i,i+2),16)) as [number,number,number];
  // Nearest RGB anchors can merge two distinct settings on a muted palette.
  // Refine only explicitly labelled swatches using hue and channel separation.
  if (contrast==='swatch') {
    if(name==='light gray' && g-Math.max(r,b)>30) return 'light green';
    if(name==='cyan' && b>g && g>r && (b-g)/(b-r)>0.42) return 'blue';
    return name;
  }
  return b > g && g > r && (b-g)/(b-r) > 0.5 ? 'blue' : name;
}
const nouns = {
  frameInterval: 'frame interval',
  levelCounter: 'level counter', completionCount: 'number of completed levels', estimatedDuration: 'estimated number of turns',
  winningCondition: 'winning condition', singleTriggerHypothesis: 'single-trigger hypothesis',
  workerLocation: 'worker location', receiverState: 'receiver state',
  framedPosition: 'framed position', average: 'average', landingCell: 'available landing cell', testedRoute: 'tested route',
  fallingDiagonal: 'downward-right diagonal', risingDiagonal: 'downward-left diagonal',
  palette: 'palette', background: 'background', train: 'train', rail: 'rail', railCell: 'rail cell', transferArm: 'transfer arm',
  rear: 'rear', interior: 'interior', corner: 'corner',
  coordinate: 'coordinate', marker: 'marker', midpoint: 'midpoint', averagePosition: 'average position', quarter: 'quarter',
  cursor: 'cursor', hold: 'hold', threat: 'threat', revision: 'revision', check: 'check',
  relationship: 'relationship', colorReference: 'color reference', rest: 'rest', type: 'type', reuse: 'reuse', batch: 'batch',
  answerCell: 'possible answer cell', groupTest: 'group test', testOrder: 'test order', pixelDensity: 'number of filled pixels per column',
  preference: 'preference', continuation: 'continuation', patch: 'patch', condition: 'condition', result: 'result', range: 'range', space: 'space', gauge: 'gauge', footing: 'footing', pull: 'pull', confirmation: 'confirmation', interaction: 'interaction', animation: 'animation', following: 'following',
  back: 'back', relayLeg: 'relay leg', actor: 'actor', sprite: 'sprite', object: 'object', reflector: 'reflector', mark: 'mark', square: 'square',
  passage: 'passage', foothold: 'foothold', region: 'region', destination: 'destination', preview: 'preview',
  landing: 'landing', board: 'board', game: 'game', trial: 'trial', level: 'level', position: 'position',
  pattern: 'pattern', highlight: 'highlight', command: 'command', plate: 'plate', route: 'route',
  indicator: 'indicator', return: 'return', control: 'control', crossing: 'crossing', effect: 'effect', transfer: 'transfer',
  spriteShape: 'shape', water: 'water', positionCue: 'position cue', floor: 'floor', border: 'border',
  pixel: 'pixel', prediction: 'prediction', step: 'step', gridStep: 'grid step', budget: 'budget', sequence: 'sequence',
  observation: 'observation', arrangement: 'arrangement', access: 'access', plan: 'plan', test: 'test',
  action: 'action', limit: 'limit', contact: 'contact', response: 'response',
  appearance: 'appearance', obstacle: 'obstacle', cell: 'cell', connection: 'connection', exit: 'exit',
  answer: 'answer', candidate: 'candidate', card: 'card', color: 'color', colorChange: 'color change', drop: 'drop', example: 'example',
  feedback: 'feedback', group: 'group', inputValue: 'input', label: 'label', layout: 'layout', line: 'line',
  model: 'model', opening: 'opening', operand: 'operand', opponent: 'opponent', orientation: 'orientation',
  outline: 'outline', piece: 'piece', placement: 'placement', point: 'point', recipe: 'recipe', reply: 'reply',
  andOrGrammar: 'AND/OR grammar', badge: 'badge', request: 'request', rotation: 'rotation', rule: 'rule', scan: 'scan', score: 'score', search: 'search',
  barrier: 'barrier', segment: 'segment', grip: 'grip', stripe: 'stripe', shape: 'shape', slot: 'slot', stock: 'stock', submission: 'submission', symbol: 'symbol', tile: 'tile',
  turn: 'turn', width: 'width', height: 'height', center: 'center', count: 'count', spacing: 'spacing',
  completion: 'completion', comparison: 'comparison', order: 'order', prefix: 'prefix', fill: 'fill',
  guide: 'guide', operation: 'operation', selection: 'selection', click: 'click', match: 'match',
  density: 'density', hypothesis: 'hypothesis', option: 'option', knowledge: 'knowledge',
  column: 'column', row: 'row', alignment: 'alignment',
  receiver: 'receiver', capacity: 'capacity', filter: 'filter', capture: 'capture', pigment: 'pigment',
  swatch: 'swatch', pocket: 'pocket', setting: 'setting', distance: 'distance', cost: 'cost', signal: 'signal',
  terminal: 'terminal', timing: 'timing', delay: 'delay', launch: 'launch', profile: 'profile', tool: 'tool',
  material: 'material', worker: 'worker', activity: 'activity', delivery: 'delivery', reference: 'reference',
  surface: 'surface', mismatch: 'mismatch', fit: 'fit', partition: 'partition', neighbor: 'neighbor',
  rowOrder: 'row-then-column order', boardOrder: 'column-then-row order', rewrite: 'cell rewrite',
  length: 'length', tube: 'tube', layer: 'layer', contribution: 'contribution', span: 'span',
  foundation: 'foundation', load: 'load', bearing: 'bearing', face: 'face', branch: 'branch', seed: 'seed',
  pole: 'pole', network: 'network', size: 'size', instruction: 'instruction', program: 'program',
  node: 'node', band: 'band', origin: 'origin', stack: 'stack', edit: 'edit', stage: 'stage',
  support: 'support', run: 'run', variant: 'variant', interruption: 'interruption',
  arrival: 'arrival', change: 'change', occurrence: 'occurrence', frame: 'frame', clear: 'clear',
  displacement: 'displacement', assignment: 'assignment', overlap: 'overlap', movement: 'movement',
  release: 'release', schedule: 'schedule', pause: 'pause', work: 'work', choice: 'choice',
  move: 'move', reduction: 'reduction', forecast: 'forecast', site: 'site',
  extension: 'extension', pair: 'pair', panel: 'panel',
  role: 'role', measurement: 'measurement', grid: 'grid', direction: 'direction', resize: 'resize', approach: 'approach',
  jump: 'jump', motion: 'motion', risk: 'risk', source: 'source', exchange: 'exchange',
  occupancy: 'occupancy', suffix: 'suffix', recipient: 'recipient', priority: 'priority',
  withdrawal: 'withdrawal',
  inventory: 'inventory', threshold: 'threshold', refill: 'refill', cycle: 'cycle', push: 'push',
  conservation: 'conservation', recovery: 'recovery', reset: 'reset',
  relation: 'relation', preparation: 'preparation', press: 'press', counter: 'counter', track: 'track',
  slide: 'slide', patrol: 'patrol', guard: 'guard', retreat: 'retreat', escape: 'escape', clearance: 'clearance',
  footprint: 'footprint', flow: 'flow', bar: 'bar', inset: 'inset', demonstration: 'demonstration', seam: 'seam',
  margin: 'margin', rank: 'rank', radius: 'radius',
  cover: 'cover', contributor: 'contributor', reflection: 'reflection', coverage: 'coverage', meeting: 'meeting',
  repositioning: 'repositioning', beam: 'beam', cargo: 'cargo', attachment: 'attachment', detachment: 'detachment',
  carrier: 'carrier', offset: 'offset', tie: 'tie', transport: 'transport', advance: 'advance',
  hazard: 'hazard', fall: 'fall', ceiling: 'ceiling', inversion: 'inversion', terrain: 'terrain', heading: 'heading',
  assembly: 'assembly', block: 'block', stop: 'stop', removal: 'removal', context: 'context',
  supply: 'supply', merge: 'merge', combination: 'combination', front: 'front', reach: 'reach', leg: 'leg',
  separator: 'separator', visit: 'visit', station: 'station', map: 'map', reserve: 'reserve', motif: 'motif',
  translation: 'translation', dimension: 'dimension', dimensions: 'dimensions', recording: 'recording',
  departure: 'departure', obstruction: 'obstruction', entry: 'entry', shift: 'shift', handle: 'handle', pad: 'pad', gap: 'gap',
  outlet: 'outlet', channel: 'channel', separation: 'separation', receipt: 'receipt', field: 'field', identification: 'identification',
  pairing: 'pairing', presence: 'presence', pickup: 'pickup', pulse: 'pulse',
  mixture: 'mixture', reception: 'reception', wall: 'wall',
  trace: 'trace', endpoint: 'endpoint', correspondence: 'correspondence', exposure: 'exposure', light: 'light',
  room: 'room', relay: 'relay', junction: 'junction', period: 'period', blend: 'blend', transform: 'transform',
  occlusion: 'occlusion', seal: 'seal', collection: 'collection',
  repair: 'repair', repairPlan: 'repair plan', window: 'window', canvas: 'canvas', activation: 'activation',
  arrow: 'arrow', portal: 'portal', recoloring: 'recoloring', victim: 'victim', queue: 'queue', reinforcement: 'reinforcement',
  encounter: 'encounter', legend: 'legend', quota: 'quota', rival: 'rival', round: 'round', scale: 'scale', ratio: 'ratio',
  anchor: 'anchor', allowance: 'allowance', descent: 'descent', corridor: 'corridor', resource: 'resource', compartment: 'compartment',
  application: 'application', requirement: 'requirement', patternRequirement: 'pattern requirement', explanation: 'explanation', progress: 'progress', process: 'process', product: 'product', value: 'value', supplier: 'supplier',
  growth: 'growth', top: 'top', sample: 'sample', view: 'view', sum: 'sum', residual: 'residual',
  edge: 'edge', switch: 'switch', button: 'button', detour: 'detour', axis: 'axis', target: 'target', gravity: 'gravity', transition: 'transition', ray: 'ray',
} as const;

const verbs = {
  time: ['time', 'times', 'timed'],
  search: ['search', 'searches', 'searched'],
  flash: ['flash', 'flashes', 'flashed'], consume: ['consume','consumes','consumed'],
  convert: ['convert','converts','converted'], favor: ['favor', 'favors', 'favored'],
  press: ['press', 'presses', 'pressed'], watch: ['watch', 'watches', 'watched'], grip: ['grip', 'grips', 'gripped'],
  cost: ['cost','costs','cost'], add: ['add','adds','added'],
  accept: ['accept','accepts','accepted'],
  roundDown: ['round down', 'rounds down', 'rounded down'],
  be: ['be', 'is', 'was'],
  belong: ['belong to', 'belongs to', 'belonged to'],
  process: ['process', 'processes', 'processed'],
  mean: ['mean', 'means', 'meant'], serve: ['serve as', 'serves as', 'served as'],
  explain: ['explain', 'explains', 'explained'],
  expect: ['expect', 'expects', 'expected'],
  respond: ['respond', 'responds', 'responded'],
  anchor: ['anchor', 'anchors', 'anchored'],
  increase: ['increase', 'increases', 'increased'], tie: ['tie', 'ties', 'tied'],
  limit: ['limit', 'limits', 'limited'],
  skip: ['skip', 'skips', 'skipped'],
  include: ['include', 'includes', 'included'],
  depend: ['depend on', 'depends on', 'depended on'], indicate: ['indicate', 'indicates', 'indicated'],
  appear: ['appear', 'appears', 'appeared'], approach: ['approach', 'approaches', 'approached'],
  carry: ['carry', 'carries', 'carried'], change: ['change', 'changes', 'changed'], close: ['close', 'closes', 'closed'],
  border: ['border', 'borders', 'bordered'], affect: ['affect', 'affects', 'affected'],
  defer: ['defer','defers','deferred'],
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
  retry: ['retry', 'retries', 'retried'], prompt: ['prompt', 'prompts', 'prompted'],
  revise: ['revise', 'revises', 'revised'],
  stop: ['stop', 'stops', 'stopped'], restore: ['restore', 'restores', 'restored'],
  verify: ['verify', 'verifies', 'verified'], show: ['show', 'shows', 'showed'],
  agree: ['agree', 'agrees', 'agreed'], classify: ['classify', 'classifies', 'classified'],
  differ: ['differ', 'differs', 'differed'], fill: ['fill', 'fills', 'filled'], fit: ['fit', 'fits', 'fit'],
  have: ['have', 'has', 'had'], minimize: ['minimize', 'minimizes', 'minimized'],
  predict: ['predict', 'predicts', 'predicted'], prevent: ['prevent', 'prevents', 'prevented'],
  trigger: ['trigger', 'triggers', 'triggered'],
  produce: ['produce', 'produces', 'produced'], rotate: ['rotate', 'rotates', 'rotated'],
  satisfy: ['satisfy', 'satisfies', 'satisfied'], supply: ['supply', 'supplies', 'supplied'],
  preserve: ['preserve', 'preserves', 'preserved'], reduce: ['reduce', 'reduces', 'reduced'],
  contain: ['contain', 'contains', 'contained'], divide: ['divide', 'divides', 'divided'],
  eliminate: ['eliminate', 'eliminates', 'eliminated'],
  align: ['align', 'aligns', 'aligned'],
  find: ['find', 'finds', 'found'],
  cover: ['cover', 'covers', 'covered'], paint: ['paint', 'paints', 'painted'],
  toggle: ['toggle', 'toggles', 'toggled'], clear: ['clear', 'clears', 'cleared'],
  deliver: ['deliver', 'delivers', 'delivered'], synchronize: ['synchronize', 'synchronizes', 'synchronized'],
  reverse: ['reverse', 'reverses', 'reversed'], insert: ['insert', 'inserts', 'inserted'],
  deactivate: ['deactivate', 'deactivates', 'deactivated'],
  activate: ['activate', 'activates', 'activated'],
  extend: ['extend', 'extends', 'extended'], shorten: ['shorten', 'shortens', 'shortened'],
  narrow: ['narrow', 'narrows', 'narrowed'], resize: ['resize', 'resizes', 'resized'],
  balance: ['balance', 'balances', 'balanced'], combine: ['combine', 'combines', 'combined'],
  overlap: ['overlap', 'overlaps', 'overlapped'], cancel: ['cancel', 'cancels', 'cancelled'],
  remove: ['remove', 'removes', 'removed'], redirect: ['redirect', 'redirects', 'redirected'],
  return: ['return', 'returns', 'returned'],
  remain: ['remain', 'remains', 'remained'],
  allow: ['allow', 'allows', 'allowed'], exchange: ['exchange', 'exchanges', 'exchanged'],
  lack: ['lack', 'lacks', 'lacked'],
  advance: ['advance', 'advances', 'advanced'], free: ['free', 'frees', 'freed'], exclude: ['exclude', 'excludes', 'excluded'],
  establish: ['establish', 'establishes', 'established'], enable: ['enable', 'enables', 'enabled'],
  slide: ['slide', 'slides', 'slid'], retreat: ['retreat', 'retreats', 'retreated'],
  project: ['project', 'projects', 'projected'], attach: ['attach', 'attaches', 'attached'], detach: ['detach', 'detaches', 'detached'],
  maximize: ['maximize', 'maximizes', 'maximized'], resolve: ['resolve', 'resolves', 'resolved'],
  measure: ['measure', 'measures', 'measured'], block: ['block', 'blocks', 'blocked'], count: ['count', 'counts', 'counted'],
  meet: ['meet', 'meets', 'met'], receive: ['receive', 'receives', 'received'], point: ['point', 'points', 'pointed'],
  threaten: ['threaten', 'threatens', 'threatened'],
  precede: ['precede', 'precedes', 'preceded'], protect: ['protect', 'protects', 'protected'],
  conflict: ['conflict', 'conflicts', 'conflicted'], give: ['give', 'gives', 'gave'], propagate: ['propagate', 'propagates', 'propagated'],
  recruit: ['recruit', 'recruits', 'recruited'], recolor: ['recolor', 'recolors', 'recolored'],
  begin: ['begin', 'begins', 'began'], suggest: ['suggest', 'suggests', 'suggested'], permit: ['permit', 'permits', 'permitted'],
  expose: ['expose', 'exposes', 'exposed'], reposition: ['reposition', 'repositions', 'repositioned'],
  bring: ['bring', 'brings', 'brought'], shift: ['shift', 'shifts', 'shifted'], touch: ['touch', 'touches', 'touched'],
} as const;

const nounPlurals: Partial<Record<keyof typeof nouns, string>> = {
  batch: 'batches', switch: 'switches',
  reply: 'replies', match: 'matches', hypothesis: 'hypotheses', access: 'accesses', search: 'searches',
  capacity: 'capacities', activity: 'activities', delivery: 'deliveries', swatch: 'swatches',
  mismatch: 'mismatches', launch: 'launches', prefix: 'prefixes', suffix: 'suffixes', branch: 'branches', approach: 'approaches', axis: 'axes', press: 'presses', push: 'pushes',
};
const pluralNoun = (head: keyof typeof nouns) => nounPlurals[head] ?? nouns[head] + 's';

type Noun = keyof typeof nouns;
type Modifier = 'rail' | 'auxiliary' | 'lowest-cost' | 'single' | 'board-wide' | 'first untested' | 'last untested' | 'post-click' | 'same-sized' | 'ready' | 'cooling' | 'linked' | 'upper left' | 'upper right' | 'lower left' | 'lower right' | 'active' | 'adjacent' | 'brightest' | 'closed' | 'expected' | 'marked' | 'matching' | 'movable'
  | 'nearby' | 'open' | 'paired' | 'planned' | 'repeated' | 'reserved' | 'selected' | 'visible' | 'highlighted'
  | 'both' | 'all' | 'upper-right' | 'verified' | 'earlier' | 'lost' | 'preparatory' | 'new' | 'unmeasured' | 'first' | 'projected'
  | 'available' | 'compatible' | 'connected' | 'distinctive' | 'empty' | 'filled' | 'fitted' | 'intermediate'
  | 'measured' | 'missing' | 'modeled' | 'next' | 'other' | 'remaining' | 'same' | 'shortest' | 'shortest complete' | 'supported'
  | 'tested' | 'unchanged' | 'unmatched' | 'worst-case' | 'clockwise' | 'counterclockwise'
  | 'upward' | 'rightward' | 'downward' | 'leftward' | 'quarter' | 'half' | 'central' | 'positional'
  | 'observed' | 'individual' | 'alternating' | 'loaded' | 'later' | 'different' | 'untested' | 'known'
  | 'smallest' | 'highest' | 'eligible' | 'leftmost' | 'uppermost' | 'unaddressed'
  | 'nearest' | 'farthest' | 'least' | 'identical' | 'enclosed' | 'remote' | 'initial' | 'final' | 'unfilled'
  | 'stationary' | 'diagonal' | 'horizontal' | 'vertical' | 'successful' | 'free' | 'distinct' | 'second'
  | 'unselected' | 'lower' | 'upper' | 'longer' | 'shorter' | 'lateral' | 'exposed' | 'required'
  | 'widest' | 'incoming' | 'opposite' | 'conflicting' | 'separate' | 'top' | 'total'
  | 'changed' | 'shared' | 'transferred' | 'search' | 'reference' | 'unplaced' | 'assigned' | 'placed' | 'held' | 'prepared'
  | 'current' | 'blocked' | 'neighboring' | 'edited' | 'controlled' | 'complete' | 'compared' | 'combined' | 'surplus'
  | 'candidate' | 'following' | 'unfinished' | 'unverified' | 'temporary' | 'permanent' | 'simultaneous' | 'safe'
  | 'reversible' | 'return' | 'selection' | 'reachable' | 'similar' | 'forward'
  | 'remembered' | 'retained' | 'internal' | 'smaller' | 'behind' | 'occupied' | 'unplanned' | 'failed'
  | 'equal' | 'unknown' | 'predicted' | 'narrow' | 'wider' | 'facing' | 'autonomous'
  | 'waiting' | 'allowed' | 'resting' | 'fixed' | 'feasible' | 'swatch' | 'solid' | 'clear' | 'mapped' | 'additional' | 'protected'
  | 'stored' | 'local' | 'relative' | 'unrefused' | 'rightmost' | 'lowest' | 'aligned' | 'tracked' | 'pending' | 'minimum' | 'unconfirmed' | 'vacated' | 'periodic' | 'directional' | 'direct' | 'unmapped' | 'recorded' | 'displayed' | 'moving' | 'last' | 'last untried' | 'untried' | 'refused'
  | 'either' | 'unique' | 'nominal' | 'unserved' | 'unlit' | 'clipped' | 'unvisited' | 'enclosing' | 'independent'
  | 'corresponding' | 'local' | 'consecutive' | 'covered' | 'competing' | 'contradicted' | 'occluded' | 'patterned' | 'unavailable'
  | 'conditional' | 'opposing' | 'closest' | 'trapped' | 'composed' | 'material' | 'connected'
  | 'affected' | 'searched' | 'possible' | 'inferred' | 'receiving' | 'declared' | 'viable' | 'immediate' | 'higher' | 'scaled'
  | 'larger' | 'confirmed' | 'observation' | 'used' | 'official' | 'largest' | 'exact' | 'reverse' | 'refuted' | 'gated' | 'unheld'
  | 'small' | 'large' | 'unused' | 'farther' | 'best' | 'fewest' | 'settled' | 'indicated' | 'targeted' | 'most' | 'tied'
  | 'more' | 'winning' | 'dotted' | 'earliest' | 'unmarked' | 'visited' | 'returned' | 'unexpected';
export type Term = { kind: 'noun'; head: Noun; article?: 'the' | 'a' | 'this' | 'these' | 'each' | 'its' | 'their' | 'no'; modifier?: Modifier; plural?: true; ink?: number; of?: Term; with?: Term; containing?: Term; location?: Term;
    numberLabel?: number; widthPixels?: number; rankFromLeft?: number; distinguishTint?: true; contrast?: true | 'swatch'; relativeTo?: { anchor: Term; dx: number; dy: number; unit: 'cell' | 'square' | 'pixel' }; evidenceActionRef?: string }
  | { kind: 'color'; ink: number; distinguishTint?: true; contrast?: true | 'swatch' }
  | { kind: 'input'; command: number; point?: readonly [number, number] }
  | { kind: 'reference'; unit: 'panel' | 'reading' | 'turn' | 'receiver' | 'level' | 'frame' | 'action' | 'step' | 'indicator' | 'column' | 'control' | 'swatch' | 'row' | 'slot' | 'layout' | 'switch'; index: number }
  | { kind: 'site'; column: number; row: number; unit: 'cell' | 'pixel' }
  | { kind: 'count'; count: number; total?: number; head: Noun; modifier?: Modifier; distinguishTint?: true; contrast?: true | 'swatch'; ink?: number; state?: 'active'; literal?: true; quantity?: 'no' | 'at most' | 'at least' | 'exactly' }
  | { kind: 'such'; value: 'SIC' | 'it' | 'them' | 'its place' | 'the same color' | 'level completion' }
  | { kind: 'list'; items: readonly Term[]; groupCells?: true }
  | { kind: 'pair'; left: Term; right: Term };

type Action = {
  kind: 'action'; afterMoves?: { moves: number; anchor: Term }; inMoves?: number; subject?: Term; verb: keyof typeof verbs; object?: Term;
  manner?: 'one cell right' | 'one cell left' | 'one cell down' | 'one cell up' | 'alone' | 'each' | 'up and right' | 'up and left' | 'down and right' | 'down and left' | 'up' | 'down' | 'left' | 'right' | 'in place' | 'one cell' | 'elsewhere' | 'away' | 'temporarily' | 'clockwise' | 'counterclockwise';
  state?: 'ready' | 'cooling' | 'dark' | 'held' | 'together' | 'open' | 'closed' | 'unclear' | 'active' | 'inactive' | 'complete' | 'visible' | 'first' | 'empty' | 'filled' | 'unchanged' | 'occupied' | 'unknown' | 'known' | 'unmatched' | 'farther' | 'unconfirmed' | 'vertical' | 'horizontal';
  before?: Term;
  origin?: Term;
  instrument?: Term;
  location?: Term;
  extent?: Term;
  along?: Term;
  purpose?: Clause;
  content?: Clause;
  destination?: { preposition: 'closer to' | 'at' | 'onto' | 'to' | 'from' | 'through' | 'beyond' | 'on' | 'with' | 'after' | 'before' | 'among'
    | 'by' | 'for' | 'without' | 'every' | 'within' | 'against' | 'under' | 'between' | 'around' | 'across' | 'into' | 'toward' | 'in' | 'behind' | 'beside' | 'until' | 'during' | 'outside' | 'as'; term: Term };
  tense?: 'past' | 'present' | 'can' | 'may' | 'must' | 'would' | 'should'; negative?: true;
};

export type Clause = Action
  | { kind: 'sentences'; clauses: readonly Clause[] }
  | { kind: 'comparison'; left: Term; relation: 'exceeds' | 'is less than' | 'equals' | 'is at most'; right: Term }
  | { kind: 'test'; prediction: Clause; certainty: 'whether' | 'that' }
  | { kind: 'link'; relation: 'because' | 'when' | 'while' | 'and' | 'or' | 'so' | 'to' | 'but' | 'if' | 'although'; lead: Clause; follow: Clause; punctuation?: 'comma' | 'semicolon' };

export const noun = (head: Noun, fields: Omit<Extract<Term, { kind: 'noun' }>, 'kind' | 'head'> = {}): Term =>
  ({ kind: 'noun', head, article: 'the', ...fields });
export const input = (command: number, point?: readonly [number, number]): Term => ({ kind: 'input', command, point });
export const color = (ink: number): Term => ({ kind: 'color', ink });
export const tint = (ink: number): Term => ({ kind: 'color', ink, distinguishTint: true });
export const reference = (unit: 'panel' | 'reading' | 'turn' | 'receiver' | 'level' | 'frame' | 'action' | 'step' | 'indicator' | 'column' | 'control' | 'swatch' | 'row' | 'slot' | 'layout' | 'switch', index: number): Term => ({ kind: 'reference', unit, index });
export const site = (column: number, row: number, unit: 'cell' | 'pixel' = 'cell'): Term => ({ kind: 'site', column, row, unit });
export const count = (head: Noun, count: number, total?: number, modifier?: Modifier, state?: 'active'): Extract<Term, { kind: 'count' }> =>
  ({ kind: 'count', head, count, total, modifier, state });
export const such = (value: Extract<Term, { kind: 'such' }>['value']): Term => ({ kind: 'such', value });
export const pair = (left: Term, right: Term): Term => ({ kind: 'pair', left, right });
export const termList = (...items: readonly Term[]): Term => ({ kind: 'list', items });
export const action = (verb: Action['verb'], fields: Omit<Action, 'kind' | 'verb'> = {}): Action => ({ kind: 'action', verb, ...fields });
export const check = (prediction: Clause, certainty: 'whether' | 'that' = 'whether'): Clause => ({ kind: 'test', prediction, certainty });
export const relate = (relation: Extract<Clause, { kind: 'link' }>['relation'], lead: Clause, follow: Clause,
  punctuation?: 'comma' | 'semicolon'): Clause => ({ kind: 'link', relation, lead, follow, ...(punctuation ? { punctuation } : {}) });
export const compareTerms = (left: Term, relation: Extract<Clause, { kind: 'comparison' }>['relation'], right: Term): Clause =>
  ({ kind: 'comparison', left, relation, right });
export const sentences = (...clauses: readonly Clause[]): Clause => ({ kind: 'sentences', clauses });

/** Unordered cell sets only. Keep every gap and never compact a route, a
 * repeated position, or screen coordinates into an apparently solid run. */
export const cellGroup = (...items: readonly Term[]): Term => ({ kind: 'list', items, groupCells: true });
function groupedCells(items: readonly Term[]): string | undefined {
  if (items.length < 3) return;
  const cells = items.filter((p): p is Extract<Term,{kind:'site'}> => p.kind==='site' && p.unit==='cell'
    && Number.isSafeInteger(p.row) && Number.isSafeInteger(p.column));
  if (cells.length !== items.length || new Set(cells.map(p=>p.row+','+p.column)).size!==items.length) return;
  const along = (axis: 'row'|'column') => {
    const cross = axis === 'row' ? 'column' : 'row';
    const lines = new Map<number,number[]>();
    for (const p of cells) {
      if (!lines.has(p[axis])) lines.set(p[axis],[]);
      lines.get(p[axis])!.push(p[cross]);
    }
    const runs: string[]=[];
    for (const [line,indices] of [...lines].sort(([a],[b])=>a-b)) {
      indices.sort((a,b)=>a-b);
      for (let i=0; i<indices.length; i++) {
        const first=indices[i]!;
        while (indices[i+1]===indices[i]!+1) i++;
        const last=indices[i]!;
        runs.push(first===last ? axis+' '+line+', '+cross+' '+first
          : axis+' '+line+', '+cross+'s '+first+'–'+last);
      }
    }
    return runs;
  };
  const rows=along('row'),columns=along('column');
  const best=rows.length<=columns.length ? rows : columns;
  if (best.length<cells.length) return new Intl.ListFormat('en',{type:'conjunction'}).format(best);
}

// In light palettes the nearest basic name can hide a strong hue. Refine
// only explicitly requested descriptions. Leave archived wording unchanged.
function colorName(ink: number, palette: readonly string[], distinguishTint?: true) {
  const basic = baseColorName(ink, palette), sample = palette[ink];
  if (!distinguishTint || !sample || !/^#[0-9a-f]{6}$/i.test(sample)) return basic;
  const rgb = Number.parseInt(sample.slice(1), 16);
  const red = rgb >> 16, green = (rgb >> 8) & 255, blue = rgb & 255;
  const low = Math.min(red, green, blue), high = Math.max(red, green, blue);
  if (low < 100 || high - low < 45) return basic;
  if (basic === 'light gray' && blue > red && red > green) return 'lavender';
  if (basic === 'light gray' && green > blue && blue > red) return 'mint green';
  if (basic === 'cyan' && blue > green + 35 && green > red) return 'light blue';
  if (basic === 'pink' && red > green && green > blue) return 'peach';
  return basic;
}

export function renderTerm(value: Term, palette: readonly string[] = [], describeInk = colorName): string {
  switch (value.kind) {
    case 'color': return (describeInk === colorName ? distinctInk(value.ink, palette, value.contrast, value.distinguishTint) : describeInk(value.ink, palette));
    case 'such': return value.value;
    case 'input': {
      const name = publicActionLabels['ACTION' + value.command] ?? 'command ' + value.command;
      return value.point ? name + ' at ' + renderTerm(site(value.point[0] + 1, value.point[1] + 1, 'pixel'), palette, describeInk) : name;
    }
    case 'reference': return value.unit === 'reading' ? String(value.index) : value.unit + ' ' + value.index + (value.unit === 'indicator' ? ' from the left' : '');
    case 'pair': return renderTerm(value.left, palette, describeInk) + ' and ' + renderTerm(value.right, palette, describeInk);
    case 'list': {
      const directions:string[]=[];
      for(const item of value.items) {
        if(item.kind !== 'noun' || item.head !== 'opening' || item.article!=='a' || !item.modifier ||
           !['upward','rightward','downward','leftward'].includes(item.modifier) ||
           !Object.keys(item).every(key=>['kind','head','article','modifier'].includes(key))) break;
        directions.push(item.modifier);
      }
      if(directions.length>1 && directions.length===value.items.length && new Set(directions).size===directions.length)
        return new Intl.ListFormat('en',{type:'conjunction'}).format(directions)+' openings';
      return (value.groupCells ? groupedCells(value.items) : undefined) ?? new Intl.ListFormat('en', { type: 'conjunction' }).format(value.items.map(item => renderTerm(item, palette, describeInk)));
    }
    case 'site': return value.unit === 'cell' ? `row ${value.row}, column ${value.column}` : `pixel (${value.column}, ${value.row})`;
    case 'count': {
      const quantity = value.count === value.total && value.count > 1 ? (value.count === 2 ? 'both' : `all ${value.count}`)
        : value.total === undefined ? String(value.count) : `${value.count} of ${value.total}`;
      const ink = value.ink !== undefined && palette[value.ink] ? (describeInk === colorName ? distinctInk(value.ink, palette, value.contrast, value.distinguishTint) : describeInk(value.ink, palette)) : undefined;
      const early = value.contrast && value.modifier === 'visible';
      return [value.quantity === 'no' ? 'no' : [value.quantity, quantity].filter(Boolean).join(' '), early ? value.modifier : undefined, ink, early ? undefined : value.modifier, value.total !== undefined || value.count !== 1 ? pluralNoun(value.head) : nouns[value.head], value.state].filter(Boolean).join(' ');
    }
    case 'noun': {
      const ink = value.ink !== undefined && palette[value.ink] ? (describeInk === colorName ? distinctInk(value.ink, palette, value.contrast, value.distinguishTint) : describeInk(value.ink, palette)) : undefined;
      const quantifier = value.modifier === 'both' || value.modifier === 'all';
      const earlyModifier = (value.head === 'shape' && value.modifier === 'matching') || quantifier || (value.contrast && ['visible','controlled','leftmost','rightmost'].includes(value.modifier??'')) || value.modifier === 'brightest' || value.modifier === 'selected'
        || value.modifier === 'larger' || value.modifier === 'smaller' || value.modifier === 'largest' || value.modifier === 'smallest';
      const body = [value.widthPixels && value.widthPixels+'-pixel-wide', value.rankFromLeft && rankWord(value.rankFromLeft), earlyModifier ? value.modifier : undefined, ink, earlyModifier ? undefined : value.modifier,
        value.plural || quantifier ? pluralNoun(value.head) : nouns[value.head]].filter(Boolean).join(' ');
      const article = value.article === 'a' && /^[aeiou]/i.test(body) && !/^unique\b/i.test(body) ? 'an' : value.article;
      const relative = value.relativeTo;
      const position = relative && (() => {
        const vertical = relative.dy < 0 ? 'above' : relative.dy > 0 ? 'below' : '';
        const horizontal = relative.dx < 0 ? 'to the left of' : relative.dx > 0 ? 'to the right of' : '';
        const axis = (amount: number, phrase: string) => !amount ? '' : Math.abs(amount) === 1 ? phrase
          : `${Math.abs(amount)} ${relative.unit}s ${phrase}`;
        return (!relative.dx && !relative.dy ? 'at' : !relative.dx ? (Math.abs(relative.dy) === 1 ? 'directly ' : '') + axis(relative.dy, vertical)
          : !relative.dy ? (Math.abs(relative.dx) === 1 ? 'directly ' : '') + axis(relative.dx, horizontal)
            : axis(relative.dy, vertical) + ' and ' + axis(relative.dx, horizontal)) + ' ' + renderTerm(relative.anchor, palette, describeInk);
      })();
      return [quantifier || value.numberLabel ? undefined : article, body, value.numberLabel, value.rankFromLeft && 'from the left', value.of && `of ${renderTerm(value.of, palette, describeInk)}`, value.with && `with ${renderTerm(value.with, palette, describeInk)}`, value.containing && `containing ${renderTerm(value.containing, palette, describeInk)}`, value.location && 'at ' + renderTerm(value.location, palette, describeInk) + (position && relative?.unit === 'pixel' ? ',' : ''), position].filter(Boolean).join(' ');
    }
  }
}

function plural(value: Term | undefined): boolean {
  return value?.kind === 'pair' || value?.kind === 'list' && value.items.length !== 1 || value?.kind === 'count' && value.count !== 1
    || value?.kind === 'noun' && (value.plural === true || value.modifier === 'both' || value.modifier === 'all');
}

export function renderClause(clause: Clause, palette: readonly string[] = [], describeInk = colorName): string {
  if (clause.kind === 'sentences') {
    const forecast = refillForecast(clause.clauses, term => renderTerm(term, palette, describeInk));
    const parts = forecast ? clause.clauses.slice(0, -forecast.length) : clause.clauses;
    const words = parts.map(part => {
      const text = renderClause(part, palette, describeInk); return text.charAt(0).toUpperCase() + text.slice(1);
    });
    if (forecast) words.push(forecast.text);
    return words.join('. ');
  }
  if (clause.kind === 'comparison') {
    const relation = plural(clause.left) ? { exceeds: 'exceed', 'is less than': 'are less than', equals: 'equal', 'is at most': 'are at most' }[clause.relation] : clause.relation;
    return `${renderTerm(clause.left, palette, describeInk)} ${relation} ${renderTerm(clause.right, palette, describeInk)}`;
  }
  // Factor the common subject and destination only when all three
  // alternatives have exactly the same arguments and no other qualifiers.
  if (clause.kind === 'test' && clause.prediction.kind === 'link' && clause.prediction.relation === 'or') {
    const {lead,follow}=clause.prediction;
    if (lead.kind==='link' && lead.relation==='or' && follow.kind==='action' && follow.subject && follow.destination) {
      const alternatives=[lead.lead,lead.follow,follow];
      if (alternatives.every((part,i)=>part.kind==='action' && part.verb===['cross','stop','stay'][i]
        && Object.keys(part).every(k=>['kind','verb','subject','destination'].includes(k))
        && !!part.destination && part.destination.preposition===['through','in','outside'][i]
        && JSON.stringify(part.subject)===JSON.stringify(follow.subject)
        && JSON.stringify(part.destination.term)===JSON.stringify(follow.destination?.term))
        && !plural(follow.subject) && !plural(follow.destination.term)) {
        const [cross,stop,stay]=alternatives.map(a=>a.kind==='action' ? verbs[a.verb][1] : '');
        return `check ${clause.certainty} ${renderTerm(follow.subject,palette)} ${cross} through ${renderTerm(follow.destination.term,palette)}, ${stop} in it, or ${stay} outside`;
      }
    }
  }
  if (clause.kind === 'test') return `check ${clause.certainty} ${renderClause(clause.prediction, palette, describeInk)}`;
  // Coordinate three alternative paths of one subject relative to the
  // same singular landmark. Never elide a different landmark or actor.
  if (clause.kind === 'link' && clause.relation === 'or' && clause.lead.kind === 'link'
      && clause.lead.relation === 'or' && !clause.punctuation && !clause.lead.punctuation) {
    const parts = [clause.lead.lead, clause.lead.follow, clause.follow];
    if (parts.every((c): c is Action => c.kind === 'action' && !!c.subject && !!c.destination
        && Object.keys(c).every(k => ['kind', 'subject', 'verb', 'destination'].includes(k)))) {
      const first = parts[0]!, place = first.destination!.term;
      if (place.kind === 'noun' && !place.plural && !plural(place) && parts.every(c =>
          JSON.stringify(c.subject) === JSON.stringify(first.subject)
          && JSON.stringify(c.destination!.term) === JSON.stringify(place))) {
        const tail = parts.slice(1).map(c => verbs[c.verb][plural(c.subject) ? 0 : 1]
          + ' ' + c.destination!.preposition + ' it');
        return [renderClause(first, palette, describeInk), tail[0], 'or ' + tail[1]].join(', ');
      }
    }
  }
  if (clause.kind === 'link') return `${renderClause(clause.lead, palette, describeInk)}${clause.punctuation === 'comma' ? ',' : clause.punctuation === 'semicolon' ? ';' : ''} ${clause.relation} ${renderClause(clause.follow, palette, describeInk)}`;
  const { subject, object, origin, destination, tense, negative, state, manner, instrument, location, extent, along, purpose, content } = clause;
  const [base, singular, past] = verbs[clause.verb];
  const modal = tense === 'can' || tense === 'may' || tense === 'must' || tense === 'would' || tense === 'should';
  const verb = clause.verb === 'be' && !modal ? `${tense === 'past' ? plural(subject) ? 'were' : 'was' : !subject ? 'be' : plural(subject) ? 'are' : 'is'}${negative ? ' not' : ''}`
    : tense === 'must' || tense === 'would' || tense === 'should' ? `${tense}${negative ? ' not' : ''} ${base}`
    : tense === 'may' ? `may${negative ? ' not' : ''} ${base}` : tense === 'can' ? `can${negative ? 'not' : ''} ${base}`
    : negative ? `${tense === 'past' ? 'did' : plural(subject) ? 'do' : 'does'} not ${base}`
      : tense === 'past' ? past : subject && !plural(subject) ? singular : base;
  // A finite modal cannot follow an infinitive marker. Keep the source
  // subject and uncertainty, rather than silently turning "may" into a fact.
  const modalPurpose = purpose?.kind === 'action' && purpose.tense
    && ['can','may','must','would','should'].includes(purpose.tense);
  const aim = purpose && (modalPurpose && purpose.kind === 'action'
    ? 'so that ' + renderClause({ ...purpose, subject: purpose.subject ?? subject ?? such('SIC') }, palette, describeInk)
    : 'to ' + renderClause(purpose, palette, describeInk));
  const complement = object && (clause.verb === 'agree' ? 'on' : clause.verb === 'differ' ? 'from' : undefined);
  // A single stationary mark has one position. Keep quantified comparisons
  // and multi-mark observations unchanged.
  const singleStay = clause.verb === 'stay' && subject?.kind === 'count' && subject.total === 1
    && subject.count === 1 && !subject.quantity && destination?.preposition === 'in'
    && destination.term.kind === 'noun' && destination.term.head === 'position' && destination.term.modifier === 'same';
  const actor = singleStay ? noun(subject.head, { modifier: subject.modifier, ink: subject.ink }) : subject;
  const delay = clause.afterMoves;
  const when = delay ? renderTerm(count('move',delay.moves),palette)+' after '+renderTerm(delay.anchor,palette)+','
    : clause.inMoves === undefined ? undefined : 'in ' + renderTerm(count('move',clause.inMoves),palette)+',';
  // A marked height is a target, not an upper bound on the measured height.
  const argument = (term: Term) => {
    if (subject?.kind === 'noun' && subject.head === 'gauge' && term.kind === 'count'
      && term.head === 'pixel' && term.total !== undefined && term.count > term.total) {
      return renderTerm({ ...term, total: undefined }, palette, describeInk) + ' (target ' + term.total + ')';
    }
    return renderTerm(term, palette, describeInk);
  };
  // Only shorten an inclusive strip when its count confirms the full span.
  let strip: string | undefined;
  if (subject?.kind === 'count' && subject.head === 'passage' && destination?.preposition === 'between'
    && destination.term.kind === 'pair') {
    const { left, right } = destination.term;
    if (left.kind === 'site' && right.kind === 'site' && left.unit === 'cell' && right.unit === 'cell'
      && left.column === right.column && right.row - left.row + 1 === subject.count && subject.count > 2)
      strip = 'in column ' + left.column + ', rows ' + left.row + '–' + right.row;
  }
  return [clause.before && 'before ' + renderTerm(clause.before, palette) + ',', when,
    actor && renderTerm(actor, palette, describeInk), verb, complement, object && argument(object), state, manner,
    origin && `from ${argument(origin)}`,
    along && `along ${renderTerm(along, palette, describeInk)}`,
    destination?.preposition === 'closer to' && extent && renderTerm(extent,palette,describeInk),
    strip ?? (destination && `${destination.preposition} ${argument(singleStay && destination.term.kind === 'noun' ? { ...destination.term, plural: undefined } : destination.term)}`),
    extent && destination?.preposition !== 'closer to' && 'over ' + renderTerm(extent, palette, describeInk), location && 'at ' + argument(location), instrument && 'with ' + renderTerm(instrument, palette, describeInk),
    content && 'that ' + renderClause(content, palette, describeInk), aim].filter(Boolean).join(' ');
}

export function renderSentence(clause: Clause, palette: readonly string[] = [], describeInk = colorName): string {
  const text = renderClause(clause, palette, describeInk);
  return text.charAt(0).toUpperCase() + text.slice(1) + '.';
}

function hasBoundTerm(term: Term, palette: readonly string[]): boolean {
  switch (term.kind) {
    case 'color': return Boolean(palette[term.ink]);
    case 'site': case 'reference': case 'input': return true;
    case 'count': return !term.literal;
    case 'noun': return (term.ink !== undefined && Boolean(palette[term.ink])) || Boolean(term.of && hasBoundTerm(term.of, palette)) || Boolean(term.with && hasBoundTerm(term.with, palette)) || Boolean(term.containing && hasBoundTerm(term.containing, palette)) || Boolean(term.location && hasBoundTerm(term.location, palette)) || Boolean(term.relativeTo);
    case 'pair': return hasBoundTerm(term.left, palette) || hasBoundTerm(term.right, palette);
    case 'list': return term.items.some(item => hasBoundTerm(item, palette));
    case 'such': return false;
  }
}

/** Counts values visible in the sentence. Choosing a fixed proposition from a return does not bind a term. */
export function hasBoundWording(clause: Clause, palette: readonly string[] = []): boolean {
  switch (clause.kind) {
    case 'sentences': return clause.clauses.some(part => hasBoundWording(part, palette));
    case 'comparison': return hasBoundTerm(clause.left, palette) || hasBoundTerm(clause.right, palette);
    case 'test': return hasBoundWording(clause.prediction, palette);
    case 'link': return hasBoundWording(clause.lead, palette) || hasBoundWording(clause.follow, palette);
    case 'action': return [clause.subject, clause.object, clause.origin, clause.destination?.term, clause.instrument, clause.location, clause.extent, clause.along]
      .some(term => term && hasBoundTerm(term, palette)) || Boolean(clause.purpose && hasBoundWording(clause.purpose, palette)) || Boolean(clause.content && hasBoundWording(clause.content, palette));
  }
}

/** Runtime boundary for optional narrative metadata. No unknown predicate,
 * missing argument, non-finite measurement or prose string is an AST. */
export function isReasoningClause(value: unknown, depth = 0, validActionEvidence?: (ref: string) => boolean): value is Clause {
  if (depth > 48 || !value || typeof value !== 'object' || Array.isArray(value)) return false;
  const clause = value as Record<string, unknown>;
  const term = (value: unknown, n = depth + 1): value is Term => {
    if (n > 48 || !value || typeof value !== 'object' || Array.isArray(value)) return false;
    const t = value as Record<string, unknown>, finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
    if (t.contrast !== undefined && t.contrast !== true && t.contrast !== 'swatch') return false;
    switch (t.kind) {
      case 'color': return finite(t.ink);
      case 'noun': return typeof t.head === 'string' && Object.hasOwn(nouns, t.head)
        && (t.article === undefined || ['the', 'a', 'this', 'these', 'each', 'its', 'their', 'no'].includes(String(t.article)))
        && (t.numberLabel === undefined || Number.isSafeInteger(t.numberLabel) && Number(t.numberLabel)>0 && t.rankFromLeft===undefined)
        && (t.widthPixels === undefined || Number.isSafeInteger(t.widthPixels) && Number(t.widthPixels)>0)
        && (t.rankFromLeft === undefined || Number.isSafeInteger(t.rankFromLeft) && Number(t.rankFromLeft)>0)
        && (t.evidenceActionRef === undefined || typeof t.evidenceActionRef === 'string' && (!validActionEvidence || validActionEvidence(t.evidenceActionRef)))
        && (t.ink === undefined || finite(t.ink)) && (t.of === undefined || term(t.of, n + 1))
        && (t.with === undefined || term(t.with, n + 1)) && (t.containing === undefined || term(t.containing, n + 1)) && (t.location === undefined || term(t.location, n + 1))
        && (t.relativeTo === undefined || (() => {
          const r = t.relativeTo as Record<string, unknown>;
          return !!r && typeof r === 'object' && term(r.anchor, n + 1) && finite(r.dx) && finite(r.dy)
            && ['cell', 'square', 'pixel'].includes(String(r.unit));
        })());
      case 'input': return finite(t.command) && (t.point === undefined || Array.isArray(t.point) && t.point.length === 2 && t.point.every(finite));
      case 'reference': return ['panel', 'reading', 'turn', 'receiver', 'level', 'frame', 'action', 'step', 'indicator', 'column', 'control', 'swatch', 'row', 'slot', 'layout', 'switch'].includes(String(t.unit)) && finite(t.index);
      case 'site': return ['cell', 'pixel'].includes(String(t.unit)) && finite(t.column) && finite(t.row);
      case 'count': return typeof t.head === 'string' && Object.hasOwn(nouns, t.head) && finite(t.count)
        && (t.ink === undefined || finite(t.ink))
        && (t.total === undefined || finite(t.total))
        && (t.quantity === undefined || t.quantity === 'at most' || t.quantity === 'no' && t.count === 0
          || (t.quantity === 'exactly' || t.quantity === 'at least') && typeof t.count === 'number' && Number.isSafeInteger(t.count) && t.count >= 0 && t.total === undefined);
      case 'such': return ['SIC', 'it', 'them', 'its place', 'the same color', 'level completion'].includes(String(t.value));
      case 'pair': return term(t.left, n + 1) && term(t.right, n + 1);
      case 'list': return (t.groupCells === undefined || t.groupCells === true) && Array.isArray(t.items) && t.items.length > 0 && t.items.every(item => term(item, n + 1));
      default: return false;
    }
  };
  const child = (v: unknown) => isReasoningClause(v, depth + 1, validActionEvidence);
  switch (clause.kind) {
    case 'sentences': return Array.isArray(clause.clauses) && clause.clauses.length > 0 && clause.clauses.every(child);
    case 'comparison': return ['exceeds', 'is less than', 'equals', 'is at most'].includes(String(clause.relation))
      && term(clause.left) && term(clause.right);
    case 'test': return ['whether', 'that'].includes(String(clause.certainty)) && child(clause.prediction);
    case 'link': return ['because', 'when', 'while', 'and', 'or', 'so', 'to', 'but', 'if', 'although'].includes(String(clause.relation))
      && (clause.punctuation === undefined || ['comma', 'semicolon'].includes(String(clause.punctuation))) && child(clause.lead) && child(clause.follow);
    case 'action': {
      if (typeof clause.verb !== 'string' || !Object.hasOwn(verbs, clause.verb)) return false;
      if (!['subject', 'object', 'before', 'origin', 'instrument', 'location', 'extent', 'along'].every(key => clause[key] === undefined || term(clause[key]))) return false;
      if (clause.inMoves !== undefined && (typeof clause.inMoves !== 'number' || !Number.isSafeInteger(clause.inMoves)
          || clause.inMoves < 1 || clause.afterMoves !== undefined)) return false;
      if (clause.afterMoves !== undefined) {
        const delay = clause.afterMoves as Record<string, unknown>;
        if (!delay || typeof delay.moves!=='number' || !Number.isSafeInteger(delay.moves) || delay.moves < 1 || !term(delay.anchor)) return false;
      }
      const destination = clause.destination as Record<string, unknown> | undefined;
      return (!destination || typeof destination.preposition === 'string' && term(destination.term))
        && (clause.purpose === undefined || child(clause.purpose)) && (clause.content === undefined || child(clause.content));
    }
    default: return false;
  }
}
