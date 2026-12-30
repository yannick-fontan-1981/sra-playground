// Development-only check. Look for operators obtainable from a larger
// signature by freezing one parameter. Only compare shared admissible cases.
import {fileURLToPath} from 'node:url';
import {readAtlas} from './files.mjs';
import {applyForm,domains,equal} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {banks,units,shape,permutations} from './distinguish.mjs';

const key=(args,result)=>args.slice().sort().join(',')+'->'+shape[result.type];
const defined=(f,args)=>{
  try{
    const r=applyForm(f,args);
    if(r.status==='found')return r.value;
  }catch{}
};
function discriminate(f,g,p,skip,x,examples,used){
  // A specialization would have to cover the *whole* source operation.
  // One missing case rules out replacement, even if the outputs coincide
  // on a narrow common fragment. Record missing and different separately.
  const test=args=>{
    const inputs=p.map(i=>args[i]);
    inputs.splice(skip,0,x);
    const source=defined(g,args);
    if(source===undefined)return;
    if(!inputs.every((v,i)=>domains[f.roles[i].type](v)))
      return {reason:'type',args,source};
    const result=defined(f,inputs);
    if(result===undefined)return {reason:'domain',args,source};
    if(!equal(result,source))return {reason:'prediction',args,source,result};
  };
  let gap;
  function trial(row){
    const t=test(row);
    if(t?.reason==='prediction')return t;
    if(t&&!gap)gap=t;
  }
  for(const row of [...examples.get(g.id).map(x=>x.slice(0,-1)),...used.map(x=>x.args)]){
    const t=trial(row);if(t)return t;
  }
  let seed=104729;
  for(let i=0;i<800;i++){
    const row=g.roles.map(({type})=>{
      const values=banks[type],k=seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return values[Math.floor(k/2**32*values.length)];
    });
    const t=trial(row);if(t)return t;
  }
  return gap;
}
function exercise(f,probes){
  let seed=434539;
  const seen=new Set(),rows=[];
  function insert(args){
    const key=JSON.stringify(args);
    if(seen.has(key))return;
    seen.add(key);
    const value=defined(f,args);
    if(value!==undefined)rows.push({args,value});
  }
  for(const ex of probes.get(f.id)){
    const args=ex.slice(0,-1);
    insert(args);
    for(const [i,{type}] of f.roles.entries()){
      for(const sample of banks[type].slice(0,14)){
        const b=args.slice();b[i]=sample;
        insert(b);
      }
    }
  }
  for(let i=0;i<400&&rows.length<110;i++)insert(f.roles.map(({type})=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return banks[type][Math.floor(seed/2**32*banks[type].length)];
  }));
  return rows;
}

export function transverse(forms,probes){
  const groups=new Map(),exercises=new Map(),candidates=[];
  for(const f of forms){
    const k=key(units(f.roles),f.effect);
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(f);
    exercises.set(f.id,exercise(f,probes));
  }
  const counts={alignments:0,settings:0,distinct:0,sparse:0,coincident:0,type:0,domain:0,prediction:0,pending:0};
  for(const f of forms){
    for(const [skip,role] of f.roles.entries()){
      const possible=banks[role.type].slice(0,role.type==='b'?2:6);
      const constants=[...new Map([...possible,...probes.get(f.id).map(x=>x[skip])].map(x=>[JSON.stringify(x),x])).values()];
      const others=f.roles.filter((_,i)=>i!==skip),u=units(others);
      for(const g of groups.get(key(u,f.effect))??[]){
        for(const p of permutations(units(g.roles),u)){
          counts.alignments++;
          const shared=exercises.get(g.id).flatMap(({args,value})=>{
            const a=p.map(i=>args[i]);
            return a.every((x,i)=>domains[others[i].type](x))?[{a,value}]:[];
          });
          for(const x of constants){
            counts.settings++;
            const values=new Set();
            let n=0,diff=false,overlap=Array(p.length).fill(false);
            let initial;
            for(const {a,value} of shared){
              const inputs=a.slice();
              inputs.splice(skip,0,x);
              const v=defined(f,inputs);
              if(v===undefined)continue;
              if(!equal(v,value)){diff=true;break}
              n++;
              initial??=a;
              for(let i=0;i<a.length;i++)if(!equal(initial[i],a[i]))overlap[i]=true;
              values.add(JSON.stringify(v));
            }
            if(diff)counts.distinct++;
            else if(n<8||values.size<2||!overlap.every(Boolean))counts.sparse++;
            else{
              counts.coincident++;
              const witness=discriminate(f,g,p,skip,x,probes,exercises.get(g.id));
              counts[witness?.reason??'pending']++;
              candidates.push({general:f.id,reduced:g.id,role:role.role,x,p,n,values:values.size,witness});
            }
          }
        }
      }
    }
  }
  return {counts,candidates};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {forms,probes}=await readAtlas();
  const {counts,candidates}=transverse(forms,probes);
  console.log(counts);
  for(const {general,reduced,role,x,p,n,values} of candidates.filter(row=>!row.witness))console.log(general,reduced,role,JSON.stringify(x),p.join(','),n,values);
}
