import {extent} from './witness-scope.mjs';

export function* parts(n,minimum=1){
  if(n===0){yield [];return}
  for(let i=minimum;i<=n;i++)for(const rest of parts(n-i,i))yield [i,...rest];
}
export function allocations(max,full=false){
  const out=[];
  for(let n=2;n<=max;n++)for(let x=1;x<n+Number(full);x++){
    for(const other of parts(n-x)){
      const numbers=[x,...other];
      out.push({x,n,other,features:extent(x,n,numbers)});
    }
  }
  return out;
}
