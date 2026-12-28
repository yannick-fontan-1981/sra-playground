// Counterfactual laboratory, not native levels. The visual prefix is identical
// for all six continuations of each configuration. Only the oracle uses labels.
import {ReliableEpisode} from '../../src/gsa/reliable-episode.mjs';
import {commands} from './native-judge.mjs';
import {board} from './method-trials.mjs';
import {at,unit} from '../../src/gsa/factors/scene.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const modes=['original','other','both','neither','hidden','broken'];
const requireVisible=process.argv.includes('--guard');
const rows=[];
for(const d of [3,5,7])for(const side of [0,1])for(const first of commands){
  const [background,base,centre,arms,tip]=side?[5,2,12,6,14]:[1,9,4,7,0];
  const origins=[[13,19],[43,31]],h=(d-1)/2;
  const prefix=new Set();
  for(const mode of modes){
    function frame(dir,offset,hidden=false){
      const z=Array.from({length:56},()=>Array(60).fill(background));
      origins.forEach((p,k)=>{
        if(k===side&&hidden)return;
        const [u,v]=offset.includes(k)?at(p,unit[dir],d):p;
        if(k===side){
          for(let j=-h;j<=h;j++)for(let i=-h;i<=h;i++)z[v+j][u+i]=base;
          z[v][u]=centre;
        }else{
          for(let i=-h;i<=h;i++)z[v+i][u]=z[v][u+i]=arms;
          const [x,y]=at([u,v],unit[dir],h);
          z[y][x]=tip;
        }
      });
      return z;
    }
    const s=new ReliableEpisode(undefined,{requireVisible}),steps=[];
    let b=board(frame(1,[]),null,0);
    for(let i=0;i<6;i++){
      const o=s.suggest(b,commands,first);
      if(!o)break;
      const dir=+o.command.at(-1);
      let pixels;
      if(i<2)pixels=frame(dir,i===0?[0,1]:[]);
      else if(mode==='neither')pixels=b.rows;
      else if(i%2===0)pixels=frame(dir,mode==='original'?[side]:mode==='both'?[0,1]:[1-side],mode==='hidden');
      else pixels=mode==='broken'?b.rows:frame(dir,[]);
      const next=board(pixels,null,i+1);
      const r=s.review(b,o.command,next,false);
      steps.push({command:o.command,status:r.status,source:b.o.frame_hash,withdraw:r.withdraw,
        hits:r.hits?.map(h=>h.index),centre:r.centre,checks:r.checks,reason:r.reason,rival:r.rival});
      b=next;
    }
    assert.equal(steps[1].status,'attribution-suspended');
    assert.deepEqual(steps[1].withdraw,origins[side]);
    prefix.add(JSON.stringify(steps.slice(0,3).map(t=>[t.source,t.command])));
    const truth=mode==='original'||mode==='hidden'?origins[side]:mode==='other'?origins[1-side]:null;
    const answer=steps.at(-1).centre;
    const status=!answer?'open':answer.join()===truth?.join()?'correct':'wrong';
    if(requireVisible){
      assert.equal(status,['original','other'].includes(mode)?'correct':'open');
      if(status==='correct'){
        const rules=s.memory.rules('no-source');
        assert.equal(rules.length,1);
        assert.equal(Object.values(rules[0].sources).reduce((a,b)=>a+b,0),1);
      }
      if(status==='open')assert.equal(s.memory.rules('no-source').length,0);
      if(mode==='hidden')assert.equal(steps.at(-1).reason,'unobserved-rival');
    }
    rows.push({d,side,first,mode,truth,status,steps});
  }
  assert.equal(prefix.size,1);
}
const totals={};
for(const mode of modes)totals[mode]=Object.fromEntries(['correct','wrong','open'].map(k=>
  [k,rows.filter(r=>r.mode===mode&&r.status===k).length]));
console.table(totals);
writeFileSync(requireVisible?'docs/meta/M32.json':'docs/meta/M31.json',JSON.stringify({totals,rows})+'\n');
