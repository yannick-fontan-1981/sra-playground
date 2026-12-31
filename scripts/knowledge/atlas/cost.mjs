import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {compileAtlas,inventory} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {episode} from '../../../src/gsa/knowledge/atlas/episode.mjs';
import {insert} from '../../../src/gsa/knowledge/atlas/readers.mjs';
import {evaluateCases} from '../../../src/gsa/knowledge/atlas/scenarios.mjs';
import {inquire} from '../../../src/gsa/knowledge/atlas/inquiry.mjs';
import {fixture,directValues,directPlan} from './conditional.mjs';

const goals=['team.retention','inquiry.opportunity','team.arrivals'];
const bytes=data=>Buffer.byteLength(JSON.stringify(data));
const round=x=>Math.round(x*1e5)/1e5;
function sample(fn,n,warm) {
  let result;
  const times=[];
  for(let i=-warm;i<n;i++) {
    const t=performance.now();
    result=fn(i);
    const elapsed=performance.now()-t;
    if (i>=0) times.push(elapsed);
  }
  times.sort((a,b)=>a-b);
  const at=p=>round(times[Math.ceil(n*p)-1]);
  return {ms:{median:at(.5),p95:at(.95),max:at(1)},result};
}

export function surroundings(count) {
  // Every entry is an occupied centre. Only one bar is under review.
  // Other occupants participate in the contact test but have no private goal.
  const other=Array.from({length:count},(_,i)=>[10+(i%50),10+Math.floor(i/50)]);
  return {
    'team.origins':[[0,0],[0,1]],'team.heading':[1,0],'team.strides':[1,1],
    'team.holders':[...other,[1,1]],'team.targets':[[1,0],[0,1]],'team.open':[1,1],
    'team.dependencies':[[1]],'model.shared':true,'model.stops':true,'inquiry.affordable':false
  };
}

export function calculateDirect(f) {
  // Same positive model assumptions, contact, ordered goals and passive rights.
  assert(f['model.shared']&&f['model.stops']);
  const p=f['team.origins'],s=f['team.strides'],h=f['team.heading'];
  const targets=f['team.targets'],open=f['team.open'];
  const match=(r,q)=>r[0]===q[0]&&r[1]===q[1];
  const free=p.map(([x,y],i)=>[x+s[i]*h[0],y+s[i]*h[1]]);
  const stopped=free.map((v,i)=>f['team.holders'].some(w=>match(v,w))?p[i]:v);
  const arrivals=targets.map((q,i)=>Number(match(q,stopped[i])));
  const gains=targets.map((q,i)=>arrivals[i]-Number(match(q,free[i])));
  const roles=f['team.dependencies'].map(ids=>{
    let good=false,bad=false;
    for(const i of ids) if(open[i]) {
      if(gains[i]>0) good=true;
      if(gains[i]<0) bad=true;
    }
    return good?(bad?2:1):bad?-1:0;
  });
  return [roles,Number(stopped.some((v,i)=>!match(v,free[i]))),arrivals];
}

function populated(book,facts) {
  const e=episode(book,{fixed:true});
  insert(e,facts);
  return e;
}

function scale(book,size,n,warm) {
  const facts=surroundings(size);
  const prep=sample(()=>populated(book,facts),n,warm),frame=prep.result;
  const indexed=sample(()=>frame.ask(goals),n,warm);
  const scanned=sample(()=>frame.ask(goals,{strategy:'scan'}),n,warm);
  const whole=sample(()=>populated(book,facts).predict(goals),n,warm);
  const direct=sample(()=>calculateDirect(facts),n,warm);
  const a=indexed.result,b=scanned.result;
  assert.deepEqual(a.answers,b.answers);
  assert.deepEqual(a.proof,b.proof);
  assert.deepEqual(a.answers.map(x=>x.value),direct.result);
  assert.deepEqual(direct.result,[[1],1,[1,1]]);
  assert.deepEqual(whole.result.answers,a.answers);
  return {irrelevant:size,occupied:facts['team.holders'].length,
    factsBytes:bytes(facts),proofBytes:bytes(a.proof),bookSize:book.size,terms:book.termCount,
    cost:a.cost,scanned:b.cost.considered,
    ms:{prepare:prep.ms,index:indexed.ms,scan:scanned.ms,forecast:whole.ms,direct:direct.ms}};
}

function inquiryCost(book,optical,n,warm) {
  const {cases,panels}=fixture(optical);
  // Rotate the display order. The full permutation sweep lives in conditional.mjs.
  const rows=panels[0].map((_,k)=>panels.map(r=>r.slice(k).concat(r.slice(0,k))));
  const modes={};
  for (const name of ['inverse','shortcut','direct','ranked']) {
    const call=i=>{
      const questions=rows[((i%rows.length)+rows.length)%rows.length];
      if (name==='inverse') {
        const v=evaluateCases(book,goals[0],cases);
        assert.equal(v.status,'found');
        return inquire(book,questions,v.results.map(r=>r.answer.value[0]),{limit:32-v.cost.branches});
      }
      const v=directValues(cases);
      assert.equal(v.status,'found');
      return directPlan(questions,v.labels,{limit:32-v.branches,rank:name==='ranked',shortcut:name==='shortcut'});
    };
    const {ms}=sample(call,n,warm);
    modes[name]=ms;
  }
  return {scenarios:cases.length,probes:panels[0].length,ms:modes};
}

export function measure(n=240,warm=36) {
  if(!Number.isInteger(n)||n<1||!Number.isInteger(warm)||warm<0) throw Error('Invalid repetition count');
  global.gc?.();
  const prior=process.memoryUsage().heapUsed,t=performance.now();
  const book=compileAtlas();
  const compileMs=round(performance.now()-t);
  global.gc?.();
  const heapDelta=process.memoryUsage().heapUsed-prior;
  const compile={compileMs,rules:book.size,terms:book.termCount,keys:book.sizes,
    manifestBytes:bytes(inventory),...(global.gc&&{retainedHeapEstimate:heapDelta})};
  const sizes=[0,10,100,1000].map(size=>scale(book,size,n,warm));
  const questions=[false,true].map(optical=>inquiryCost(book,optical,n,warm));
  return {runtime:process.version,platform:process.platform,n,warm,compile,sizes,questions,
    processPeakKiB:process.resourceUsage().maxRSS};
}
if(process.argv[1]===fileURLToPath(import.meta.url)) console.log(JSON.stringify(measure(),null,2));
