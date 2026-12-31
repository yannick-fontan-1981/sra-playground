import { closed } from '../../factors/processes.mjs';
import { registration, RoleDynamics } from '../../factors/role-dynamics.mjs';

const premise = (because, status = 'observed') => ({ because, status });
const enough = (r) => r.status === 'supported' || r.status === 'hypothesis';

// Ground the parents on the inferred surface. The pixel raster by itself
// supports neither a tiling nor an action law.
export function ground(g, state, menu) {
  const v = {};
  if (!g?.cells?.length || !state) return v;
  const n = g.cells.length,
    seen = new Set(g.cells.map((t) => t.p.join()));
  const pitch = g.m?.stride;
  if (seen.size === n) {
    v.sites = premise('distinct centres');
    v.reference = premise('same coordinate frame');
    v.coordinates = premise('two coordinates per centre');
  }
  if (
    seen.size === n &&
    pitch > 1 &&
    g.w * g.h === n &&
    g.cells.every(({ p }, i) => p[0] === i % g.w && p[1] === Math.floor(i / g.w))
  )
    v.lattice = premise('aligned repeated extent ' + pitch, 'assumed');
  if (g.step?.length === 5 && g.step.slice(1).every((a) => a.length === n)) {
    v.adjacency = premise('four candidate neighbours per site', 'assumed');
    if ([1, 2, 3, 4].every((d) => menu.includes(d)))
      v.axial = premise('directional menu and adjacent sites', 'assumed');
  }
  if (state.agents.length && state.agents.every((i) => i >= 0 && i < n)) {
    v.participants = premise('distinctive cores on this support', 'assumed');
    v.state = premise('located bodies and turn');
    v.finiteStates = premise('finite tuples of sites and local flags', 'assumed');
  }
  if (menu.length) v.event = premise('public command vocabulary');
  if (v.participants && v.event) v.control = premise('commandable centre suggested by outline', 'assumed');
  if (g.sites.length) v.destination = premise('vacancies with related contours', 'assumed');
  if (g.conditions.some((c) => c.plates.length))
    v.trigger = premise('marks with a common border', 'assumed');
  if (g.conditions.some((c) => c.plates.length && c.linked.length))
    v.receivers = premise('linked border and possible gate', 'assumed');
  return v;
}

export function parseWorld(s, menu) {
  const g = registration(s, menu);
  if (!g || g.w < 1 || g.h < 1 || g.w > 128 || g.h > 128 || !g.sites.length) return;
  return new RoleDynamics(g, { separate: true, calibrate: true });
}

export function profiles(book, m, menu, withdraw = []) {
  const evidence = ground(m?.g, m?.state, menu),
    cache = new Map();
  function assess(id) {
    if (!cache.has(id)) cache.set(id, book.parents.assess(id, evidence, withdraw));
    return cache.get(id);
  }
  const spatial = assess('orthogonal'),
    motion = assess('feedback'),
    condition = assess('guarded');
  const mixed = assess('gatedGrid');
  return {
    assess,
    spatial,
    motion,
    condition,
    mixed,
    positioned: enough(spatial) && enough(motion),
    conditional: enough(condition),
    dynamicAccess: enough(mixed),
    evidence
  };
}

const ordered = (g, ids) =>
  ids.slice().sort((i, j) => g.cells[i].p[0] - g.cells[j].p[0] || g.cells[i].p[1] - g.cells[j].p[1]);

// A site is a perceptual candidate. Its participant, quantification and
// significance remain hypothetical until the environment returns credit.
export function purposes(m, ledger, opportunity, refuted) {
  const { g, state: s } = m,
    sites = ordered(g, g.sites);
  const hypotheses = [];
  for (const role of ['agents', 'crates', 'mirrors']) {
    if (!s[role].length || s[role].length < sites.length || refuted.has(role)) continue;
    const status = ledger.ask(
      'destination.reached',
      {
        'team.projected': s[role].map((i) => g.cells[i].p),
        'destination.sites': sites.map((i) => g.cells[i].p)
      },
      'goal-formation'
    );
    if (status.status !== 'found') continue;
    const missing = sites.filter((_, i) => !status.value.includes(i));
    const candidate = {
      role,
      sites,
      missing,
      at: opportunity,
      evidence:
        role === 'agents' ? 'outlined actor and unfilled target' : 'other movable body and unfilled target'
    };
    // A non-terminal occurrence refutes this sufficient interpretation.
    if (!missing.length) refuted.set(role, opportunity);
    else hypotheses.push(candidate);
  }
  const focus = hypotheses[0];
  if (focus) g.outcomes = [{ participants: [focus.role], conditions: [{ sources: sites, op: 'all' }] }];
  return { hypotheses, focus };
}

export function discrepancy(m, focus, ledger, profile) {
  const { g, state: s } = m;
  const start = s.agents[s.turn],
    finish = focus.missing[0];
  const field = Array.from({ length: g.h }, (_, y) =>
    Array.from({ length: g.w }, (_, x) => {
      const i = y * g.w + x;
      if (g.wall[i]) return 0;
      if (g.barrier[i] && closed(s, g.barrier[i])) return 2;
      if (g.water[i] && !s.bridges.includes(i)) return 3;
      return 1;
    })
  );
  const connects = (materials) =>
    ledger.ask(
      'access.connected',
      {
        'access.field': field,
        'access.origin': g.cells[start].p,
        'access.destination': g.cells[finish].p,
        'access.materials': materials
      },
      'physical-contrast'
    ).value;
  const now = connects([1]);
  if (now === undefined) return { kind: 'unresolved', start, finish };
  if (now) return { kind: 'connected', start, finish };
  const ifOpened = profile.dynamicAccess ? connects([1, 2]) : undefined;
  if (ifOpened) return { kind: 'conditional', start, finish };
  const ifSupported = connects([1, 3]);
  if (ifSupported) return { kind: 'support', start, finish };
  const mixed = profile.dynamicAccess ? connects([1, 2, 3]) : undefined;
  return { kind: mixed ? 'combined' : 'disconnected', start, finish };
}
