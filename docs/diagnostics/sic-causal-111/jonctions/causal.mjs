import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {games} from './games.mjs';


const read=name=>readFileSync(new URL(name+'.jsonl',import.meta.url),'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const view=b=>digest([b.frame,b.availableActionIds,b.state,b.level,b.levelsCompleted]);
const load=()=>games.dispatch({type:'load',code:'UPST',level:1});
const click=data=>games.dispatch({type:'action',actionId:6,data});
async function verify(name){
  const [run]=read(name+'-run'), rows=read(name);
  assert.equal(rows.length,run.actions);
  assert.deepEqual(run.recoveries,{reset:0,undo:0});
  const h=createHash('sha256'), states=[];
  let b=await load();
  for (const [i,row] of rows.entries()) {
    const [id,data]=run.effects[i];
    assert.equal(id,6);
    assert.deepEqual(row.key,data);
    assert.equal(row.level,b.level);
    assert.ok(b.availableActionIds.includes(id));
    states.push(view(b));
    const before=b;
    b=await click(data);
    assert.equal(row.credit,b.levelsCompleted>before.levelsCompleted);
    if(row.test){
      const {boundary:{mark:[l,t,r,d],sides},ref,evidence}=row.test;
      assert.ok([ref,evidence,row.ref].every(r=>row.proof.includes(r)));
      assert.equal(row.test.action,'ACTION6:'+data.x+','+data.y);
      const dx=Number(l===r),dy=Number(t===d);
      assert.equal(dx+dy,1);
      assert.equal(sides.length,2);
      for(let x=l;x<=r;x++) for(let y=t;y<=d;y++){
        const ink=before.frame[y-dy][x-dx];
        assert.equal(before.frame[y+dy][x+dx],ink);
        assert.notEqual(before.frame[y][x],ink);
        for(let a=-1;a<=1;a++) assert.equal(b.frame[y+a*dy][x+a*dx],ink);
      }
    }
    h.update(JSON.stringify([{id,data},b.frame,b.frames,b.level,b.levelsCompleted,b.state]));
  }
  assert.equal(h.digest('hex'),run.trace);
  return {run,rows,states};
}
const a=await verify('direct'), b=await verify('masque'), c=await verify('temoin');
assert.equal(c.run.levels,6);
assert.equal(c.run.levelStats[0].prefixHash,a.run.trace);
assert.equal(a.run.target,b.run.target);
assert.deepEqual(a.run.levelStats[0].budget,b.run.levelStats[0].budget);
assert.deepEqual(a.rows.slice(0,6),b.rows.slice(0,6));
assert.deepEqual(a.states.slice(0,7),b.states.slice(0,7));
assert.equal(a.states[6],a.states[0]);
assert.equal(a.rows[2].test.boundary.mode,'probe');
assert.equal(a.rows[6].test.boundary.mode,'reuse');
assert.equal(a.rows[6].test.evidence,a.rows[2].after);
assert.equal(b.rows[6].test.boundary.mode,'probe');
assert.notDeepEqual(a.rows[6].key,b.rows[6].key);
assert.equal(a.run.levels,1);
assert.equal(b.run.levels,0);
assert.equal(b.run.reason,'session_action_budget');
assert.equal(b.states[7],b.states[3]);

// Keep the last three clicks fixed. Exhaust all earlier click sites used
// in either run, plus omission, with and without the six preparatory steps.
const sites=[...new Map([...a.rows,...b.rows].map(r=>[JSON.stringify(r.key),r.key])).values()];
for(const prefix of [0,6]){
  const trials=[];
  for(const site of [null,...sites]){
    let obs=await load();
    for(const p of [...a.rows.slice(0,prefix).map(d=>d.key),site,...a.rows.slice(7).map(d=>d.key)]){
      if(!p) continue;
      if(!obs.availableActionIds.includes(6)||obs.levelsCompleted) break;
      obs=await click(p);
    }
    trials.push({site,credit:obs.levelsCompleted});
  }
  assert.equal(trials[0].credit,0);
  const at=key=>trials.find(t=>JSON.stringify(t.site)===JSON.stringify(key)).credit;
  assert.equal(at(a.rows[6].key),1);
  assert.equal(at(b.rows[6].key),0);
  console.log({prefix,trials:trials.length,success:trials.filter(t=>t.credit).map(t=>t.site)});
}
