// Independent measurement from replayed pixels. Do not call the reader,
// the planner or the adjudicator that produced the original claim.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {verifyReplay} from './transfer-score.mjs';
import {withdrawals} from '../../src/gsa/factors/editions.mjs';
import {replay} from './replay.mjs';

const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const pose=p=>p&&[p.x,p.y,p.a,p.b,p.d];
const area=p=>[p.x,p.y,p.x+p.a-1,p.y+p.b-1];
const vector=[null,[0,-1],[0,1],[-1,0],[1,0]];
const inside=([x,y,r,b],i,j)=>i>=x&&i<=r&&j>=y&&j<=b;
function* pixels(frame,box){
  for(const [j,row]of frame.entries())for(const [i,c]of row.entries())
    if(!box||inside(box,i,j))yield [i,j,c];
}
function baseline(frame,start){
  const box=area(start),[u,v]=vector[start.d];
  const pigments=new Set(),other=new Set();
  let front;
  for(const [x,y,c]of pixels(frame,box)){
    pigments.add(c);
    if(u*(2*x-box[0]-box[2])+v*(2*y-box[1]-box[3])>0){
      front??=c;
      assert.equal(front,c);
    }
  }
  assert.equal(pigments.size,2);
  for(const [x,y,c]of pixels(frame))if(pigments.has(c)&&!inside(box,x,y))other.add(x+','+y);
  return frame=>{
    const body=[...pixels(frame)].filter(([x,y,c])=>pigments.has(c)&&!other.has(x+','+y));
    const xs=body.map(p=>p[0]),ys=body.map(p=>p[1]);
    const x=Math.min(...xs),y=Math.min(...ys),a=1+Math.max(...xs)-x,b=1+Math.max(...ys)-y;
    assert.equal(body.length,a*b);
    let dx=0,dy=0;
    for(const [i,j,c]of body)if(c===front){dx+=2*(i-x)+1-a;dy+=2*(j-y)+1-b}
    const d=vector.findIndex(q=>q&&q[0]===Math.sign(dx)&&q[1]===Math.sign(dy));
    assert(d>0);
    return {x,y,a,b,d};
  };
}
function disappearance(before,after,{at,remote}){
  const middle=before[Math.floor((at[1]+at[3])/2)][Math.floor((at[0]+at[2])/2)];
  const values=(s,q)=>[...pixels(s,q)].map(p=>p[2]);
  return remote.length>0&&!values(after,at).includes(middle)&&
    remote.every(q=>values(before,q).every(v=>v===middle)&&!values(after,q).includes(middle));
}

export async function measure(r){
  const observations=[],poses=[],complete=[],drawings=[];
  let track,level;
  const replayed=await replay(r,(before,after,i,s)=>{
    const {inference:f,response:v,frame}=r.intents[i];
    assert.equal(f.law,'diagram');
    if(frame){
      assert.deepEqual(frame.right,[1,0]);
      assert.deepEqual(frame.out,[0,1]);
    }
    if(level!==s.level){
      track=baseline(before.frame,f.from);
      level=s.level;
    }
    const from=track(before.frame),at=i+1;
    assert.deepEqual(pose(from),pose(f.from));
    const action={level,at,phase:f.phase};
    if(after.levelsCompleted>before.levelsCompleted){
      assert(f.terminal);
      complete.push(at);
      return;
    }
    const actual=track(after.frame);
    assert.deepEqual(pose(actual),pose(v.after));
    if(f.phase==='write'){
      const {x,y}=s.point;
      const hit=before.frame[y][x]!==after.frame[y][x];
      assert.equal(hit,v.marked);
      assert.deepEqual(pose(actual),pose(from));
      observations.push({...action,hit});
      return;
    }
    const projected=eq(pose(f.expected),pose(actual));
    poses.push({...action,projected,expected:pose(f.expected),actual:pose(actual)});
    if(f.phase==='apply'){
      const learned=v.learned;
      let measured;
      if(from.a!==actual.a||from.b!==actual.b)measured='extent';
      else if(from.x!==actual.x||from.y!==actual.y)measured='location';
      else if(learned?.remote&&disappearance(before.frame,after.frame,learned))measured='release';
      assert(measured);
      assert.equal(learned.effect,measured);
      const target=measured==='release'?learned.at:measured==='location'?
        [actual.x+(actual.a-1)/2,actual.y+(actual.b-1)/2]:undefined;
      const exact=f.effect!=='contrast'&&projected&&measured===f.effect&&eq(f.at,target);
      drawings.push({...action,ref:learned.ref,from:f.prior,form:f.form,measured,target,
        remote:learned.remote,expected:f.effect,exact,conjecture:f.assumptions?.find(t=>t.at===0)?.test});
    }
  });
  assert.equal(replayed.physical,r.physical);
  assert.deepEqual(replayed.reached,complete);
  return {observations,poses,complete,drawings};
}

// Compare forecasts issued before a gesture with the observed macro
// sequence. An identical suffix is a path match, not proof of hidden state.
export function routes(r){
  const levels=[];
  for(const [i,intent]of r.intents.entries()){
    const step=r.steps[i],{inference:f,response:v}=intent;
    if(f?.law!=='diagram'||f.phase==='write')continue;
    const result=levels[step.level-1]??=[];
    result.push({at:i+1,command:f.phase==='apply'?v.learned?.effect:step.action,
      projected:f.arrives?f.steps:undefined,conditions:f.assumptions??[]});
  }
  return levels.map((items,i)=>{
    const actions=items.map(p=>p.command);
    const aligned=items.filter(({projected},j)=>projected&&eq(projected,actions.slice(j)));
    return {level:i+1,actions,forecast:items.filter(t=>t.projected).length,
      aligned:aligned.length,first:aligned[0]?.at,conditions:aligned[0]?.conditions};
  });
}

export function summarize(arm,removed){
  const r=arm.rows[0],book=new Map(),attempts=[];
  const activations={write:0,move:0,apply:0};
  let ignored=0,misses=0,unlit=0;
  for(const [i,{inference:f,response:v}]of r.intents.entries()){
    if(f?.law!=='diagram'){ignored++;continue}
    assert(!removed.includes('diagraminput'));
    assert(activations[f.phase]!==undefined);
    activations[f.phase]++;
    if(!v?.ok)misses++;
    if(f.phase==='write'&&!v?.marked)unlit++;
    if(f.phase!=='apply')continue;
    const test=f.effect==='contrast';
    if(removed.includes('diagramrecall')||removed.includes('diagramplan'))assert(test);
    if(removed.includes('diagraminverse'))assert(!f.assumptions?.some(c=>c.test==='inverse'));
    if(!test){
      const evidence=book.get(f.prior);
      assert(evidence&&evidence.at<i+1);
      assert.equal(evidence.measured,f.effect);
      assert.equal(evidence.form,f.form);
    }
    const claim={at:i+1,level:r.steps[i].level,expected:f.effect,from:f.prior,form:f.form,
      ref:v?.learned?.ref,measured:v?.learned?.effect,cleared:v?.cleared,
      kind:v?.right,pose:test?undefined:!!v?.ok,
      conjecture:f.assumptions?.find(q=>q.at===0)?.test};
    if(claim.ref!=null)book.set(claim.ref,claim);
    attempts.push(claim);
  }
  const judged=attempts.filter(t=>t.expected!=='contrast');
  return {removed,won:r.won,actions:r.steps.length,physical:r.physical,cpuUs:r.cpuUs,ignored,activations,
    misses,unlit,attempts,uses:judged.length,recognized:judged.filter(t=>t.kind).length,
    exact:judged.filter(t=>t.pose).length};
}

export function compare({arms}){
  const {manifest,rows:[control]}=arms[0];
  const variants=[[],['diagramrecall'],['diagramplan'],['diagraminverse'],['diagramanchor'],
    ['diagramobstruction'],['diagramrecall','diagramplan'],['diagraminput']];
  assert.equal(arms.length,variants.length);
  const results=arms.map((arm,i)=>{
    const policy=arm.manifest.policy,removed=withdrawals(policy);
    assert.deepEqual(removed,variants[i]);
    assert.deepEqual(arm.manifest,{...manifest,policy});
    verifyReplay(arm,[[control.code]],'native');
    for(const k of ['code','seed','levels','opening','memoryDigest'])assert.equal(arm.rows[0][k],control[k]);
    return summarize(arm,removed);
  });
  const [both,plan,recall,,,,neither]=results;
  const interaction=key=>both[key]-plan[key]-recall[key]+neither[key];
  return {manifest,source:digest(arms),code:control.code,results,
    levels:interaction('won'),gestures:interaction('actions'),paths:routes(control),
    commands:sum(results,t=>t.actions),cpuUs:sum(results,t=>t.cpuUs)};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check','--replay'].includes(mode));
  const bundle=read(evidence+'U182g-results.json.gz');
  const target=evidence+'U182g-inscriptions.json';
  const stats=compare(bundle);
  const measurements=mode==='--check'?read(target).measurements:await measure(bundle.arms[0].rows[0]);
  const {observations,drawings,poses,complete}=measurements;
  const verified=poses.filter(t=>t.expected);
  const winner=stats.results[0];
  assert.equal(winner.ignored,0);
  assert.equal(complete.length,winner.won);
  assert.equal(observations.length+poses.length+complete.length,winner.actions);
  assert.equal(drawings.length,winner.attempts.length);
  assert.equal(drawings.filter(t=>t.exact).length,winner.exact);
  assert.equal(drawings.filter(t=>t.from!=null).length,winner.uses);
  for(const [i,row]of drawings.entries())
    for(const key of ['ref','form','expected','measured','at','from','level'])assert.equal(row[key],winner.attempts[i][key]);
  const out={...stats,measurements};
  if(mode==='--write')save(target,out);
  else assert.equal(digest(out),digest(read(target)));
  for(const q of stats.results)console.log(q.removed.join('+')||'all',q.won,q.actions,q.uses,q.recognized,q.exact);
  console.log('interaction',stats.levels,stats.gestures,'commands',stats.commands,'cpuUs',stats.cpuUs,
    'positions',verified.filter(t=>t.projected).length,verified.length);
}
