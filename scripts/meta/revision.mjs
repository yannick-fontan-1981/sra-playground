import {fixture,commands,panel} from './native-judge.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {extended,composed} from '../../src/gsa/reflective-episode.mjs';
import {TemporalEpisode} from '../../src/gsa/temporal-episode.mjs';
import assert from 'node:assert/strict';
import {IdentityEpisode,localBook} from '../../src/gsa/identity-episode.mjs';
const held=process.argv.includes('--held');
const reference=held?panel.flatMap(code=>commands.map(first=>({code,level:5,first}))):JSON.parse(readFileSync('docs/meta/M12.json')).rows;
const board=(rows,film,i)=>({rows,film,left:10-i,o:{frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex'),observation_ref:'r'+i}});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

function run(create,first,settings,film){
  const game=create(),s=settings?new TemporalEpisode(settings):new IdentityEpisode(localBook),steps=[];
  let b=board(game.frame,null,0);
  for(let i=0;i<10;i++){
    const offer=s.suggest(b,commands,first);
    if(!offer)break;
    const from=game.position(),out=game.send(+offer.command.at(-1)),next=board(out.frame,film?out.frames:undefined,i+1);
    const review=s.review(b,offer.command,next,!!out.levelsCompleted);
    steps.push({command:offer.command,status:review.status,from,after:game.position(),source:b.o.frame_hash,
      ...(review.diagnosis?.actor?{actor:review.diagnosis.actor.centre}:{}),
      ...(review.status==='rebound'?{actor:review.actor}:{}),
      ...(review.centre?{centre:review.centre}:{}),
      ...(review.status==='surface-supported'?{origin:review.origin}:{}),
      ...(offer.prediction?{prediction:offer.prediction}:{}),
      ...(review.gap||review.timeGap||s.extra||offer.stage==='time-contrast'?{offer,review}:{})});
    b=next;
  }
  const uses=steps.filter(t=>['surface-probe','predict-marker','cross-axis'].includes(t.offer?.stage));
  const claims=steps.filter(t=>t.actor||t.centre);
  const valid=claims.every(t=>t.actor?same(t.actor,steps[0].from):
    same(t.centre,t.after)&&same(t.origin??t.centre,steps[0].from));
  return {steps,metrics:{actions:steps.length,located:+!!claims.length,wrong:+!valid,
    pulses:steps.filter(t=>t.status==='pulse-supported').length,
    uses:uses.length,hits:uses.filter(t=>same(t.prediction,t.after)).length,
    falseSupport:uses.filter(t=>!same(t.prediction,t.after)&&['surface-supported','marker-hit','cross-supported'].includes(t.status)).length}};
}
const rows=[];
for(const {code,level,first,outcomes} of reference){
  const create=await fixture(code,level-1);
  const full=run(create,first,extended,true);
  const key=t=>[t.command,t.source,t.status,t.after];
  const previous=held?run(create,first,composed,false):null;
  const prior=(previous??outcomes.full).steps.map(key);
  const changed=!same(full.steps.map(key),prior);
  const controls={};
  if(held){
    controls.baseline=run(create,first,null,false);
    controls.previous=previous;
    // The first intervention is common even when later commands diverge.
    assert.deepEqual(key(full.steps[0]).slice(0,2),key(controls.baseline.steps[0]).slice(0,2));
    assert.deepEqual(full.steps[0].from,controls.baseline.steps[0].from);
  }
  if(changed){
    controls.previous??=run(create,first,composed,false);
    assert.deepEqual(controls.previous.steps.map(key),prior);
    controls.noFilm=run(create,first,extended,false);
    controls.noPartition=run(create,first,{...extended,revisePartition:false},true);
    controls.noScale=run(create,first,{...extended,repairs:composed.repairs},true);
    console.log(code,first,full.steps.map(t=>t.status).join(' '));
  }
  rows.push({code,level,first,full,controls});
}
const totals={};
for(const name of [...(held?['baseline']:[]),'full','previous','noFilm','noPartition','noScale']){
  const ms=rows.map(r=>(r.controls[name]??r.full).metrics);
  totals[name]=Object.fromEntries(Object.keys(ms[0]).map(k=>[k,ms.reduce((n,t)=>n+t[k],0)]));
}
console.log(totals);
writeFileSync(held?'docs/meta/M15.json':'docs/meta/M14.json',JSON.stringify({totals,rows},null,2)+'\n');
