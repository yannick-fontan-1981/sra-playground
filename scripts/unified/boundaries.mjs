// Does a failed outcome disprove the simulation or just the parser?
import assert from 'node:assert/strict';
import { compare, casesFor } from './contrasts.mjs';
import { inspect } from './panel.mjs';
import { replay } from './replay.mjs';
import { evidence, read, save } from './harness.mjs';
import { places,readEdges } from '../../src/gsa/semantic-relations.mjs';

const label='U58d-controls',prefix=evidence+label;
const views=['native','combined'];
const arms=['filtered-generated','filtered-compartments','filtered-edged','filtered-stableframe'];
function trace(r){
  const tests=r.semantics.filter(q=>q.type==='contact');
  return {tests:tests.length,failures:tests.filter(t=>t.outcome==='refuted'),
    levels:r.summary.levelStats.map(q=>q.actions)};
}
await compare(label,views.flatMap(v=>casesFor(['GRAV'],arms,v)),arms.at(-1),
  views.map(v=>['GRAV',v,arms]),trace,{allTraces:true});

const data=read(prefix+'.json.gz');
const rows=data.map(p=>inspect(p));
const report=read(prefix+'.json');
const extra=[];
for(const [index,summary]of report.trace.entries()){
  if(!summary.failures.length)continue;
  const r=rows[index];
  const alternative=data.find(p=>p.receipt.view===r.view&&p.receipt.policy==='counted-filtered-stableframe');
  await replay(r,(_,after,i)=>{
    const trial=summary.failures.find(t=>t.ticket==='solo/'+(i+1));
    if(!trial)return;
    const a=readEdges(after.frame),b=readEdges(after.frame,true);
    const fixed=alternative.receipt;
    if(!a&&b&&places(b.pieces)===trial.prediction.pieces){
      const counterpart=fixed.semantics.find(t=>t.ticket===trial.ticket);
      assert.deepEqual(fixed.steps.slice(0,i+1),data[index].receipt.steps.slice(0,i+1));
      assert.deepEqual(counterpart.prediction,trial.prediction);
      assert.equal(counterpart.outcome,'confirmed');
      extra.push({view:r.view,policy:r.policy,step:i+1,forecast:trial.prediction,
        observed:places(b.pieces),restored:fixed.steps.length});
    }
  });
}
const file=prefix+'-repair.json';
if(process.argv[2]&&process.argv[2]!=='--replay')save(file,extra);
assert.deepEqual(read(file),extra);
console.log(extra.map(q=>[q.view,q.step,q.restored]));
