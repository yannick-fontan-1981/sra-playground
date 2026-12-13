import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
const off=process.env.RETIRE;
assert.ok(['oui','non','deux','long','longOff'].includes(off));
globalThis.removed=[];
if(process.env.SIC_REPLAY_CHILD==='1') registerHooks({
  load(url,ctx,next){
    const r=next(url,ctx);
    const edit=(key,value)=>{
      const s=String(r.source).replaceAll('\r\n','\n');
      assert.equal(s.split(key).length,2,key);
      r.source=s.replace(key,value);
    };
    if(url.endsWith('/logos-engine/v6-native-runtime.ts') && !['non','long'].includes(off)){
      edit(`if (this.withdrawPrimaryFamily && !this.withdrawnPrimaryFamily && selected?.proposal.status === 'proposed'
      && selected.family.id !== publicInputExplorationId && selected.family.id !== compositionFamily && selected.family.id !== preparedEffectsId) {`,`while (globalThis.removed.length < ${off==='deux'?2:1} && selected?.proposal.status === 'proposed'
        && !globalThis.removed.some(r=>r.id===selected.family.id)
        && (!process.env.ONLY || selected.family.id===process.env.ONLY)) {
      globalThis.removed.push({id:selected.family.id,first:selected.proposal.actions[0],at:this.actions});`);
    }
    if(url.endsWith('/scripts/check-sic-chronological.mjs')){
      edit('return {code,target,mode,parallelWorkers,recoveries,','return {removed:globalThis.removed,arm:process.env.RETIRE,code,target,mode,parallelWorkers,recoveries,');
      if(!off.startsWith('long')) edit('level < target; level++','level < 1; level++');

      edit('evidence?.length]);','evidence?.length,action,createHash("sha256").update(JSON.stringify([board.frame,board.frames,board.level,board.levelsCompleted,board.state])).digest("hex"),JSON.stringify(previous.frame)===JSON.stringify(board.frame),board.availableActionIds]);');
    }
    return r;
  }
});

