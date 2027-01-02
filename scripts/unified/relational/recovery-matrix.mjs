import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {save,read,digest} from '../harness.mjs';
import {extend} from './pico-enrichment.mjs';
import {verify,archive} from './recovery-study.mjs';

const asset='docs/unified/evidence/U921b-matrix.json.gz';
const source='f0702a58ea53e936d6edde09934a1bbf31429fd7';
export function attach(){
  const report=read(archive);verify(report);
  assert.equal(report.seed,source);
  assert.equal(report.manifest.seal,'43cf58aa372cdbcdab3eb829a9c3845049e0da5874f5374d34e82d9f90e2dff2');
  const pack=read('docs/unified/evidence/U919b-matrix.json.gz'),items=[];
  const aggregate={};
  for(const [name,{details,contrast,input}] of Object.entries(report.trials)){
    const arms=Object.fromEntries(Object.entries(details).map(([arm,row])=>[arm,row.summary]));
    for(const [k,data] of Object.entries(arms)){
      const grouped=aggregate[k]??={};
      for(const [field,n] of Object.entries(data))if(typeof n==='number'){
        const prior=grouped[field]??0;
        grouped[field]=['width','peak'].includes(field)?Math.max(prior,n):prior+n;
      }
      for(const field of ['first','added','lost'])
        grouped[field]=(grouped[field]??0)+contrast.compare[k][field];
    }
    assert.equal(arms.free.certified,arms.free.known);
    assert.equal(arms.free.bad,0);
    assert.equal(arms.free.continued,arms.free.promisesKept);
    for(const [key,reference,effect] of [
      ['continuer','rebuild','reuse a branch after checking its premises and its available credit'],
      ['relayer','prepare','generate a second service from the remaining obligation'],
      ['cout','emission','include payment of reception and revision in the promised maximum']
    ]){
      const a=arms.free,r=arms[reference],c=contrast.compare[reference];
      const receipt={recipient:'C/'+name,source,origin:'author supplied analogy, dynamic construction',
        qualification:'generated tasks in process isolation',outsideTransport:true,
        level:c.added||c.lost?'observed contrast':c.first?'first choice':
          a.continued&&reference==='rebuild'?'cost only':'no outcome difference',
        effect,reference,input,result:a,against:r,contrast:c,joint:contrast.joint,
        interaction:contrast.interaction,independentNative:false,
        caveat:'Finite service contracts and explanations supplied. No derivation from historical records. Contrasts overlap.'};
      items.push({id:'HT/'+key,sense:'N3',receipt});
    }
  }
  const v=aggregate.free;
  assert.deepEqual([v.n,v.solved,v.known,v.bad,v.continued],[240,199,166,0,102]);
  assert.equal(v.edges,132664);
  assert.equal(aggregate.rebuild.solved,v.solved);
  assert.equal(aggregate.rebuild.first,0);
  assert.equal(aggregate.prepare.lost,1);
  return extend(pack,'U921b',items,{source,asset:archive,evidence:digest(report.trials),aggregate});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const v=attach();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,v)}
  assert.equal(digest(read(asset)),digest(v));
  console.log(digest(v),v.rows.length,v.status.N2,v.status.N3);
}
