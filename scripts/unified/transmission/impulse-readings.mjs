// External audit only. Re-read visible pixels on the stable pre- and
// post-action images. No films, other games or proposals are requested.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {replay} from '../replay.mjs';
import {scan} from '../../../src/gsa/factors/scene.mjs';
import {generation} from '../../../src/gsa/knowledge/common/generation.mjs';
import {readSurface} from '../../../src/gsa/knowledge/common/receiving-sites.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';

const dir='docs/unified/evidence/U890b-';
const file=dir+'observations.json.gz';
export function source(){
  const a=read(dir+'cases.json.gz');
  const row=a.items.find(t=>t.arm==='combined'&&t.result.code==='AS66');
  assert.equal(digest(row.result),row.seal);
  assert(row.result.finished);
  return row;
}

export async function inspect(){
  const {result:r,seal}=source(),reports=[];
  let origin,level;
  const proof=await replay(r,(before,after,i,s)=>{
    if(level!==s.level){
      // Obtain the coordinate frame from the first image only.
      const sheet=scan(before.frame);
      origin=session().call(c=>readSurface(sheet,generation(c,'verification')));
      assert(origin);
      level=s.level;
    }
    const {x,y,w,scale}=origin;
    const promise=r.events[i].applied.forecasts.find(t=>t.expected?.positions).expected;
    const credit=after.levelsCompleted>before.levelsCompleted;
    assert.equal(credit,promise.completion);
    if(credit){reports.push({i,level,credit});return}
    // Use an independent support test at each predicted site. Exact
    // disagreement with every reported one-coordinate rival is required.
    function count(at,colour){
      let n=0;
      const left=x+at%w*scale,top=y+Math.floor(at/w)*scale;
      for(let a=left;a<left+scale;a++)for(let b=top;b<top+scale;b++)
        n+=Number(after.frame[b][a]===colour);
      return n;
    }
    const votes=promise.positions.map(q=>count(q.at,q.type));
    assert(votes.every(n=>n*2>scale*scale));
    const alternatives=promise.contrasts.map(t=>{
      const a=count(t.cell,t.expect),b=count(t.cell,t.instead);
      assert(a*2>scale*scale&&b*2<scale*scale);
      return {premise:t.term,expected:a,other:b};
    });
    reports.push({i,level,credit,area:scale*scale,votes,alternatives});
  });
  assert.deepEqual(proof,r.proof);
  return {seal,proof,reports};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const answers=await inspect();
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,answers)}
  assert.deepEqual(answers,read(file));
  const observed=answers.reports.filter(q=>!q.credit);
  console.log(answers.seal,answers.proof.won,observed.length,observed.flatMap(q=>q.votes).length,
    observed.flatMap(q=>q.alternatives).length);
}
