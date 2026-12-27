import {fixture,panel,commands} from './native-judge.mjs';
import {IdentityEpisode,localBook} from '../../src/gsa/identity-episode.mjs';
import {residual,deficit} from '../../src/gsa/model-deficit.mjs';
import {writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

export const board=(rows,revision)=>({rows,left:10-revision,o:{observation_ref:'r'+revision,
  frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex')}});
const ref=JSON.parse(readFileSync('docs/meta/M08.json')).rows;
const rows=[];
for(const {code,level,outcomes:{local}} of ref){
  assert(panel.includes(code));
  const g=(await fixture(code,level-1))(),s=new IdentityEpisode(localBook);
  let b=board(g.frame,0);
  const events=[],gaps=[];
  for(const [i,t] of local.steps.entries()){
    const offer=s.suggest(b,commands,'ACTION1');
    assert.equal(offer.command,t.command);
    const ret=g.send(+offer.command.at(-1)),next=board(ret.frame,i+1);
    const review=s.review(b,offer.command,next,!!ret.levelsCompleted);
    assert.equal(review.status,t.status);
    const e=residual(b.rows,next.rows,t.command);
    const gap=deficit(review,e);
    if(gap)gaps.push({...gap,forecast:offer.prediction,anchor:s.plan.anchor});
    events.push({command:t.command,n:e.changes.length});
    b=next;
  }
  rows.push({code,level,events,gaps});
}
console.log(rows.length,rows.filter(r=>r.gaps.length).map(r=>[r.code,r.level,r.gaps[0].facts]));
writeFileSync('docs/meta/M09.json',JSON.stringify(rows,null,2)+'\n');
