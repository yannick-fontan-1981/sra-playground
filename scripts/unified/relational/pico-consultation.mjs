import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {save,read,digest} from '../harness.mjs';
import {extend} from './pico-enrichment.mjs';
import {verify,archive} from './reservation-study.mjs';

const asset='docs/unified/evidence/U919b-matrix.json.gz';
const source='11b673815a1f71eba0d53111359212437fd6fd1c';
export function attach(){
  const report=read(archive);verify(report);
  assert.equal(report.seed,source);
  assert.equal(report.manifest.seal,'97e98eee2ad9b5b78cc76ee7215a58c401751e6e6d0dc89b3f636659170ff54e');
  const pack=read('docs/unified/evidence/U918b-matrix.json.gz'),items=[];
  for(const name of ['schedule','inference','obscured','reuse']){
    const {details,contrast,input}=report.trials[name];
    const result=Object.fromEntries(Object.entries(details).map(([arm,row])=>[arm,row.summary]));
    const a=result.free,t=result.silent;
    assert.equal(a.finished,a.eligible);
    assert(a.finished>t.finished);
    assert.equal(contrast.comparisons.silent.lost,0);
    assert.equal(result.joint.finished,a.finished);
    assert(result.joint.edges<a.edges);
    const receipt={recipient:'C/'+name,source,origin:'provided HT kernel, generated residual and first call',
      qualification:'isolated generated instances',outsideTransport:true,level:'changed consultation',
      effect:name==='schedule'?'complete eligible services':'compute all the separating tests or prove none',
      reference:'silent',input,result,contrast,independentNative:false,
      caveat:'Given incidence, duties and rights. Simultaneous matching reaches the same results with fewer debits.'};
    items.push({id:'HT/eviter',sense:name==='schedule'?'N2':'N3',receipt});
  }
  return extend(pack,'U919b',items,{source,asset:archive,evidence:digest(report.trials)});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const v=attach();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,v)}
  assert.equal(digest(read(asset)),digest(v));
  console.log(digest(v),v.rows.length,v.status.N2,v.status.N3);
}
