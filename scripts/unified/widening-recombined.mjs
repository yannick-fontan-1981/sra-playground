// Reconstruct only anonymous signatures. There is no observer, level
// or evaluation of an action on this path. Each masked pair is compared
// to the entire independently generated library after generation.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {prior} from './widening-prior.mjs';
import {folds,scramble,protectedInput} from './widening-holdout.mjs';
import {recombine,budget} from '../../src/gsa/factors/separate-roles.mjs';

const modes=['joint','separated','combined'];
const columns=['issued','exact','first','guaranteedFirst','three','guaranteedThree','global','guaranteedGlobal'];
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const object=(items,fn)=>Object.fromEntries(items.map(k=>[k,fn(k)]));
export function measure(contracts){
  const tally=object(modes,()=>object(columns,()=>0));
  for(const {training,withheld} of folds(contracts)){
    const proposals=recombine(training);
    for(const mode of modes){
      const c=tally[mode];
      c.issued+=proposals.filter(t=>t.support[mode]).length;
      for(const t of withheld){
        const one=budget(proposals,t.law,mode,1,true);
        if(!one.available)continue;
        c.exact++;
        const three=budget(proposals,t.law,mode,3,true);
        const any=budget(proposals,t.law,mode,128,false);
        c.first+=one.share;c.guaranteedFirst+=Number(one.guaranteed);
        c.three+=three.share;c.guaranteedThree+=Number(three.guaranteed);
        c.global+=any.share;c.guaranteedGlobal+=Number(any.guaranteed);
      }
    }
  }
  return tally;
}
export function experiment(contracts){
  const input=protectedInput(contracts);
  const inventory=recombine(input);
  const actual=measure(input);
  const masked=measure(input.filter(t=>t.from!=='goal'&&t.to!=='goal'));
  const controls=[];
  for(let seed=1;seed<=64;seed++)controls.push(measure(scramble(input,seed)));
  const summary=object(modes,k=>object(columns,c=>{
    const xs=controls.map(t=>t[k][c]).sort((a,b)=>a-b);
    return {min:xs[0],max:xs.at(-1),median:(xs[31]+xs[32])/2,
      mean:xs.reduce((a,b)=>a+b,0)/xs.length,atLeast:xs.filter(v=>v>=actual[k][c]).length};
  }));
  return {source:digest(input),inventory,actual,masked,controls:summary,replications:controls.length,
    check:digest(controls)};
}
if(import.meta.main){
  const path='docs/unified/evidence/U251a-recombined.json.gz';
  const {contracts}=prior();
  const r=experiment(contracts);
  if(process.argv[2]==='--write')writeFileSync(path,gzipSync(JSON.stringify(r)+'\n',{level:9}));
  else assert.equal(process.argv[2],'--check');
  assert.deepEqual(r,JSON.parse(gunzipSync(readFileSync(path))));
  console.log(r.actual,r.controls.combined.first,r.controls.combined.global);
}
