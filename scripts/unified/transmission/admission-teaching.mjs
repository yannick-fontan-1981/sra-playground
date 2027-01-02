// Examiner only. Use projected changes and their own public checks.
// The interpretation and its policy are explicit generalizations.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './opportunity-teaching.mjs';
import {source} from './window-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U908a-admission.json.gz';
export const target='docs/unified/instruction/admission.json';

export function derive(){
  const {lessons:base,result:{input,withdrawal}}=previous();
  const {sources,result:{cases}}=read(source);
  assert.equal(digest(sources),input);
  const data=sources[0].questions.map(t=>t.inference);
  const appearances=[],chains=[];
  for(const [i,t]of cases.entries()){
    const a=data[i],p=a.imagesTest?.closest;
    if(!p?.pairs.length)continue;
    const {mirrors}=p.state;
    const served=p.pairs.flatMap(({i:at,from,to})=>{
      const actor=a.before.indexOf(from);
      if(actor===-1||a.projection[actor]!==to)return [];
      return [{at,actor,from,to}];
    });
    const tag=!served.length?'different subject':t.checked?'measured':
      t.judgment==='credit'?'terminal':'unconfirmed';
    const item={at:t.at,level:t.level,judgment:t.judgment,mirrors,tag,served};
    // Compare the sets of positions, without assuming stable enumeration
    // or a particular movement between the two readings.
    if(tag==='measured')for(const r of appearances){
      if(r.level!==item.level||r.tag!=='measured'||r.mirrors.length!==mirrors.length)continue;
      const left=r.mirrors.filter(s=>!mirrors.includes(s));
      const entered=mirrors.filter(s=>!r.mirrors.includes(s));
      if(left.length!==1||entered.length!==1)continue;
      if(r.served.some(v=>v.at===left[0])&&served.some(v=>v.at===entered[0]))
        chains.push({start:r.at,end:t.at,disappeared:left[0],appeared:entered[0]});
    }
    appearances.push(item);
  }
  assert(chains.length&&appearances.some(t=>t.tag==='unconfirmed'));
  // Two explicit, separable proposals. H does not expose the ground
  // truth of the identity or of the hypothesized asset re-use.
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['occupancy','disambiguate'],['correspondenceAccess','stage']]);
  return {lessons,result:{input,withdrawal,appearances,chains,
    hash:digest(lessons),bytes:Buffer.byteLength(JSON.stringify(lessons))}};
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
  console.log(result.hash,result.bytes,result.chains);
}
