// Open C controls for the same common model. These fixtures are
// deliberately exposed, including the earliest breaks.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {optimum,views} from './correspondence-world.mjs';
import {episode,replay} from './correspondence-episode.mjs';
import {policies} from './term-study.mjs';
import {detached} from './detached-model.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/term-inquiry.mjs';

const base={edges:[[0,[0],[1]],[0,[1],[2]],[1,[1],[2]],[1,[2],[1]]],input:[0,1,0],output:[1,0,1]};
const swap={...base,modifies:'examples'};
const segment={edges:[[0,[0],[1,0]],[0,[1],[1,2]],[1,[1,0],[2]],[1,[1,2],[1]]],input:[0,1,0],output:[1,0,1]};
const long={edges:[[0,[0],[1]],[0,[1],[2]],[1,[1],[2]],[1,[2],[1]],[2,[2],[0]],[2,[1],[1]]],input:[0,1,0],output:[1,0,1]};
const amb={edges:[[0,[0],[0]],[0,[0],[2]]],input:[0,0],output:[1,1]};
export const fixtures={
  base,swap,segment,long,amb,opposite:{...swap,reverse:true},
  same:{...swap,control:'same'},clamped:{...long,control:'halt'},
  delayed:{...long,control:'lag'},inert:{...long,control:'frozen'},
  coupled:{...segment,modifies:'examples'},
  one:{edges:[[0,[0],[1]],[0,[1],[2]]],input:[0,1,0],output:[2,2,2]}
};
export const arms=['model','prior','direct','onehop','rigid','noinverse','nolearning','specialist'];
export function pair(rows){
  return {
    success:rows.every(t=>t.credit),abstention:rows.every(t=>!t.actions.length),
    steps:rows.reduce((n,t)=>n+t.actions.length,0)
  };
}
export async function collect(){
  const {createCommon}=await detached('term-inquiry');
  const report={};
  for(const [id,spec]of Object.entries(fixtures)){
    const best=optimum(spec);
    const variants={};
    for(const arm of arms){
      const rows=views.map(view=>{
        const r=episode(spec,view,arm==='specialist'?null:createCommon,policies[arm]);
        replay(spec,view,r);
        if(arm==='model'){
          const copy=episode(spec,view,createInquiry,policies.model);
          assert.equal(copy.trace,r.trace);
        }
        if(arm==='direct')assert.deepEqual(r.actions,variants.model.rows[views.indexOf(view)].actions);
        if(r.credit)assert(best.steps<=r.actions.length);
        return r;
      });
      variants[arm]={...pair(rows),rows};
    }
    report[id]={best,variants};
  }
  return report;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const cases=await collect();
  const cell=q=>q.rows.map(t=>t.actions.length+(t.credit?'+':'−')).join('/');
  console.log(arms.join(' '));
  for(const [id,{best,variants}]of Object.entries(cases))
    console.log(id,best.steps??(best.cut?'?':'x'),...arms.map(k=>cell(variants[k])));
  for(const a of arms){
    const samples=Object.values(cases).map(x=>x.variants[a]);
    console.log(a,samples.filter(x=>x.success).length,samples.filter(x=>x.abstention).length,
      samples.reduce((n,t)=>n+t.steps,0));
  }
}
