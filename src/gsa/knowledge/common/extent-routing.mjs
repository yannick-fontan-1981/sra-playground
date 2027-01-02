// Compose a step in the current unit with measured changes to its
// preconditions. Each generated inscription costs its full visible input.
import {unit,move} from '../../factors/scene.mjs';
import {middle} from './correlated-sites.mjs';
import {insideGoal,centered,resized} from './measured-transformations.mjs';
import {connect} from './priced-continuations.mjs';

const overlap=(p,[x,y,r,b])=>p.x+p.a>x&&p.y+p.b>y&&p.x<=r&&p.y<=b;
export function support(s,display,observed,g){
  const {voidInk,barriers,seats}=observed;
  const {w,h}=s;
  if(!g.spend('inspected',w*h+seats.length+display.masks.length))return;
  const rows=[new Uint32Array(w+1)];
  // Summed areas avoid scanning every pixel for each translated pose.
  for(const row of s.rows){
    const q=new Uint32Array(w+1),prior=rows.at(-1);
    let n=0;
    for(let i=0;i<w;i++)q[i+1]=prior[i+1]+(n+=Number(row[i]===voidInk));
    rows.push(q);
  }
  const blocked=barriers.map(t=>[t.rim,...t.gates]);
  const regions=display.masks;
  const fits=p=>{
    const {x,y,a,b}=p;
    if(x<0||y<0||x+a>w||y+b>h||regions.some(t=>overlap(p,t)))return false;
    if(rows[y+b][x+a]-rows[y+b][x]!==rows[y][x+a]-rows[y][x])return false;
    return !blocked.some((boxes,i)=>!(p.free&(1<<i))&&boxes.some(t=>overlap(p,t)));
  };
  // Possible smaller supports can be indicated by an independent
  // coloured interior. Their use is conjectural until a receipt.
  const spots=seats.map(u=>{
    const mark=s.label(u.center.map(Math.floor));
    const local=mark?.rectangular&&mark.a<u.a&&mark.b<u.b&&
      display.signs.some(t=>t.inks.includes(mark.color));
    return {...u,capacity:local?[mark.a,mark.b]:[u.a,u.b]};
  });
  return {fits,spots};
}

export function aimed(p,box,i,fits,options){
  const [x,y]=middle(p),[a,b,c,d]=box;
  const [u,v]=unit[p.d];
  if(u?y<b||y>d||u>0&&x>=a||u<0&&x<=c:x<a||x>c||v>0&&y>=b||v<0&&y<=d)return false;
  if(options.unobstructedRay)return true;
  const x0=Math.floor(x),y0=Math.floor(y);
  const lo=u<0?c+1:x0,top=v<0?d+1:y0;
  const hi=u>0?a-1:Math.ceil(x),bottom=v>0?b-1:Math.ceil(y);
  return fits({x:lo,y:top,a:hi-lo+1,b:bottom-top+1,free:p.free|(1<<i)});
}
const claim=(sign,kind)=>({action:{sign,kind},price:sign.positions.length});
const places=(x,sign)=>x.barriers.flatMap((t,i)=>sign.inks.includes(t.ink)?[i]:[]);
function receiver(x,p,sign,options){
  const eligible=x.spots.filter(v=>sign.inks.includes(v.ink)&&v.capacity[0]>=p.a&&v.capacity[1]>=p.b);
  const exact=eligible.filter(v=>v.capacity[0]===p.a&&v.capacity[1]===p.b);
  const domain=exact.length?exact:eligible;
  const fresh=domain.filter(t=>String(t.center)!==String(p.last));
  const targets=fresh.length?fresh:domain;
  if(options.unmarkedSeat)return targets[0];
  return targets.reduce((a,b)=>!a||b.layers>a.layers?b:a,undefined);
}
function operator(x,sign,law,options){
  const {kind}=law;
  const ids=places(x,sign);
  return {...claim(sign,kind),apply(p){
    if(kind==='extent'){
      const q=resized(p,law,options);
      if(q&&x.fits(q))return {state:q,basis:p.a===law.before[0]?'observed':'inverse'};
    }
    if(kind==='displacement'){
      const target=receiver(x,p,sign,options);
      const q=target&&centered(p,target);
      if(q&&(q.x!==p.x||q.y!==p.y)&&x.fits(q))return {state:q,basis:target.center};
    }
    if(kind==='release')for(const i of ids){
      if(p.free&(1<<i))continue;
      if(aimed(p,x.barriers[i].rim,i,x.fits,options))return {state:{...p,free:p.free|(1<<i)},basis:i};
    }
  }};
}
function translation(x,d,options){
  const [u,v]=unit[d];
  return {action:{d,kind:'move'},price:1,apply(p){
    const q={...p,x:p.x+u*(options.fixedUnit?x.role.body.a:p.a),
      y:p.y+v*(options.fixedUnit?x.role.body.b:p.b),d};
    if(x.fits(q))return {state:q};
  }};
}

export function itinerary(x,ctx,g,options){
  const {menu,remaining,cost}=ctx;
  const {signs,highlight}=x.display;
  if(!g.spend('links',menu.length+signs.length*(1+x.spots.length+x.barriers.length)))return;
  const actions=menu.filter(move).map(d=>translation(x,d,options));
  const questions=[];
  for(const sign of signs){
    const law=x.terms.get(sign.signature);
    if(law){
      if(!options.uncoupledActions)actions.push(operator(x,sign,law,options));
    }else if(!x.tried.has(sign.signature))questions.push(sign);
  }
  if(!g.spend('formed',actions.length+questions.length,signs.length))return;
  const preferred=questions.find(t=>t.signature===highlight)??questions[0];
  const related=preferred?places(x,preferred):[];
  const trial=preferred&&claim(preferred,'experiment');
  const test=p=>!related.length||options.noAim||
    related.some(i=>aimed(p,x.barriers[i].rim,i,x.fits,options));
  if(trial&&cost.budget.probes&&cost.budget.investigations&&test(x.state)&&trial.price<=remaining)
    return {path:[{step:trial.action}],kind:'probe'};
  const extents=signs.map(t=>x.terms.get(t.signature)).filter(t=>t?.kind==='extent');
  const sizes=extents.flatMap(t=>[t.before,t.after]);
  // Positions of a previous support only matter through its phase
  // under the possible changes of unit.
  const id=p=>[p.x,p.y,p.d,p.a,p.b,p.free,p.last?.join('.'),
    ...sizes.flatMap(([u,v])=>[p.origin[0]%u,p.origin[1]%v])].join('/');
  return connect(x.state,actions,{id,cost,remaining,reserve:256,
    complete:p=>insideGoal(p,x.role.destination),
    probe:trial&&cost.budget.probes&&cost.budget.investigations?p=>test(p)&&trial:undefined});
}
