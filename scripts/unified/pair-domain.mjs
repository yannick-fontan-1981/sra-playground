// Independent decision-free check of reachability in the proposed world.
// One auxiliary at most is movable here. A failed bounded search in a
// larger domain is deliberately left open.
import {dispatcher} from '../hid/native.mjs';
import {baseline,save} from './harness.mjs';
import {relationship} from './teachers/paired-roles.mjs';
import {pathToFileURL} from 'node:url';

export function domain(g,{staticHelpers=false,noPressure=false,noRelease=false,strictHold=false,
  simultaneous=true,noBrace=false,noTransfer=false}={}){
  if(!staticHelpers&&g.small.length>1)return {status:'outside'};
  const slots=g.places,n=slots.length,ids=new Map(slots.map((x,i)=>[x,i]));
  const U=!staticHelpers&&g.small.length?n:1,N=U*n*n*2;
  if(N>8000000)return {status:'oversize'};
  const move=slots.map(x=>g.dirs.map(d=>g.danger.has(x+d)?-2:ids.get(x+d)??-1));
  const tiles=slots.map(x=>g.gate.get(x)),hold=slots.map(x=>noPressure?undefined:g.press.get(x));
  const encode=(a,b,u,r)=>((a*n+b)*U+u)*2+r;
  const initial=encode(...g.pair.map(x=>ids.get(x)),U===1?0:ids.get(g.small[0]),0);
  const dist=new Int32Array(N),queue=new Int32Array(N);
  let processed=0,used=1,arcs=0;
  dist[initial]=1;queue[0]=initial;
  const fixed=new Set(staticHelpers?g.small.map(x=>ids.get(x)):[]);
  const witnesses={brace:0,release:0,through:0,guard:0,asymmetric:0};
  while(processed<used){
    const key=queue[processed++],time=dist[key];
    const a=Math.floor(key/2/U/n),b=Math.floor(key/2/U)%n,u=Math.floor(key/2)%U,r=key%2;
    if(a===b)return {status:'reached',length:time-1,used,processed,arcs,witnesses};
    const ordinary=x=>x>=0&&(tiles[x]==null||tiles[x]===hold[a]||tiles[x]===hold[b]);
    const helper=x=>U>1?x===u:fixed.has(x);
    const place=k=>{arcs++;if(!dist[k]){queue[used++]=k;dist[k]=time+1}};
    if(U>1)place(encode(a,b,u,1-r));
    for(let i=0;i<4;i++){
      if(r){
        const v=move[u][i];
        if(!ordinary(v)||v===a||v===b||g.press.has(slots[v]))continue;
        if(tiles[v]!=null){witnesses.through++;if(noTransfer)continue}
        place(encode(a,b,v,r));continue;
      }
      const v=move[a][i],w=move[b][i>1?5-i:i];
      if(v===-2||w===-2)continue;
      const x=ordinary(v)&&!helper(v)?v:a,y=ordinary(w)&&!helper(w)?w:b;
      if(a===x&&b===y)continue;
      if(a===x||b===y){
        witnesses.asymmetric++;
        if(!simultaneous)continue;
        if(helper(v)||helper(w)){witnesses.brace++;if(noBrace)continue}
      }
      const closing=k=>tiles[k]!=null&&tiles[k]!==hold[x]&&tiles[k]!==hold[y];
      if(closing(x)||closing(y)){
        witnesses.release++;
        if(strictHold||noRelease&&(x!==a&&closing(x)||y!==b&&closing(y)))continue;
      }
      if(tiles[x]!=null||tiles[y]!=null)witnesses.guard++;
      place(encode(x,y,u,r));
    }
  }
  return {status:'exhausted',used,processed,arcs,witnesses};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [code,file]=process.argv.slice(2),g=baseline.find(v=>v.code===code),h=dispatcher(g.seed),results=[];
  try{
    for(let l=1;l<=g.levels;l++){
      const local=await h.send({type:'load',code,level:l}),world=relationship(local.frame);
      const trials=[{}, {staticHelpers:true}, {noPressure:true}, {noRelease:true}, {strictHold:true},
        {simultaneous:false}, {noBrace:true}, {noTransfer:true}].map(options=>({options,...domain(world.g,options)}));
      console.log(l,trials.map(t=>t.length??t.status).join(),Math.max(...trials.map(t=>t.used??0)));
      results.push({l,trials});
    }
  }finally{h.close()}
  save(file,{code,results});
}
