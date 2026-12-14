// Fixed public commands, with no solver running. Reject any trace drift.
import {replay,batches} from './archives.mjs';
import {games} from './games.mjs';
import {createHash} from 'node:crypto';
import {transitions} from './transitions.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

import {observeBoundary, testBoundary} from '../../../../src/sic/boundary-test.ts';
import {rasterComponents} from '../../../../src/logos-engine/v6-native-observer.ts';

const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const view=b=>hash([b.frame,b.availableActionIds,b.state,b.level,b.levelsCompleted]);
const command=e=>({id:e[0],...(e[1]?{data:e[1]}:{})});
const dispatch=a=>games.dispatch({type:'action',actionId:a.id,...(a.id===6?{data:a.data}:{})});
const result=[];
function state(board,rev){
  return { observation_ref:String(rev), frame_hash:hash(board.frame), level_epoch:board.level,
    levels_completed:board.levelsCompleted, state:board.state, available_action_refs:board.availableActionIds.map(k=>'ACTION'+k) };
}
for(const {code,effects,trace,levels} of batches){
  const history=replay[code];
  assert.equal(history.base.digest,trace);
  const resets=new Set(history.resets??[]);
  let b=await games.dispatch({type:'load',code,level:1});
  const h=createHash('sha256'), joins=[], stable=[], contrary=[], opportunities=[];
  const repeated=[];
  let graph={}, record=transitions(), start=view(b);
  for(const [i,e] of effects.entries()){
    const action=command(e), before=b;
    assert.ok(before.availableActionIds.includes(action.id));
    b=await dispatch(action);
    h.update(JSON.stringify([action,b.frame,b.frames,b.level,b.levelsCompleted,b.state]));
    const end=view(b);
    const alias=record(start,JSON.stringify(action),end,i+1);
    if(alias) repeated.push(alias);
    start=end;
    if(action.id===6 && before.availableActionIds.every(v=>v===6||v===7)){
      const x=state(before,i),y=state(b,i+1), rows=before.frame;
      const key='ACTION6:'+action.data.x+','+action.data.y;
      // A sentinel only asks if this *actual* click would contradict the
      // relation. It never supplies evidence to a decision or to the game.
      const marker={ref:'sentinel',evidence:'sentinel',actionTested:key};
      const found=observeBoundary(marker,{action_ref:'ACTION6',data:action.data},x,y,rows,b.frame);
      const record=[before.level,i+1,key,e[7]];
      if(found?.ref===String(i)) joins.push(record);
      if(found?.objection) (x.frame_hash===y.frame_hash ? stable : contrary).push(record);
      const source=view(before);
      if(graph[source]?.length>=2 && !opportunities.some(o=>o[0]===before.level)){
        // Geometric availability only. No claim about the native shortlist.
        const shapes=rasterComponents(rows).filter(p=>p.pixels.length>=2).map(({bbox:[l,t,r,d]})=>
          'ACTION6:'+Math.floor((l+r)/2)+','+Math.floor((t+d)/2));
        const test=testBoundary(undefined,['ACTION6:outside',...shapes],graph,source,rows);
        if(test) opportunities.push([before.level,i+1,test.action,test.boundary.alternatives]);
      }
      if(source===view(b)) (graph[source]??=[]).push({action:key,evidence:String(i+1),destination:source});
    }
    if(resets.has(i+1)) b=await games.dispatch({type:'reset'});
    if(b.level!==before.level||resets.has(i+1)) {graph={};record=transitions();start=view(b);}
  }
  assert.equal(b.levelsCompleted,levels,code);
  assert.equal(h.digest('hex'),trace,code);
  result.push({code,trace,levels,actions:effects.length,opportunities,joins,stable,contrary,repeated});
  if(joins.length||contrary.length||opportunities.length||stable.length) console.log(code,opportunities.length,joins.length,stable.length,contrary.length);
}
assert.equal(new Set(result.map(r=>r.code)).size,111);
assert.equal(result.reduce((n,r)=>n+r.actions,0),19650);
assert.equal(result.reduce((n,r)=>n+r.levels,0),720);
writeFileSync(process.argv[2],result.map(r=>JSON.stringify(r)).join('\n')+'\n');
