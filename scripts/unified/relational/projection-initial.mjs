import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {directory,versioned,seal,digest} from './anticipation-log.mjs';
import {initial} from './anticipation-initial.mjs';
import {situationRoom,leased} from './situation-room.mjs';

export const second=directory+'U923c-projection.json.gz';
export const room=()=>situationRoom('projection-seat',['service-projection']);
export async function projections(bundle,packets,policy={},size=8){
  const session=await leased(bundle,{policy},async reader=>{
    const answers=[];
    for(let i=0;i<packets.length;i+=size){
      const part=packets.slice(i,i+size);
      const {result}=await reader.send({frames:part});
      assert.equal(result.length,part.length);
      for(const [j,r] of result.entries()){
        assert(r.charge.branches+part[j].invoice.branches<=32);
        assert(Object.values(r.charge.left).every(n=>n>=0));
        answers.push({prefix:digest(part[j].frame),packet:digest(part[j]),decision:r});
      }
    }
    return answers;
  });
  assert.equal(session.performance.state.queries,packets.length);
  return {record:{policy,manifest:bundle.manifest,answers:session.result},performance:session.performance};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const prior=versioned(initial);
  assert.equal(prior.hash,'5f4ea262d982e87f5fcb9785f880665d4d056769d400f3a658ed39c9ef3f0222');
  const frames=prior.record.answers.map(({forecast:f,prefix},i)=>{
    const frame=prior.record.frames[i];
    assert.equal(digest(frame),prefix);
    return {frame,invoice:f.charge,orders:f.choose==null?[]:[f.choose]};
  });
  const {record,performance}=await projections(await room(),frames);
  const saved=seal(second,{previous:prior.hash,...record},performance,process.argv[2]==='--write');
  assert(saved.sealedAt>prior.sealedAt);
  console.log(saved.sealedAt,saved.hash,record.manifest.seal);
  for(const {decision:d} of record.answers)
    console.log(d.why,d.value?.path,d.value?.tree.reserve,d.charge.spent,d.charge.branches);
}
