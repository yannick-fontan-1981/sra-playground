import test from 'node:test';
import assert from 'node:assert/strict';
import {groupChecks} from '../../src/gsa/factors/checkpoints.mjs';
import {admitted,successes,exchangeRoles,responses,counters,parries,reconsiderPlay} from '../../src/gsa/factors/contests.mjs';
import {convert} from '../../src/gsa/factors/occupation.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Attendance} from '../../src/gsa/factors/constellations.mjs';

const groups=(v,focus,credit)=>({focus,credit,groups:v.map((a,id)=>({id,holds:!!a,value:[a],indicator:a}))});
test('W023 M · geometrically identical groups can have different local and collective verdicts',()=>{
  const a=groups([0,0,0],1,false),b=groups([0,1,0],1,false),c=groups([0,1,1],2,true);
  const out=groupChecks([a,b,c]);
  assert.equal(out.events[1].comparison.local,true);
  assert.equal(out.events[1].comparison.complete,false);
  assert.deepEqual(out.events[2].comparison.stable,[0,1]);
  assert.deepEqual(out.possible,[]);
  assert.deepEqual(groupChecks([a,b,groups([1,1,1],0,true)]).possible,['all','persistent']);
});
test('W023 P · local loss and later reactivation separate simultaneous from remembered completion',()=>{
  const trace=[groups([0,0],0,false),groups([1,0],0,false),groups([0,0],0,false),groups([0,1],1,true)];
  const out=groupChecks(trace);
  assert.deepEqual(out.possible,['persistent']);
  assert.deepEqual(out.events[2].comparison.lost,[0]);
  const hidden=groups([0,1],1,true);hidden.groups[0].holds=undefined;
  assert.equal(groupChecks([...trace,hidden]).checked,4);
  trace[3].credit=false;
  assert.deepEqual(groupChecks(trace).possible,['all']);
});

const stacks=b=>b.map((_,i)=>[i]);
test('W024 M · a support can carry a stack and stop a line without satisfying either party',()=>{
  const b=convert([3,8,null,9],3,9),s=[[0,1,2],[3]];
  assert.deepEqual(b,[1,2,0,-1]);
  assert.deepEqual(admitted(b,s),[2]);
  assert(!responses(b,[[0,1,2]],s,2).immediate);
  assert.equal(responses(b,[[0,1,2]],s,1),undefined);
  assert.deepEqual(successes(b,[[1],[1,2]],1),[]);
});
test('W024 P · reassigning one occupied pair preserves access yet changes the recognized goal',()=>{
  const b=[1,2,0,1,-1],p=[[0,1,2]],s=[[0,1,2],[3],[4]];
  const c=exchangeRoles(b,1,3);
  assert.deepEqual(admitted(c,s),admitted(b,s));
  assert(!responses(b,p,s,2).immediate&&responses(c,p,s,2).immediate);
  assert.equal(exchangeRoles(b,1,2),undefined);
  assert.deepEqual(b,[1,2,0,1,-1]);
});

test('W025 M · interleaved automatic placements stop on the first achieved relation',()=>{
  const b=[-1,0,0,0,1,0],p=[[0,1],[4,5]],s=stacks(b);
  const q=responses(b,p,s,2,{actors:[-1,1,-1]});
  assert(q.replies.some(r=>r.moves.length===1&&r.defeated));
  assert(q.replies.some(r=>r.moves.length===2&&r.cleared));
  assert(q.replies.every(r=>r.moves[0]!==1||r.moves.length===1));
  assert(!q.safe&&!q.forced);
});
test('W025 P · an apparent later rescue is invalid after a first terminal reply',()=>{
  const b=[-1,0,0,0,1,0],p=[[0,1],[4,5]],s=stacks(b);
  const can=(b,i,who)=>who===-1?i===1:i===2||i===5;
  const lose=responses(b,p,s,2,{actors:[-1,1],can});
  assert.deepEqual(counters(lose).terminal,[[1]]);
  assert(!lose.forced);
  const win=responses(b,p,s,2,{actors:[1,-1],can});
  assert(win.forced&&win.replies[0].cleared&&win.replies[0].moves.length===1);
  assert.deepEqual(responses(b,p,s,5,{actors:[-1,1]}).replies,[]);
});

const b=[1,0,0,1,0,0,-1,-1],p=[[0,1,4],[3,2,4]],s=[[0],[1,2],[3],[4],[5],[6],[7]];
test('W026 M · same occupancy and same winning relations with a different legal order of entry',()=>{
  const alternate=s.map(a=>a[0]===1?[1,5,2]:a[0]===5?[]:a);
  assert(responses(b,p,s,4).forced);
  assert(!responses(b,p,alternate,4).forced);
  assert.deepEqual(admitted(b,s,-1,(_,i)=>i!==5),[1,4]);
  assert.equal(responses(b,p,s,2),undefined);
});
test('W026 P · every reply must be legal and separable before certifying a conditional win',()=>{
  assert(!responses(b,p,s,4,{visible:()=>0}).forced);
  const q=responses(b,p,s,4,{reply:2});
  assert.deepEqual(counters(q).common,[[1,2]]);
  assert(!q.forced&&q.safe);
  const limited=responses(b,p,s,4,{limit:1});
  assert(limited.cut&&!limited.forced&&!limited.safe);
});
test('W027 M · a defence can also set up a different immediate threat after each response',()=>{
  const threats=p.concat([[4,6,7]]);
  const q=parries(b,threats,s);
  assert.deepEqual(q.danger,[4]);
  assert.deepEqual(q.prepared.map(a=>a.site),[4]);
  assert.deepEqual(q.prepared[0].replies.find(t=>t.i===1).enabled,[2]);
});
test('W027 P · reconsider even a deep heuristic only when all continuations survive the defence',()=>{
  const prior={site:5,depth:6,score:15};
  const q=reconsiderPlay(prior,b,p,s,1);
  assert.equal(q.site,4);assert(q.guard.changed);
  assert.equal(reconsiderPlay(prior,b,p.concat([[5,6,7]]),s,1).site,5);
  assert.equal(reconsiderPlay(prior,b,p,s,1,{limit:1}).site,5);
});
test('W028 M · distinct winning shapes can share just one blocking event',()=>{
  const a=[1,1,0,0,0],r=[[0,2,3],[1,2,3]];
  const q=responses(a,r,stacks(a),2);
  assert.deepEqual(q.before,[3]);assert.deepEqual(counters(q).common,[[3]]);
  const d=responses(a,[[0,2,3],[1,2,4]],stacks(a),2);
  assert(d.forced&&!counters(d).common.length);
});
test('W028 P · a counter-win resolves even several independent threats in one event',()=>{
  const a=[1,1,0,0,0,-1,-1,0],r=[[0,2,3],[1,2,4],[5,6,7]];
  const q=responses(a,r,stacks(a),2);
  assert.equal(q.before.length,2);
  assert.deepEqual(counters(q).terminal,[[7]]);assert.equal(q.forced,false);
  assert(responses(a,r,stacks(a),2,{can:(_,i,who)=>i!==7||who!==-1}).forced);
});
test('compare every reachable unfilled initiative in small positions against an independent adversary',()=>{
  let checked=0;
  const paths=[[0,2,4],[1,3,4],[0,3,5]];
  for(let code=0;code<243;code++){
    const b=Array.from({length:6},(_,i)=>i===5?0:Math.floor(code/3**i)%3-1);
    const ended=(a,id)=>paths.some(p=>p.every(j=>a[j]===id));
    if(ended(b,1)||ended(b,-1))continue;
    const fill=(a,j,id)=>a.map((item,k)=>k===j?id:item);
    for(let i=0;i<b.length;i++)if(b[i]===0){
      const next=fill(b,i,1);
      const guarantee=ended(next,1)||next.includes(0)&&next.every((v,j)=>{
        if(v)return true;
        const b2=fill(next,j,-1);
        return !ended(b2,-1)&&b2.some((w,k)=>!w&&ended(fill(b2,k,1),1));
      });
      assert.equal(responses(b,paths,stacks(b),i).forced,guarantee);
      checked++;
    }
  }
  assert(checked>450);
});
test('a bounded local reply expansion can be removed independently',()=>{
  const on=configuration('factoredrounds'),off=configuration('factoredroundswithoutrounds');
  assert.deepEqual(off,configuration('factoredaccesslaws'));
  assert.equal(new Attendance(on).maxReply,3);assert.equal(new Attendance(off).maxReply,1);
});
