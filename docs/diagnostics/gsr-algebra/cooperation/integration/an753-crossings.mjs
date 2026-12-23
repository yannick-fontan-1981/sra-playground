// Independent inspection of public transitions for a changing graph.
// Recover the two outlet witnesses from the old pilot's movements. Never
// credit an approach as contact. No decision module consumes this audit.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { readPairedField, readPassageMark } from '../../../../../src/sic/paired-passage.ts';
import { dirs } from '../../../../../src/gsa/causal-relations.mjs';
import { index, path } from './an752-audit.mjs';
import { replay } from './an752-replay.mjs';

const signature = (s) =>
  s.pairs
    .map((pair) =>
      pair.frames
        .map((f) => f.point.join())
        .sort()
        .join('-'),
    )
    .sort()
    .join('/');
const at = (s) => s.actor.bbox.slice(0, 2);
const move = (p, d, n) => p.map((v, i) => v + n * dirs[d][i]);
const same = (a, b) => a.every((v, i) => v === b[i]);

export async function inspect(g) {
  const source = [],
    contacts = [],
    exits = new Set(),
    inks = new Set();
  const predictions = new Map(g.simulations.map((t) => [Number(t.ticket.split('/')[1]), t]));
  let previous,
    goal,
    known,
    seenLevel = 0,
    approach = [],
    applications = 0;
  await replay(g, undefined, (before, after, i) => {
    const step = i + 1,
      control = g.controls[i],
      t = predictions.get(step);
    if (before.level !== seenLevel) {
      goal = null;
      previous = null;
      seenLevel = before.level;
      approach = [];
    }
    const s = previous ?? readPairedField(before.frame, goal, known);
    assert.ok(s);
    goal = s.goal;
    if (t?.rule === 'compose-map') {
      assert.ok(known);
      assert.equal(t.learned, known.outlet.refs.length);
      applications++;
    }
    if (before.levelsCompleted !== after.levelsCompleted) {
      if (!known) {
        assert.ok(exits.size >= 2);
        assert.equal(inks.size, 1);
        known = {
          side: s.pitch - 2,
          actorPaint: s.actor.color,
          ground: s.ground,
          completed: after.levelsCompleted,
          ref: control.after,
          outlet: { ink: [...inks][0], refs: source.map((r) => r.after) },
        };
      }
      return;
    }
    const n = readPairedField(after.frame, goal, known);
    assert.ok(n);
    const entry = move(at(s), control.action, s.pitch);
    let landing = entry,
      link,
      mark;
    for (const { frames } of s.pairs) {
      const i = frames.findIndex((f) => same(f.point, entry));
      if (i < 0) continue;
      assert.equal(link, undefined);
      link = frames[1 - i];
      mark = readPassageMark(before.frame, link);
      landing = move(link.point, mark ? Number(mark.direction[0].slice(6)) : control.action, s.pitch);
    }
    const flags = s.flags.filter((f) => {
      const [x, y] = f.bbox;
      return before.frame[y][x] !== after.frame[y][x];
    }).length;
    if (!known && link && mark) {
      assert.ok(flags > 0);
      assert.deepEqual(at(n), landing);
      exits.add(link.point.join());
      inks.add(mark.ink);
      source.push({ level: seenLevel, step, flags, after: control.after });
    }
    const changed = signature(s) !== signature(n);
    if (t?.hypothesis === 'approach-marker') {
      assert.ok(!changed);
      assert.ok(same(landing, at(n)), 'unexpected approach at step ' + step);
      approach.push(step);
    } else if (t?.hypothesis === 'revise-links') {
      assert.ok(changed);
      assert.ok(same(landing, at(n)), 'unexpected contact at step ' + step);
      assert.equal(t.outcome, 'confirmed');
      assert.ok(approach.every((v, j) => v === step - approach.length + j));
      contacts.push({
        level: seenLevel,
        approach,
        step,
        viaPassage: !!link,
        flags,
        beforePairs: s.pairs.length,
        afterPairs: n.pairs.length,
        changed,
        after: control.after,
      });
      approach = [];
    } else approach = [];
    previous = n;
  });
  return { code: g.code, source, distinctExits: exits.size, applications, contacts };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const name = process.argv[2] ?? 'AN753-repeat';
  const cohort = [...index(name).values()].filter((g) =>
    g.simulations?.some((t) => t.hypothesis === 'revise-links'),
  );
  assert.ok(cohort.length);
  const reports = [];
  for (const g of cohort) reports.push(await inspect(g));
  const result = { campaign: name, source: cohort[0].source, reports };
  if (!process.argv.includes('--check'))
    writeFileSync(path('AN753-crossings.json'), JSON.stringify(result, null, 2) + '\n');
  for (const r of reports)
    console.log(
      r.code,
      r.source.map((v) => v.step),
      r.applications,
      r.contacts.map((t) => [t.level, t.approach, t.step, t.viaPassage, t.flags]),
    );
}
