// Run from the repository root with Node 24 after prepare-python.mjs.
// Only the parent process knows the game identifier and how to transform
// the public display. No recordings or previous decisions are loaded.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { fork } from 'node:child_process';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const file=fileURLToPath(import.meta.url);
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');

async function isolated() {
  const root=new URL('../../src/',import.meta.url).href;
  const loads=new Set();
  registerHooks({load(url,ctx,next) {
    assert(url.startsWith(root+'gsa/') || url.startsWith(root+'logos-engine/'),
      'Unexpected module '+url);
    loads.add(url.slice(root.length));
    return next(url,ctx);
  }});
  const {LandingPolicy}=await import('../../src/gsa/landing-policy.mjs');
  const pilot=new LandingPolicy();
  let pending=false;
  for (;;) {
    const [input]=await once(process,'message');
    const outcome=pending?pilot.feedback(input.rows,input.credit):undefined;
    if (input.credit) pilot.boundary();
    const plan=input.done?undefined:pilot.propose(input);
    pending=!!plan;
    process.send({outcome,plan,...(!plan && {loads:[...loads]})});
    if (!plan) break;
  }
  process.disconnect();
}

async function check(code,transform='identity',budget=80) {
  assert(code && /^[A-Z0-9]+$/.test(code));
  assert(['identity','mirror','transpose','recolor','combined'].includes(transform));
  assert(Number.isSafeInteger(budget) && budget>0);
  const {dispatcher}=await import('./native.mjs');
  const seed=parseInt(createHash('sha256').update('I1/'+code).digest('hex').slice(0,8),16);
  const engine=dispatcher(seed);
  const child=fork(file,[],{
    env:{SystemRoot:process.env.SystemRoot},
    execArgv:['--permission',...[file,'src/gsa','src/logos-engine'].map(p=>'--allow-fs-read='+resolve(p))],
  });
  try {
    const exit=once(child,'exit');
    let b=await engine.send({type:'load',code,level:1});
    assert.equal(b.levelsCompleted,0);
    assert.equal(b.level,1);
    const opening=hash(b.frame),moves=[];
    let credit=false,left=budget;
    for (;;) {
      const mirror=['mirror','combined'].includes(transform);
      const transpose=['transpose','combined'].includes(transform);
      const recolor=['recolor','combined'].includes(transform);
      const point=(x,y)=>{
        if (transpose) [x,y]=[y,x];
        return [mirror?b.frame[0].length-1-x:x,y];
      };
      const rows=b.frame.map((row,y)=>row.map((_,x)=>{
        const [u,v]=point(x,y),ink=b.frame[v][u];
        return recolor?15-ink:ink;
      }));
      const reply=once(child,'message');
      child.send({rows,o:{available_action_refs:b.availableActionIds.map(i=>'ACTION'+i)},
        left,credit,done:b.state!=='NOT_FINISHED'||left<=0});
      const response=await Promise.race([reply,exit]);
      const {outcome,plan,loads}=response[0]??{};
      if (moves.length) moves.at(-1).outcome=outcome;
      if (!plan) {
        assert(loads?.length);
        assert.equal((await exit)[0],0);
        const levels=Array.from({length:b.levelCount},(_,i)=>{
          const steps=moves.filter(m=>m.level===i+1);
          return {level:i+1,actions:steps.length,initialCost:steps[0]?.plan.cost,
            exact:steps.length>0 && hash(steps[0].plan.trace.path)===hash(steps.map(m=>m.plan.click))};
        });
        console.log(JSON.stringify({code,seed,transform,budget,opening,loads,levels,
          state:b.state,credits:b.levelsCompleted,final:hash(b.frame),moves}));
        assert.equal(b.state,'WIN');
        assert.equal(b.levelsCompleted,b.levelCount);
        break;
      }
      assert(b.availableActionIds.includes(6) && b.state==='NOT_FINISHED' && left>0);
      const [x,y]=point(...plan.click);
      const before=b;
      b=await engine.send({type:'action',actionId:6,data:{x,y}});
      credit=b.levelsCompleted>before.levelsCompleted;
      left=credit?budget:left-1;
      moves.push({level:before.level,plan,click:[x,y],after:hash(b.frame)});
    }
  } finally {
    if (child.connected) child.kill();
    engine.close();
  }
}

if (process.send) await isolated();
else await check(process.argv[2],process.argv[3],Number(process.argv[4]??80));
