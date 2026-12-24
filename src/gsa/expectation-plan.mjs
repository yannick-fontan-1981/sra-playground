// Public example/target matching. Only the layout reader and border measurement are shared.
import { legendLayout } from '../sic/legend-layout.ts';
import { activePigment } from '../sic/legend-recolor.ts';
const point = (site) =>
  site.cells.find(
    ([x, y]) =>
      x === Math.floor((site.bbox[0] + site.bbox[2]) / 2) &&
      y === Math.floor((site.bbox[1] + site.bbox[3]) / 2),
  ) ?? site.cells[0];
const select = ([x, y]) => ({ action_ref: 'ACTION6', data: { x, y } });
const done = (rows, body) => body.cells.every(([x, y]) => rows[y]?.[x] === body.target);

// The graph is the explicit hypothetical procedure, not a closed-world claim about the game.
export function continuation(run, steps, left) {
  const n = steps.length;
  if (!n || n > left || n > 2) return false;
  const vertices = Array.from({ length: n + 1 }, (_, i) => i);
  const responses = steps.map((a, i) => [i, a, [i + 1]]);
  const spec = {
    size: n + 1,
    allowed: vertices,
    initial: [0],
    goals: [n],
    safe: vertices,
    actions: [...new Set(steps)],
    responses,
  };
  if (
    !run
      .ask(
        'R02',
        spec,
      )('Can')
      .some(([s]) => s === 0)
  )
    return false;
  if (!run.ask('P04', { ...spec, prefix: [steps[0]] })('Preserves').length) return false;
  const states = vertices.map(String),
    edges = steps.map((a, i) => [states[i], a, states[i + 1]]);
  const graph = {
    states,
    start: '0',
    goals: [String(n)],
    edges: edges.map((e) => [...e, 1]),
    energy: Math.min(left, n),
  };
  if (!run.ask('S03', { 'recherche-ga06.explore.record1': graph, rounds: n })('Found').length) return false;
  const model = {
    states,
    edges,
    actions: spec.actions,
    agents: ['self'],
    initial: ['0'],
    goals: graph.goals,
    view: states.map((x) => [x, 'self', x]),
    project: spec.actions.map((x) => [x, 'self', x]),
    horizon: n,
  };
  const policy = run.ask('R04', model);
  if (policy.status !== 'complete' || !policy.proof('Found').length) return false;
  // The prescription has one enabled action at each stage. Check that
  // the goal is eventually reached and remains true in its terminal state.
  const schedule = run.ask('P08', {
    spec: {
      size: n + 1,
      initial: [0],
      actions: ['next'],
      responses: vertices.map((i) => [i, 'next', [Math.min(i + 1, n)]]),
      atoms: ['done'],
      facts: [['done', n]],
      queries: [
        ['AF', 'done'],
        ['AG', 'done'],
      ],
    },
  });
  if (schedule.status !== 'complete' || schedule.proof('Answer').some(([q, x, v]) => x === (q ? n : 0) && !v))
    return false;
  const necessary = run.rows('P03', { T: edges, G: [[String(n)]], Besoin: [[String(n - 1)]] });
  return !!necessary.length;
}
export class Examples {
  predict(b, run, propose, investigate = false) {
    if (this.closed || !b.o.available_action_refs.includes('ACTION6')) return;
    if (!this.scene) {
      this.scene = legendLayout(b.rows, b.o, true);
      if (
        !this.scene ||
        this.scene.bodies.length > 32 ||
        this.scene.bodies.filter((body) => body.relation_kind !== 'pocket').length > 12
      ) {
        this.closed = true;
        return;
      }
    }
    const { bodies, wells } = this.scene;
    const active = activePigment(b.rows, wells);
    const pending = bodies.filter((t) => !done(b.rows, t));
    if (!pending.length || pending.some((t) => new Set(t.cells.map(([x, y]) => b.rows[y]?.[x])).size !== 1))
      return;
    const shells = pending.filter((t) => t.relation_kind === 'shell'),
      pool = shells.length ? shells : pending;
    const colors = [...new Set(wells.map((w) => String(w.value)))];
    if (!colors.length) return;
    const keep = run
      .ask('Q04', {
        variables: [['ink', colors]],
        constraints: [
          {
            scope: ['ink'],
            rows: [...new Set(pool.map((t) => String(t.target)))]
              .filter((x) => colors.includes(x))
              .map((x) => [x]),
          },
        ],
        closed: true,
      })('Keep')
      .map(([, x]) => x);
    const body = pool.find((t) => t.target === active) ?? pool.find((t) => keep.includes(String(t.target)));
    if (!body) return;
    const sites = wells.filter((w) => w.value === body.target);
    if (sites.length !== 1) return;
    const ready = active === body.target;
    const command = select(point(ready ? body : sites[0])),
      steps = ready ? ['apply'] : ['acquire', 'apply'];
    if (!continuation(run, steps, b.left)) return;
    const target = 'region' + bodies.indexOf(body),
      need = 'ink' + body.target;
    const measure = run.ask('P02', {
      criteria: [
        ['prepared', 1],
        ['applied', 1],
      ],
      records: [
        [
          'transfer',
          b.o.revision,
          [
            ['prepared', Number(ready)],
            ['applied', Number(done(b.rows, body))],
          ],
        ],
      ],
    });
    if (measure.proof('Pass').some(([, , criterion]) => criterion === 'applied')) return;
    const terms = [
      ['origine', need, 'legend'],
      ['utilisation', 'apply', need],
      ['requiert', 'apply', need],
      ['produit', 'acquire', need],
      ['critère', 'transfer', target],
    ];
    terms.push(
      ['partie', 'transfer', need],
      ['partie', 'transfer', target],
      ['offre', 'acquire', need],
      ['offre', 'apply', target],
      ['variable', need],
      ['variable', target],
      ['condition', 'match', need],
      ['condition', 'match', target],
    );
    if (!ready) terms.push(['manque', need]);
    else
      terms.push(
        ['acquis', 'transfer', need],
        ['reste', 'transfer', target],
        ['actif', need],
        ['actif', 'acquire'],
        ['indiceLien', 'acquire', need],
      );
    if (ready && wells.length > 1) terms.push(['libérable', 'acquire']);
    // Applying a pigment is not an explicit release. Switching from an
    // observed selection to a different one tests exclusive selection.
    const replaces = investigate && !ready && active != null && wells.some(w=>w.value===active);
    if (replaces) terms.push(['actif','ink'+active],['actif','switch'],
      ['indiceLien','switch','ink'+active],['libérable','switch']);
    for (const x of bodies.filter((t) => done(b.rows, t)).slice(0, 2)) {
      const goal = 'region' + bodies.indexOf(x);
      terms.push(
        ['satisfaite', 'transfer', goal],
        ['critère', 'transfer', goal],
        ['insatisfaite', 'transfer', target],
      );
    }
    const p = {
      rule: 'example-transfer',
      inspect(next, q) {
        const output = done(next.rows, body),
          held = activePigment(next.rows, wells) === body.target;
        switch (q.id) {
          case 'C21':
          case 'C28':
            return !ready && held && next.o.available_action_refs.includes('ACTION6');
          case 'C07':
          case 'C23':
            return ready ? output && held : undefined;
          case 'C10':
            return ready ? held : undefined;
          case 'C25':
            if (replaces && q.probe[1]==='switch') {
              const nextSelection=activePigment(next.rows,wells);
              if (nextSelection!=null) return nextSelection!==active;
              return;
            }
            return ready && output ? !held : undefined;
          case 'C27': {
            const i = Number(q.forecasts[0][1].replace('region', ''));
            if (ready && bodies[i]) return done(next.rows, bodies[i]);
          }
        }
      },
      command,
      cost: steps.length,
      support: 6,
      operations: ['R02', 'P04', 'Q04'],
      program: steps.join('/'),
      test: (next) => {
        const ok = ready ? done(next.rows, body) : activePigment(next.rows, wells) === body.target;
        if (!ok) this.closed = true;
        return ok;
      },
    };
    propose(p, terms, [steps[0], target, ...(replaces?['switch']:[])], ready ? 'match' : 'prepare');
  }
}
