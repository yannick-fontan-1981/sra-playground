// Continuous model. No named task, requested predicate, incumbent plan,
// game identifier, previous solution or knowledge of the next observation.
import { inferSurface, raster, reconsiderSupport } from './surfaces.mjs';
import { scan } from '../../factors/scene.mjs';
import { commandOf, publicOperation } from '../../factors/role-dynamics.mjs';
import { identify } from '../../factors/processes.mjs';
import { compileAtlas, record } from './catalogue.mjs';
import { account } from './consult.mjs';
import { directAccount } from './direct.mjs';
import { parseWorld, profiles, purposes, discrepancy } from './habitat.mjs';
import { initialEffort, stateKey, compose, unresolved } from './projects.mjs';
import { anticipate, absorb } from './learning.mjs';
import { finance, inquiry, frontier } from './opportunities.mjs';

const atlas = compileAtlas();
const sameImage = (a, b) =>
  a?.length === b.length &&
  a.every((row, i) => row.length === b[i].length && row.every((v, j) => v === b[i][j]));
const permitted = (menu, d) => menu.includes(d < 0 ? 6 : d);
const plain = (object) => structuredClone(object);
const booleanOptions = ['noStage', 'noInvestigation', 'noProbe', 'noRebinding', 'direct', 'fixedDynamics'];
const knownParents = new Set(atlas.parents.classes.map((c) => c.id));

export function createLearner(options = {}) {
  record(options, [], ['withdraw', 'without', 'limit', ...booleanOptions]);
  const settings = plain(options);
  const { withdraw = [], without = [], limit = 32 } = settings;
  if (
    !Array.isArray(without) ||
    without.some((id) => !knownParents.has(id)) ||
    booleanOptions.some((k) => settings[k] !== undefined && typeof settings[k] !== 'boolean')
  )
    throw Error('Invalid model control');
  const config = { withdraw, limit };
  if (settings.direct && (withdraw.length || without.length))
    throw Error('The direct control has no atlas withdrawals');
  account(atlas, config); // validate the removals before the first observation
  let imageMenu, m, frameSeen, image, trail, goal, plan, ledger, pending, suggestion, clock, reason;
  let memory, seen, refuted, learned, resume, budget, turn;
  const diagnostics = []; // Output only. No decision reads the measurements.
  function renew() {
    imageMenu = m = frameSeen = image = plan = goal = undefined;
    memory = new Set();
    seen = new Map();
    refuted = new Map();
    learned = resume = false;
    trail = [];
  }
  function boundary() {
    renew();
    turn = 0;
    budget = initialEffort();
    pending = suggestion = reason = ledger = clock = undefined;
  }
  boundary();
  function measured(name, body) {
    const t = performance.now();
    try {
      return body();
    } finally {
      clock[name] += performance.now() - t;
    }
  }
  function stage(body) {
    const t = performance.now();
    try {
      return body();
    } finally {
      clock.total += performance.now() - t;
    }
  }
  function read(input) {
    return measured('sensors', () => scan(input.map((row) => Array.from(row))));
  }
  function abstain(cause) {
    reason = cause;
    plan = undefined;
    return undefined;
  }
  function propose({ frame, menu, remaining }) {
    if (!sameImage(frameSeen, frame)) {
      renew();
      image = read(frame);
      frameSeen = image.rows;
    }
    imageMenu = menu.slice();
    let profile;
    ledger = settings.direct
      ? directAccount(config)
      : account(atlas, config, (id) =>
          profile ? profile.assess(id) : atlas.parents.assess(id, raster, without)
        );
    const consult = ledger.ask;
    ledger.ask = (...args) => measured('consultation', () => consult(...args));
    if (!m)
      m = settings.noRebinding
        ? measured('sensors', () => parseWorld(image, menu))
        : inferSurface(image, menu, ledger, (body) => measured('sensors', body));
    profile = profiles(atlas, m, menu, without);
    if (!m) return abstain('unrecognized-scene');
    if (!profile.positioned) return abstain('missing-frame-of-reference');
    const { focus, hypotheses } = purposes(m, ledger, turn, refuted);
    if (!focus) return abstain('no-supported-goal');
    if (focus.role !== goal?.role) plan = undefined;
    goal = focus;
    let gap = discrepancy(m, focus, ledger, profile);
    if (!settings.noRebinding) {
      const alternative = reconsiderSupport(
        m,
        focus,
        gap,
        ledger,
        (body) => measured('sensors', body),
        atlas,
        menu,
        without
      );
      if (alternative) ({ m, gap, profile } = alternative);
    }
    const open = unresolved(m, memory, profile);
    const beliefs = { open, gap, learned, resume, conditional: profile.dynamicAccess };
    const avoid = seen.get(stateKey(m));
    const legal = (p) =>
      p?.path.length && permitted(menu, p.path[0]) && !avoid?.has(p.path[0]) && p.path.length <= remaining;
    const continuing = !!legal(plan);
    if (!continuing) {
      if (!settings.noInvestigation) beliefs.frontier = frontier(open, gap, ledger);
      plan = measured('search', () => compose(m, beliefs, remaining, menu, avoid, budget, settings));
      resume = false;
      if (!plan && !settings.noProbe) plan = inquiry(m, menu, avoid, remaining, ledger, budget);
    }
    if (!plan)
      return abstain(
        !budget.walks || !budget.search || !budget.edges ? 'search-limit' : 'no-supported-project'
      );
    if (!legal(plan)) return abstain('unavailable-or-repeated');
    if (!finance(ledger, plan, remaining)) return abstain('unfunded');
    const op = plan.path[0],
      f = m.forecast(m.state, op);
    const expected = anticipate(m, f, open);
    const { preview, terminal } = expected;
    const inquiryKind = plan.intent === 'contrast' ? 'dedicated' : preview.shared ? 'none' : 'on-path';
    const proof = {
      at: turn,
      source: settings.direct ? 'direct' : 'model',
      world: {
        surface: m.surface,
        dimensions: [m.g.w, m.g.h],
        grid: profile.spatial.status,
        automaton: profile.condition.status,
        mixed: profile.mixed.status,
        ...(!continuing && {
          evidence: profile.evidence,
          mechanisms: m.candidates.map((row) =>
            row.map(({ from, to, range, area, chain }) => ({ from, to, range, area, chain }))
          )
        })
      },
      goals: hypotheses,
      refuted: [...refuted],
      gap,
      open,
      learned,
      role: m.state.turn,
      laws: m.live.map((row, i) => row.map((r) => m.candidates[i].indexOf(r))),
      priorChanges: trail.slice(-3),
      continuing,
      project: {
        intent: plan.intent,
        length: plan.path.length,
        assumptions: plan.assumptions,
        tests: plan.tests,
        intermediate: plan.intermediate,
        priority: plan.priority,
        conditions: plan.conditions
      },
      inquiry: inquiryKind,
      preview,
      calculations: ledger.records.slice(),
      cost: { ...ledger.cost },
      remaining,
      effort: { ...budget }
    };
    suggestion = { op, expected, open };
    return { command: commandOf(m.g, m.state, op), terminal, proof };
  }
  function consider(input) {
    record(input, ['frame', 'menu', 'remaining']);
    if (clock || !Number.isSafeInteger(input.remaining) || input.remaining < 1)
      throw Error('Out of order consideration or invalid remaining budget');
    reason = suggestion = pending = undefined;
    clock = { total: 0, sensors: 0, search: 0, consultation: 0, before: 0, actual: 0, after: 0 };
    diagnostics.push(clock);
    const proposed = stage(() => measured('before', () => plain(propose(input))));
    clock.reason = reason;
    clock.effort = { ...budget };
    clock.branches = ledger.cost.branches;
    return proposed;
  }
  function commit(input) {
    record(input, ['command']);
    if (!clock || pending) throw Error('Unpaired command');
    return stage(() =>
      measured('actual', () => {
        const { command } = input;
        pending = { command: plain(command) };
        if (!m) return { at: turn, reason };
        const op = publicOperation(m.g, m.state, command);
        if (op == null) return { at: turn, reason: 'unmodeled-command' };
        pending.aligned = op === suggestion?.op;
        const open = suggestion?.open ?? unresolved(m, memory, profiles(atlas, m, imageMenu, without));
        const expected = (pending.expected = pending.aligned
          ? suggestion.expected
          : anticipate(m, m.forecast(m.state, op), open));
        const f = expected.forecast;
        return plain({
          at: turn,
          aligned: pending.aligned,
          reason,
          forecast: expected.preview,
          // Freeze the non-survivors as well. Reopening one after a
          // contradiction never uses a prediction fitted to this return.
          all: f.question.different?.length
            ? {
                columns: f.question.different,
                readings: f.question.rows.map((r) => f.question.different.map((k) => r[k]))
              }
            : undefined
        });
      })
    );
  }
  function learn({ frame, credit }) {
    const { command, expected, aligned } = pending;
    if (credit) return { status: 'credit', predicted: expected?.terminal, goal: goal?.role };
    const current = read(frame);
    const observation = m && measured('sensors', () => m.read(current, command.p ? image.rows : undefined));
    if (!observation || !expected) {
      const status = observation ? 'unmodeled-command' : 'unreadable';
      renew();
      image = current;
      frameSeen = image.rows;
      return { status };
    }
    const key = stateKey(m),
      op = expected.preview.op;
    if (!seen.has(key)) seen.set(key, new Set());
    seen.get(key).add(op);
    const chosen =
      plan?.intent === 'complete' || plan?.intent === 'stage'
        ? plan.assumptions?.[m.state.turn]
        : undefined;
    const result = absorb(m, expected, observation, ledger, memory, settings.fixedDynamics);
    const retained =
      chosen != null &&
      expected.forecast.indices.includes(chosen) &&
      identify(expected.forecast.projections[chosen].state) === identify(m.state);
    if (result.learned) learned = true;
    if (
      result.scope ||
      result.revised ||
      result.revealed ||
      result.left !== result.prior ||
      result.status === 'reopened'
    ) {
      trail.push({
        at: turn,
        status: result.status,
        role: result.actor,
        left: result.left,
        revealed: result.revealed,
        revised: result.revised,
        scope: result.scope
      });
    }
    const accepted =
      aligned &&
      result.explained &&
      !expected.terminal &&
      !result.revealed &&
      !result.revised &&
      result.status !== 'reopened' &&
      plan.path.length > 1;
    const progress = !!accepted && (expected.preview.shared || retained);
    if (progress) {
      plan.path.shift();
      if (plan.intent === 'expose')
        plan.assumptions = plan.assumptions
          .filter((a) => a.step > 0)
          .map((a) => ({ ...a, step: a.step - 1 }));
    } else {
      resume =
        !!accepted && plan.intent === 'expose' && !result.changed.length && result.left < result.prior;
      plan = undefined;
    }
    image = current;
    frameSeen = image.rows;
    return { ...result, continued: progress, resume, aligned };
  }
  function receive(input) {
    record(input, ['credit'], ['frame', 'menu']);
    if (!pending || typeof input.credit !== 'boolean' || (!input.credit && !input.frame))
      throw Error('Unpaired observation');
    const start = ledger.records.length;
    const answer = stage(() =>
      measured('after', () =>
        plain({ ...learn(input), at: turn, calculations: ledger.records.slice(start), cost: ledger.cost })
      )
    );
    clock.branches = ledger.cost.branches;
    clock = pending = suggestion = ledger = undefined;
    turn++;
    return answer;
  }
  function report() {
    return plain({
      reason,
      turn,
      budget,
      diagnostics,
      latest: ledger?.records,
      laws: m?.live.map((row, i) => row.map((r) => m.candidates[i].indexOf(r))),
      refuted: [...refuted],
      goal,
      learned,
      trail
    });
  }
  return Object.freeze({ consider, commit, receive, boundary, report });
}
