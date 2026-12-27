import {fixture,panel,commands} from './native-judge.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ReflectiveEpisode} from '../../src/gsa/reflective-episode.mjs';
import {policy} from '../../src/gsa/model-deficit.mjs';
import assert from 'node:assert/strict';

const board=(rows,i)=>({rows,left:10-i,o:{frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex'),observation_ref:'r'+i}});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const reference=JSON.parse(readFileSync('docs/meta/M08.json')).rows;
const without=name=>({...policy,repairs:policy.repairs.filter(r=>r.operator!==name)});
const arms={search:policy,noOrbit:without('orbit'),noTransport:without('transport'),noSearch:{...policy,repairs:[]}};
function run(create,settings,prior){
  const game=create(),s=new ReflectiveEpisode(settings),steps=[];
  let b=board(game.frame,0);
  for(let i=0;i<10;i++){
    const offer=s.suggest(b,commands,'ACTION1');
    if(!offer)break;
    const from=game.position(),out=game.send(Number(offer.command.at(-1))),next=board(out.frame,i+1);
    const review=s.review(b,offer.command,next,!!out.levelsCompleted);
    const after=game.position();
    if(prior&&i<prior.length){
      assert.equal(prior[i].command,offer.command);
      assert.equal(prior[i].status,review.status);
      assert.deepEqual(prior[i].after,after);
    }
    const trial=steps.some(t=>t.gap);
    steps.push({command:offer.command,status:review.status,from,after,
      ...(review.gap?{gap:review.gap,attempts:review.attempts}:{}),...(trial?{offer,review}:{})});
    b=next;
  }
  if(prior)assert(steps.length>=prior.length);
  const gap=steps.findIndex(t=>t.gap);
  const extra=gap<0?[]:steps.slice(gap+1);
  const conclusion=extra.find(t=>t.review?.centre);
  const scored=conclusion&&same(conclusion.review.centre,conclusion.after)&&same(conclusion.review.centre,steps[gap].from);
  return {steps,metrics:{actions:steps.length,extra:extra.length,gaps:+(gap>=0),
    located:+!!conclusion,wrong:+!!(conclusion&&!scored),refuted:+extra.some(t=>t.status==='refuted')}};
}
const rows=[];
for(const level of [2,3])for(const code of panel){
  const prior=reference.find(t=>t.code===code&&t.level===level).outcomes.local.steps;
  const create=await fixture(code,level-1);
  const search=run(create,policy,prior);
  const outcomes={search};
  if(search.metrics.gaps)for(const [name,p] of Object.entries(arms).slice(1))outcomes[name]=run(create,p,prior);
  rows.push({code,level,outcomes});
}
const totals={};
for(const arm of Object.keys(arms)){
  const series=rows.map(r=>(r.outcomes[arm]??r.outcomes.search).metrics);
  totals[arm]=Object.fromEntries(Object.keys(series[0]).map(k=>[k,series.reduce((n,r)=>n+r[k],0)]));
}
console.log(totals);
writeFileSync('docs/meta/M10.json',JSON.stringify({totals,rows},null,2)+'\n');
