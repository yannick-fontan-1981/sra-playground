// Historical coexistence. No ID, previous command, preference or private
// geometry enters a learner. The recorder can only copy outgoing receipts.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,game,sum,check} from './harness.mjs';
import {settings} from './access-baseline.mjs';
import {policies,distribution} from './project-occasions.mjs';
import {play} from './continuous-play.mjs';
import {replay} from './replay.mjs';
import {openCode} from './discovery-roster.mjs';
import {runAdmissions} from './open-batches.mjs';
import {PublicLearner,agrees} from '../../src/gsa/factors/public-learner.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {createCoexistence,arms} from '../../src/gsa/knowledge/atlas/coexistence.mjs';

export const adaptive=Object.freeze({...settings,composeAccess:true,exportAccess:true,functional:true,
  recoverFunctions:true,publishInquiry:true,groundInquiry:true,...policies.relayStores,
  observedActions:true,invertOcclusion:true,scopeEffect:true,allocateControls:true,
  sharePlaces:true,reviseControls:true});
const catalogue=compileAtlas();
assert.equal(catalogue.size,900);
const forms=new Set(catalogue.rules.map(t=>t.id));
const present=t=>Array.isArray(t)?t.filter(id=>forms.has(id)):[];
function cited(t,set){
  if(!t||typeof t!=='object')return;
  for(const [k,v]of Object.entries(t)){
    if(['used','terms','proofs'].includes(k))for(const id of present(v))set.add(id);
    if(['records','requests','grounds','path','trajectory','states','frame','positions'].includes(k))continue;
    if(v&&typeof v==='object')cited(v,set);
  }
}
const quant=t=>Math.round(1e3*t)/1e3;
const unique=t=>[...new Set(t)].sort();
const debit=(before,after)=>Object.fromEntries(Object.entries(before).map(([k,n])=>{
  assert(Number.isSafeInteger(after[k])&&after[k]>=0&&n>=after[k],k);return [k,n-after[k]];
}));
const measures=()=>Object.fromEntries(Object.keys(initialEffort()).map(k=>[k,0]));
const command=r=>r?.command??(r?.host?{host:r.host}:undefined);

export function recorder(arm,options={}){
  const events=[],formsInProof=new Set(),formsInChosen=new Set();
  let last,spent=measures(),timing=0;
  function intervene(when,r,x){
    const stamp=performance.now();
    try{
      if(when==='before'){
        const reasons=Object.fromEntries(Object.entries(r.details).map(([k,d])=>[k,d.reason]));
        const offered=Object.fromEntries(Object.entries(x).filter(([,v])=>v).map(([k,v])=>[k,command(v)]));
        const seen=Object.fromEntries(Object.entries(x).filter(([,v])=>v).map(([k,v])=>{
          const ids=new Set();
          cited(v.proof,ids);
          for(const id of ids)formsInProof.add(id);
          return [k,[...ids].sort()];
        }));
        last={winner:r.winner,offered,reasons,seen,start:r.start,seal:digest(x),
          before:digest(r),lookups:Object.values(r.details).flatMap(t=>t.calls??[]),
          branches:sum(Object.values(r.details),t=>t.used??0),left:r.before};
        events.push(last);
      }else if(when==='commit'){
        assert(last&&!last.actual);
        last.actual=r.actual;
        last.engaged=digest(x);
        for(const [k,c]of Object.entries(last.offered))
          if(agrees(c,last.actual))for(const id of last.seen[k])formsInChosen.add(id);
      }else if(when==='receive'){
        assert(last?.actual&&!last.review);
        last.review=digest(x);
        last.status=Object.fromEntries(Object.entries(x).map(([k,v])=>
          [k,v?.status??v?.lack??v?.law??(v?.measured?'measured':v?.idle?'idle':undefined)]));
        last.left=r.end;
        last.credit=Object.values(x).some(t=>t?.credit===true);
        last.branches=r.paid;
        last.lookups=Object.values(r.details).flatMap(t=>t.calls??[]);
      }
    }finally{timing+=performance.now()-stamp}
  }
  const candidate=createCoexistence(arm,adaptive,{...options,audit:intervene});
  const times=[];
  let elapsed;
  function timed(fn){
    const t=performance.now(),before=timing;
    try{return fn()}finally{
      elapsed+=Math.max(0,performance.now()-t-(timing-before));
      times[times.length-1]=quant(elapsed);
    }
  }
  const learner={
    consider(input){
      times.push(0);elapsed=0;
      const x=timed(()=>candidate.consider(input));
      last.input=digest([input.frame,input.menu,input.remaining]);
      return x&&{command:x.command,host:x.host,terminal:x.terminal,proof:{seal:last.seal}};
    },
    commit(t){return timed(()=>candidate.commit(t))},
    receive(t){
      const v=timed(()=>candidate.receive(t));
      last.credit=t.credit;
      last.observation=digest(t.credit?[true]:[false,t.frame,t.menu]);
      return v;
    },
    boundary(t){
      if(t?.host&&last&&!last.actual)last.host=t.host;
      candidate.boundary(t);
    }
  };
  function report(){
    const m=candidate.report(),interest=new Set(),uses=new Set(),questions=[],peak=[];
    const calls=(m.requests??[]).slice();
    const starts=initialEffort();
    let prev;
    for(const [i,e]of events.entries()){
      assert.deepEqual(e.start,!prev||prev.credit?starts:prev.left);
      assert(e.branches<=32);
      for(const [k,n]of Object.entries(debit(e.start,e.left)))spent[k]+=n;
      peak.push(e.branches);
      for(const q of e.lookups)calls.push({order:i+1,...q});
      questions.push(digest(e.lookups));
      prev=e;
    }
    for(const q of calls){
      const term=q.term??q.output;
      if(term)for(const t of catalogue.find('effect',term))interest.add(t.id);
      for(const id of present(q.used)){uses.add(id);interest.add(id)}
    }
    const data={members:m.members,precedence:m.precedence,events:events.length,
      actual:events.filter(t=>t.actual||t.host).length,won:events.filter(t=>t.credit).length,
      decisions:digest(events),questions:digest([m.requests??[],questions]),
      count:calls.length,interest:unique(interest),used:unique(uses),inProof:unique(formsInProof),
      alignedProof:unique(formsInChosen),peak:Math.max(0,...peak),spent};
    return {data,events,times,recordingMs:quant(timing),duration:distribution(times)};
  }
  return {learner,report};
}

// Reconstruct the same reader on native public replies without advising
// the player. The last silent opportunity is checked separately.
export async function playback(row,reader,mode='verify'){
  openCode(row.code);
  assert.equal(row.view,'native');
  assert(['verify','watch'].includes(mode));
  const costs=game.get(row.code).budgets,channel=new PublicLearner(reader);
  let count=0,next;
  const input=b=>({frame:b.frame,menu:b.availableActionIds,remaining:costs[b.level-1]-count});
  const proof=await replay(row,(b,a,i,s)=>{
    const c=typeof s.action==='number'?{d:s.action,...s.point&&{p:[s.point.x,s.point.y]}}:{host:s.action};
    if(b.state==='NOT_FINISHED'&&b.availableActionIds.length){
      const p=channel.consider(input(b));
      if(mode==='verify')assert.deepEqual(command(p),c);
      if(c.host)channel.restore(c.host);
      else{
        channel.commit(c);
        channel.receive({credit:a.levelsCompleted>b.levelsCompleted,frame:a.frame,menu:a.availableActionIds});
      }
    }else{
      assert(c.host);
      channel.boundary({host:c.host});
    }
    count=a.levelsCompleted>b.levelsCompleted?0:count+1;
    next=a;
  });
  if(mode==='verify'&&row.stopped==='abstention'&&next){
    assert.equal(channel.consider(input(next)),undefined);
    channel.stop();
  }
  return proof;
}

export async function examine(arm,code,options={}){
  openCode(code);
  const tracker=recorder(arm,options);
  const {decisions,terminal,ordinary,...row}=await play(code,{mode:'solo',retain:false,factory:()=>tracker.learner});
  assert.equal(row.hash,row.proof.hash);assert.equal(row.proof.count,row.steps.length);
  const out=tracker.report();
  assert.equal(out.data.won,row.won);
  assert.equal(out.data.actual,row.steps.length);
  assert.equal(out.events.length,row.steps.length+Number(row.stopped==='abstention'));
  const second=recorder(arm,options);
  if(row.steps.length){
    assert.deepEqual(await playback(row,second.learner),row.proof);
  }else{
    const repeated=await play(code,{mode:'solo',retain:false,factory:()=>second.learner});
    assert.equal(repeated.hash,row.hash);
    assert.equal(repeated.stopped,row.stopped);
  }
  assert.deepEqual(second.report().data,out.data);
  return {...check(row),...out};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,arms,examine,{adaptive,arms});
