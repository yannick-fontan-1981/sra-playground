import '../rs08d/native.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
globalThis.auditPassage = (row) =>
  appendFileSync(process.env.RS_PROGRESS + '.passage', JSON.stringify(row) + '\n');
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts')) return mod;
    let s = String(mod.source);
    function before(tag, code) {
      assert.equal(s.split(tag).length, 2, tag);
      s = s.replace(tag, code + '\n' + tag);
    }
    before(
      'const sequence=ordinary??await passageMotion',
      'if(!ordinary)globalThis.auditPassage({kind:"handoff",o,study,rows,remaining,directions:h.directions,shape});',
    );
    before(
      'if(sequence){\n          const active=study.inks',
      "if(!ordinary||study.phase||study.crossing||study.assignment||study.surfaceReading||study.subjectMemory||study.gates?.some(g=>g.group))globalThis.auditPassage({kind:'decision',o,rows,study,directions:h.directions,remaining,sequence});",
    );
    before(
      "return {admitted,reason:admitted?'observed_actor_and_cargo_pose':'changed_actor_or_cargo_pose'};",
      "if(h.study?.crossing||h.study?.assignment||h.study?.surfaceReading||h.study?.phase||step.motion.passage||step.motion.tracked||step.motion.pressure)globalThis.auditPassage({kind:'guard',ref:o.observation_ref,admitted,index,step:step.motion,refs:p.route_refs});",
    );
    before(
      'const pendingGate=h.pendingGate?.reference===b.observation_ref?h.pendingGate:undefined;',
      "if(h.study?.crossing||h.study?.assignment||h.study?.surfaceReading||h.study?.phase||instruction?.passage||instruction?.tracked||instruction?.pressure)globalThis.auditPassage({kind:'effect',a,b,study:h.study,rows:second,directions:h.directions});",
    );
    before(
      'if (p.offer.selectedAccess && (!scene',
      "if(h.study?.suspended&&index===0)globalThis.auditPassage({kind:'fallback',ref:o.observation_ref,kindOfOffer:p.offer.kind,directions:h.directions,refs:p.route_refs});",
    );
    return { ...mod, source: s };
  },
});
