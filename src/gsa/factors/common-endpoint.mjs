// Two ordered paths can share a projected destination. Check their
// intermediate stations and the actual visible footprint independently.
import {scan,move,at,key,unit} from './scene.mjs';
import {arrival} from './operation-context.mjs';

const reverse=c=>({d:c.d%2?c.d+1:c.d-1});
const perpendicular=(u,v)=>move(u.d)&&move(v.d)&&Math.ceil(u.d/2)!==Math.ceil(v.d/2);
export function paths(q,menu){
  const {a,b,c}=q,r={a:[a],ba:[b,a],ca:[c,a],ab:[a,b],bb:[b,b],aa:[a,a]};
  if(menu.includes(reverse(a).d))r.backA=[b,reverse(a)];
  if(menu.includes(reverse(b).d))r.backB=[a,reverse(b)];
  return r;
}
export function bodies(s,q){
  return q.actors.map(({kind,p})=>{
    const t=s.kinds.get(kind)?.find(u=>key(p)===key(u.p));
    if(!t)throw Error('Unidentified origin');
    return {color:t.color,mask:t.mask.map(([x,y])=>[x+t.x,y+t.y])};
  });
}
const site=(q,p,commands)=>commands.reduce((s,c)=>at(s,unit[c.d],q.step),p);
function overlap(s,model,q,commands){
  let area=0,same=0;
  for(const t of model)for(const point of t.mask){
    const [x,y]=site(q,point,commands);
    area++;
    if(s.rows[y]?.[x]===t.color)same++;
  }
  return {area,same,covered:same===area};
}
export function inspectArrival(frame,model,plan,commands){
  const s=scan(frame),t=arrival(s,plan,commands),earlier=commands.slice(0,-1);
  const expected=overlap(s,model,plan,commands),previous=overlap(s,model,plan,earlier);
  const prior=arrival(s,plan,earlier);
  const individual=plan.actors.map(a=>{
    const active=ops=>s.kinds.get(a.kind)?.some(u=>key(site(plan,a.p,ops))===key(u.p));
    return {arrived:!!active(commands),stayed:!!active(earlier)};
  });
  return {...t,prior:prior.matched,expected,previous,individual};
}

export function commonEndpoint(q,readings){
  const a=readings.a?.[0],b=readings.ba?.[0],c=readings.ca?.[0];
  const ba=readings.ba?.[1],ab=readings.ab?.[1],ca=readings.ca?.[1];
  const wanted=perpendicular(q.a,q.b);
  const initial=!!(a?.matched&&b?.matched);
  const comparable=!!(wanted&&initial&&ba&&ab);
  const bothMissing=!!(comparable&&!ba.matched&&!ab.matched);
  const bothStay=!!(bothMissing&&ba.prior&&ab.prior);
  const different=!!(comparable&&ba.matched!==ab.matched);
  const bothArrive=!!(comparable&&ba.matched&&ab.matched);
  const location=!!(bothStay&&c?.matched&&ca?.matched);
  const forward=!!(readings.bb?.[1]?.matched&&readings.aa?.[1]?.matched);
  const sideways=!!(readings.backA?.[1]?.matched&&readings.backB?.[1]?.matched);
  const sameMember=!!(bothMissing&&ba.individual.some((m,i)=>{
    const other=ab.individual[i];
    return m.stayed&&!m.arrived&&other.stayed&&!other.arrived;
  }));
  const covered=!!(bothMissing&&ba.expected.covered&&ab.expected.covered);
  return {wanted,initial,comparable,bothMissing,bothStay,bothArrive,different,
    location,forward,sideways,strict:location&&forward&&sideways,sameMember,covered};
}
