// Replace one complete word while holding the remaining effects fixed.
// All branches and recovery work are isolated from the qualifying pilots.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {baseline,game,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {click} from '../../src/gsa/law-program.mjs';
import {DemonstratedPrograms} from '../../src/gsa/demonstrated-programs.mjs';
import {examine,readBody,pose} from '../../src/gsa/instruction-effects.mjs';
import {words} from '../../src/gsa/instruction-panel.mjs';
import {predict,edits} from '../../src/gsa/instruction-search.mjs';
const [code,file,mode]=process.argv.slice(2);
const extended=mode==='extended';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const g=baseline.find(t=>t.code===code),budgets=game.get(code).budgets;
const h=dispatcher(g.seed),lab=new DemonstratedPrograms(new Knowledge());
const load=(level=1)=>h.send({type:'load',code,level});
const go=c=>h.send({type:'action',actionId:6,data:c.data});
const history=[],trials=[],path=[];
let undo=0,rebuilt=0,ref=0;
const board=(s,left)=>({o:{observation_ref:'branch/'+ ++ref,revision:ref,frame_hash:digest(s.frame),
  levels_completed:s.levelsCompleted,available_action_refs:s.availableActionIds.map(i=>'ACTION'+i),state:s.state},
  rows:s.frame,film:s.frames,left,canUndo:s.canUndo,canReset:true,inputs:[]});
function* alternatives(m){
  for(const [i,old] of m.words.entries())for(const w of m.book.keys()){
    if(old===w)continue;
    yield m.words.with(i,w);
  }
  for(const word of m.book.keys())if(!m.words.every(w=>w===word))yield m.words.map(()=>word);
  if(extended){
    // Change the temporal order without changing the available effects.
    for(let i=0;i<m.words.length;i++)for(let j=i+1;j<m.words.length;j++){
      if(m.words[i]!==m.words[j])yield m.words.with(i,m.words[j]).with(j,m.words[i]);
    }
    for(let k=1;k<m.words.length;k++)yield m.words.slice(k).concat(m.words.slice(0,k));
  }
}
try{
  let r=await load();
  for(let l=1;l<=g.levels;l++){
    lab.boundary();
    const offset=history.length;
    let b=board(r,budgets[l-1]),won=false;
    while(b.left>0){
      const chosen=lab.propose(b);
      assert(chosen);
      const m=lab.world,action=chosen.command,seen=new Set([m.words.join()]);
      if(m.plan&&eq(action,click(m.point(m.launch))))for(const program of alternatives(m)){
        const key=program.join();
        if(seen.has(key))continue;
        seen.add(key);
        const changes=edits(m.words,program).map(([i,j])=>click(m.point(m.bank[i][j])));
        const expected=predict(m,m.s,program);
        assert(expected);
        for(const edit of changes)r=await go(edit);
        assert.deepEqual(words(m,r.frame),program);
        if(process.env.PROGRESS)writeFileSync(process.env.PROGRESS,JSON.stringify({l,turn:history.length,
          count:trials.length,undo,rebuilt,program,start:pose(m.s),planned:expected.series.map(pose)}));
        r=await go(action);
        const credit=r.levelsCompleted>b.o.levels_completed;
        const clone={...m,pads:m.pads.slice(),under:m.under.map(r=>r.slice())};
        const z=examine(clone,r.frames);
        const returned=credit?null:pose(readBody(clone,r.frame));
        const actual=z?.series.map(pose),planned=expected.series.map(pose);
        const matches=[credit===expected.won,z&&!z.unclear.length?eq(actual,planned):null,
          credit||!returned?null:eq(returned,pose(expected.next)),credit?null:eq(words(m,r.frame),program),
          z?eq(z.fragments,expected.fragments):null];
        trials.push({l,turn:history.length,from:b.o.frame_hash,changed:changes.length,program,start:pose(m.s),
          planned,actual,returned,predicted:pose(expected.next),credit,win:expected.won,times:z?.times,unclear:z?.unclear,visible:z?.fragments,clipped:expected.fragments,matches});
        let back=0;
        if(!extended&&!credit)while(r.canUndo&&back<changes.length+1){r=await h.send({type:'undo'});back++}
        if(extended||r.levelsCompleted!==b.o.levels_completed||digest(r.frame)!==b.o.frame_hash){
          // Reconstruct the experimental fork within its scene only if
          // the public image and progress match the continuous prefix.
          if(extended){
            r=await load(l);
            for(const c of history.slice(offset))r=await go(c);
          }
          if(!extended||r.levelsCompleted!==b.o.levels_completed||digest(r.frame)!==b.o.frame_hash){
            r=await load();
            for(const c of history)r=await go(c);
          }
          assert.equal(r.levelsCompleted,b.o.levels_completed);
          assert.equal(digest(r.frame),b.o.frame_hash);
          rebuilt++;
        }else undo+=back;
      }
      lab.issue(b,{action},chosen);
      r=await go(action);
      const a=board(r,b.left-1);
      won=a.o.levels_completed>b.o.levels_completed;
      const effect=lab.observe(b,{action},a,won,chosen);
      assert(!effect.blocked);
      path.push({l,action,from:b.o.frame_hash,to:a.o.frame_hash,won});
      history.push(action);
      b=a;
      if(won)break;
    }
    assert(won);
  }
}finally{h.close()}
save(file,{code,autonomous:false,undo,rebuilt,path,trials});
console.log(path.length,trials.length,undo,rebuilt);
for(const [l,v] of Object.entries(Object.groupBy(trials,t=>t.l)))
  console.log(l,v.length,v.filter(t=>!t.actual).length,[0,1,2,3,4].map(i=>v.filter(t=>t.matches[i]===false).length));
