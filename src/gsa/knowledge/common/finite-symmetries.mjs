const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const apply=(map,v)=>map.map(i=>v[i]);

// Finite automorphisms of an observed rectangle. No preferred axis,
// direction of rotation, or position of the service is supplied.
export function symmetries(lens,before,seen,g,equal=same){
  const {width:w,height:h}=lens;
  const options=[];
  for(const transpose of w===h?[false,true]:[false])for(const a of [false,true])for(const b of [false,true]){
    if(!g.spend('comparisons',before.length*2,1))return;
    const map=before.map((_,i)=>{
      const u=i%w,v=Math.floor(i/w),x=a?w-1-u:u,y=b?h-1-v:v;
      return transpose?x*w+y:y*w+x;
    });
    if(equal(apply(map,before),seen)&&!options.some(t=>same(t,map)))options.push(map);
  }
  return options;
}
