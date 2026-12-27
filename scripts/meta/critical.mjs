import {fixture,commands} from './native-judge.mjs';
import {CriticalEpisode} from '../../src/gsa/critical-episode.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const board=(rows,film,i)=>({rows,film,left:10-i,o:{frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex'),observation_ref:'r'+i}});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const results=[];
for(const file of ['M14','M15']){
  const rows=[];
  for(const {code,level,first,full} of JSON.parse(readFileSync('docs/meta/'+file+'.json')).rows){
    const game=(await fixture(code,level-1))(),s=new CriticalEpisode();
    let b=board(game.frame,null,0);
    const steps=[];
    for(let i=0;i<10;i++){
      const offer=s.suggest(b,commands,first);
      if(!offer)break;
      const from=game.position(),ret=game.send(+offer.command.at(-1));
      const next=board(ret.frame,ret.frames,i+1);
      const review=s.review(b,offer.command,next,!!ret.levelsCompleted);
      const after=game.position();
      if(i<full.steps.length){
        const prior=full.steps[i];
        assert.deepEqual([offer.command,from,after,b.o.frame_hash],[prior.command,prior.from,prior.after,prior.source]);
        if(review.status!=='role-suspended')assert.equal(review.status,prior.status);
      }
      steps.push({command:offer.command,status:review.status,from,after,
        ...(offer.rivals||offer.stage==='verify-role'?{offer,review}:{})});
      b=next;
    }
    assert(steps.length>=full.steps.length);
    const challenged=steps.some(t=>t.status==='role-suspended');
    const revision=steps.find(t=>t.status==='role-revised');
    const correct=revision&&same(revision.review.centre,steps[0].from)&&same(revision.review.centre,revision.after);
    rows.push({code,level,first,steps,prior:full.metrics,
      final:{actions:steps.length,challenged:+challenged,revised:+!!revision,
        correct:+(challenged?!!correct:full.metrics.located&&!full.metrics.wrong),
        wrong:+(challenged?!!revision&&!correct:full.metrics.wrong),open:+(challenged?!revision:!full.metrics.located)}});
  }
  const totals=Object.fromEntries(Object.keys(rows[0].final).map(k=>[k,rows.reduce((s,r)=>s+r.final[k],0)]));
  console.log(file,totals,rows.filter(t=>t.final.challenged).map(t=>[t.code,t.first]));
  results.push({file,totals,rows});
}
writeFileSync('docs/meta/M16.json',JSON.stringify(results,null,2)+'\n');
