// A separate, explicitly longer diagnostic horizon. It never changes
// the native panel or its validators and is not a source of decisions.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { game, evidence, digest, read, save, baseline } from './harness.mjs';
import { environment, inputs } from './panel.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { dispatcher } from '../hid/native.mjs';

export const allowance=code=>game.get(code).budgets.map(v=>v+Math.floor(v/4));
const expose=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});

export async function trial(code,policy){
  const version=inputs();
  environment();
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED='counted-'+policy;
  const {run}=await import('../hid/transfer-run.mjs');
  const {levels,group,fold}=game.get(code);
  const runData=await run({code,levels,group},fold,allowance(code),'native',[]);
  assert.deepEqual(version,inputs());
  return {...version,policy,runData};
}

export async function examine({policy,runData:r}){
  const {code,steps,summary:s}=r;
  const gameStart=baseline.find(x=>x.code===code);
  assert.equal(r.seed,gameStart.seed);
  assert.equal(r.opening,gameStart.opening);
  assert.equal(s.mode,'gsa-only');
  assert.equal(s.authority,0);
  assert.equal(s.code,'anonymous');
  assert.equal(s.parallelWorkers,1);
  assert.equal(steps.length,s.actions);
  assert.equal(r.unified.decisions.length,steps.length);
  assert.deepEqual(r.budgets,allowance(code));
  const raw=dispatcher(r.seed);
  let actions=0;
  const use=[],arrivals=[],plans=[];
  try{
    let b=await raw.send({type:'load',code,level:1});
    assert.equal(digest(expose(b)),r.opening);
    for(const [i,t]of steps.entries()){
      const d=r.unified.decisions[i];
      const inference=d.exchange.inference;
      if(inference?.method==='prepare-contacts'&&inference.from===d.exchange.source){
        plans.push({first:i+1,...inference});
      }
      assert.equal(d.ticket,'solo/'+(i+1));
      assert.equal(b.level,t.level);
      assert.equal(b.state,'NOT_FINISHED');
      assert(b.availableActionIds.includes(t.action));
      const j=b.level-1;
      assert(++actions<=r.budgets[j]);
      const next=await raw.send({type:'action',actionId:t.action,...(t.point?{data:t.point}:{})});
      assert.equal(digest(expose(next)),t.after);
      assert.equal(digest(b.frame)!==digest(next.frame),t.changed);
      const inc=next.levelsCompleted-b.levelsCompleted;
      assert(inc===0||inc===1);
      assert.equal(d.receipt.credit,!!inc);
      use[j]=actions;
      if(inc) {arrivals.push(i+1);actions=0}
      b=next;
    }
    assert.equal(b.state,r.state);
    assert.equal(b.levelsCompleted,s.levels);
    assert.equal(s.levels,arrivals.length);
    assert.deepEqual(use,s.levelStats.map(x=>x.actions));
    const excess=use.reduce((total,n,i)=>total+Math.max(0,n-game.get(code).budgets[i]),0);
    const k=new Knowledge(r.unified.knowledge.journal);
    const pins=[];
    for(const p of k.beliefs.proofs.values()){
      if(p.source.kind!=='contact-tool')continue;
      const idx=r.unified.decisions.findIndex(d=>d.receipt.after===p.source.ref);
      assert(idx>=0);
      const e=r.unified.decisions[idx].exchange;
      assert.equal(p.source.source,e.source);
      const plan=plans.find(x=>x.from===e.inference.from);
      assert(plan&&plan.first<=idx+1);
      pins.push({step:idx+1,plan:plan.first,claim:p.claim,ref:p.source.ref});
    }
    for(const plan of plans){
      const expected=plan.tests.find(x=>x.verified&&x.change?.p===plan.assumption?.p);
      assert(expected?.cost>0);
      plan.reached=arrivals.includes(plan.first+expected.cost-1);
    }
    return {policy,code,won:s.levels,use,total:steps.length,excess,hash:digest(steps),plans,pins,arrivals,
      cpuMs:(r.unified.cpu.user+r.unified.cpu.system)/1000,ms:r.ended-r.started};
  }finally{raw.close()}
}

const modes=['diagnostic','nofaces','noprepare','repaired'];
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [folder,mode]=process.argv.slice(2);
  const code='HDL3';
  const id=evidence+'U45-extended';
  if(mode){
    assert(modes.includes(mode));
    const packet=await trial(code,mode);
    save(folder+'/'+mode+'.json.gz',packet);
    console.log(mode,packet.runData.summary.levels,packet.runData.steps.length);
  }else{
    const packets=folder?modes.map(x=>read(folder+'/'+x+'.json.gz')):read(id+'.json.gz');
    const rows=[];
    for(const [i,p]of packets.entries()){
      assert.equal(p.policy,modes[i]);
      assert.equal(p.runData.code,code);
      assert.equal(p.fingerprint,packets[0].fingerprint);
      assert.equal(p.source,packets[0].source);
      rows.push(await examine(p));
    }
    const contrast=f=>f(rows[3])-f(rows[2])-f(rows[1])+f(rows[0]);
    const report={source:packets[0].source,fingerprint:packets[0].fingerprint,
      standard:false,budgets:allowance(code),rows,
      interaction:{levels:contrast(r=>r.won),gestures:contrast(r=>r.total)}};
    if(folder){
      save(id+'.json.gz',packets);
      save(id+'.json',report);
    }else assert.deepEqual(report,read(id+'.json'));
    console.table(rows.map(({policy,won,total,excess,plans})=>({policy,won,total,excess,plans:plans.length})));
    console.log(report.interaction);
  }
}
