import patterns from '../../../../../src/sic/coherence-patterns.json' with { type: 'json' };
import assert from 'node:assert/strict';

import { investigationLedger } from './an144-account.mjs';
import { meaningLedger } from './an168-account.mjs';
export function account(investigating = false, meaning = false, tree = false, world = false, roles = false, ontology = false, model = false) {
  const study = meaning ? meaningLedger() : undefined;
  const ledger = investigating ? investigationLedger() : undefined;
  const rows = Object.fromEntries(
    patterns.map(({ id, si, essai, attente }) => [
      id,
      {
        id,
        si,
        essai,
        attente,
        trigger: 0,
        available: 0,
        unbound: 0,
        compatibleChoice: 0,
        deferred: 0,
        retired: 0,
        primary: 0,
        changed: 0,
        credit: 0,
        games: new Set(),
      },
    ]),
  );
  const games = {},
    levels = {},
    traces = new Map();
  const total = {
    examined: 0,
    beyondMark: 0,
    beyondCommon: 0,
    nontrivialIssued: 0,
    withTrigger: 0,
    withBinding: 0,
    withChoice: 0,
    withAlternatives: 0,
    replaced: 0,
    priorityChanges: 0,
    conflicts: 0,
    repeatDominated: 0,
  };
  const equalSets = (a, b) => assert.deepEqual(a.toSorted(), b.toSorted());
  function accept({ code, arm, level, v, result }) {
    const a = v.library.agenda;
    if (arm === 'base') {
      if (model) assert(a?.meaning?.roles?.ontology && !a.model);
      else if (ontology) assert(a?.meaning?.roles && !a.meaning.roles.ontology);
      else if (roles) assert(a?.meaning?.world && !a.meaning.roles);
      else if (world) assert(a?.meaning?.tree && !a.meaning.world);
      else if (tree) assert(a?.meaning && !a.meaning.tree);
      else if (study) assert(a?.plan && !a.meaning);
      else if (ledger) assert(a && !a.plan && v.command === a.best);
      else assert(!a);
      return;
    }
    assert.equal(a.checked, patterns.length);
    assert.equal(v.library.calls.filter((id) => id === 'P01').length, 1);
    if (roles) assert(a.meaning.roles);
    if (ontology) assert(a.meaning.roles.ontology);
    if (model) assert(a.model);
    if (world) assert(a.meaning.world);
    if (tree) assert(a.meaning.tree);
    study?.check(arm, code, level, v, result);
    if (ledger) ledger.check(arm, code + '/' + level, v, result);
    else assert.equal(v.command, arm === 'active' ? a.best : a.first);
    assert.deepEqual(result.validation.agenda.issued, a.issued);
    assert.equal(result.validation.agenda.credit, result.outcome === 'credit');
    equalSets(a.fired, [...a.covered, ...a.deficit]);
    equalSets(a.fired, [...a.issued, ...a.deferred]);
    assert(a.issued.every((id) => a.covered.includes(id)));
    assert.equal(!!a.question, a.issued.length > 0);
    const k = code + '/' + level;
    if (!traces.has(k)) traces.set(k, []);
    const path = traces.get(k);
    if (arm === 'observe') {
      path.push({ a, source: v.source, command: v.command });
      return;
    }
    const row = (levels[k] ??= { n: 0, waiting: [], same: true, trigger: 0, choice: 0, replaced: 0 });
    const reference = path[row.n];
    if (row.same && reference && v.source === reference.source) {
      if (ledger) {
        if (roles) {
          const x = a.meaning.roles.vote,
            y = reference.a.meaning.roles.vote;
          assert.deepEqual(a.meaning.world.counts, reference.a.meaning.world.counts);
          if (model && a.kind === 'model') {
            assert(a.model.proposal?.active || a.model.visit);
            assert.equal(v.command, a.model.visit ? 'ACTION6:'+a.model.visit.to : a.model.proposal.projected);
          } else if (ontology && v.command !== reference.command) {
            assert(x || y);
            assert.equal(x?.prior ?? v.command, y?.prior ?? reference.command);
            if (x) assert.equal(x.projected, v.command);
            if (y) assert.equal(y.projected, reference.command);
          } else if (v.command !== reference.command) {
            assert(x && y);
            assert.equal(a.kind, 'discriminate');
            assert.equal(x.prior, reference.command);
            assert.equal(x.projected, v.command);
          }
        } else if (world) {
          const x = a.meaning.world,
            y = reference.a.meaning.world;
          assert.deepEqual(x.counts, y.counts);
          if (v.command !== reference.command) {
            assert(x.vote && y.vote);
            assert.equal(v.command, x.vote.projected);
            assert.equal(reference.command, x.vote.prior);
          }
        } else if (tree) {
          const u = a.meaning.tree.vote,
            w = reference.a.meaning.tree.vote;
          if (u || w) assert.deepEqual(u, w);
          if (v.command !== reference.command) {
            if (u) assert(u.projected === v.command && u.prior === reference.command);
            else assert(a.kind === 'route' && reference.a.kind === 'route');
          }
        } else if (study) {
          assert.deepEqual(
            a.meaning.ballot,
            reference.a.meaning.ballot
              ? { ...reference.a.meaning.ballot, adopted: reference.a.meaning.ballot.projected }
              : undefined,
          );
          if (v.command !== reference.command)
            assert(
              a.meaning.ballot?.projected === v.command && a.meaning.ballot?.local === reference.command,
            );
        }
        if (v.command !== reference.command) {
          total.priorityChanges++;
          row.same = false;
        }
      } else
        for (const field of ['prior', 'fired', 'covered', 'deficit', 'first', 'best', 'candidates'])
          assert.deepEqual(a[field], reference.a[field], 'divergent generators on common prefix ' + k);
      if (!ledger && a.first !== a.best) row.same = false;
    } else row.same = false;
    equalSets(
      a.retired,
      row.waiting.filter((id) => !a.fired.includes(id)),
    );
    row.waiting = a.deferred;
    row.n++;
    const g = (games[code] ??= {
      actions: 0,
      trigger: 0,
      binding: 0,
      choice: 0,
      replaced: 0,
      types: new Set(),
    });
    total.examined++;
    if (a.fired.some((x) => x !== 'C01')) total.beyondMark++;
    if (a.fired.some((x) => !['C01', 'C05', 'C20'].includes(x))) total.beyondCommon++;
    if (a.issued.some((x) => x !== 'C01')) total.nontrivialIssued++;
    g.actions++;
    if (a.fired.length) {
      total.withTrigger++;
      row.trigger++;
      g.trigger++;
    }
    if (a.covered.length) {
      total.withBinding++;
      g.binding++;
    }
    if (a.issued.length) {
      total.withChoice++;
      row.choice++;
      g.choice++;
    }
    if (a.candidates > 1) total.withAlternatives++;
    if (a.stale) total.repeatDominated++;
    if (a.informative) total.conflicts++;
    if (a.prior !== v.command) {
      total.replaced++;
      row.replaced++;
      g.replaced++;
    }
    if (!ledger && a.first !== v.command) total.priorityChanges++;
    for (const id of a.fired) {
      rows[id].trigger++;
      rows[id].games.add(code);
      g.types.add(id);
    }
    for (const [field, name] of [
      ['issued', 'compatibleChoice'],
      ['covered', 'available'],
      ['deficit', 'unbound'],
      ['deferred', 'deferred'],
      ['retired', 'retired'],
    ]) {
      for (const id of a[field]) rows[id][name]++;
    }
    if (a.question) {
      assert(a.issued.includes(a.question));
      const q = rows[a.question];
      assert.equal(a.trial, q.essai.split(' ')[0]);
      assert.equal(a.expects, q.attente.split(' ')[0]);
      q.primary++;
      if (a.prior !== v.command) q.changed++;
      if (result.outcome === 'credit') q.credit++;
    }
  }
  function finish(n) {
    assert.equal(n, total.examined);
    const coverage = Object.values(rows).map((x) => ({ ...x, ...ledger?.rows[x.id], games: x.games.size }));
    const panel = Object.entries(games).map(([code, x]) => ({ code, ...x, types: [...x.types].sort() }));
    assert.equal(panel.length, 137);
    return {
      total,
      coverage,
      panel,
      perLevel: levels,
      ...(study ? { meaning: study.finish() } : {}),
      ...(ledger ? { investigations: ledger } : {}),
    };
  }
  return { accept, finish };
}
