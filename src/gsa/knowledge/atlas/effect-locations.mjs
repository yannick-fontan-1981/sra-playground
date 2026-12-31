// One effect is a partial claim. Contact point, prior occupant and
// stationary site are rival anchors. A matching outline at an arrival
// alone cannot establish departure or the identity of the moving body.
import {at,contains,displacements,move,unit,vector} from '../../factors/scene.mjs';
import {responseRegions} from '../../factors/effect-arguments.mjs';

const norm=([x,y])=>Math.abs(x)+Math.abs(y);
const equal=(p,q)=>p[0]===q[0]&&p[1]===q[1];
const here=(s,c)=>c.p&&s.label(c.p);
const pin=t=>[t.x,t.y];
const sorted=(p,q)=>Number(!!q.margin)-Number(!!p.margin)||q.area-p.area||p.i-q.i;

function installation(s,p,k){
  const t=s.label(p);
  if(t?.kind===k)return t;
  return s.kinds.get(k)?.find(x=>contains(x.bbox,p));
}
export function receiver(s,m){
  const copies=s.kinds.get(m.role);
  if(!copies)return;
  return copies.length===1?copies[0]:installation(s,m.last,m.role);
}
const movingAt=(p,now)=>p&&contains(now.bbox,p);
function clean(t){
  return t?.bounded&&t.area>0&&t.area<=384;
}
const projectionKeys=['type','d','cue','role','unit','tone','to','offset','place'];
const identity=law=>JSON.stringify(projectionKeys.map(k=>law[k]));
const cue=(s,c)=>c.p?here(s,c).color:undefined;
const version=(c,s,step,rest)=>({d:c.d,cue:cue(s,c),learned:step,...rest});

function follows(d,delta){
  if(!move(d))return false;
  const u=unit[d];
  return u[0]*delta[1]===u[1]*delta[0]&&u[0]*delta[0]+u[1]*delta[1]>0;
}
function trace(a,b,q){
  if(!q)return vector(a,b);
  return q.ask('kinematics.displacement',{'kinematics.path':[a,b]},'effect-source').value;
}

// Reuse the same public displacement and change witnesses as the host.
// A cut short by the budget never counts as an impossible explanation.
export function inferLinks(s,n,c,step,q,cost,options){
  const pairs=displacements(s,n).pairs;
  const bank=[];
  const add=spec=>{
    if(!cost.create())return;
    const law=version(c,s,step,spec);
    bank.push({...law,id:identity(law)});
  };
  const head=here(s,c);
  const candidates=pairs.filter(({old,now})=>clean(old)&&clean(now)&&
    (now.margin||old.margin)).sort((a,b)=>
      Number(!!movingAt(c.p,b.now))-Number(!!movingAt(c.p,a.now))||
      Number(b.old.copies===1)-Number(a.old.copies===1)||sorted(a.old,b.old));
  for(const {old,now}of candidates.slice(0,4)){
    if(!cost.learn())break;
    const offset=trace(old.p,now.p,q);
    if(!offset)continue;
    const shape={role:now.kind,last:now.p};
    if(movingAt(c.p,now)){
      add({...shape,type:'arrival',offset:vector(c.p,now.p)});
    }
    if(!options.still){
      add({...shape,type:'transport',offset});
      if(follows(c.d,offset))add({...shape,type:'axial',unit:norm(offset),d:0});
    }
  }
  // Distinguish the whole original part from a sample of its colour.
  // New appearances behind a removed part are not color substitutions
  // unless the ENTIRE earlier part is replaced by one and the same tone.
  const parts=responseRegions(s,n,{patches:16});
  for(const item of parts){
    if(item.near||item.area>384||!(item.span&1)||!cost.acquire())continue;
    const v=s.label(item.p);
    if(!clean(v)||v.color!==item.from||v.area!==item.area||
      !equal(pin(v),item.box)||!equal(v.p,item.p))continue;
    const fact={role:v.kind,tone:item.from,to:item.to};
    if(c.p&&v===head)add({...fact,type:'address'});
    if(c.p&&!options.fixed&&v!==head)
      add({...fact,type:'relative',offset:vector(c.p,v.p)});
    if(!options.relativeOnly)add({...fact,type:'stationary',place:v.p});
  }
  return bank;
}

function drift(origin,delta,q){
  return q?q.ask('world.motion.drift',{'kinematics.origin':origin,
    'kinematics.velocity':delta,'kinematics.duration':1},'effect-placement').value:at(origin,delta);
}
export function bindEffect(s,c,m,q,cost,options){
  if(!cost.test())return;
  if(m.type==='axial'?!move(c.d):m.d!==c.d)return;
  const signal=cue(s,c);
  if(m.cue!==signal&&!options.openCue)return;
  const body=['transport','arrival','axial'].includes(m.type);
  if(options.addressOnly&&m.type!=='address')return;
  if(options.noTransport&&body||options.noArrival&&m.type==='arrival'||
     options.noDrift&&['transport','axial'].includes(m.type))return;
  const place=m.type==='relative'?at(c.p,m.offset):m.place;
  let origin;
  if(body)origin=receiver(s,m);
  else if(m.type==='address')origin=here(s,c);
  else origin=place&&installation(s,place,m.role);
  if(!clean(origin))return;
  const same=origin.kind===m.role;
  if(!body&&origin.color!==m.tone||!same&&(options.matchShape||m.type!=='address'))return;
  if(!cost.project(origin.area,body))return;
  let p=origin.p;
  if(body){
    const v=m.type==='axial'?unit[c.d].map(x=>x*m.unit):m.offset;
    p=drift(m.type==='arrival'?c.p:origin.p,v,q);
    if(!p||equal(origin.p,p))return;
  }
  const delta=vector(origin.p,p),[x,y]=at(pin(origin),delta),tone=body?origin.color:m.to;
  if(x<0||y<0||x+origin.a>s.w||y+origin.b>s.h)return;
  const changes=[];
  for(const [u,v]of origin.mask){
    if(s.rows[y+v][x+u]!==tone)changes.push([x+u,y+v,tone]);
  }
  if(!changes.length)return;
  return {changes,origin:origin.p,destination:p,body,same,
    instance:body?{box:origin.bbox,signature:origin.signature,kind:origin.kind,color:tone}:undefined,
    separate:c.p?!contains([x,y,x+origin.a-1,y+origin.b-1],c.p):undefined};
}

export function checkEffect(p,s,n){
  const changes=p.changes;
  let first=-1,hits=0;
  for(const [i,[x,y,tone]]of changes.entries()){
    if(n.rows[y]?.[x]===tone)hits++;
    else if(first<0)first=i;
  }
  const pixels=first<0;
  if(!p.body)return {first,hits,pixels};
  const old=s.objects.find(o=>o.signature===p.instance.signature);
  const occupant=n.kinds.get(p.instance.kind)?.find(t=>equal(t.p,p.destination));
  // Occlusion and split components can break a signature. Test loss
  // of the observed material separately from identity of an object.
  const released=old.mask.some(([i,j])=>n.rows[j+old.y][i+old.x]!==old.color);
  return {first,hits,pixels,released,arrival:!!occupant};
}
