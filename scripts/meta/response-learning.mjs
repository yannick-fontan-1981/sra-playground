import assert from 'node:assert/strict';
import {ResponseEpisode,ResponseMemory} from '../../src/gsa/response-episode.mjs';
import {derive} from '../../src/gsa/response-program.mjs';
import {make,path} from './criteria.mjs';
import {run} from './method-trials.mjs';
import {save} from './principles.mjs';
import initial from '../../docs/meta/M72-checkpoint.json' with {type:'json'};
import M68 from '../../docs/meta/M68.json' with {type:'json'};
import M72 from '../../docs/meta/M72.json' with {type:'json'};
import M75 from '../../docs/meta/M75.json' with {type:'json'};

export const pack=rows=>({...initial,version:8,response:{version:1,rows}});
export const play=(create,t,memory)=>run(create,t.first,new ResponseEpisode(memory));
export const compact=run=>({path:path(run),score:run.score,positions:run.steps.map(t=>t.after),
  observations:run.steps.filter(s=>s.response).map(({response,probe})=>({response,probe}))});
export function disputed(rows){
  // Only public failures, never the private localisation label.
  return rows.filter(t=>t.arms.base.path.at(-1).status==='local-unverified'&&
    t.arms.forced.path.at(-1).status==='follow-unverified');
}
if(process.argv.includes('--learn-responses')){
  let rows=[];
  const study=[];
  for(const group of [M68,M72,M75]){
    for(const t of disputed(group.rows)){
      const {source,code,level,prefix,first}=t;
      const create=await make(t);
      const baseline=play(create,t,new ResponseMemory(pack(rows),{mask:true,frozen:true}));
      assert.equal(baseline.steps[1].source,source);
      if(baseline.steps.at(-1).status!=='local-unverified')continue;
      for(;;){
        const before=derive(rows);
        const memory=new ResponseMemory(pack(rows),{study:true,frozen:true});
        const attempt=play(create,t,memory);
        const next=memory.checkpoint().response.rows;
        assert.equal(attempt.steps[1].source,source);
        const after=derive(next);
        study.push({source,code,level,prefix,first,before,baseline:compact(baseline),attempt:compact(attempt),after});
        console.log(code,prefix.join(''),attempt.steps.map(s=>s.command.at(-1)).join(''),
          attempt.steps.at(-1).status,after.phase);
        const changed=next.length!==rows.length;
        rows=JSON.parse(JSON.stringify(next));
        // A discarded probe is not a second positive vote on the same frame.
        if(!changed||after.phase!=='explore')break;
      }
    }
  }
  const learned=derive(rows);
  save('M77',{study:study.filter(t=>t.before.phase==='explore')});
  save('M78',{study:study.filter(t=>t.before.phase!=='explore'),learned});
  save('M78-checkpoint',pack(rows));
}
