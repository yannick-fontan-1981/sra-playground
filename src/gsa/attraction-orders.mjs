import {nearest,receiving,squareDistance} from './attraction-dynamics.mjs';
const travel=(t,z,reach)=>Math.max(0,Math.sqrt(squareDistance(t,z))-z.half)/reach;
const distance=(a,b)=>Math.sqrt(squareDistance(a,b));
const pairCost=(a,b,r)=>1+Math.max(0,distance(a,b)-2*r)/r+(a.cost??0)+(b.cost??0);
const middle=(a,b,k,cost)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,k,cost});

function allocate(m,s,bodies,mobile,order){
  if(!order.length)return [];
  const pool=bodies.slice(),unmet=[],result=[];
  const hi=Math.max(...order);
  for(let k=0;k<=hi;k++){
    const band=pool.filter(t=>t.k===k);
    for(const rank of order)if(rank===k){
      let best,price=Infinity;
      for(const t of band){
        let d=Infinity;
        for(const z of m.zones)d=Math.min(d,travel(t,z,m.radius));
        const cost=(t.cost??0)+d;
        if(cost<price){price=cost;best=t}
      }
      if(best){
        result.push(best);
        band.splice(band.indexOf(best),1);
        pool.splice(pool.indexOf(best),1);
      }else unmet.push(k);
    }
    if(k===hi)break;
    // Estimate a merge tree, retaining the work of both children.
    // Virtual products are used for ordering, never for advancing time.
    while(band.length>=2){
      let price=Infinity,r,h;
      for(let i=0;i<band.length;i++)for(let j=i+1;j<band.length;j++){
        const cost=pairCost(band[i],band[j],m.radius);
        if(cost<price){price=cost;r=i;h=j}
      }
      const u=band.splice(h,1)[0],v=band.splice(r,1)[0];
      pool.splice(pool.indexOf(u),1);pool.splice(pool.indexOf(v),1);
      pool.push(middle(u,v,k+1,price));
    }
  }
  if(!unmet.length)return result;
  if(mobile)return;
  const agents=s.mobiles.filter(t=>!t.k);
  if(!agents.length)return;
  // A higher type can meet a lower demand through a deliberate
  // encounter. This path spends stock and leaves the agent alive.
  for(const k of unmet.reverse()){
    const choices=pool.filter(t=>!t.cost&&t.k>k);
    if(!choices.length)return;
    const b=choices.sort((a,b)=>a.k-b.k)[0],t=nearest(b,agents);
    const cost=1.6*(b.k-k)+Math.max(0,distance(b,t)-m.radius)/m.radius;
    result.push({...b,k,cost,demote:true});
    pool.splice(pool.indexOf(b),1);
  }
  return result;
}
export function burden(m,s){
  const b=allocate(m,s,s.blocks,false,m.orders[0]),a=allocate(m,s,s.mobiles,true,m.orders[1]);
  if(!a||!b)return Infinity;
  let loss=0;
  for(const t of [...a,...b]){
    let d=Infinity;
    for(const z of m.zones)d=Math.min(d,travel(t,z,m.radius));
    loss+=(t.cost??0)*1.45+d;
    if(!t.cost&&receiving(m,t)>=0)loss-=.65;
  }
  for(const p of s.mobiles)if(!p.k){
    const t=nearest(p,s.blocks);
    if(t&&t.k<=Math.max(...m.orders[0]))
      loss+=Math.max(0,2-distance(t,p)/m.radius)*.65;
  }
  return loss;
}
