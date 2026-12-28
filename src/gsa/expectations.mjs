import { ResponseEpisode } from './response-episode.mjs';
import { ObservationEpisode } from './observation-episode.mjs';
import { PrincipleEpisode } from './principle-episode.mjs';
import { ConditionalEpisode } from './conditional-episode.mjs';
import { ReliableEpisode } from './reliable-episode.mjs';
import { MemoryEpisode } from './memory-episode.mjs';
import { CriticalEpisode } from './critical-episode.mjs';
import { TemporalEpisode } from './temporal-episode.mjs';
import { ReflectiveEpisode, composed, extended } from './reflective-episode.mjs';
import { IdentityEpisode, localBook } from './identity-episode.mjs';
import { defaults as gridBook } from './grid-inquiry.mjs';
import { expectedCoherences } from '../sic/expected-coherences.ts';
import patterns from '../sic/coherence-patterns.json' with { type: 'json' };
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
import { recall, discriminate, refutation, valueOfProbe, compareForecasts, repeated } from './attention.mjs';
import { KnowledgeTree } from './knowledge-tree.mjs';
import { RoleInquiry } from './role-inquiry.mjs';
import { SemanticWorld } from './semantic-world.mjs';
import { ontology } from './ontology.mjs';
import { Purpose } from './purpose.mjs';
import { Meaning } from './meaning.mjs';
import { ContactSearch } from './reachable.mjs';
import { compile, Inquiry } from './investigation.mjs';
import { Examples } from './expectation-plan.mjs';
import { observeSpace } from './expectation-space.mjs';

const uniq = (xs) => [...new Set(xs)];
const bits = (n) => [n.toString(2), '1'];
const exploring = (p) => ['frontier', 'repeat', 'contrast'].includes(p.rule);

// The joins bind actual witnesses. P01 separately tests whether each trigger
// has a continuation among currently available commands. Empty is legal.
export function activate(run, source, facts, bindings, jobs, program) {
  const triggers = new Map();
  for (const q of expectedCoherences(source, facts)) {
    const job=jobs && compile(q,bindings);
    if(job)jobs.push(job);
    if (!triggers.has(q.id)) triggers.set(q.id, new Map());
    const map = triggers.get(q.id);
    if(job && program) for(const command of program(job) ?? []) {
      if (!job.commands.includes(command))job.commands.push(command);
      if (!map.has(command))map.set(command,q);
    }
    // A role naming the object of an operation cannot stand in for its
    // command. In particular a two-step proposal starts with the producer.
    const positions = ['C14', 'C23'].includes(q.id) ? q.probe.slice(1) : q.probe.slice(1, 2);
    for (const term of positions) {
      const command = bindings.get(term);
      if (command && !map.has(command)) map.set(command, q);
    }
  }
  const ids = [...triggers.keys()];
  const p = run.ask('P01', {
    entities: ids,
    anchors: ['question'],
    roles: [],
    trigger: [{ scope: ['question'], rows: ids.map((x) => [x]) }],
    requirements: [{ scope: ['question'], rows: ids.filter((id) => triggers.get(id).size).map((x) => [x]) }],
  });
  if (p.status !== 'complete') throw Error('Interrupted P01');
  const active = new Map(p.trigger('Value').map(([t, , id]) => [t, id]));
  const fired = p.proof('Active').map(([t]) => active.get(t));
  const deficit = p.proof('Deficit').map(([t]) => active.get(t));
  const covered = p.proof('Witness').map(([, , , id]) => id);
  if (fired.length !== ids.length || covered.length + deficit.length !== ids.length)
    throw Error('Unaccounted expectation');
  return { triggers, fired, deficit, covered };
}

export function preference(run, options) {
  const levels = ['certificate', 'question', 'support', 'frugal'];
  const terms = options.flatMap(({ id, score }) => levels.map((p, i) => [id, p, bits(score[i])]));
  const rank = run.ask('P07', {
    options: options.map((x) => x.id),
    results: options.map((x) => [x.id, x.id]),
    hard: [],
    holds: [],
    levels,
    terms,
  });
  const winners = new Set(rank.proof('Selected').flat());
  return options.find((x) => winners.has(x.id));
}

// Construct fresh state at every boundary. Reference modes stay independent.
const identityModes = new Map([
  ['investigate-identity', () => new IdentityEpisode()],
  ['investigate-recovery', () => new IdentityEpisode(localBook)],
  ['investigate-reflection', () => new ReflectiveEpisode(composed)],
  ['investigate-temporal', () => new TemporalEpisode(composed)],
  ['investigate-revision', () => new TemporalEpisode(extended)],
  ['investigate-responses', (memory) => new ResponseEpisode(memory)],
  ['investigate-observers', (memory) => new ObservationEpisode(memory)],
  ['investigate-observations', (memory) => new ObservationEpisode(memory)],
  ['investigate-criteria', (memory) => new PrincipleEpisode(memory)],
  ['investigate-principles', (memory) => new PrincipleEpisode(memory)],
  ['investigate-calibrated', (memory) => new ConditionalEpisode(memory)],
  ['investigate-reliable', (memory) => new ReliableEpisode(memory)],
  ['investigate-analogy', (memory) => new MemoryEpisode(memory, true, true)],
  ['investigate-memory', (memory) => new MemoryEpisode(memory)],
  ['investigate-critical', () => new CriticalEpisode()],
]);

export class Expectations {
  constructor(mode, fold, semanticMemory, roleMemory, methods) {
    this.mode = mode;
    if (mode === 'model-shadow' || mode === 'model-active') {
      this.purpose = new Purpose(mode === 'model-active', roleMemory);
      mode = mode === 'model-active' ? 'ontology-pooled' : 'ontology-active';
    }
    const policy = mode?.startsWith('ontology-') ? mode : undefined;
    const roles = !!policy || mode === 'roles-active' || mode === 'roles-shadow';
    const semantic = roles || mode === 'world-active' || mode === 'world-shadow';
    if (semantic || mode === 'tree-local' || mode === 'tree-active') {
      this.meaning = new Meaning(fold, true);
      this.meaning.tree = new KnowledgeTree(fold, semantic || mode === 'tree-active');
      if (semantic)
        this.meaning.world = new SemanticWorld(
          roles || mode === 'world-active',
          semanticMemory,
          policy ? ontology : undefined,
        );
      if (roles)
        this.meaning.roles = new RoleInquiry(!!policy || mode === 'roles-active', roleMemory, policy);
    }
    if (mode === 'meaning' || mode === 'transfer') this.meaning = new Meaning(fold, mode === 'transfer');
    const identity = identityModes.get(mode);
    if (this.meaning || identity || mode === 'investigate-grid' || mode === 'investigate' || mode === 'curious') {
      this.search = new ContactSearch();
      this.search.curiosity = !!this.meaning || mode === 'curious';
      this.search.extended = !!this.meaning;
      this.search.tree = this.meaning?.tree;
      this.search.infer = !!this.search.tree;
      this.inquiry = new Inquiry(mode === 'investigate-grid' ? gridBook : undefined, identity?.(methods));
    }
    this.reader = new Examples();
    this.log = [];
    this.waiting = new Map();
    this.rejected = new Set();
  }
  choose(b, p, forecast, run, research) {
    const source = b.o.observation_ref,
      image = b.o.frame_hash,
      command = key(p.command);
    const terms = [],
      bindings = new Map(),
      pool = new Map();
    const bind = (name, cmd) => bindings.set(name, cmd);
    const add = (proposal, facts = [], roles = [], kind = 'prior') => {
      const id = key(proposal.command);
      if (proposal.cost > b.left || !b.o.available_action_refs.includes(proposal.command.action_ref)) return;
      if (kind !== 'prior' && this.rejected.has(image + '/' + id)) return;
      terms.push(...facts);
      for (const role of [id, ...roles]) bind(role, id);
      if (!pool.has(id) || kind === 'prepare' || kind === 'match') pool.set(id, { id, p: proposal, kind });
    };
    add(p);
    const prev = this.log.at(-1);
    const controls = b.inputs.filter((x) => x.action_ref !== 'ACTION6').map(key);
    const available = new Set([...controls, command, ...b.inputs.map(key)]);
    for (const c of uniq([command, ...controls])) {
      bind(c, c);
      terms.push(['disponible', c], ['commande', c]);
    }
    for (const c of controls)
      if (prev && !prev.controls.includes(c)) terms.push(['nouvelAccès', c], ['interaction', c, c]);
    if (forecast) {
      terms.push(['prévoit', 'model/' + forecast.model, command, forecast.effect]);
      if (forecast.effect === 'change') terms.push(['recommande', 'model/' + forecast.model, command]);
    }
    if (p.test) terms.push(['recommande', 'strategy/' + p.rule, command]);
    const known = recall(run, this.log, command, image);
    if (known.length) {
      const last = known.at(-1);
      terms.push(['origine', last.id, last.source], ['utilisation', command, last.id]);
      for (const h of known) terms.push(['prévoit', h.id, command, h.effect]);
      if (last.effect === 'change') terms.push(['recommande', last.id, command]);
    }
    if (prev) {
      if (available.has(prev.command)) bind(prev.command, prev.command);
      if (prev.effect === 'change') {
        terms.push(
          ['intervention', prev.command, prev.id],
          ['changement', 'image', prev.id],
          ['transition', prev.source, image, prev.command],
        );
        for (const h of this.log.slice(-6))
          if (h.source === image && h.after === prev.source && available.has(h.command)) {
            terms.push(['opposé', prev.command, h.command], ['disponible', h.command]);
            bind(h.command, h.command);
          }
        if (prev.effect !== forecast?.effect && forecast && prev.command === command)
          terms.push(['prévoit', prev.id, command, prev.effect]);
      } else {
        terms.push(['bloqué', prev.command]);
        for (const h of this.log.slice(-4))
          if (h.source === image && h.effect === 'change' && available.has(h.command))
            terms.push(['indiceLien', h.command, prev.command]);
      }
      const recent = this.log.slice(-6);
      for (const h of recent) {
        if (h.source === h.after) continue;
        terms.push(
          ['succession', h.source, h.after, 'one', h.id],
          ['bout', h.id, h.after],
          ['départ', h.id, h.source],
        );
        if (available.has(h.command)) bind(h.id, h.command);
      }
      for (const c of controls)
        if (!prev.controls.includes(c)) terms.push(['effet', prev.command, c], ['peutAgir', c]);
    }
    if (exploring(p) && b.o.available_action_refs.includes('ACTION6')) this.reader.predict(b, run, add, !!research);
    const visual = observeSpace(b, p, prev, run, terms, bind, add);
    this.meaning?.survey(b);
    const jobs = this.inquiry ? [] : undefined;
    const reach = this.search?.offer(b, run, terms, bind);
    this.meaning?.world?.route(b, this.search, reach);
    const facts = terms.map((terms) => ({ terms, source }));
    const { triggers, fired, deficit, covered } = activate(run, source, facts, bindings, jobs,
      research ? job=>research.contrast(job,b,command,this.log) : undefined);
    const open = new Map();
    for (const id of fired) open.set(id, 1 + (this.waiting.get(id) ?? 0));
    const retired = [...this.waiting.keys()].filter((id) => !open.has(id));
    this.waiting = open;
    const questions = (id) => covered.filter((r) => triggers.get(r).has(id));
    const conflict =
      fired.includes('C13') && known.some((x) => x.effect !== forecast?.effect) && forecast
        ? discriminate(run, command, known.find((x) => x.effect !== forecast.effect).effect, forecast.effect)
        : false;
    const disagreement = conflict
      ? [forecast.effect, known.find((x) => x.effect !== forecast.effect).effect]
      : null;
    const informative = disagreement && valueOfProbe(run, command, ...disagreement, b.left);
    const stale = repeated(run, image, this.log, command);
    // Turn a newly observed affordance into a one-step trial. Only interrupt
    // exploration. A confirmed procedure retains priority over these probes.
    if (exploring(p) && prev && prev.effect === 'change' && covered.includes('C09')) {
      for (const [candidate, probe] of triggers.get('C09')) {
        if (pool.has(candidate) || this.log.some((h) => h.command === candidate)) continue;
        const input = b.inputs.find((c) => key(c) === candidate);
        if (!input) continue;
        // A component translating under a keyboard action is not evidence
        // of a new clickable control. Preserve successful action modalities.
        if (
          input.action_ref === 'ACTION6' &&
          (!prev.visual.point ||
            p.command.action_ref !== 'ACTION6' ||
            this.motorRoutine ||
            !visual.direct.has(candidate))
        )
          continue;
        add(
          {
            command: input,
            rule: 'new-affordance',
            operations: ['P01', 'D06'],
            cost: 1,
            support: 1,
            test: (next) => next.o.frame_hash !== image,
          },
          [],
          [],
          'access',
        );
        break;
      }
    }
    const options = [...pool.values()].map((o) => {
      const ids = questions(o.id);
      const certified = ['match', 'prepare'].includes(o.kind);
      const urgency = Math.max(0, ...ids.map((id) => Math.min(4, open.get(id))));
      return {
        ...o,
        ids,
        score: [
          +certified,
          urgency + Number(o.id === command && informative),
          ids.length + Number(o.id === command && !stale),
          Math.max(0, 3 - o.p.cost),
        ],
      };
    });
    const admissible = options.filter((o) => o.kind === 'prior' || (exploring(p) && o.ids.length));
    // Neutral arm uses the same perception and procedures, retaining the
    // incumbent in the absence of a validated procedure.
    const first = admissible.find((o) => ['match', 'prepare'].includes(o.kind)) ?? admissible[0];
    const best = admissible.length > 1 ? preference(run, admissible) : admissible[0];
    const ordinary = this.mode === 'first' ? first : best;
    const free =
      (exploring(p) || (reach && p.rule === 'coupling-probe')) &&
      !['prepare', 'match'].includes(ordinary.kind);
    this.inquiry?.begin(jobs, b, visual, bindings, this.log, ordinary.p, run);
    const contrast = this.inquiry?.suggest(b, p, run, free && !reach);
    const visit =
      this.purpose?.active &&
      !reach &&
      !contrast?.continuation &&
      (free ||
        p.rule === 'induced-probe' ||
        (p.rule === 'offset' &&
          this.purpose.visit.scene &&
          (this.purpose.visit.pending || this.purpose.visit.confirmed))) &&
      !['match', 'prepare'].includes(ordinary.kind) &&
      b.o.available_action_refs.includes('ACTION6') &&
      this.purpose.visit.propose(b);
    const role = this.meaning?.propose(
      b,
      run,
      jobs,
      p,
      this.log,
      free && !visit && !reach && !contrast?.continuation,
      contrast,
    );
    const proposal = free ? (reach ?? role ?? contrast) : undefined;
    let choice = proposal
      ? {
          id: proposal.id,
          p: proposal.p,
          ids: questions(proposal.id),
          kind: reach ? 'route' : role ? 'role' : 'contrast',
        }
      : ordinary;
    if (
      !visit &&
      this.meaning?.roles &&
      free &&
      !proposal &&
      !reach &&
      choice.kind === 'prior' &&
      choice.p.rule === 'frontier' &&
      choice.p.command.action_ref === 'ACTION6'
    ) {
      const trial = this.meaning.roles.offer(b, this.meaning.view.fresh, choice.id, this.log);
      if (trial) choice = { ...trial, ids: questions(trial.id), kind: 'discriminate' };
    }
    if (visit) {
      const id = key(visit.command);
      choice = {
        id,
        kind: 'model',
        ids: questions(id),
        visit: visit.trace,
        p: {
          command: visit.command,
          rule: 'verify-visit',
          operations: ['H01', 'R02'],
          cost: visit.trace.distance,
          support: visit.trace.observed,
        },
      };
    }
    const model = this.purpose?.choose(b, choice, this.meaning.world);
    if (model?.trace.active) {
      const id = key(model.command);
      choice = {
        id,
        kind: 'model',
        ids: questions(id),
        p: { command: model.command, rule: 'test-world-model', operations: ['P01'], cost: 1, support: 1 },
      };
    }
    if(research&&jobs){
      const willing=free&&!reach&&!visit&&!contrast?.continuation&&choice.kind==='prior';
      const gesture=research.world.probes?.offer(b,choice,run,this.log,willing);
      if(gesture)choice={...gesture,ids:questions(gesture.id)};
      const proposal=research.offer(b,jobs,choice,run,this.log,willing&&!gesture&&!this.motorRoutine);
      if(proposal)choice={...proposal,ids:questions(proposal.id)};
    }
    const selected = choice.p;
    const id = choice.id;
    const issued = choice.ids;
    if (this.inquiry)
      visual.point =
        selected.command.action_ref === 'ACTION6'
          ? [selected.command.data.x, selected.command.data.y]
          : undefined;
    for (const r of issued) this.waiting.delete(r);
    const focus =
      choice.kind === 'route'
        ? reach.meta.via
          ? 'C28'
          : reach.meta.prepared
            ? 'C10'
            : 'C01'
        : choice.kind === 'role'
          ? role.rule
          : choice.kind === 'contrast'
            ? contrast.rule
            : undefined;
    const question =
      focus && issued.includes(focus)
        ? focus
        : issued.toSorted(
            (a, b) =>
              Number(b === 'C28' || b === 'C09' || b === 'C02') -
                Number(a === 'C28' || a === 'C09' || a === 'C02') || open.get(b) - open.get(a),
          )[0];
    const probe = question ? triggers.get(question).get(id) : undefined;
    const trace = {
      ...(this.purpose ? { model: this.purpose.issue(b, choice, this.meaning.world, model) } : {}),
      informative: !!informative,
      stale,
      checked: patterns.length,
      fired,
      deficit,
      covered,
      issued,
      retired,
      deferred: [...this.waiting.keys()],
      candidates: admissible.length,
      prior: command,
      first: first.id,
      best: best.id,
      question,
      trial: probe?.probe[0],
      expects: probe?.forecasts[0][0],
      kind: choice.kind,
      ...(this.inquiry
        ? {
            plan: this.inquiry.issue(id, free ? 'waiting' : 'protected'),
            ...(this.inquiry.context.identity ? { identity: this.inquiry.context.identity } : {}),
            ...(this.inquiry.context.grid ? { grid: this.inquiry.context.grid } : {}),
            incumbent: ordinary.id,
            trajectory: reach?.meta,
            ...(this.meaning ? { meaning: this.meaning.issue(b, id, role, run) } : {}),
            problem: role?.rule ?? contrast?.rule,
            continuation: contrast?.continuation,
          }
        : {}),
    };
    this.pending = {
      id: 'e' + b.o.revision,
      ...(this.inquiry ? { route: reach, board: b, research } : {}),
      source: image,
      command: id,
      controls,
      visual,
      trace,
      disagreement: id === command ? disagreement : null,
      expected: choice.kind === 'prior' ? forecast?.effect : 'change',
    };
    return { p: selected, trace };
  }
  feedback(next, outcome) {
    const h = this.pending;
    if (!h) throw Error('Missing expectation review');
    this.pending = undefined;
    const after = next.o.frame_hash;
    const result = { issued: h.trace.issued, credit: outcome === 'credit' };
    if (h.expected && outcome !== 'credit') {
      const check = sessionForReturn();
      result.changeRefuted = refutation(check, h.source, h.command, h.expected, outcome);
      if (h.disagreement) result.moreAccurate = compareForecasts(check, h.source, h.disagreement, outcome);
      result.calls = check.receipt().calls;
      if (result.changeRefuted) this.rejected.add(h.source + '/' + h.command);
    }
    if (this.inquiry) {
      const check = sessionForReturn();
      const physical = this.search.observe(h.board, next, h.route, outcome, h.trace.kind === 'route', check);
      result.experiments = this.inquiry.review(next, outcome, check, physical, h.research);
      delete h.research;
      result.physical = physical;
      const peer = h.trace.meaning?.role?.peer;
      if (
        peer &&
        outcome === 'still' &&
        h.board.left >= 2 &&
        !this.log.some((x) => x.source === after && x.command === peer)
      )
        this.inquiry.next = { command: peer, id: 'C20', source: after, before: h.source, first: outcome };
      if (this.meaning)
        result.meaning = this.meaning.review(h.board, next, outcome, check, result.experiments, physical);
      result.calls = [...(result.calls ?? []), ...check.receipt().calls];
      if (this.purpose) result.model = this.purpose.review(h.board, next, outcome, result.meaning.roles);
      delete h.board;
      delete h.route;
    }
    if (outcome === 'still') this.rejected.add(h.source + '/' + h.command);
    if (outcome === 'change' && !h.visual.point) {
      this.use ??= new Map();
      const seen = this.use.get(h.command) ?? new Set();
      seen.add(h.source);
      this.use.set(h.command, seen);
      if ([...this.use.values()].filter((s) => s.size > 1).length >= 2) this.motorRoutine = true;
    }
    this.log.push({ ...h, after, effect: outcome });
    if (this.log.length > 6) this.log.shift();
    return result;
  }
}
import { session as sessionForReturn } from './live.mjs';
