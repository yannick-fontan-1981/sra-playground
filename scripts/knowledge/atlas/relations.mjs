// Second-pass similarity screen. Unlike distinguish.mjs this ignores output
// types. It looks for altered encodings (counting, relabelling, scaling).
import {fileURLToPath} from 'node:url';
import {readAtlas} from './files.mjs';
import {applyForm,domains} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {banks,common,permutations,units} from './distinguish.mjs';

function partition(row){
  const names=new Map();
  const labels=row.map(value=>{
    const k=JSON.stringify(value);
    if(!names.has(k))names.set(k,names.size);
    return names.get(k);
  });
  return [names.size,labels.join(',')];
}

function *readings(series){
  yield ['value',series];
  if(series.every(Array.isArray)){
    yield ['size',series.map(row=>row.length)];
    if(series.every(row=>row.every(Number.isFinite))){
      yield ['sum',series.map(row=>row.reduce((n,x)=>n+x,0))];
      if(series.every(row=>row.length===2)){
        yield ['first',series.map(row=>row[0])];
        yield ['second',series.map(row=>row[1])];
      }
    }
  }else if(series.every(Number.isFinite)){
    yield ['sign',series.map(Math.sign)];
  }
}

function detect(A,B){
  for(const [a,x] of readings(A))for(const [b,y] of readings(B)){
    if(a!=='value'&&b!=='value')continue;
    const [n,p]=partition(x);
    if(n<2||n*1.3>x.length)continue;
    const [m,q]=partition(y);
    if(m!==n||p!==q)continue;
    if(x.length>=10&&n>=3||x.length>=15&&n===2){
      const counts=new Map();
      for(const v of x){const k=JSON.stringify(v);counts.set(k,(counts.get(k)??0)+1)}
      if([...counts.values()].filter(n=>n>=2).length>=2)return a+'~'+b;
    }
  }
}

function investigate(f,g,p,probes,reason){
  const extra={
    table:[[[1],[0]],[[1,2],[0,3]],[[2,1,0],[0,1,2],[1,2,0]],[[0,1],[1,0],[1,2],[0,3]],[[0,0,1,2],[2,1,0,0]],[[0,1,2,3],[1,2,0,3]],[[0,1,2,3],[0,1,2,3],[0,1,2,3],[0,1,2,3]]],
    vector:[[1,-1,-2],[1,-1,-1],[1,-1,0,-2],[1,-1,0,-1],[0,1,2,3,4,5],[0,0,1,2],[0,0,1,2,3],[-1,-1],[-1,0,0],[0,-1,-1],[-2,-1,-2],[-1,-2,-1],...Array.from({length:64},(_,k)=>Array.from({length:6},(_,i)=>(k>>i)&1)),[1,2],[0,3,2],[2,1,2],[1,2,3,4],[0,1,1,0],[0,1,2,1],[0.5],[0.5,0.5],[1,1,1,0],[1,3,1,0,1],[1,2,3,4,0]],
    pairs:[[[0,1],[1,0],[1,1],[1,2],[2,1]],[[0,1],[1,0],[1,1],[1,2],[2,1],[2,2]],[[0,0],[0,1],[0,2],[0,3],[0,4]],[[1,0],[2,0],[2,1]],[[2,1],[3,1],[3,2]],[[2,0],[1,0]],[[1,0],[2,0]],[[0,1],[0,2],[1,0]],[[0,1],[1,0],[1,2],[2,0]]]
  };
  const [a,b]=reason.split('~');
  function read(value,how){return [...readings([value])].find(([k])=>k===how)?.[1][0]}
  const options=f.roles.map(({type},i)=>[...(extra[units(f.roles)[i]]??[]),...banks[type]]
    .filter(v=>domains[type](v)&&domains[g.roles[p.indexOf(i)].type](v)));
  let seed=1761;
  function* expanded(){
    yield* common(f,g,p,probes);
    for(let i=0;i<2000;i++)yield options.map(row=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return row[Math.floor(row.length*seed/2**32)];
    });
  }
  const byX=new Map(),byY=new Map();
  for(const args of expanded()){
    const va=applyForm(f,args),vb=applyForm(g,p.map(i=>args[i]));
    if(va.status!=='found'||vb.status!=='found')continue;
    const left=read(va.value,a),right=read(vb.value,b);
    if(left===undefined||right===undefined)continue;
    const x=JSON.stringify(left),y=JSON.stringify(right),sample={args,left,right};
    if(byX.has(x)&&JSON.stringify(byX.get(x).right)!==y)return [byX.get(x),sample];
    if(byY.has(y)&&JSON.stringify(byY.get(y).left)!==x)return [byY.get(y),sample];
    byX.set(x,sample);byY.set(y,sample);
  }
}
export function screen(forms,probes,limit=44){
  const buckets=new Map(),flags=[];let pairs=0,orders=0,overlap=0,sufficient=0;
  for(const f of forms){
    const u=units(f.roles),key=u.slice().sort().join(',');
    for(const g of buckets.get(key)??[]){
      pairs++;
      for(const p of permutations(u,units(g.roles))){
        orders++;
        const x=[],y=[],seen=new Set();
        for(const a of common(f,g,p,probes)){
          const k=JSON.stringify(a);
          if(seen.has(k))continue;
          seen.add(k);
          const left=applyForm(f,a);
          if(left.status!=='found')continue;
          const right=applyForm(g,p.map(i=>a[i]));
          if(right.status!=='found')continue;
          x.push(left.value);y.push(right.value);
          if(x.length===limit)break;
        }
        if(x.length)overlap++;
        if(x.length<10)continue;
        sufficient++;
        const reason=detect(x,y);
        if(reason){
          const witness=investigate(f,g,p,probes,reason);
          const projection=!witness&&reason!=='value~value'?investigate(f,g,p,probes,'value~value'):undefined;
          flags.push({a:f.id,b:g.id,order:p,rows:x.length,reason,witness,projection});
        }
      }
    }
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(f);
  }
  return {pairs,orders,overlap,sufficient,flags};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {forms,probes}=await readAtlas(process.argv[2]);
  const {flags,...counts}=screen(forms,probes);
  console.log({...counts,flags:flags.length});
  for(const x of flags)console.log(x.a,x.b,x.order.join(','),x.rows,x.reason,x.witness?'separated':x.projection?'projection only':'pending');
}
