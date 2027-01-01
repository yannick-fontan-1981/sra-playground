// Historical examiner only. A disagreement on a won opening is not a
// diagnosis of a later lost credit. Align at the first *missing* level,
// verify the two public prefixes and identify the alternative upstream.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest,check} from './harness.mjs';
import {receipt,suites} from './integrated-reference.mjs';
import {openCode} from './discovery-roster.mjs';
import {replay} from './replay.mjs';
import {adaptive,playback} from './coexistence.mjs';
import {createCoexistence} from '../../src/gsa/knowledge/atlas/coexistence.mjs';

const dir='docs/unified/evidence/',path=dir+'U830-losses.json.gz';
const same=(a,b)=>digest([a])===digest([b]);
const motion=s=>s&&[s.action,s.point?.x??null,s.point?.y??null];
const command=s=>s&&{d:s.action,...s.point&&{p:[s.point.x,s.point.y]}};
export function align(k,r){
  assert.equal(k.code,r.code);assert.equal(k.view,'native');assert.equal(k.view,r.view);
  assert.equal(k.seed,r.seed);assert.equal(k.opening,r.opening);assert(k.won<r.won);
  const level=k.won+1;
  const start=x=>x.steps.filter(s=>s.level<level).length;
  const i=start(k),j=start(r);
  const image=(x,n)=>n?x.steps[n-1].after:x.opening;
  const opening=image(k,i);assert.equal(opening,image(r,j));
  const end=r.steps.filter(s=>s.level<=level).length;
  assert(end>j);
  let common=0;
  for(;i+common<k.steps.length;common++){
    const a=k.steps[i+common],b=r.steps[j+common];
    assert.equal(a.level,level);assert.equal(b.level,level);
    if(!same(motion(a),motion(b)))break;
    assert.equal(a.after,b.after);
  }
  assert(j+common<end);
  return {level,opening,i,j,common,kSteps:k.steps.length-i,rSteps:end-j,
    at:image(k,i+common),k:command(k.steps[i+common])??null,r:command(r.steps[j+common])};
}
function records(tag,base){
  const suite=suites.find(s=>s.id===tag),source=receipt(suite);
  const bundle=read(source.filename);
  return base.gaps.map(({code})=>{
    const member=openCode(code);
    assert.equal(member.population,'A');assert.equal(member.rights,'development-native');
    const item=bundle.items.find(t=>t.arm===suite.arms[tag]&&t.origin.code===code);
    const row=item.result;check(row);
    assert.equal(row.code,code);assert.equal(digest(row),item.seal);
    assert.equal(row.hash,base.matrix[tag].list.find(t=>t.code===code).raw);
    return row;
  });
}
const selection=(o,keys)=>Object.fromEntries(keys.filter(k=>o?.[k]!=null).map(k=>[k,o[k]]));
async function replayReference(row){
  let i=-1;
  const readings=[];
  const audit=(phase,t,channels)=>{
    if(phase==='before'){
      i++;
      assert.equal(digest(t),row.events[i].before);
      const x=channels.motion?.proof;
      const project=selection(x?.project,['intent','length','assumptions','coverage','role']);
      const phases=x?.project?.phases;
      if(phases?.effect)project.pivot=phases.effect.pivot;
      if(phases?.supply)project.missing=phases.supply.question?.unmet;
      readings.push({winner:t.winner,proposed:channels.motion?.command,project,
        laws:x?.laws,gap:x?.gap,continuing:x?.continuing,ops:x?.trajectory?.ops?.slice(0,4)});
    }else if(phase==='commit')assert.equal(digest(channels),row.events[i].engaged);
    else if(phase==='receive'){
      assert.equal(digest(channels),row.events[i].review);
      const r=channels.motion;
      readings[i].return=selection(r,['status','prior','left','active','excluded','revision','observation','extent']);
    }
  };
  const model=createCoexistence('relay',adaptive,{audit});
  const proof=await playback(row,model);
  assert.equal(readings.length,row.events.length);
  return {readings,proof};
}
function selected({proof:p,before,review}){
  return {before,requests:p.requests,inputs:p.inputs,command:p.command,offers:p.candidates,
    constraint:p.project?.constraint,legCount:p.project?.legs?.length,continuation:p.project?.revalidated,
    forecasts:p.forecasts.map(t=>t.change),lack:p.lack,
    attempts:p.attempts.map(t=>selection(t,['expanded','transitions','constraints','demand','resumed','cut','investigation'])),
    left:(review?.cost??p.cost).left,answer:review?.outcome};
}
export async function inspect(base){
  const k=records('K',base),r=records('R',base),rows=[];
  for(const [n,challenge]of k.entries()){
    const source=r[n],match=align(challenge,source),old=base.gaps[n];
    const proofK=await replay(challenge);
    const {readings,proof:proofR}=await replayReference(source);
    const h=match.i+match.common,j=match.j+match.common;
    assert.equal(proofK.reached.length,match.level-1);
    assert.equal(proofR.reached[match.level-1],match.j+match.rSteps);
    const first=selected(challenge.events[h]),last=selected(challenge.events.at(-1));
    assert.deepEqual(first.command??null,match.k);
    assert.deepEqual(readings[j].proposed,match.r);
    assert.equal(readings[j].winner,'motion');
    rows.push({code:challenge.code,old:old.at,creditK:challenge.won,creditR:source.won,
      match,physical:[proofK,proofR],k:{first,last,
        offered:first.offers.some(t=>same(t.first,match.r)),
        outcomes:challenge.events.slice(match.i).map(t=>t.review?.outcome??t.proof.lack)},
      r:readings.slice(j,Math.min(j+4,match.j+match.rSteps))});
  }
  return {source:digest(base),rows};
}
export async function run(write){
  const result=await inspect(read(dir+'U828-integrated.json.gz'));
  if(write){assert(!existsSync(path));save(path,result)}
  assert.deepEqual(read(path),JSON.parse(JSON.stringify(result)));
  console.log(result.rows.map(t=>[t.code,t.match.level,t.match.common,t.k.last.lack]),digest(result));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await run(process.argv[2]==='write');