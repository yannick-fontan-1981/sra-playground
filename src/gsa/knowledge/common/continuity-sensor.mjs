// Partial observer for two rival contact interpretations. No destination,
// supervisor question, role label, score or simulator is an input.
import {scan,vector} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {coincide,feature,relocate} from './effect-observation.mjs';

const size=t=>Math.max(t.a,t.b);
const distance=(u,v)=>Math.max(...vector(u,v).map(Math.abs));
function companion(scene,actor,g){
  if(!g.spend('comparisons',scene.objects.length*2))return;
  const set=scene.objects.filter(t=>t!==actor&&t.area>=actor.area/2&&t.copies===1);
  if(set.length!==1)return;
  return set[0];
}
// A peripheral mark is attached using relative distance. Recompute the
// correspondence after an observation; do not persist any address.
function signs(scene,subject,away,g){
  if(!g.spend('comparisons',scene.objects.length*4))return;
  const local=[];
  for(const t of scene.objects){
    if(t===subject||t===away||t.area>=subject.area/2)continue;
    const d=distance(t.p,subject.p);
    if(d>=distance(t.p,away.p)||d>size(subject)*2)continue;
    local.push({d,area:t.area,color:t.color,v:vector(subject.p,t.p)});
  }
  if(!g.spend('inspected',local.length*(1+Math.ceil(Math.log2(local.length+1)))))return;
  g.held(local.length);
  local.sort((a,b)=>a.d-b.d||b.area-a.area);
  if(local[0]?.d===local[1]?.d&&local[0]?.area===local[1]?.area)return;
  return local[0];
}
function glimpse(scene,a,b,g){
  return [signs(scene,a,b,g),signs(scene,b,a,g)];
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function pairOfBits(x,y){
  if(!x||!y)return;
  return [Number(x.color!==y.color),Number(x.area!==y.area),Number(!coincide(x.v,y.v))];
}
export function readContinuity({before,frame,command},cost,positions=false){
  const g=generation(cost,'public-continuity');
  const fail=stop=>({work:g.stats,stop});
  if(!command?.p||!before?.length||before.length!==frame.length||
    before[0].length!==frame[0].length)return fail('missing-prefix');
  if(!g.spend('inspected',before.length*before[0].length*2))return fail('capacity');
  const s=scan(before),t=scan(frame),a=s.label(command.p);
  if(!a?.bounded||a.copies!==1)return fail('uncertain-participant');
  const b=companion(s,a,g);
  if(!b)return fail('ambiguous-correspondence');
  const first=relocate(feature(a),t,g),second=relocate(feature(b),t,g);
  if(!second)return fail('lost-candidate');
  const u=first?t.label(first.point):t.label(command.p),v=t.label(second.point);
  if(!u?.bounded||u.area<a.area/2||u===v||u.copies!==1)return fail('no-distinct-address');
  const displaced=distance(b.p,v.p)>0;
  const stationary=first&&coincide(a.p,u.p)&&!displaced;
  const shared=first&&displaced&&coincide(first.delta,second.delta);
  const crossed=!first&&displaced;
  const role=stationary?'provisional-refusal':shared?'common-motion':
    crossed?'replacement':displaced?'relative-motion':null;
  if(!role)return fail('unwarranted-alternative');
  const old=glimpse(s,a,b,g),now=glimpse(t,u,v,g);
  const L=pairOfBits(old[0],now[0]),R=pairOfBits(old[1],now[1]);
  if(!g.spend('comparisons',12)||!g.spend('formed',2,2))return fail('capacity');
  const local=L?.some(Boolean),distant=R?.some(Boolean);
  const facts={};
  if(L)facts.local=Number(local);
  if(R)facts.remote=Number(distant);
  if(old[0]&&old[1]){
    facts.opposed=Number(dot(old[0].v,old[1].v)<0);
    facts.repeated=Number(old[0].color===old[1].color);
  }
  if(L&&R){
    facts.resized=Number(L[1]||R[1]);
    facts.reoriented=Number(L[2]||R[2]);
    facts.match=Number(now[0].color===now[1].color);
  }
  const evidence={role,from:[a.p,b.p],now:[u.p,v.p],facts,absent:[!L,!R],
    claims:[{preserve:true,at:v.point},{preserve:false,at:u.point}]};
  if(positions){
    if(!g.spend('links',now.length))return fail('capacity');
    evidence.markers=now.map((item,i)=>item?item.v.map((v,j)=>evidence.now[i][j]+v):null);
  }
  return {work:g.stats,evidence};
}
