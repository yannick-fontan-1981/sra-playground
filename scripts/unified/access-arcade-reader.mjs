// Public inputs only. No imports of the generator, evaluator, test arms
// or native archives. One empty controller per episode.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {detached} from './detached-model.mjs';

const sha=a=>createHash('sha256').update(JSON.stringify(a)).digest('hex');
const start=performance.now();
const {createCommon,receipt}=await detached('conditioned');
const fields=(t,keys)=>assert.deepEqual(Object.keys(t).sort(),keys.slice().sort());
const clean=a=>JSON.parse(JSON.stringify(a,(k,t)=>k==='calls'?undefined:t));
let k,options,before,ready=false,finish=true;
const ops={
  bind(pack){
    assert(!options);
    options=Object.freeze(pack);
    return sha(options);
  },
  begin(value){
    assert(options&&finish&&value===null);
    finish=false;
    ready=true;
    const start=performance.now();
    k=createCommon(options);
    const stamp=sha(k.retention());
    return {ms:performance.now()-start,stamp};
  },
  request(observation){
    assert(k&&ready&&!before&&!finish);
    fields(observation,['frame','menu','remaining']);
    const ts=performance.now();
    const choice=k.consider(observation);
    const elapsed=performance.now()-ts;
    const {proof}=k.trace();
    assert.deepEqual(choice?.command,proof.command);
    const primary=proof.requests.find(t=>t.rel==='contact');
    const reading=primary?.information,entry=reading?.priorAvailability;
    const remote=proof.forecasts.find(t=>t.parallel)?.parallel;
    const project=proof.project;
    before={
      command:choice?.command??null,lack:proof.lack??null,branches:proof.cost.branches,
      newAccess:proof.project?.access?.status??null,attempts:proof.attempts.length,
      barrier:reading?.needs==='duration-of-missing-access',
      deploy:proof.project?.access?.changes.length??0,revisions:reading?.confirmed??0,
      ...entry?.reuse&&{reuse:entry.reuse},viable:entry?.status??null,considered:entry?.considered.length??0,
      withheld:entry?.considered.filter(t=>!t.available.length).length??0,
      named:proof.eligible,possible:proof.candidates.length,choice:proof.decision.chosen??null,
      multi:new Set(proof.candidates.map(t=>sha(t.first))).size>1,
      ...remote&&{remote},...project?.positions&&{travel:{routes:project.redirects,commands:project.legs,landings:project.positions}},
      ...proof.decision.rows.some(t=>t.requires)&&project?.positions&&{uncertain:{
        bounds:proof.decision.rows.map(t=>({index:t.index,first:proof.candidates[t.index].first,
          conditions:t.requires?.[0]?.conditions??[],length:t.length})),
        reasons:proof.decision.rejected.map(t=>[t.index,t.reason]),
        chosen:project.depends??[]}},
      ...proof.attempts.some(t=>t.bypass)&&{bypass:proof.attempts.filter(t=>t.bypass).map(t=>t.bypass)},
      forecast:sha(proof.forecasts),view:sha(observation),prior:sha(clean(proof))};
    ready=false;
    if(!choice){
      const result={...before,spent:proof.cost.spent,cuts:proof.cost.cuts,ms:elapsed};
      before=null;finish=true;
      return result;
    }
    const stamp=performance.now();
    const c=k.commit({command:choice.command});
    const ms=elapsed+performance.now()-stamp;
    assert.deepEqual(c.forecasts,proof.forecasts);
    const touch=c.forecasts.find(t=>t.change==='arrival');
    return {...before,shift:touch?.shift??null,parts:touch?.parts?.length??0,ms};
  },
  response(reply){
    assert(before?.command&&!ready&&!finish);
    fields(reply,reply.credit?['credit']:['credit','frame','menu']);
    const start=performance.now();
    const r=k.receive(reply);
    const ms=performance.now()-start;
    assert.deepEqual(r.actual,before.command);
    assert.equal(sha(clean(k.trace().proof)),before.prior);
    const o=r.reads.find(t=>t.relation==='contact');
    const c=r.cost;
    assert(c.branches<=32);
    const result={measured:sha(clean(r)),movement:o?.status??null,
      ...o?.parallel&&{landing:o.parallel},...o?.at!=null&&options.access.distributed&&{reached:o.at},
      seen:o?.access??null,recovered:o?.continuity??null,stop:o?.stop??null,
      spent:c.spent,cuts:c.cuts,branches:c.branches,ms};
    before=null;
    ready=true;
    return result;
  },
  end(){
    assert(!before&&k);
    k=undefined;ready=false;finish=true;
    return {cpu:process.cpuUsage(),peak:process.resourceUsage().maxRSS};
  }
};
process.on('message',packet=>{
  try{
    fields(packet,['op','body']);
    assert(Object.hasOwn(ops,packet.op));
    process.send({data:ops[packet.op](packet.body)});
  }catch(e){process.send({error:e.stack})}
});
process.send({data:{receipt,startup:performance.now()-start,cpu:process.cpuUsage()}});
