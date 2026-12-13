import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
const off=process.env.RETIRE;
assert.ok(['oui','non','deux','long','longOff','longFirst','longLater','longNoCredit'].includes(off));
globalThis.removed=[];
if(process.env.SIC_REPLAY_CHILD==='1') registerHooks({
  load(url,ctx,next){
    const r=next(url,ctx);
    const edit=(key,value)=>{
      const s=String(r.source).replaceAll('\r\n','\n');
      assert.equal(s.split(key).length,2,key);
      r.source=s.replace(key,value);
    };
    if(url.endsWith('/sic/visible-relations.ts') && off==='longNoCredit'){
      edit('const fact = credit',`if (credit && source && before.levels_completed===0) {
        globalThis.removed.push({role:source.key,command,ref});
        return;
      }
      const fact = credit`);
    }
    if(url.endsWith('/logos-engine/v6-native-runtime.ts') && !['non','long','longNoCredit'].includes(off)){
      if(off==='longFirst') edit('let selected = await this.selectAdmittedFamily(execution, inputs);',`
      if(this.current.level>1 && this.withdrawnPrimaryFamily){
        const family=this.withdrawnPrimaryFamily;
        const write={id:'family_activation:'+family,kind:'family_activation',family,value:{enabled:true}};
        const digest=await this.knowledge.executionDigest([write]);
        await this.knowledge.commit([write],{workflow:SELECTION_PROGRAM,step:'selection',statement:'audit.restore'});
        this.executionDigest=digest;
        this.withdrawnPrimaryFamily=null;
        globalThis.removed[0].restoredAt=this.actions;
        this.restoreFamilies();
      }
      let selected = await this.selectAdmittedFamily(execution, inputs);`);
      edit(`if (this.withdrawPrimaryFamily && !this.withdrawnPrimaryFamily && selected?.proposal.status === 'proposed'
      && selected.family.id !== publicInputExplorationId && selected.family.id !== compositionFamily && selected.family.id !== preparedEffectsId) {`,`while (globalThis.removed.length < ${off==='deux'?2:1} && selected?.proposal.status === 'proposed'
        && !globalThis.removed.some(r=>r.id===selected.family.id)
        && (process.env.RETIRE!=='longLater' || (this.current.level>1 && selected.family.id===publicInputExplorationId))) {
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

