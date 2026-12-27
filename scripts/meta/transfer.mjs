import {fixture,panel,commands} from './native-judge.mjs';
import {IdentityEpisode,liveBook,recoveryBook,localBook} from '../../src/gsa/identity-episode.mjs';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

function board(rows,revision){
  return {rows,left:6-revision,o:{observation_ref:'r'+revision,
    frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex')}};
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const drop=ids=>({...liveBook,rules:liveBook.rules.filter(r=>!ids.includes(r.id))});
const local=process.argv.includes('--local');
const recovery=local||process.argv.includes('--recovery');
const arms=local?{whole:recoveryBook,local:localBook,
  noSupport:{...localBook,rules:localBook.rules.filter(r=>r.id!=='retain-support')}}:recovery?{live:liveBook,both:recoveryBook,arrival:{...liveBook,readers:['arrival']},
  composite:{...liveBook,readers:['composite']}}:{live:liveBook,noRebind:drop(['replace','recover-without-grid']),
  noVariation:drop(['seek-mobility']),noReturn:drop(['seek-return','test-new-frame'])};

function run(create,policy){
  const g=create(),s=new IdentityEpisode(policy),steps=[];
  let b=board(g.frame,0);
  for(let i=0;i<6;i++){
    const o=s.suggest(b,commands,'ACTION1');
    if(!o)break;
    const from=g.position(),ret=g.send(Number(o.command.at(-1)));
    const n=board(ret.frame,i+1);
    const review=s.review(b,o.command,n,!!ret.levelsCompleted);
    const after=g.position();
    steps.push({...(local&&o.stage==='reverse'?{restored:review.restored,reuseSupport:review.reuseSupport}:{}),command:o.command,stage:o.stage,from,after,status:review.status,
      forecast:o.prediction,actor:review.actor??review.diagnosis?.actor?.centre,
      blocked:review.blocked??review.diagnosis?.blocked??[],misbound:review.diagnosis?.supported.includes('misbound')});
    b=n;
  }
  const anchor=s.plan.anchor?.centre;
  // Assignments are about the opening, including after a return.
  const rebound=steps.find(t=>t.status==='rebound');
  const claimed=rebound??steps.find(t=>t.actor);
  const blocked=[...new Set(steps.flatMap(t=>t.blocked))];
  const still=steps.filter(t=>same(t.from,t.after)).map(t=>t.command);
  const prediction=steps.find(t=>t.stage==='transfer');
  return {anchor,steps,
    metrics:{...(local?{suspended:+steps.some(t=>t.status==='suspended'),localOnly:+!!(rebound&&!rebound.restored)}:{}),actions:steps.length,assigned:+!!claimed,
      wrong:+!!(claimed&&!same(claimed.actor,steps[0].from)),
      initialError:+!!(anchor&&!same(anchor,steps[0].from)),
      detected:+steps.some(t=>t.misbound),falseAlarm:+(steps.some(t=>t.misbound)&&same(anchor,steps[0].from)),
      recovered:+!!(rebound&&same(rebound.actor,rebound.after)&&same(rebound.actor,steps[0].from)),
      stops:blocked.length,falseStops:blocked.filter(c=>!still.includes(c)).length,
      transfer:+!!prediction,hit:+!!(prediction&&same(prediction.forecast,prediction.after))}};
}
const rows=[];
for(const level of recovery?[2,3]:[2])for(const code of panel){
  const create=await fixture(code,level-1);
  const outcomes=Object.fromEntries(Object.entries(arms).map(([name,p])=>[name,run(create,p)]));
  assert(Object.values(outcomes).every(t=>same(t.steps[0].from,Object.values(outcomes)[0].steps[0].from)));
  rows.push({code,level,outcomes});
}
const totals={};
for(const name of Object.keys(arms)){
  const metrics=rows.map(r=>r.outcomes[name].metrics);
  totals[name]=Object.fromEntries(Object.keys(metrics[0]).map(k=>[k,metrics.reduce((n,t)=>n+t[k],0)]));
}
console.log(totals);
writeFileSync(local?'docs/meta/M08.json':recovery?'docs/meta/M07.json':'docs/meta/M06.json',JSON.stringify({totals,rows},null,2)+'\n');
