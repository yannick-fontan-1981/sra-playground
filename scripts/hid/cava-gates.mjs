// Independent native intervention. Stop before any further move and leave the
// archived pilot action and its still hidden result untouched.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { inputs, hash, digest } from './episode.mjs';
import { dispatcher } from './native.mjs';
import { diagram } from './chat.mjs';
import { openDialogue } from './dialogue.mjs';
import { checkProbe, modeRoute } from '../../src/gsa/mode-gates.mjs';

const turn=openDialogue(process.env.HID_CAPTURE,process.env.HID_JOURNAL);
const history=turn({op:'history'});
assert(history.some(e=>e.id==='CAVA/3/1' && e.type==='agree'),'Accord requis pour cette sonde');
const {before,hidGates:scene,hidCollection}=turn({op:'resume'});
assert.equal(before.id,'CAVA/3/1');
assert.equal(scene.probes.length,1);
const click=scene.probes[0].point;
const {records,meta}=await inputs();
const engine=dispatcher(meta.get('CAVA').seed);
try {
  let b=await engine.send({type:'load',code:'CAVA',level:1});
  for (const [,action,,,from,to] of records.get('CAVA').filter(([type])=>type==='effect')) {
    if (b.level===3) break;
    assert.equal(hash(b),from);
    b=await engine.send({type:'action',actionId:action.id,data:action.data});
    assert.equal(hash(b),to);
  }
  assert.equal(b.level,3);
  assert.deepEqual(b.frame,before.frame);
  const [x,y]=click;
  const after=await engine.send({type:'action',actionId:6,data:{x,y}});
  assert.equal(after.level,3);
  const result=checkProbe(scene,b.frame,after.frame,click);
  assert.deepEqual(result.checks.map(c=>c.verdict),['supported','supported']);
  const {marks,goal}=hidCollection;
  const route=(start,options)=>modeRoute(scene,start,marks,goal,options);
  const exclusions=[...new Set(scene.gates.map(g=>g.ink))].map(blocked=>({
    blocked,route:route(click,{blocked})}));
  const choices=result.sites.map(p=>({point:p,route:route(p)}));
  const frameDigest=digest(JSON.stringify(after.frame));
  console.log(JSON.stringify({click,frameDigest,result,exclusions,choices},null,0));
  if (process.argv[2]) {
    const sharp=createRequire(import.meta.url)('sharp');
    const svg=diagram({id:before.id,after}).replace('Après le geste','Clic cyan ('+x+', '+y+')');
    await sharp(Buffer.from(svg)).png().toFile(process.argv[2]);
  }
} finally {
  engine.close();
}
