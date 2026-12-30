// Compare the EFFECT of a command on two reachable views, including
// when selection, appearance or the set of participants has changed.
// Menus are alternative public interventions, not simultaneous actions.
const ink=(a,b)=>a===b?'':a+'>'+b;
function change(counts,k,amount){
  if(!k)return;
  const balance=(counts.get(k)??0)+amount;
  if(balance)counts.set(k,balance);else counts.delete(k);
}
const measure=v=>[...v].reduce((n,x)=>n+Math.abs(x),0);

export function changedOperation(a,b,c,e){
  if(!a?.length||!a[0]?.length)return;
  const h=a.length,w=a[0].length;
  if([a,b,c,e].some(f=>f?.length!==h||f.some(row=>row?.length!==w)))return;
  const marks=new Map(),flows=new Map();
  let input=0,lost=0,gained=0,both=0,before=0,after=0,outside=0,erased=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const l=a[y][x],r=b[y][x],u=c[y][x],v=e[y][x];
    if(l!==r)input++;
    if(l!==u)before++;
    if(r!==v)after++;
    if(l===u&&r===v||l===r&&u===v)continue;
    const first=ink(l,u),second=ink(r,v);
    change(flows,first,-1);
    change(flows,second,1);
    if(l===r)outside++;
    if(!first)gained++;
    else if(!second)lost++;
    else both++;
    if(u===v)erased++;
    marks.set(y*w+x,{first,second,outside:l===r});
  }
  return {h,w,marks,flows,input,lost,gained,both,before,after,outside,erased,
    changed:marks.size,materials:measure(flows.values()),activity:Number(!!before!==!!after)};
}
const signal=(t,u)=>t.first!==u?.first||t.second!==u?.second;
export function contrastsAcross(menu){
  if(menu.length&&menu.some(t=>!t||t.h!==menu[0].h||t.w!==menu[0].w))throw Error('Different or missing views');
  return menu.map((t,i)=>{
    const others=menu.filter((_,j)=>i!==j);
    let varying=0,selective=0,remote=0,remoteSelective=0,distinct=0;
    for(const [k,v]of t.marks){
      if(others.some(o=>signal(v,o.marks.get(k)))){
        varying++;
        if(v.outside)remote++;
      }
      if(others.some(o=>!o.marks.has(k))){
        selective++;
        if(v.outside)remoteSelective++;
      }
    }
    for(const [k,n]of t.flows)if(others.some(o=>o.flows.get(k)!==n))distinct++;
    const {input,lost,gained,both,before,after,outside,erased,changed,materials,activity}=t;
    return {input,lost,gained,both,before,after,outside,erased,changed,materials,activity,
      alternatives:others.length,varying,selective,remote,remoteSelective,distinct};
  });
}
