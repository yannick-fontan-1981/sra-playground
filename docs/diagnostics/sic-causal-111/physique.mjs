import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const load=file=>import(pathToFileURL(resolve(file)));
registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url.endsWith('/scripts/check-sic-chronological.mjs')){
    const s=String(r.source).split('const metric=values=>');
    assert.equal(s.length,2);
    r.source=s[0]+'export {loadLegacy};';
  }
  return r;
}});
const {loadLegacy}=await load('scripts/check-sic-chronological.mjs');
const {createGameDispatcher}=await load('src/runtime/native-game-dispatcher.ts');
const games=createGameDispatcher(loadLegacy);
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const visible=b=>hash([b.frame,b.availableActionIds,b.state,b.level,b.levelsCompleted]);
for(const name of process.argv.slice(2)){
  const r=JSON.parse(readFileSync(name,'utf8'));
  const {code,effects}=r;
  if(r.levels!==1||r.recoveries.reset||r.recoveries.undo){console.log('hors test',name);continue;}
  assert.equal(r.actions,effects.length);
  async function trial(skip){
    let board=await games.dispatch({type:'load',code,level:1});
    const states=[visible(board)],trace=createHash('sha256');
    const keep=[];
    for(const [n,e] of effects.entries()){
      if(skip.includes(n+1))continue;
      const action=e[10];
      if(!board.availableActionIds.includes(action.id))return {skip,result:'illegal',at:n+1};
      keep.push(n+1);
      board=await games.dispatch({type:'action',actionId:action.id,...(action.id===6?{data:action.data}:{})});
      const tuple=[board.frame,board.frames,board.level,board.levelsCompleted,board.state];
      if(!skip.length)assert.equal(hash(tuple),e[11],code+' '+(n+1));
      trace.update(JSON.stringify([action,...tuple]));
      states.push(visible(board));
      if(board.levelsCompleted>0 || board.state==='GAME_OVER')break;
    }
    const digest=trace.digest('hex');
    if(!skip.length)assert.equal(digest,r.trace);
    return {skip,result:board.levelsCompleted?'credit':'absent',n:keep.length,digest,...(!skip.length?{states}:{})};
  }
  const control=await trial([]), tests=[],loops=[];
  for(let i=1;i<=effects.length;i++){
    tests.push(await trial([i]));
    for(let j=i+1;j<=effects.length;j++)tests.push(await trial([i,j]));
    for(let j=i;j<=effects.length;j++)if(control.states[i-1]===control.states[j])
      loops.push(await trial(Array.from({length:j-i+1},(_,k)=>i+k)));
  }
  // Joint probe of maximal non-overlapping closed excursions, longest first at each start.
  const omit=[];
  for(let i=0;i<effects.length;){
    const j=control.states.lastIndexOf(control.states[i]);
    while(i<j){omit.push(++i);}
    i++;
  }
  const joint=omit.length?await trial(omit):null;
  const check=await trial([]);
  assert.deepEqual(control,check);
  writeFileSync(name+'.test',JSON.stringify({code,control,tests,loops,joint}));
  console.log(code,tests.length,loops.length,joint?.result);
}

