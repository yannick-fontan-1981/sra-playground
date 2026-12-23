import assert from 'node:assert/strict';
import { start, comparable, progress, digest, step } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { describe, trigger, applies } from '../../../../../src/gsa/local-trigger.mjs';
// Conditional reuse from earlier attempts in this game. The archived baseline
// supplies its next command only while the public trajectory is identical.
// On a disagreement test just the terminal prediction, then stop the fork.
const results = [];
for (let j = 0; j < 3; j++)
  for (const g of unpack('AN586-' + j)) {
    const [one, two, third] = g.branches.witness;
    if (!one.pass && !two.pass) continue;
    const s = await start(g.code, 1);
    const memory = [];
    async function replay(events, rules) {
      let b = s.b,
        driver;
      const trace = [];
      for (const sample of events) {
        const state = digest(b),
          facts = describe(scene(b.frame));
        assert.equal(sample.state, state);
        assert.ok(comparable(s.b, b));
        const proposal = rules?.find(
          (r) =>
            s.commands[r.i] &&
            b.availableActionIds.includes(s.commands[r.i].id) &&
            applies(r.need, facts) &&
            !memory.some((x) => x.i === r.i && x.state === state && !x.pass),
        );
        const i = proposal?.i ?? sample.i;
        const command = s.commands[i];
        assert.ok(b.availableActionIds.includes(command.id));
        if (!driver) {
          const launch = await s.run(command);
          b = launch.end;
          driver = launch.d;
        } else b = await step(driver, command);
        const pass = progress(s.b, b),
          changed = i !== sample.i;
        if (!changed) assert.equal(digest(b), sample.after);
        if (!rules) memory.push({ i, state, facts, pass });
        else
          trace.push({
            i,
            state,
            pass,
            changed,
            control: sample.i,
            expected: !!proposal,
            novel: !memory.some((x) => x.state === state),
            controlPass: sample.pass,
            completed: b.levelsCompleted,
          });
        if (changed || pass || !comparable(s.b, b)) break;
      }
      return trace;
    }
    await replay(one.events);
    await replay(two.events);
    const rules = [];
    for (const positive of memory.filter((r) => r.pass)) {
      const need = trigger(
        positive.facts,
        memory.filter((e) => !e.pass && e.i === positive.i).map((e) => e.facts),
      );
      if (need) rules.push({ i: positive.i, need });
    }
    const trace = await replay(third.events, rules);
    results.push({ code: g.code, rules, trace });
  }
publish('AN588-reuse.json', results);
console.log('AN588-reuse', results.length);
