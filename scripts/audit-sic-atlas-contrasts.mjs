/** Causal triage of the previous physical atlas. A failing witness is never called an impossibility proof. */
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {buildLevel,extendedModes,playCertificate,wirings} from './sic-compositional-level-grid.mjs';
import {transitionEffects} from './sic-shared-arena-search.mjs';
import {loadRosterPhysics} from './sic-roster-worlds.mjs';

const [output,countArg='96']=process.argv.slice(2);
const count=Number(countArg);
assert.ok(output&&Number.isSafeInteger(count)&&count>0);
const core=await loadRosterPhysics();
const considered=new Set(['push','move_mirror','reflect','create_support','song','passive_hero','piston','platform_change','gate_open']);
const ids=new Set();
const rows=[];
const effects={};
const fingerprints=new Set();
const key=state=>JSON.stringify([state.active,state.heroes.map(({at,dead})=>[at.x,at.y,!!dead]),
  state.stones,state.supports,state.mirrors,state.gateClosed,state.platformActive,state.complete,state.dead]);
const advance=(model,state,action)=>core.stepDetailed(model,state,action.id,action.data);
function canonicalPreset(columns,mask) {
  let chosen=0;
  for(let from=0;from<columns.length;){
    let to=from+1,set=Number(Boolean(mask&1<<from));
    while(to<columns.length&&columns[to]===columns[from]){set+=Number(Boolean(mask&1<<to));to++;}
    for(let i=to-set;i<to;i++)chosen|=1<<i;
    from=to;
  }
  return chosen;
}

for(let actors=2;actors<=5;actors++){
  const graphs=[...wirings(actors)];
  const modes=extendedModes.length**actors;
  for(const approach of ['open','bridge','ray'])for(const gallery of [false,true]){
    const stat={actors,approach,gallery,worlds:0,nominalCommands:0,contrasts:0,routeInvalidated:0,routeSurvived:0,nextStepContradicted:0};
    for(let i=0;i<count;i++){
      const columns=graphs[(i*1237+54)%graphs.length];
      const code=(i*19+13)%modes;
      const preset=canonicalPreset(columns,(i*7+3)&15);
      const level=buildLevel(actors,columns,code,approach,extendedModes,preset,gallery);
      if(ids.has(level.spec.id))continue;
      ids.add(level.spec.id);
      stat.worlds++;
      const plan=playCertificate(core,level).actions;
      stat.nominalCommands+=plan.length;
      const model=core.compileLevel(level.spec);
      let state=core.initialState(model);
      const first=new Map();
      const transcript=[];
      for(const [i,action] of plan.entries()){
        const reply=advance(model,state,action);
        const actual=transitionEffects(core,model,state,reply);
        for(const kind of actual)if(considered.has(kind)&&!first.has(kind))first.set(kind,{step:i,state});
        transcript.push({before:state,after:reply.state,effects:actual});
        state=reply.state;
      }
      assert.ok(state.complete);
      for(const [kind,{step,state:before}] of first){
        let altered=before, commands=0, nextDifferent=false;
        for(let t=step;t<plan.length&&!altered.dead&&!altered.complete;t++){
          const reply=advance(model,altered,plan[t]);
          const actual=transitionEffects(core,model,altered,reply);
          if(!actual.has(kind))altered=reply.state;
          if(t===step+1)nextDifferent=reply.state.failed || [...transcript[t].effects]
            .filter(effect=>considered.has(effect)&&effect!==kind).some(effect=>!actual.has(effect));
          commands++;
        }
        stat.contrasts++;
        stat.routeInvalidated+=Number(!altered.complete);
        stat.routeSurvived+=Number(altered.complete);
        stat.nextStepContradicted+=Number(nextDifferent);
        const fact=effects[kind]??={attempts:0,brokenWitnesses:0,firstFollowingEffectChanged:0,commands:0};
        fact.attempts++;
        fact.brokenWitnesses+=Number(!altered.complete);
        fact.firstFollowingEffectChanged+=Number(nextDifferent);
        fact.commands+=commands;
        fingerprints.add(JSON.stringify([kind,approach,gallery,level.endpoints.map(e=>e.kind),
          [...transcript[step].effects].filter(effect=>considered.has(effect)).sort(),
          nextDifferent,altered.complete,altered.dead,key(transcript[step].before)===key(transcript[step].after)]));
      }
    }
    rows.push(stat);
  }
}
const totals=Object.fromEntries(['worlds','nominalCommands','contrasts','routeInvalidated','routeSurvived','nextStepContradicted']
  .map(name=>[name,rows.reduce((sum,row)=>sum+row[name],0)]));
await writeFile(output,JSON.stringify({totals,effects,rows,signatures:fingerprints.size},null,2)+'\n');
console.log(JSON.stringify({totals,signatures:fingerprints.size,effects}));
