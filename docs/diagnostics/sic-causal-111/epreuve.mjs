import {induce,substitute} from './substitution.mjs';
import {gunzipSync} from 'node:zlib';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const base=process.argv[2];
const data=JSON.parse(gunzipSync(readFileSync(new URL('preuves.json.gz',import.meta.url))));
const classes=induce(data.contrast.trials.map(t=>({sequence:t.prefix,success:t.credits===6,suffix:t.suffix})));
assert.equal(classes.length,1);
registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url.endsWith('/scripts/check-sic-chronological.mjs')){
    r.source=String(r.source).split('const metric=values=>')[0]+'export {loadLegacy};';
  }
  return r;
}});
const load=file=>import(pathToFileURL(resolve(file)));
const {loadLegacy}=await load('scripts/check-sic-chronological.mjs');
const {createGameDispatcher}=await load('src/runtime/native-game-dispatcher.ts');
const games=createGameDispatcher(loadLegacy);
const h=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const view=b=>h([b.level,b.levelsCompleted,b.state,b.availableActionIds,b.frame]);
const result=[];
for(const d of readdirSync(join(base,'receipts')).sort()){
  for(const s of readFileSync(join(base,'receipts',d,'strict.jsonl'),'utf8').trim().split(/\r?\n/)){
    const r=JSON.parse(s),code=r.code;
    const record=data.replay[code];
    assert.equal(record.base.digest,r.trace);
    const cycles=record.closed?.spans??[];
    const candidate=cycles.find(([a,b])=>b-a===1&&substitute(classes,[r.effects[a-1][0],r.effects[b-1][0]],r.effects.map(e=>e[0]).concat(classes.flat(2))));
    if(!candidate){result.push({code,status:'no_match'});continue;}
    const [a,b]=candidate;
    const pair=[r.effects[a-1][0],r.effects[b-1][0]];
    let stop=0;
    const level=r.levelStats.find(l=>(stop+=l.actions)>=b);
    const reset=new Set(record.resets??[]);
    async function play(replacement){
      let board=await games.dispatch({type:'load',code,level:1});
      const trace=createHash('sha256'),suffix=[];
      let start,after,available;
      for(let i=1;i<=stop;i++){
        if(i===a){start=view(board);available=board.availableActionIds;}
        if(replacement&&i>=a&&i<=b&&!replacement.length){after=start;continue;}
        const e=r.effects[i-1];
        const action=replacement&&i>=a&&i<=b?{id:replacement[i-a]}:{id:e[0],...(e[1]?{data:e[1]}:{})};
        if(!board.availableActionIds.includes(action.id))return {invalid:i};
        board=await games.dispatch({type:'action',actionId:action.id,...(action.id===6?{data:action.data}:{})});
        trace.update(JSON.stringify([action,board.frame,board.frames,board.level,board.levelsCompleted,board.state]));
        if(reset.has(i))board=await games.dispatch({type:'reset'});
        if(i===b)after=view(board);
        if(i>b)suffix.push(view(board));
        if(board.levelsCompleted>=level.level)break;
      }
      return {available,start,after,suffix:h(suffix),credit:board.levelsCompleted===level.level,trace:trace.digest('hex')};
    }
    const ctl=await play();
    assert.equal(ctl.trace,level.prefixHash,code);
    assert.equal(ctl.start,ctl.after,code);
    const prediction=substitute(classes,pair,ctl.available);
    if(!prediction){result.push({code,status:'absent'});continue;}
    const test=await play(prediction);
    const zero=await play([]);
    const match=t=>t.credit&&t.after===ctl.after&&t.suffix===ctl.suffix;
    const item={code,level:level.level,a,pair,prediction,status:match(test)?'verified':'rejected',deletion:!!match(zero),ctl,test,zero};
    result.push(item);
    console.log(code,item.status,item.deletion,test.credit);
  }
}
assert.equal(result.length,111);
writeFileSync(join(base,'substitution.json'),JSON.stringify({classes,result}));
