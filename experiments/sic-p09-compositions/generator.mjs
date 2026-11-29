import { createHash } from 'node:crypto';

export const DEVELOPMENT_SEEDS = Object.freeze({ 1: 26112809, 2: 26112909 });
export const FAMILY_NAMES = Object.freeze({
  1: ['delayed_access_revision', 'untimed_dependencies', 'exclusive_modes', 'alternative_prerequisite', 'destructive_side_effect', 'official_goal_revision'],
  2: ['timed_fork_join', 'untimed_return_dependency', 'exclusive_resource_transfer', 'alternative_shared_resource', 'destructive_transport', 'official_receiver_revision'],
});
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const clone = value => structuredClone(value);
function rng(seed) { let n = seed >>> 0; return () => { n ^= n << 13; n ^= n >>> 17; n ^= n << 5; return (n >>> 0) / 4294967296; }; }
const guard = (fact, value = true) => ({ fact, value });

/** Canonical causal form: ignores labels, commands, placement, seed and clock origin. */
export function causalSignature(spec) {
  const controls = [...spec.controls, ...(spec.private.refusal?.revealControls ?? [])];
  const facts = Object.keys(spec.initialFacts);
  const refs = new Map(facts.map((fact, index) => [fact, `f${index}`]));
  const normFact = fact => refs.get(fact) ?? fact;
  const normGuards = guards => (guards ?? []).map(({ fact, value }) => [normFact(fact), value]).sort((a, b) => a[0].localeCompare(b[0]));
  const norm = control => ({ requires: normGuards(control.requires), maintains: normGuards(control.maintains),
    writes: Object.entries(control.writes).map(([fact, value]) => [normFact(fact), value]).sort((a, b) => a[0].localeCompare(b[0])),
    duration: control.duration, at: control.at ?? null, inquiry: !!control.inquiry, submit: !!control.submit,
    primitive: control.primitive });
  return hash({ initial: facts.map(fact => spec.initialFacts[fact]),
    goal: normGuards(spec.initialGoal.conditions), controls: controls.map(norm).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
    refusal: spec.private.refusal ? { rejected: norm(controls.find(control => control.id === spec.private.refusal.commandId)),
      goal: normGuards(spec.private.refusal.goal.conditions) } : null });
}

function build(cycle, familyIndex, variant, seed) {
  const random = rng(seed ^ Math.imul(variant + 1, 0x45d9f3b) ^ (familyIndex + 1) * 991 ^ cycle * 7919);
  const controls = [], initialFacts = { armed: false, accepted: false, refused: false };
  let nextId = 0;
  const effect = (label, primitive, requires, writes, extra = {}) => {
    for (const [fact, value] of Object.entries(writes)) if (!(fact in initialFacts)) initialFacts[fact] = typeof value === 'boolean' ? false : value === null ? false : 0;
    for (const item of requires) if (!(item.fact in initialFacts)) initialFacts[item.fact] = typeof item.value === 'boolean' ? false : 0;
    const control = { id: `effect-${nextId++}`, label, primitive, requires, maintains: [], writes,
      duration: 1, confirmation: Object.entries(writes).filter(([, value]) => value !== null).map(([fact, value]) => guard(fact, value)),
      reopen: ['current_goal'], ...extra };
    controls.push(control); return control;
  };
  const steps = 1 + variant;
  const chain = (prefix, prerequisite, count = steps) => {
    let prior = prerequisite;
    for (let i = 0; i < count; i++) {
      const fact = `${prefix}_${i}`;
      effect(`Prepare ${prefix} segment ${i + 1}`, 'P07', [guard(prior), guard(fact, false)], { [fact]: true }); prior = fact;
    }
    return prior;
  };
  const submit = (conditions, extra = {}) => effect('Contact the requested receiver', 'P13', [...conditions, guard('accepted', false)], { accepted: true },
    { submit: true, inquiry: true, ...extra });
  let refusal;
  if (cycle === 1 && familyIndex === 0) {
    const support = chain('bridge', 'armed');
    effect('Energize the delayed aperture', 'P14', [guard(support), guard('pulse', false)], { pulse: true });
    const opens = steps + 5, closes = opens + 4;
    effect('Carry the actor through the aperture', 'P07', [guard('pulse'), guard('actor_arrived', false)], { actor_arrived: true },
      { duration: 2, at: { min: opens, max: closes }, maintains: [guard(support), guard('pulse')] });
    const terminal = submit([guard('actor_arrived')]);
    const reveal = [];
    reveal.push(effect('Seat the transported specimen', 'P07', [guard('actor_arrived'), guard('refused'), guard('specimen_seated', false)], { specimen_seated: true }));
    reveal.push(submit([guard('actor_arrived'), guard('specimen_seated'), guard('refused')]));
    refusal = { commandId: terminal.id, revealControls: reveal, goal: { id: 'seat_specimen_before_acceptance', conditions: [guard('accepted'), guard('specimen_seated')] } };
  } else if (cycle === 1 && familyIndex === 1) {
    const access = chain('access', 'armed');
    effect('Prepare the receiver while the tool is free', 'P07', [guard(access), guard('tool_loaded', false), guard('receiver_ready', false)], { receiver_ready: true });
    effect('Load the tool', 'P05', [guard('armed'), guard('tool_loaded', false)], { tool_loaded: true });
    submit([guard('tool_loaded'), guard('receiver_ready')]);
  } else if (cycle === 1 && familyIndex === 2) {
    initialFacts.mode = 'idle';
    effect('Set the charging mode', 'P07', [guard('armed'), guard('mode', 'idle')], { mode: 'charge' });
    const stock = chain('stock', 'armed');
    effect('Retain a charge', 'P07', [guard('mode', 'charge'), guard(stock), guard('charged', false)], { charged: true });
    effect('Set the delivering mode', 'P07', [guard('charged'), guard('mode', 'charge')], { mode: 'deliver' });
    submit([guard('mode', 'deliver'), guard('charged')]);
  } else if (cycle === 1 && familyIndex === 3) {
    initialFacts.reserve = 1;
    effect('Open access by consuming the reserve', 'P07', [guard('armed'), guard('reserve', 1), guard('key', false)], { key: true, reserve: 0 });
    const access = chain('detour', 'armed');
    effect('Recover the reusable key on the detour', 'P07', [guard(access), guard('key', false)], { key: true });
    submit([guard('key'), guard('reserve', 1)]);
  } else if (cycle === 1 && familyIndex === 4) {
    initialFacts.bridge = true;
    const access = chain('access', 'armed');
    effect('Charge the battery; the safety shutter drops', 'P05', [guard('armed'), guard('charged', false)], { charged: true, bridge: false });
    effect('Lift the bridge', 'P07', [guard(access), guard('bridge', false)], { bridge: true });
    submit([guard('charged'), guard('bridge')]);
  } else if (cycle === 1 && familyIndex === 5) {
    const access = chain('access', 'armed');
    effect('Place the actor in the visible destination', 'P07', [guard(access), guard('actor_arrived', false)], { actor_arrived: true });
    const terminal = submit([guard('actor_arrived')]);
    const reveal = [effect('Position the cargo instead of the actor', 'P07', [guard('refused'), guard('actor_arrived'), guard('cargo_arrived', false)], { cargo_arrived: true, actor_arrived: false })];
    reveal.push(submit([guard('cargo_arrived'), guard('refused')]));
    refusal = { commandId: terminal.id, revealControls: reveal, goal: { id: 'cargo_is_the_required_occupant', conditions: [guard('accepted'), guard('cargo_arrived')] } };
  } else if (cycle === 2 && familyIndex === 0) {
    const lead = chain('lead', 'armed');
    effect('Prepare the left carrier', 'P07', [guard(lead), guard('left', false)], { left: true });
    effect('Prepare the right carrier', 'P07', [guard(lead), guard('right', false)], { right: true });
    effect('Latch both carriers together', 'P14', [guard('left'), guard('right'), guard('joined', false)], { joined: true });
    const opens = steps + 6;
    effect('Traverse the joined lift', 'P07', [guard('joined'), guard('across', false)], { across: true },
      { duration: 3, at: { min: opens, max: opens + 4 }, maintains: [guard('left'), guard('right'), guard('joined')] });
    submit([guard('across')]);
  } else if (cycle === 2 && familyIndex === 1) {
    initialFacts.location = 'workshop';
    const access = chain('joint', 'armed');
    effect('Carry the rough tool to the mill', 'P07', [guard(access), guard('location', 'workshop'), guard('milled', false)], { location: 'mill' });
    effect('Mill the tooth', 'P05', [guard('location', 'mill'), guard('milled', false)], { milled: true });
    effect('Return the finished tool to its receiver', 'P07', [guard('milled'), guard('location', 'mill')], { location: 'workshop' });
    effect('Lock the finished tooth into the receiver', 'P07', [guard('location', 'workshop'), guard('milled'), guard('fitted', false)], { fitted: true });
    submit([guard('fitted')]);
  } else if (cycle === 2 && familyIndex === 2) {
    initialFacts.mode = 'cold'; initialFacts.charge = 1;
    const access = chain('flow', 'armed');
    effect('Heat the vessel; cooling is disabled', 'P07', [guard(access), guard('mode', 'cold'), guard('charge', 1)], { mode: 'hot', charge: 0 });
    effect('Extract the heat into a portable capsule', 'P05', [guard('mode', 'hot'), guard('capsule', false)], { capsule: true });
    effect('Cool the vessel for delivery', 'P07', [guard('capsule'), guard('mode', 'hot')], { mode: 'cold' });
    effect('Feed the capsule to the cold receiver', 'P07', [guard('capsule'), guard('mode', 'cold'), guard('receiver', false)], { receiver: true, capsule: false });
    submit([guard('receiver'), guard('mode', 'cold')]);
  } else if (cycle === 2 && familyIndex === 3) {
    initialFacts.token = 1;
    effect('Buy a temporary passage with the only token', 'P07', [guard('armed'), guard('token', 1), guard('passage', false)], { passage: true, token: 0 });
    const work = chain('repair', 'armed');
    effect('Repair the permanent passage', 'P07', [guard(work), guard('passage', false)], { passage: true });
    effect('Use the retained token to acquire the receiver permit', 'P05', [guard('passage'), guard('token', 1), guard('permit', false)], { permit: true, token: 0 });
    effect('Seal the cargo through the repaired passage', 'P07', [guard('permit'), guard('passage'), guard('cargo', false)], { cargo: true });
    submit([guard('cargo'), guard('permit')]);
  } else if (cycle === 2 && familyIndex === 4) {
    initialFacts.location = 'dock'; initialFacts.latch = true;
    const stage = chain('rail', 'armed');
    effect('Attach the lifting sling', 'P07', [guard(stage), guard('sling', false)], { sling: true });
    effect('Transport the load; the latch is lost', 'P07', [guard('sling'), guard('location', 'dock')], { location: 'receiver', latch: false });
    effect('Engage the fragile latch', 'P05', [guard(stage), guard('latch', false)], { latch: true });
    submit([guard('location', 'receiver'), guard('latch'), guard('sling')]);
  } else {
    initialFacts.orientation = 'flat';
    const access = chain('channel', 'armed');
    effect('Send the horizontal sample to the receiver', 'P07', [guard(access), guard('delivered', false)], { delivered: true });
    const terminal = submit([guard('delivered')]);
    const reveal = [effect('Extract the refused sample for reorientation', 'P07', [guard('refused'), guard('delivered')], { delivered: false, extracted: true })];
    reveal.push(effect('Turn the extracted sample upright', 'P05', [guard('extracted'), guard('orientation', 'flat')], { orientation: 'upright' }));
    reveal.push(effect('Resend the upright sample', 'P07', [guard('extracted'), guard('orientation', 'upright'), guard('delivered', false)], { delivered: true }));
    reveal.push(submit([guard('delivered'), guard('orientation', 'upright'), guard('refused')]));
    refusal = { commandId: terminal.id, revealControls: reveal, goal: { id: 'upright_sample_is_required', conditions: [guard('accepted'), guard('orientation', 'upright')] } };
  }
  const revealIds = new Set(refusal?.revealControls.map(control => control.id) ?? []);
  const slots = controls.map((_, i) => i);
  for (let i = slots.length - 1; i; i--) { const j = Math.floor(random() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
  controls.forEach((control, i) => { control.command = { action_ref: 'ACTION6', data: { x: 2 + slots[i] % 18 * 3, y: 2 + familyIndex * 2 + Math.floor(slots[i] / 18) } }; });
  const initialGoal = { id: 'check_requested_destination', conditions: [guard('accepted')] };
  const spec = { id: `p09-c${cycle}-f${familyIndex + 1}-v${String(variant + 1).padStart(2, '0')}`, cycle, family: FAMILY_NAMES[cycle][familyIndex], seed,
    initialFacts, initialGoal, controls: controls.filter(control => !revealIds.has(control.id)),
    budget: { commands: 96, states: 12_000, ticks: 160 },
    private: { positiveCommand: random() < 0.5 ? 'ACTION1' : 'ACTION2', rules: clone(controls),
      finalGoal: refusal?.goal.conditions ?? initialGoal.conditions, ...(refusal ? { refusal } : {}) } };
  spec.signature = causalSignature(spec);
  return spec;
}

export function generateCases({ cycle = 1, seed = DEVELOPMENT_SEEDS[cycle], perFamily = 10 } = {}) {
  if (![1, 2].includes(cycle) || !Number.isSafeInteger(perFamily) || perFamily < 1 || perFamily > 24) throw new RangeError('Invalid development quota.');
  const cases = [];
  for (let family = 0; family < FAMILY_NAMES[cycle].length; family++) for (let variant = 0; variant < perFamily; variant++) cases.push(build(cycle, family, variant, seed));
  if (new Set(cases.map(item => item.signature)).size !== cases.length) throw new Error('Causal duplicate in generated corpus.');
  return cases;
}

export function generateNextFailure(seed = 26113009) {
  const item = build(2, 4, 0, seed);
  item.id = 'p09-next-counterexample-latch-intermediate';
  const transport = item.private.rules.find(rule => rule.label.startsWith('Transport'));
  // A load needs a latch throughout transport, which is automatically released
  // and restored in an intermediate frame. Endpoint-only effects cannot prove it.
  transport.maintains = [guard('latch')];
  transport.writes = { location: 'receiver', latch: true };
  transport.duration = 3;
  transport.intermediate = [{ latch: false }, { latch: true }];
  const displayed = item.controls.find(rule => rule.id === transport.id);
  Object.assign(displayed, clone(transport)); delete displayed.intermediate;
  const bypass = { id: 'evaluation-bypass', label: 'Move the load through the slow service passage', primitive: 'P07',
    command: { action_ref: 'ACTION6', data: { x: 60, y: 14 } }, requires: [guard('sling'), guard('location', 'dock')], maintains: [],
    writes: { location: 'receiver' }, confirmation: [guard('location', 'receiver')], duration: 6, reopen: ['current_goal'] };
  item.controls.push(bypass); item.private.rules.push(clone(bypass));
  item.signature = causalSignature(item);
  return item;
}

