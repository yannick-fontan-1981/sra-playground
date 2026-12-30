// Public-pixel diagnostic only. Keep the physical episode in native
// coordinates, the observer in the parent, and new receipts out of all
// admission, teacher and graduate ledgers.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {digest,game,read,save} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {environment,inputs,trainingPacket,inspect} from './panel.mjs';
import {replay} from './replay.mjs';
import {surface} from '../hid/public-variant.mjs';
import {splitView} from './split-view.mjs';
import {treatment} from './restrict.mjs';
import {forPilot} from './registry.mjs';
import {studentPolicy} from './teaching-removals.mjs';

const protocol=read('docs/unified/evidence/U593a-protocol.json');
const seedFor=c=>parseInt(createHash('sha256').update(surface('native').seedDomain+'/'+c).digest('hex').slice(0,8),16);
const fingerprints=()=>digest(['split-view','project-signs'].map(p=>
  readFileSync(new URL('./'+p+'.mjs',import.meta.url),'utf8').replaceAll('\r\n','\n')));
const choose=(name,salt,code)=>{
  assert(protocol.variants.includes(salt));
  assert(successes.includes(code)&&[...protocol.paired,...protocol.controls].includes(code));
  assert(Object.hasOwn(protocol.policies,name));
  return 'counted-factored'+protocol.policies[name];
};

async function episode(manifest,code,salt){
  environment();
  const {policy}=manifest;
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED=studentPolicy(policy);
  const {play}=await import('../hid/transfer-run.mjs');
  const {dispatcher}=await import('../hid/native.mjs');
  const {levels,group,fold,budgets}=game.get(code);
  const examples=await trainingPacket(policy,code);
  const priors=await forPilot(treatment(studentPolicy(policy)),code);
  const seed=seedFor(code),lens=splitView(salt);
  const result=await play({code,levels,group},fold,budgets,lens,examples,priors,dispatcher(seed),seed);
  if(priors)assert.equal(result.separation.digest,digest(priors));
  const receipt=JSON.parse(JSON.stringify({...manifest,...result,memoryDigest:digest(examples),donors:examples.length}));
  return {receipt,sha256:digest(receipt),pixels:lens.seen};
}

async function review(raw,manifest,salt,code){
  const {receipt:q,pixels}=raw;
  assert.equal(q.code,code);
  for(const k of Object.keys(manifest))assert.deepEqual(q[k],manifest[k]);
  const row=inspect(raw,manifest);
  assert.equal(q.seed,seedFor(code));
  assert.equal(q.memoryDigest,digest(await trainingPacket(q.policy,code)));
  const lens=splitView(salt);
  const checked=await replay(row,(before,after,i,s,frames)=>{
    if(i===0)lens.observe(before);
    lens.observe(after);
    if(frames?.length>1)for(const frame of frames)lens.observe({...after,frame});
  });
  assert.equal(row.steps.length,checked.count);
  assert.deepEqual(lens.seen,pixels);
  const openings=[];
  for(const [level,map]of lens.levels){
    const pixel=pixels.find(t=>t[0]===level);
    openings.push({level,labels:map.size,before:pixel[1],displayed:pixel[2]});
  }
  const factored=q.unified.knowledge.factored;
  const choices=[];
  for(const [i,t]of q.unified.decisions.entries()){
    const a=t.modeling?.question?.access?.assignment;
    if(!a)continue;
    const r=row.steps[i];
    assert.equal(a.proposal,'6@'+[r.point.x,r.point.y]);
    assert(a.cost<=a.remaining);
    choices.push({i,level:r.level,...a});
  }
  assert.equal(choices.length,factored.meaningAssignment?.active??0);
  return {code,salt,policy:q.policy,seed:q.seed,memory:q.memoryDigest,budgets:q.budgets,openings,
    before:row.opening,projected:openings[0].displayed,seen:digest(pixels),samples:pixels.length,
    changed:pixels.filter(t=>t[1]!==t[2]).length,physical:checked.physical,reached:checked.reached,
    won:row.won,levels:row.levels,finished:row.finished,paid:checked.count,undo:row.steps.filter(t=>t.action==='undo').length,
    reset:row.steps.filter(t=>t.action==='reset').length,trace:row.hash,cpuUs:row.cpuUs,peakKiB:row.peakKiB,
    roles:factored.meaningAssignment,readings:factored.distantSigns,choices};
}

export async function project(folder,name,salt,code){
  const policy=choose(name,salt,code);
  const manifest={...inputs(),view:'native',policy,examiner:fingerprints(),presentation:'split-squares',salt};
  const location=join(folder,salt,name,code+'.json.gz');
  const raw=existsSync(location)?read(location):await episode(manifest,code,salt);
  const summary=await review(raw,manifest,salt,code);
  assert.equal(manifest.fingerprint,inputs().fingerprint);
  assert.equal(manifest.examiner,fingerprints());
  if(!existsSync(location))save(location,raw);
  const proof={manifest,summary,receipt:raw.sha256};
  save(join(folder,salt,name,code+'-verified.json.gz'),proof);
  return proof;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [folder,arm,salt,list]=process.argv.slice(2);
  for(const code of list.split(',')){
    const {summary:s}=await project(folder,arm,salt,code);
    console.log(code,salt,arm,s.won,s.paid,s.undo,s.reset,s.choices.length,s.changed,s.samples);
  }
}
