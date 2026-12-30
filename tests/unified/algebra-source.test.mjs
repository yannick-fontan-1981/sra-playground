import assert from 'node:assert/strict';
import test from 'node:test';
import {algebraSource} from '../../scripts/unified/algebra-source.mjs';
test('only named executables from the nested variation directory enter the autonomous process',()=>{
  for(const name of ['pulse','core','settlement','controllability','analogy','abstraction','situations','collection','compound','conditioned','input-study']){
    assert.equal(algebraSource('gsa/factors/variations/'+name+'.mjs'),true);
  }
  for(const name of ['program.json','report.mjs','answers.mjs','../case.mjs','pulse.mjs?query','core.mjs/x']){
    assert.equal(algebraSource('gsa/factors/variations/'+name),false);
  }
  for(const name of ['gsa/transport/observed.ts','gsa/transport/world.ts','gsa/exclusive-resources.ts?fixture','game.mjs','gsa/factors/data.json','scripts/unified/harness.mjs','gsa/teacher.mjs',
    'logos-engine/v6-native-runtime.ts','sic/agent.mjs','gsa/factors/other/order.mjs','gsa/factors/Agent.mjs'])
    assert.equal(algebraSource(name),false);
  for(const name of ['gsa/verified-continuation.ts','gsa/exclusive-resources.ts','gsa/incidence-capacity.ts','gsa/factors/agent.mjs','gsa/factors/finite-relations.mjs',
    'logos-engine/v6-native-observer.ts','gsa/world-schema.mjs'])assert.equal(algebraSource(name),true);
});

test('a clean interpreter can import the whole algebra, without reading an evaluation table',async()=>{
  const {execFileSync}=await import('node:child_process');
  const script=`
    import {registerHooks} from 'node:module';
    import {algebraSource} from './scripts/unified/algebra-source.mjs';
    const names=new Set();
    registerHooks({load(url,ctx,next){
      if(url.startsWith('node:'))return next(url,ctx);
      const name=url.split('/src/').at(-1);
      if(!algebraSource(name))throw Error('Unexpected dependency '+name);
      names.add(name);
      return next(url,ctx);
    }});
    const {configuration}=await import('./src/gsa/factors/agent.mjs');
    if(!configuration('factoredlikeness').materialAnalogies)throw Error('Missing policy');
    console.log([...names].filter(t=>t.includes('/variations/')).length);
  `;
  assert(Number(execFileSync(process.execPath,['--input-type=module','-e',script],
    {encoding:'utf8',windowsHide:true}).trim())>=21);
});
