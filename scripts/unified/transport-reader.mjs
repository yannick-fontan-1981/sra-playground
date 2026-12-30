// Standalone examiner. No web server or connection to a live pilot.
// Public openings and observations are replayed from the first level.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {resolve,dirname} from 'node:path';
import {read,digest,check} from './harness.mjs';
import {equivalences} from './transport-equivalence.mjs';
import {frozen,games} from './transport-transfer.mjs';
import {dispatcher} from '../hid/native.mjs';
import {begin,act} from './transport-teacher.mjs';
import {signature} from '../hid/guided.mjs';
import {createPicoBackend} from '../../src/games/pico/backend.ts';
import {readBoard} from '../../src/games/pico/read.ts';

const directory='docs/unified/transport/';
const book=file=>read(directory+file);
const pack=q=>gzipSync(JSON.stringify(q),{level:6}).toString('base64');

export function sources(){
  const {study,report,cases}=book('decisions.json.gz'),teacher=book('teacher.json.gz');
  const curriculum=book('questions.json'),model=book('contrats.json'),axes=book('widening.json.gz');
  assert.equal(teacher.hash,digest(teacher.steps));
  assert.equal(curriculum.path,teacher.hash);
  assert.equal(axes.ancestry.reviewed,report.proof);
  const levels=[],engine=createPicoBackend();
  let b=begin(engine),at=0;
  for(const c of cases){
    const {width,height,floor}=readBoard(b);
    const events=study.events.slice(at,at+c.actions);
    for(const e of events){
      const p=e.proposal;
      assert.equal(p.index,++at);
      assert.equal(p.level,c.level);
      assert.equal(p.before,signature(b));
      assert.equal(e.revision.rule,digest(curriculum.rules[p.role]));
      b=act(engine,p.action[0]);
      assert.equal(signature(b),e.observation.after);
    }
    levels.push({actions:c.actions,data:pack({width,height,floor:[...floor],events,record:c})});
  }
  assert.equal(at,teacher.steps.length);assert.equal(b.state,'WIN');
  const relations=axes.rows.map(row=>{
    const contract=model.gestures.concat(model.techniques).find(t=>'HT/'+t.key===row.origin);
    assert.equal(digest(contract),row.provenance.record);
    return {contract,origin:row.origin,axes:row.axes};
  });
  const byRule=Object.fromEntries(Object.entries(report.countsByRole).map(([key,count])=>{
    const {level,step}=study.events.find(e=>e.proposal.role===key).proposal;
    return [key,{level,step,count}];
  }));
  assert.equal(byRule.liberer.level,1);
  return {levels,report,rules:curriculum.rules,relations,byRule,firstLoss:byRule.liberer.step,hash:teacher.hash};
}
function bitmap(b){
  assert.equal(b.frame.length,64);
  return b.frame.map(t=>{
    assert.equal(t.length,64);
    return t.map(k=>{assert(Number.isInteger(k)&&k>=0&&k<16);return k.toString(16)}).join('');
  }).join('');
}
const signatureOf=({frame,level,levelsCompleted,state,availableActionIds})=>
  digest({frame,level,levelsCompleted,state,availableActionIds});
async function images(r){
  check(r);
  assert.equal(r.view,'native');
  const api=dispatcher(r.seed);
  try{
    let b=await api.send({type:'load',code:r.code,level:1});
    assert.equal(signatureOf(b),r.opening);
    const frames=[bitmap(b)],palette=b.palette;
    assert(palette.every(c=>/^#[a-f0-9]{6}$/i.test(c)));
    for(const s of r.steps){
      assert.equal(s.level,b.level);
      assert(b.availableActionIds.includes(s.action));
      b=await api.send({type:'action',actionId:s.action,...s.point&&{data:s.point}});
      assert.equal(signatureOf(b),s.after);
      if(s.film)assert.equal(digest(b.frames),s.film);
      assert.deepEqual(b.palette,palette);
      frames.push(bitmap(b));
    }
    assert.equal(b.state,'WIN');
    return {palette,frames};
  }finally{api.close()}
}
export async function destinations(){
  const {episodes,hash,examples}=book('transfer.json.gz'),data={};
  assert.equal(digest(episodes),hash);
  for(const code of games){
    const tracks=episodes.filter(t=>t.view==='native'&&t.code===code);
    const screens={},policies={};
    for(const {id,source,hash:key,steps,tickets,cost,metrics,receipt} of tracks){
      assert.equal(source,frozen);
      const episode=tracks.find(t=>t.id===id);
      check(episode);
      screens[key]??=await images(episode);
      policies[id]={key,steps,tickets,cost,metrics,receipt};
    }
    data[code]=pack({policies,screens,example:examples[code]});
  }
  return data;
}

export async function build(path){
  const template=readFileSync('scripts/unified/transport-reader.html','utf8');
  const marker='__EMBEDDED_EVIDENCE__';
  assert.equal(template.split(marker).length,2);
  const proof=equivalences();
  assert.deepEqual(proof,book('equivalences.json'));
  const payload=JSON.stringify({frozen,proof,source:sources(),targets:await destinations()}).replaceAll('<','\\u003c');
  const text=template.replace(marker,()=>payload);
  const out=resolve(path);
  assert(out.endsWith('.html')&&out!==resolve('scripts/unified/transport-reader.html'));
  mkdirSync(dirname(out),{recursive:true});
  writeFileSync(out,text);
  return {out,hash:digest(text),bytes:Buffer.byteLength(text)};
}
if(import.meta.main)console.log(await build(process.argv[2]??'dist/hid-transport/preuves.html'));
