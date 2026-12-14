import {games} from './games.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const view=b=>digest([b.frame,b.availableActionIds,b.state,b.level,b.levelsCompleted]);
const click=data=>games.dispatch({type:'action',actionId:6,data});
const cases=[];
for(const [code,file] of [['UPST','direct'],['CATR','catr-live']]){
  const rows=readFileSync(new URL(file+'.jsonl',import.meta.url),'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  for (const {test,index,level,key} of rows.filter(r=>r.test&&r.level===1)){
    const [l,t,r,b]=test.boundary.mark;
    const dx=Number(l===r),dy=Number(t===b);
    assert.equal(dx+dy,1);
    // Keep the native prefix fixed. Test every pixel on the mark and both
    // adjacent strips, including a control at the same absolute distance.
    const trials=[];
    for(let x=l;x<=r;x++) for(let y=t;y<=b;y++) for(const side of [-1,0,1]){
      let before=await games.dispatch({type:'load',code,level:1});
      for (const p of rows.slice(0,index-1)) before=await click(p.key);
      const pos={x:x+dx*side,y:y+dy*side};
      const after=await click(pos);
      const ink=before.frame[t-dy][l-dx];
      let changed=0,onMark=0,remote=0,connected=true;
      const inBox=([i,j,k,m],u,v)=>i<=u&&u<=k&&j<=v&&v<=m;
      for(const [v,line] of after.frame.entries()) for(const [u,value] of line.entries()){
        const marked=inBox(test.boundary.mark,u,v);
        if(marked) connected &&= value===ink && after.frame[v+dy][u+dx]===ink && after.frame[v-dy][u-dx]===ink;
        if(value===before.frame[v][u]) continue;
        changed++;
        if(marked) onMark++;
        else if(!test.boundary.sides.some(box=>inBox(box,u,v))) remote++;
      }
      trials.push({pos,side,before:view(before),after:view(after),changed,onMark,remote,connected});
    }
    assert.equal(new Set(trials.map(s=>s.before)).size,1);
    const focus=trials.find(s=>s.pos.x===key.x&&s.pos.y===key.y);
    assert.ok(focus?.changed);
    const mark=trials.filter(s=>!s.side), neighbours=trials.filter(s=>s.side);
    cases.push({code,level,index,trials});
    console.log(code,index,{on:mark.length,distinct:new Set(mark.map(s=>s.after)).size,beside:neighbours.length,
      activeNeighbours:neighbours.filter(s=>s.changed).length,changed:focus.changed,onMark:focus.onMark,
      remote:focus.remote,joined:focus.connected});
  }
}
writeFileSync(process.argv[2],JSON.stringify(cases,null,2)+'\n');
