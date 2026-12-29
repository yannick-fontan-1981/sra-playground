// Reference for roles only. Public motion identifies a persistent part.
// A final directional action toward a mark still present since the opening
// gives an arrival witness, not a proof that arrival caused the credit.
// The pitch is supplied in the first study, not the chosen role or action.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {inspect,decode} from './distill-records.mjs';
import {scan,move,unit,at} from '../../src/gsa/factors/scene.mjs';
import {MotionEvents} from '../../src/gsa/factors/couplings.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems,unique} from '../../src/gsa/factors/marks.mjs';
import {annotate} from '../../src/gsa/factors/facets.mjs';
import {rankSites,drawingCues,leaders,associateSites} from '../../src/gsa/factors/site-hypotheses.mjs';

const image=t=>scan(decode(t.frame,t.w));
export function* episodes(source,trace){
  inspect(source,trace);
  let group=[];
  for(const t of trace.events){
    group.push(t);
    if(!t.credit)continue;
    yield group;group=[];
  }
  assert(!group.length);
}
export function witness(events){
  const last=events.at(-1),first=events[0];
  if(!last.credit||!move(last.d)||last.w!==first.w||last.frame.length!==first.frame.length)return;
  const opening=image(first),detector=new MotionEvents();
  let prior=opening;
  // Do not use the last command for identifying the actor.
  for(let i=0;i<events.length-1&&!detector.selected;i++){
    const event=events[i],next=image(events[i+1]);
    if(move(event.d))detector.see(prior,next,{d:event.d},i);
    prior=next;
  }
  if(!detector.selected)return;
  const {d,phase,tag}=detector.selected;
  const m=annotate(emblems(tiles(opening,d,phase)));
  const end=emblems(tiles(image(last),d,phase));
  const actor=unique(m,tag),depart=unique(end,tag);
  if(!actor||!depart||actor.flat)return;
  const point=at(depart.p,unit[last.d]),target=m.at(point);
  const finish=target&&target!==actor&&!target.flat&&target.code===end.at(point)?.code?target:undefined;
  return {m,actor,finish,opening};
}
export const tally=()=>({n:0,available:0,decided:0,correct:0,incorrect:0,tied:0,includes:0,share:0});
function trial(s,n,applies){
  s.n++;s.available+=+(n>0);s.decided+=+(n===1);s.tied+=+(n>1);
  s.includes+=+applies;s.share+=applies?1/n:0;
  s.correct+=+(applies&&n===1);s.incorrect+=+(!applies&&n===1);
}
export function observe(r,candidates,{actor,finish}){
  const a=leaders(candidates,'actor');
  trial(r.actor,a.top.length,a.top.some(t=>t.item===actor));
  if(!finish)return;
  const z=leaders(candidates,'finish'),g=associateSites(candidates);
  trial(r.finish,z.top.length,z.top.some(t=>t.item===finish));
  const alt=leaders(candidates,'finish',actor);
  trial(r.givenActor,alt.top.length,alt.top.some(t=>t.item===finish));
  const match=g.groups.some(t=>t.actor.item===actor&&t.others.some(k=>k.item===finish));
  trial(r.together,g.size,match);
}
export function audit(inputs){
  const source=read(evidence+'U141-inferences.json.gz'),sets=['actor','finish','givenActor','together'];
  const results=Object.fromEntries(['prior','masked'].map(k=>[k,Object.fromEntries(sets.map(s=>[s,tally()]))]));
  const ct={games:0,episodes:0,attempts:0,actors:0,marks:0,pairedGames:0};
  const proofs=[];
  for(const {source:row,trace}of inputs){
    const held=source.folds.filter(f=>f.test.includes(row.code));
    assert.equal(held.length,1);
    const [{donors,models,hash}]=held;
    assert(!donors.includes(row.code));assert.equal(digest(models),hash);
    const roles=models.inferences.find(t=>t.op==='relative').roles;
    let active=false,paired=false;
    for(const rows of episodes(row,trace)){
      ct.episodes++;ct.attempts+=+move(rows.at(-1).d);
      const example=witness(rows);
      if(!example)continue;
      active=true;ct.actors++;
      if(example.finish){ct.marks++;paired=true}
      observe(results.prior,rankSites(example.m,roles),example);
      observe(results.masked,rankSites(example.m,roles,{omit:drawingCues}),example);
    }
    ct.games+=+active;ct.pairedGames+=+paired;
    proofs.push([trace.proof,hash]);
  }
  assert(ct.actors>0&&ct.marks>0);
  return {scope:'Admitted development openings at the pitch of repeated public motion. A persistent mark reached by the last command is a candidate role, not an independent proof of victory.',
    input:digest(proofs),ct,omitted:[...drawingCues],results};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=audit(approved());
  const path=evidence+'U386a-sites.json';
  if(process.argv.includes('--save'))save(path,r);else assert.deepEqual(r,read(path));
  console.log(JSON.stringify(r.ct));
  for(const [mode,rows]of Object.entries(r.results))for(const [k,s]of Object.entries(rows))
    console.log(mode,k,s.n,s.correct,s.incorrect,s.tied,s.includes);
}
