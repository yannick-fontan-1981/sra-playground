import {save,opening,replayCase} from './principles.mjs';
import {PrincipleMemory,PrincipleEpisode} from '../../src/gsa/principle-episode.mjs';
import {PrincipleLab} from '../../src/gsa/principle-lab.mjs';
import {PrincipleAgenda} from '../../src/gsa/principle-agenda.mjs';
import {run} from './method-trials.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};
import M36 from '../../docs/meta/M36.json' with {type:'json'};
import assert from 'node:assert/strict';

const initial=M33.final;
const make=async t=>opening(t.code,t.level,t.prefix);
const publicCases=M36.cases.map(({source,facts})=>({source,facts}));
const find=source=>M36.cases.find(t=>t.source===source);
const study=[];
let lab=new PrincipleLab(initial.principles);
const agenda=new PrincipleAgenda(lab);
for(;;){
  const decision=agenda.choose(publicCases,lab);
  if(!decision)break;
  const t=find(decision.source);
  const before=lab.state();
  const {ref,live}=replayCase(await make(t),t.first,new PrincipleMemory(initial.methods,lab));
  const proposal=live.steps.find(s=>s.decision)?.decision;
  assert.equal(proposal?.source,t.source);
  assert.deepEqual(proposal.facts,t.facts);
  const revision=live.steps.at(-1).comparison?.review.change;
  const after=lab.state();
  study.push({decision,before,after,ref,live,revision});
  console.log(t.code,t.level,t.first,revision,after.phase,after.rule.when);
  lab=new PrincipleLab(JSON.parse(JSON.stringify(lab.checkpoint())));
}
const final=lab.checkpoint();
const rows=[],totals={};
for(const t of M36.cases){
  const create=await make(t),row={source:t.source};
  for(const [name,snapshot] of Object.entries({reference:undefined,initial:initial.principles,revised:final})){
    const frozen=new PrincipleLab(snapshot,{frozen:true});
    const memory=new PrincipleMemory(initial.methods,frozen);
    const replay=run(create,t.first,new PrincipleEpisode(memory));
    assert.equal(replay.steps.find(s=>s.decision)?.source,t.source);
    row[name]=replay;
    const total=totals[name]??={actions:0,correct:0,open:0,wrong:0,switched:0,lost:0};
    for(const k of ['actions','correct','wrong','open'])total[k]+=replay.score[k];
    total.switched+=Number(replay.steps.some(s=>s.displaced));
    total.lost+=Number(row.reference.score.correct&&!replay.score.correct);
  }
  rows.push(row);
}
console.table(totals);
save('M37',{study,final,totals,rows});
