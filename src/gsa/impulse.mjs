// Seek a short public intervention when a trapped load adjoins an
// optical device on a narrow track. A loss of that device is one
// possible outcome. Do not remove it before observing the contact.
import { attend } from './serial-planning.mjs';
import { stepsUsed } from './conditional-surfaces.mjs';
import { relayAxes } from '../sic/observed-relay-plan.ts';

const xy=p=>[p%64,p>>6].join();
const index=k=>{const [x,y]=k.split(',').map(Number);return x+y*64;};
const tile=(f,p)=>f.scene.tiles.get(xy(p));
const core=(f,p)=>f.shape.mask.map(i=>tile(f,p)?.pixels[i]).join();

export function mechanicalQuestion(m,s,f,knowledge,rule){
  if(!rule||knowledge.status(rule).state!=='supported')return;
  const switches=[...f.scene.tiles].filter(([,t])=>t.preview&&t.passable&&!t.object&&!t.mirror)
    .map(([p])=>index(p)).filter(p=>m.floor.has(p)&&!m.goals.includes(p)&&
      ![...s.actors,...s.loads,...s.reflectors].includes(p)&&!m.gates.some(g=>g.control===p));
  const sites=s.loads.flatMap(p=>relayAxes.flatMap(d=>{
    const other=p+d;
    if(!s.reflectors.includes(other)||!m.water.has(other+d)||s.supports.includes(other+d))return [];
    if(relayAxes.some(v=>Math.abs(v)!==Math.abs(d)&&m.floor.has(p+v)))return [];
    return [{origin:p,partner:other,landing:other+d,device:s.reflectors.indexOf(other)}];
  }));
  if(switches.length!==1||sites.length!==1)return;
  const [control]=switches,[site]=sites;
  const known=core(f,site.origin);
  const a=tile(f,site.partner)?.mirror;
  if(!a||!known)return;
  return {control,...site,known,rule,paint:tile(f,control).pixels[f.shape.pitch**2>>1]};
}

export function testImpulse(m,s,who,left,guard,q) {
  const trials=[];
  for(const i of s.actors.keys()){
    const path=attend({...m,trigger:''},s,i,q.control,Math.ceil(left/3),
      t=>guard(t)&&t.after.loads.includes(q.origin)&&t.after.reflectors.includes(q.partner),2500);
    if(!path?.length)continue;
    const cost=stepsUsed(path,who);
    if(cost<left)trials.push({path,cost});
  }
  return trials.sort((a,b)=>a.cost-b.cost)[0];
}

export function checkImpulse(q,trial,k){
  const {model:m,before,after,expected,field:f,ref,source}=trial;
  const {control,origin,partner,device,known,rule}=q;
  if(!expected.actors.includes(control)||!after.actors.includes(control)||!before.loads.includes(origin))return;
  if(!before.reflectors.includes(partner)||!tile(f,partner)||!tile(f,origin))return;
  const occupant=after.loads.includes(partner)&&core(f,partner)===known;
  const lost=!after.reflectors.includes(partner)&&
    before.reflectors.every(p=>p===partner||after.reflectors.includes(p))&&
    after.reflectors.length===before.reflectors.length-1;
  const exposed=core(f,origin)!==known&&!after.loads.includes(origin);
  const id=k.expect({subject:{control},relation:'displaces-through-contact',object:{origin,partner},
    when:{device:'adjacent'},scope:source,alternative:'no displacement or both bodies still visible'});
  const change=occupant&&lost&&exposed;
  k.justify(id,change,{ref,source,kind:'test-impulse',occupant,lost,exposed,rule});
  if(!change)return {completed:true};
  const remaining=m.arms.filter((_,i)=>i!==device);
  const positions=before.reflectors.filter(p=>p!==partner);
  if(positions.some((p,i)=>{
    const dirs=tile(f,p)?.mirror?.map(([x,y])=>x+64*y);
    return !dirs||!dirs.every(d=>remaining[i].includes(d));
  }))return {completed:true};
  m.arms=remaining;
  after.reflectors.splice(0,after.reflectors.length,...positions);
  if(!m.gates.some(g=>g.cell===origin))m.gates.push({cell:origin,control,closedWhenPressed:true});
  return {rebuilt:{id,device},completed:true};
}
