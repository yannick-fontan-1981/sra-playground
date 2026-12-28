import {training,opening,save} from './principles.mjs';
import {panel,commands} from './native-judge.mjs';
import {PrincipleMemory,PrincipleEpisode} from '../../src/gsa/principle-episode.mjs';
import {PrincipleLab} from '../../src/gsa/principle-lab.mjs';
import {ConditionalEpisode,ConditionalMemory} from '../../src/gsa/conditional-episode.mjs';
import {run} from './method-trials.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};
import assert from 'node:assert/strict';
const input=M33.final;
const sources=new Set(input.principles.events.map(t=>t.source));
const forms=['baseline','revised'];
const rows=[],cost={baseline:0,revised:0};
const lab=new PrincipleLab(input.principles,{frozen:true});
const totals=()=>({actions:0,correct:0,wrong:0,open:0});
const summary={baseline:totals(),revised:totals(),triggered:0,verified:0,lost:0,gained:0};
const protocol=trial=>trial.steps.map(t=>[t.command,t.source,t.status,t.after]);
for(const code of panel.filter(c=>!training.includes(c)))for(let level=1;level<=7;level++){
  const prefix=[2,4],create=await opening(code,level,prefix);
  for(const first of commands){
    const row={code,level,prefix,first};
    for(const k of (rows.length%2?forms:forms.toReversed())){
      const start=performance.now();
      const s=k==='baseline'?new ConditionalEpisode(new ConditionalMemory(input.methods)):
        new PrincipleEpisode(new PrincipleMemory(input.methods,lab));
      row[k]=run(create,first,s);
      cost[k]+=performance.now()-start;
      for(const field in summary[k])summary[k][field]+=row[k].score[field];
    }
    const {baseline,revised}=row;
    assert.equal(baseline.steps[0].source,revised.steps[0].source);
    assert.equal(baseline.steps[0].command,revised.steps[0].command);
    const intervention=revised.steps.findIndex(s=>s.displaced);
    summary.lost+=Number(baseline.score.correct&&!revised.score.correct);
    summary.gained+=Number(!baseline.score.correct&&revised.score.correct);
    if(intervention===-1){
      assert.deepEqual(protocol(baseline),protocol(revised));
      rows.push({code,level,first,source:baseline.steps[0].source,score:baseline.score});
    }else{
      const t=revised.steps[intervention];
      assert.deepEqual(protocol(baseline).slice(0,intervention),protocol(revised).slice(0,intervention));
      assert.equal(t.source,baseline.steps[intervention].source);
      assert.equal(t.displaced.command,baseline.steps[intervention].command);
      assert(!sources.has(t.source));
      summary.triggered++;
      summary.verified+=Number(revised.steps.at(-1).comparison?.outcome==='verified');
      console.log(code,level,first,baseline.score.correct,revised.score.correct,baseline.steps.length,revised.steps.length);
      rows.push(row);
    }
  }
}
assert.deepEqual(input.principles,lab.checkpoint());
console.log(summary,cost);
save('M35',{prefix:[2,4],summary,rows});
