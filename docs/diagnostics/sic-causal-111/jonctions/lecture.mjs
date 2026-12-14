import {games} from './games.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const cases=[];
for(const [name,n] of [['direct',3],['direct',6],['direct',7],['masque',7],['catr-live',10]]){
  const code=name==='catr-live'?'CATR':'UPST';
  let board=await games.dispatch({type:'load',code,level:1});
  const path=read(name+'.jsonl').trim().split(/\r?\n/).map(line=>JSON.parse(line));
  const frame=b=>b.frame.map(row=>row.map(i=>i.toString(16)).join('')).join('');
  const start=frame(board);
  for (const row of path.slice(0,n)){
    const before=board;
    board=await games.dispatch({type:'action',actionId:6,data:row.key});
    if(row.index===n){
      const a=frame(before),b=frame(board);
      assert.equal(b.length,4096);
      cases.push({code,n,before:a,after:b,palette:board.palette,key:row.key,mark:row.test?.boundary.mark??null,
        changed:[...a].filter((c,i)=>c!==b[i]).length,back:b===start,stamp:row.after.split(':').at(-1)});
    }
  }
}
assert.equal(cases[1].back,true);
assert.equal(cases[3].after,cases[0].after);
assert.equal(cases[2].before,cases[3].before);
writeFileSync(new URL('lecture.html',import.meta.url),read('modele.html').replace('/*DATA*/[]',JSON.stringify(cases)));
