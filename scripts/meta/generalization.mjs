import {fixture,panel,commands} from './native-judge.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ReflectiveEpisode,composed} from '../../src/gsa/reflective-episode.mjs';
import {IdentityEpisode,localBook} from '../../src/gsa/identity-episode.mjs';
import assert from 'node:assert/strict';

const board=(rows,i)=>({rows,left:10-i,o:{frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex'),observation_ref:'r'+i}});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const held=process.argv.includes('--held');
const arms={full:composed,noCompose:{...composed,compose:false},noUse:{...composed,apply:false},
  noOrbit:{...composed,repairs:composed.repairs.filter(r=>r.operator!=='orbit')},
  noTransport:{...composed,repairs:composed.repairs.filter(r=>r.operator!=='transport')}};

function run(create,prior,settings){
  const game=create(),s=settings?new ReflectiveEpisode(settings):new IdentityEpisode(localBook),steps=[];
  let b=board(game.frame,0),gap=null;
  for(let i=0;i<10;i++){
    const offer=s.suggest(b,commands,prior);
    if(!offer)break;
    const from=game.position();
    const out=game.send(Number(offer.command.at(-1)));
    const next=board(out.frame,i+1);
    const review=s.review(b,offer.command,next,!!out.levelsCompleted);
    const after=game.position();
    steps.push({command:offer.command,status:review.status,source:b.o.frame_hash,from,after,
      ...(review.diagnosis?.actor?{actor:review.diagnosis.actor.centre}:{}),
      ...(review.status==='rebound'?{actor:review.actor}:{}),
      ...(gap?{offer,review}:{}),...(review.gap?{attempts:review.attempts}:{})});
    if(review.gap)gap={...review.gap,index:i};
    b=next;
  }
  const extra=gap?steps.slice(gap.index+1):[];
  const conclusion=extra.find(t=>t.review.centre);
  const correct=conclusion&&same(conclusion.review.centre,conclusion.after)&&same(conclusion.review.centre,steps[gap.index].from);
  const use=extra.find(t=>['cross-axis','predict-marker'].includes(t.offer.stage));
  const hit=use&&same(use.offer.prediction,use.after);
  const base=steps.find(t=>t.actor);
  const baseError=base&&!same(base.actor,steps[0].from);
  return {steps,gap,metrics:{actions:steps.length,extra:extra.length,gaps:+!!gap,baseAssigned:+!!base,baseError:+!!baseError,
    emitted:+!!conclusion,wrong:+!!(conclusion&&!correct),added:+!!(correct&&!base),
    refutations:+extra.some(t=>t.status==='refuted'),lifted:+extra.some(t=>t.status==='moving-origin-supported'),
    uses:+!!use,hits:+!!hit,publicSupport:+!!(use&&['marker-hit','cross-supported'].includes(use.status)),
    falseSupport:+!!(use&&!hit&&['marker-hit','cross-supported'].includes(use.status))}};
}
const rows=[];
const reference=held?null:JSON.parse(readFileSync('docs/meta/M08.json')).rows;
for(const level of held?[4]:[2,3])for(const code of panel){
  const create=await fixture(code,level-1);
  for(const first of held?commands:['ACTION1']){
    const baseline=run(create,first),full=run(create,first,composed);
    if(reference){
      const ref=reference.find(r=>r.code===code&&r.level===level).outcomes.local;
      assert.deepEqual(baseline.steps.map(t=>t.command),ref.steps.map(t=>t.command));
    }
    const outcomes={full};
    if(full.gap)for(const [name,settings] of Object.entries(arms).slice(1))outcomes[name]=run(create,first,settings);
    for(const result of Object.values(outcomes)){
      const project=steps=>steps.map(t=>[t.source,t.command,t.status,t.after]);
      assert.deepEqual(project(result.steps.slice(0,baseline.steps.length)),project(baseline.steps));
      assert.equal(result.steps.length-baseline.steps.length,result.metrics.extra);
      assert(result.metrics.extra<=composed.budget.experiments);
    }
    rows.push({code,level,first,outcomes,baseline:baseline.metrics});
  }
}
const totals={};
for(const arm of ['baseline',...Object.keys(arms)]){
  // No deficit means identical execution for all repair policies.
  const series=rows.map(r=>arm==='baseline'?r.baseline:(r.outcomes[arm]??r.outcomes.full).metrics);
  totals[arm]=Object.fromEntries(Object.keys(series[0]).map(k=>[k,series.reduce((n,r)=>n+r[k],0)]));
}
console.table(totals);
writeFileSync(held?'docs/meta/M12.json':'docs/meta/M11.json',JSON.stringify({totals,rows},null,2)+'\n');
