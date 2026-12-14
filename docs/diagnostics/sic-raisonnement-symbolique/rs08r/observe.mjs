import '../rs08q/observe.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
globalThis.writePort = (data) =>
  appendFileSync(process.env.RS_PROGRESS + '.ports', JSON.stringify(data) + '\n');
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    let src = String(mod.source);
    const edit = (a, b) => {
      assert.equal(src.split(a).length, 2, a);
      src = src.replace(a, b);
    };
    if (url.endsWith('/rs05k3/levels.mjs')) {
      edit("'SS15','PRSM'", "'SS15','UPST','PRSM'");
      edit('code==="SS10"?2:4', 'code==="UPST"?1:code==="SS10"?2:4');
    } else if (url.endsWith('/sic/coherence-probe.ts')) {
      const mark = "return { ...test, original, analogy:'C20'";
      edit(
        mark,
        "globalThis.writePort({kind:'offer',tied,targets:[...targets].map(([key,t])=>[key,{box:t.box,shape:t.shape,marker:t.marker,repeated:t.repeated}]),graph,source,change,test,learned});" +
          mark,
      );
    } else if (url.endsWith('/sic/inner-voice-proofs.ts')) {
      const mark = 'const bound = trial && this.bindTrial(ticket, trial);';
      edit(
        mark,
        mark + "if(trial?.rules.includes('C20'))globalThis.writePort({kind:'ticket',ticket,trial,bound});",
      );
    } else if (url.endsWith('/sic/public-input-exploration.ts')) {
      const mark = 'const events: NativeRecord[] = motionReceipt ?';
      edit(
        mark,
        "if(proposal.inputTrial?.rules.includes('C20'))globalThis.writePort({kind:'result',action,ref:before.observation_ref,after:after.observation_ref,box:proposal.selectedBox,local:state.lastChange?.response,changed:source!==destination});" +
          mark,
      );
    } else return mod;
    return { ...mod, source: src };
  },
});
