// Examiner only. The previously frozen instructor archive is sufficient.
// No plan, coordinate, trajectory, order of operations or instance
// reaches the room. Conversion to two hypotheses is developer supplied.
import {pathToFileURL} from 'node:url';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous,asset} from './attainment-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const source=asset,output='docs/unified/evidence/U901a-windows.json.gz';
export const target='docs/unified/instruction/windows.json';

export function derive(){
  const {sources}=read(source);
  const input=digest(sources);
  assert.equal(input,'abb87c661da7f4731b3e4242da19250b8516ef7af63dba6f17d301b744d83bd7');
  const {lessons:base,result:{cases,withdrawal}}=previous(sources);
  const spec=readFileSync('src/gsa/factors/obligations.mjs','utf8').replaceAll('\r\n','\n');
  const fingerprint=createHash('sha256').update(spec).digest('hex');
  assert.equal(fingerprint,'03f137b73ae7c581095210dc7c16ef1c4afe0d7c564a912977fb2b78057d3945');
  assert(spec.includes('function cycleBarrier('));
  const plans=[],changes=[],alternatives=[],misses=[];
  const data=sources[0].questions.map(t=>t.inference);
  for(const [i,q]of data.entries()){
    if(q.via!=='alternate'||!q.plan?.setup)continue;
    const a=cases[i],{actor,setup}=q.plan;
    if(i===0||digest(q.plan)!==digest(data[i-1].plan??null))
      plans.push({at:a.at,level:a.level,plan:q.plan});
    if(a.checked===false)misses.push({at:a.at,expected:q.projection,seen:data[i+1].before});
    if(!q.imagesTest)continue;
    const {closest,joint}=q.imagesTest;
    const receipt=data[i+1]?.before;
    assert(receipt&&cases[i+1].level===a.level);
    const different=digest(closest.state??null)!==digest(joint.state??null);
    alternatives.push({at:a.at,different,confirmed:a.checked,links:closest.pairs});
    for(const link of closest.pairs)if(link.i===setup.pivot&&
      (link.from===setup.plate||link.to===setup.plate)){
      assert.equal(link.radius,setup.range);
      changes.push({at:a.at,enter:link.to===setup.plate,from:q.before[actor],
        prediction:q.projection[actor],receipt:receipt[actor],checked:a.checked});
    }
  }
  assert(plans.length>1&&misses.length&&changes.length>=3&&withdrawal.relative.lost>0);
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['sequenceOfAccess','windows'],['antecedent','geometry']]);
  return {lessons,result:{input,fingerprint,plans,changes,alternatives,misses,
    withdrawal,hash:digest(lessons),bytes:Buffer.byteLength(JSON.stringify(lessons))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {lessons,result}=derive();
  if(process.argv[2]==='--write'){
    assert(!existsSync(output)&&!existsSync(target));
    save(target,lessons);
    save(output,result);
  }
  assert.deepEqual(read(target),lessons);
  assert.deepEqual(read(output),result);
  console.log(result.hash,result.bytes,result.changes);
}
