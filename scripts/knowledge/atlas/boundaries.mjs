// Deterministic robustness probes generated independently of the demonstrations.
// A found result must belong to its domain, be repeatable and leave inputs intact.
import {fileURLToPath} from 'node:url';
import {readAtlas} from './files.mjs';
import {applyForm,domains,equal} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {banks} from './distinguish.mjs';

function generator(seed){
  const random=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32*n)|0;
  const fill=(n,f)=>Array.from({length:n},f);
  const values=(n,signed=true)=>fill(n,()=>random(6)-(signed?2:0));
  const sets=n=>[...new Set(values(n))];
  function make(t,n,m){
    switch(t){
      case 'b':return random(2)===1;
      case 'n':return random(10);
      case 'r':return (random(27)-6)/4;
      case 'z':return random(14)-5;
      case 'p':return values(2);
      case 'i':return values(2).sort((x,y)=>x-y);
      case 'line':return fill(n,()=>random(3)?random(5)/4:random(10)-3);
      case 'bits':return fill(n,()=>random(2));
      case 'seq':return values(n);
      case 'set':return sets(n);
      case 'path':return fill(n,()=>values(2));
      case 'windows':return fill(n,()=>make('i'));
      case 'cells':case 'edges':return [...new Map(fill(n,()=>{
        const v=values(2,t==='cells');return [v.join(),v];
      })).values()];
      case 'arcs':return fill(n,()=>[random(5),random(5),random(12)/2-1]);
      case 'grid':case 'matrix':return fill(n||1,()=>values(m||1));
      case 'rows':return fill(n,()=>values(random(2)?m:random(5)));
      case 'sets':return fill(n,()=>sets(random(2)?m:random(5)));
      default:throw Error(t);
    }
  }
  return {random,make};
}
export function fuzz(forms,probes,amount=240,seed=31415){
  const errors=[],coverage=new Map();
  let found=0,skipped=0,trials=0;
  for(const f of forms){
    const {random,make}=generator(seed+Array.from(f.id).reduce((v,c)=>Math.imul(37,v)+c.charCodeAt(0),0));
    const base=probes.get(f.id);
    const local=new Set();
    for(let i=0;i<amount;i++){
      const n=random(10),m=random(6);
      const ex=base[random(base.length)].slice(0,-1),pivot=random(ex.length);
      const args=f.roles.map(({type:t},j)=>{
        if(i%4===0&&j!==pivot)return ex[j];
        if(i%4===1)return banks[t][random(banks[t].length)];
        if(i%4===2)return make(t,n,m);
        return make(t,random(9),random(5));
      });
      if(!args.every((x,j)=>domains[f.roles[j].type](x)))throw Error('Generator '+f.id);
      const snapshot=JSON.stringify(args);
      trials++;
      try{
        const a=applyForm(f,args);
        if(snapshot!==JSON.stringify(args))throw Error('Mutated the inputs');
        if(!equal(a,applyForm(f,args)))throw Error('Unstable result');
        if(a.status==='found')found++;else skipped++;
      }catch(err){
        if(!local.has(err.message))errors.push({id:f.id,args,error:err.message});
        local.add(err.message);
      }
    }
    coverage.set(f.id,local.size);
  }
  return {counts:{forms:forms.length,seed,trials,found,skipped,failed:trials-found-skipped},errors};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {forms,probes}=await readAtlas(process.argv[4]);
  const {counts,errors}=fuzz(forms,probes,Number(process.argv[2]||240),Number(process.argv[3]||31415));
  console.log(counts);
  for(const row of errors)console.log(JSON.stringify(row));
  if(errors.length)process.exitCode=1;
}
