// Laboratory only. Hash the released ticket before each action. Optional
// intervention masks a single observation pair in a detached memory view.
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const tickets = [],
    cut = process.env.PROOF_CUT && JSON.parse(readFileSync(process.env.PROOF_CUT));
  let removed = 0;
  globalThis.auditTicket = (ref, family, plan, index, command) =>
    tickets.push(
      createHash('sha256')
        .update(JSON.stringify([ref, family, plan, index, command]))
        .digest('hex'),
    );
  globalThis.maskProof = (ref, view) => {
    if (!cut || !view || ref !== cut.at) return view;
    const tests = view.tests.filter((f) => f.before !== cut.before || f.after !== cut.after);
    removed += view.tests.length - tests.length;
    return { ...view, tests };
  };
  const voices = [];
  globalThis.measureProof = () => ({ tickets, removed, voices, peakKiB: process.resourceUsage().maxRSS });
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      function edit(k, v) {
        const s = String(r.source);
        assert.equal(s.split(k).length, 2, k);
        r.source = s.replace(k, v);
      }
      if (url.endsWith('/logos-engine/v6-native-runtime.ts')) {
        edit(
          "this.kind = 'action'; this.reason = null;",
          "globalThis.auditTicket(this.observation.observation_ref,family.id,this.prefix.sicPlan,index,command);this.kind = 'action'; this.reason = null;",
        );
        if (cut)
          edit(
            'readFunctionalMemory: () => this.functionalMemory.read(observation)',
            'readFunctionalMemory: () => globalThis.maskProof(observation.observation_ref,this.functionalMemory.read(observation))',
          );
      }
      if (url.endsWith('/scripts/check-sic-chronological.mjs') && process.env.READ_VOICE) {
        edit(
          'const agent=new BrowserV6Agent',
          `const {InnerVoice}=await load('src/sic/inner-voice.ts');
        const voice=new InnerVoice(); let pending;
        const agent=new BrowserV6Agent`,
        );
        edit(
          'onState:()=>{}',
          `onState:s=>{
        if(pending && s.sequence===pending.n && s.actions===s.sequence) {
          const v=voice.acquire(s,board.frame,board.frames,board.levelsCompleted>pending.prior);
          globalThis.measureProof().voices.push([pending.n,v?.proof?.dependencies.length??null,v?.returned??null]);
          pending=undefined;
        }
      }`,
        );
        edit(
          'const previous=board;',
          `if(agent.snapshot.voiceProof){
        voice.prepare(agent.snapshot,action,board.frame);
        pending={n:agent.snapshot.sequence+1,prior:board.levelsCompleted};
      }
      const previous=board;`,
        );
      }
      if (url.endsWith('/scripts/check-sic-chronological.mjs'))
        edit(
          'return {code,target,mode,parallelWorkers,recoveries,',
          'return {audit:globalThis.measureProof(),code,target,mode,parallelWorkers,recoveries,',
        );
      return r;
    },
  });
}
