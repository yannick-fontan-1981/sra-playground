// Offline counterfactuals on one explicitly opened chronological
// comparison. Reorder only commands already issued publicly. Stop at
// the first public boundary. No lookup table enters a controller.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';

const request=t=>({type:'action',actionId:t.action,...t.point&&{data:t.point}});
const diff=(a,b)=>a.flatMap((row,y)=>row.flatMap((v,x)=>v===b[y][x]?[]:[[x,y,v,b[y][x]]]));
export function interventions(sequence,alternate){
  const tests=[{kind:'unchanged',orders:sequence}];
  const clicks=sequence.flatMap((t,i)=>t.point?[i]:[]);
  for(const i of clicks){
    const replace=sequence.slice();replace[i]=alternate;
    tests.push({kind:'substitute',step:i+1,orders:replace});
    for(const j of [i-1,i+1]){
      if(!sequence[j]||sequence[j].point&&j<i)continue;
      const orders=sequence.slice();
      [orders[i],orders[j]]=[orders[j],orders[i]];
      tests.push({kind:'exchange',step:i+1,other:j+1,orders});
    }
  }
  const marks=[...new Set(clicks.map(i=>JSON.stringify(sequence[i].point)))];
  for(const mark of marks)tests.push({kind:'replaceControl',point:JSON.parse(mark),
    orders:sequence.map(t=>JSON.stringify(t.point)===mark?alternate:t)});
  return tests;
}
export async function experiments(info,frames){
  const {code,seed,opening}=info;
  const sic=frames.readings.filter(t=>t.entry.level===1),gsa=frames.gsa.filter(t=>t.entry.level===1);
  const alternate=gsa.find(t=>t.entry.point)?.entry;
  assert(alternate);
  const orders=sic.map(t=>t.entry),results=[];
  const d=dispatcher(seed);
  try{
    for(const {orders:commands,...condition}of interventions(orders,alternate)){
      let b=await d.send({type:'load',code,level:1}),firstDivergence,afterPair,delta;
      assert.equal(digest({frame:b.frame,level:b.level,levelsCompleted:b.levelsCompleted,state:b.state,
        availableActionIds:b.availableActionIds}),opening);
      const hashes=[];
      for(const [i,c] of commands.entries()){
        if(b.state!=='NOT_FINISHED'||b.levelsCompleted)break;
        assert(b.availableActionIds.includes(c.action));
        const before=b;
        b=await d.send(request(c));
        const h=digest(b.frame);hashes.push(h);
        if(h!==digest(sic[i].after))firstDivergence??=i+1;
        if(i+1===Math.max(condition.step,condition.other))afterPair=h===digest(sic[i].after);
        if(condition.kind==='substitute'&&i+1===condition.step){
          assert.equal(digest(before.frame),digest(sic[i].frame));
          const edits=diff(b.frame,sic[i].after);
          const named=before.frame[orders[i].point.y][orders[i].point.x];
          const linked=edits.filter(([x,y,a,z])=>[a,z].includes(named));
          delta={edits:edits.length,linked:linked.length,
            otherActionChanges:diff(before.frame,b.frame).length,hash:digest(edits)};
        }
      }
      results.push({...condition,changed:firstDivergence??null,afterPair,delta,executed:hashes.length,state:b.state,
        won:b.levelsCompleted>0,frames:digest(hashes)});
      console.log(condition.kind,condition.step??'',condition.other??'',hashes.length,b.levelsCompleted,b.state,afterPair,delta?.linked);
    }
  }finally{d.close()}
  assert(results[0].won&&results[0].changed==null);
  return {scope:'Only the first level of an opened comparison. Identical native opening. Each substitution uses the first observed student click. Effects are conditional on this prefix and this unchanged suffix. A missed win in this test cannot prove the absence of another path.',code,opening,seed,source:info.sic.hash,
    control:alternate.point,results};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const x=await experiments(read(process.argv[2]),read(process.argv[3]));save(process.argv[4],x);
}
