import {opening,save} from './principles.mjs';
import {commands} from './native-judge.mjs';
import {run} from './method-trials.mjs';
import {PrincipleEpisode,PrincipleMemory} from '../../src/gsa/principle-episode.mjs';
import {PrincipleLab} from '../../src/gsa/principle-lab.mjs';
import {ConditionalMemory,ConditionalEpisode} from '../../src/gsa/conditional-episode.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};
import M35 from '../../docs/meta/M35.json' with {type:'json'};
import M36 from '../../docs/meta/M36.json' with {type:'json'};
import M37 from '../../docs/meta/M37.json' with {type:'json'};
import assert from 'node:assert/strict';

const methods=M33.final.methods;
const initial=new PrincipleLab(M33.final.principles,{frozen:true});
const revised=new PrincipleLab(M37.final,{frozen:true});
const cohort=[['SS03',1],['SS03',2],['SS13',1],['SS13',6],['SS14',1],['SS16',5],['HDL2',6],['HDL2',7]];
const reserved=['SS18','SS20','SS22'].map(c=>[c,8]);
const prior=new Set([...M33.final.principles.events,...M36.cases].map(t=>t.source));
const known=new Set([...M33.rows.map(r=>r.live.steps[0].source),...M35.rows.map(r=>r.source)]);
const pair=async(code,level,prefix)=>{
  const create=await opening(code,level,prefix);
  let frame;
  try{frame=create().frame;}catch(e){if(e.message==='prefix crosses boundary')return;throw e;}
  return {create,frame};
};
const key=t=>t.steps.map(s=>[s.command,s.status,s.after]);
const prefixes=Array.from({length:16},(_,i)=>[1+Math.floor(i/4),1+i%4]).filter(p=>p.join()!=='2,4');
const rows=[],interventions=[],seen=new Set(),opportunities=new Set();
const stats={};
for(const [group,games,starts] of [['shifted',cohort,prefixes],['reserved',reserved,[[]]]]){
  const amounts=()=>({actions:0,correct:0,wrong:0,open:0,switches:0,lost:0});
  const totals=stats[group]={attempted:0,boundary:0,repeated:0,prior:0,included:0,eligible:0,
    baseline:amounts(),initial:amounts(),revised:amounts()};
  for(const [code,level] of games)for(const prefix of starts){
    totals.attempted+=4;
    const start=await pair(code,level,prefix);
    if(!start){totals.boundary+=4;continue;}
    for(const first of commands){
      const source=JSON.stringify(start.frame)+'/'+first;
      if(seen.has(source)){totals.repeated++;continue;}
      seen.add(source);
      const create=start.create;
      const baseline=run(create,first,new ConditionalEpisode(new ConditionalMemory(methods)));
      const initialFrame=baseline.steps[0].source;
      if(known.has(initialFrame)){totals.prior++;continue;}
      const record={code,level,prefix,first,baseline};
      for(const [name,lab] of Object.entries({initial,revised}))
        record[name]=run(create,first,new PrincipleEpisode(new PrincipleMemory(methods,lab)));
      const s=record.revised.steps.find(t=>t.decision)?.source;
      if(s){
        if(prior.has(s)){totals.prior++;continue;}
        if(opportunities.has(s)){totals.repeated++;continue;}
        opportunities.add(s);
        totals.eligible++;
      }
      totals.included++;
      let changes=false;
      for(const k of ['baseline','initial','revised']){
        const t=record[k],pos=t.steps.findIndex(a=>a.displaced);
        const stop=pos<0?undefined:pos;
        assert.deepEqual(key(t).slice(0,stop),key(baseline).slice(0,stop));
        if(pos>=0){
          assert.equal(t.steps[pos].source,baseline.steps[pos].source);
          changes=true;
          totals[k].switches++;
        }
        for(const metric of ['actions','correct','wrong','open'])totals[k][metric]+=t.score[metric];
        totals[k].lost+=Number(baseline.score.correct&&!t.score.correct);
      }
      if(changes)interventions.push(record);
      else rows.push({code,level,prefix,first,initialFrame,score:baseline.score});
    }
  }
  console.log(group,totals);
}
save('M39',{stats,rows,interventions});
