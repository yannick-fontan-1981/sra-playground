import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {createGameDispatcher} from '../../../src/runtime/native-game-dispatcher.ts';
const dir=process.argv[2];
const git=(path,ref='ccc797ca3d5ccfa25d320566b8d37a67a26871ec')=>execFileSync('git',['show',ref+':docs/diagnostics/'+path],{maxBuffer:1e8});
const b='sic-bca-experiment/extraction-109/';
const rows=gunzipSync(git(b+'faits-f.jsonl.gz')).toString().trim().split('\n').map(l=>JSON.parse(l));
const resets=JSON.parse(gunzipSync(git('sic-choice-rationale-109/candidate-f-projection-exact-proof.json.gz'))).operations.filter(x=>x.kind==='recovery');
assert.equal(resets.length,5);
assert(resets.every(x=>x.operation==='reset'));
const refs=git(b+'controle-109.csv').toString().trim().split(/\r?\n/).slice(1).map(l=>l.split(','));
const sha=()=>createHash('sha256');
const sample=board=>sha().update(JSON.stringify([board.level,board.levelsCompleted,board.state,board.availableActionIds,board.frame])).digest('hex');
const report=[];
for(const game of [...new Set(rows.map(x=>x.jeu).filter(c=>/^SS0/.test(c))),'RLAI','RSRV']){
  const signal=!game.startsWith('SS');
  const source=signal?JSON.parse(readFileSync(join(dir,game+'-long.jsonl'))):null;
  const commands=signal?source.effects.map(e=>e[10]):rows.filter(x=>x.jeu===game).map(x=>x.commande);
  const reset=new Set(resets.filter(x=>x.game===game).map(x=>x.sequence));
  const hashes=signal?source.levelStats.map(l=>l.prefixHash):refs.filter(x=>x[0]===game).map(x=>x[8]);
  const levels=hashes.length,n=commands.length;
  let baseline;
  async function run(spans,record=false){
    const dispatcher=createGameDispatcher(()=>{throw Error('unexpected backend')});
    const skip=new Set(spans.flatMap(([i,j])=>Array.from({length:j-i+1},(_,k)=>k+i)));
    let board=await dispatcher.dispatch({type:'load',code:game,level:1});
    const states=[sample(board)],errors=[],hash=sha();
    for(const [k,action] of commands.entries()){
      if(skip.has(k+1))continue;
      if(!board.availableActionIds.includes(action.id))return {stop:'illegal',i:k+1,credit:board.levelsCompleted};
      const before=board.levelsCompleted;
      board=await dispatcher.dispatch({type:'action',actionId:action.id,...(action.id===6?{data:action.data}:{})});
      hash.update(JSON.stringify([action,board.frame,board.frames,board.level,board.levelsCompleted,board.state]));
      if(record&&board.levelsCompleted>before&&hash.copy().digest('hex')!==hashes[before])errors.push(k+1);
      if(reset.has(k+1))board=await dispatcher.dispatch({type:'reset'});
      states.push(sample(board));
      if(!record && states.at(-1)!==baseline[k+1])errors.push(k+1);
      if(board.levelsCompleted===levels)break;
    }
    if(record)baseline=states;
    return {stop:!errors.length&&board.levelsCompleted===levels?'ok':'mismatch',credit:board.levelsCompleted,mismatches:errors.length,first:errors.slice(0,2),digest:hash.digest('hex')};
  }
  const base=await run([],true);
  const row={game,levels,n,external:!signal,base,resets:[...reset]};
  if(base.stop==='ok')for(const [key,single] of [['closed',false],['still',true]]){
    const spans=[];
    for(let i=0;i<n;){
      let j=single?i+Number(baseline[i]===baseline[i+1]):baseline.lastIndexOf(baseline[i]);
      while(j>i && [...reset].some(r=>r>i&&r<=j)) j=baseline.lastIndexOf(baseline[i],j-1);
      if(j>i){spans.push([i+1,j]);i=j;}else i++;
    }
    if(!spans.length)continue;
    const test=await run(spans);
    if(test.stop==='ok'){assert.deepEqual(await run(spans),test);test.replicated=true;}
    row[key]={spans,saved:spans.reduce((a,[i,j])=>a+j-i+1,0),...test};
  }
  report.push(row);
  console.log(game,base.stop,base.first,row.closed?.stop,row.closed?.saved);
}
assert.equal(report.length,11);
writeFileSync(join(dir,'native.jsonl'),report.map(r=>JSON.stringify(r)).join('\n')+'\n');
