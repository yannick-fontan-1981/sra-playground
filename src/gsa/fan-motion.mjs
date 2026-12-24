// Fit a bounded beam in pixel space. Rays use a supercover: touching
// an opaque corner cannot illuminate through the two neighboring walls.
export function clearSegment(m,a,b){
  const w=m.W,x=b%w-a%w,y=Math.floor(b/w)-Math.floor(a/w);
  const dx=Math.sign(x),dy=Math.sign(y)*w,nx=Math.abs(x),ny=Math.abs(y);
  let i=0,j=0;
  while(i<nx||j<ny){
    const side=(2*i+1)*ny-(2*j+1)*nx;
    if(!side&&(m.wall[a+dx]||m.wall[a+dy]))return false;
    if(side<=0){i++;a+=dx}
    if(side>=0){j++;a+=dy}
    if(m.wall[a])return false;
  }
  return true;
}
function cone(m,p,d){
  m.cones??=new Map();
  const k=[p,d].join('/');
  if(m.cones.has(k))return m.cones.get(k);
  const a=[],side=Math.abs(d)===1?m.W:1;
  for(let forward=1;forward<Math.max(m.W,m.H);forward++){
    const w=Math.floor(forward*(Math.SQRT2-1));
    for(let u=-w;u<=w;u++){
      const q=p+forward*d+side*u;
      if(q<=0||q>=m.wall.length||m.wall[q])continue;
      const x=Math.abs(q%m.W-p%m.W),y=Math.abs(Math.floor(q/m.W)-Math.floor(p/m.W));
      if(Math.abs(d)===1?x!==forward||y!==Math.abs(u):y!==forward||x!==Math.abs(u))continue;
      if(clearSegment(m,p,q))a.push([q,forward**2+u**2]);
    }
  }
  m.cones.set(k,a);
  return a;
}
function radius(m,o,p,d){
  let hi=Infinity,lo=0;
  const rays=cone(m,p,d);
  for(const [q,r] of rays)if(!o.danger[q]&&o.exposed[q])hi=Math.min(r,hi);
  for(const [q,r] of rays)if(o.danger[q]&&r<hi)lo=Math.max(r,lo);
  return {minimum:Math.ceil(Math.sqrt(lo)),maximum:Math.ceil(Math.sqrt(hi))-1};
}
function associate(p,d,tracks,used){
  const candidates=tracks.filter(t=>!used.has(t)&&(t.p===p||t.p+t.d===p));
  return candidates.find(t=>t.d===d)??candidates[0];
}
export function extension(m,until){

  let tracks=[];
  for(let t=0;t<=until;t++){
    const o=m.timeline.get(t);
    if(!o)break;
    const used=new Set(),next=[];
    for(const [p,d] of o.poses){
      const old=associate(p,d,tracks,used);
      if(old)used.add(old);
      o.radii??=new Map();
      if(!o.radii.has(p))o.radii.set(p,radius(m,o,p,d));
      const {minimum,maximum}=o.radii.get(p);
      const limit=Math.min(old?.limit??Infinity,maximum);
      const reach=Math.min(limit,Math.max(old?.reach??0,minimum));
      const lastMove=old?.p===p?old.lastMove:t;
      const stride=old&&old.p!==p&&old.previousMove!=null?
        Math.min(old.stride,t-old.lastMove):old?.stride??2;
      const motion=old?.motion??new Map();
      if(old&&old.p!==p)motion.set([old.p,old.d].join(),{heading:d,delay:t-old.lastMove});
      next.push({p,d,limit,reach,lastMove,motion,previousMove:old?.p===p?old.previousMove:old?.lastMove,stride});
    }
    tracks=next;
  }
  const predicted=new Map();
  for(let dt=1;dt<=m.pitch*4;dt++){
    const danger=new Uint8Array(m.W*m.H),poses=[];
    for(const g of tracks){
      let {p,d}=g,elapsed=until-g.lastMove;
      for(let k=0;k<dt;k++){
        const recorded=g.motion.get([p,d].join());
        const delay=recorded?.delay??g.stride;
        if(elapsed>=delay)break;
        if(++elapsed===delay){
          elapsed=0;p+=d;d=recorded?.heading??d;
          if(m.wall[p]!==0)break;
        }
      }
      if(m.wall[p]!==0)continue;
      poses.push([p,d]);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)danger[p+i*m.W+j]=1;
      for(const [q,dist] of cone(m,p,d))if(dist<=g.reach*g.reach)danger[q]=1;
    }
    poses.sort((a,b)=>a[0]-b[0]);
    predicted.set(until+dt,{poses,danger});
  }
  return {predicted,tracks};
}
