// New contrasts from a frozen revision, using the two conventions of
// U745. Neither the policy nor its packet has access to this module.
import assert from 'node:assert/strict';
import {convention,random,appearance,naturalSet,material} from './continuing-draw.mjs';
import {revision as original} from './continuing-verdict.mjs';
import {pictures} from './continuing-world.mjs';

const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const roles=['pressure','observation','equipment','unseen'];
const base=(variant,category,stratum,sites,quantity)=>({variant,category,stratum,
  sites,quantity,rollback:false,slack:0});
function makeRole(r,keys,s,positive=true,lock=false){
  const surface=pictures[s];
  return material(surface,{...naturalSet(surface,keys,positive,r),lock});
}
function draw(v,keys,key,tilted,view,phase){
  const drawing=appearance(key,v.sites.length,view);
  for(const [i,t] of v.sites.entries())if(t.lock){
    // The shorter mark is painted with a relative axis. This axis is a
    // physical condition, so preserve it across appearances and palettes.
    drawing.positions[i].cross=t.parallel===tilted;
  }
  const horizon=v.sites.reduce((n,t)=>n+1+Number(t.deferred),v.slack);
  return {...v,view,drawing,keys,horizon,phase,base:[phase,v.category,v.variant].join('/')};
}
const challenges=['free-capacity','single-unit','unrelated','irreversible','reversible','no-obstacle','crossed'];
export function origin(seed,system,axis){
  assert(axis===0||axis===1);
  const keys=convention(original,system);
  const trial=[seed,system,'counterexample',axis,'origin'];
  // Two distinct backgrounds. In each pair the small companion changes
  // its alignment only. All the other demands can be met repeatedly.
  return list(2,j=>{
    const key=[...trial,j],r=random(key);
    const rows=r.shuffle(list(4,i=>makeRole(r,keys,axis,true,i===0)));
    return list(2,k=>{
      const tilted=Boolean(k);
      const sites=rows.map(t=>t.lock&&!tilted?{...t,mode:'porous'}:t);
      const v=base(2*j+k,roles[axis],tilted?'blocking':'permeable',sites,2);
      return draw(v,keys,key,tilted,0,'discover');
    });
  }).flat();
}

function target(s,j,keys,key){
  const r=random(key);
  const n=j===2||j===5?3:6;
  const kind=challenges[j];
  const terminal=j===6?-1:j===2?0:1;
  const q=j===0?2:1;
  const sites=list(n,i=>{
    // The unfamiliar composition rotates roles, without giving the
    // controller any position, class identity or designated receiver.
    const part=s===4?(i+1)%4:s;
    const a=makeRole(r,keys,part,i!==terminal,!i&&j!==5);
    if(a.lock){
      if(j===2){
        // The same companion can be incidental on a position that
        // already fails a different condition.
        return {...a,mode:'porous'};
      }
      if(j===6)return a;
      if(j===3||j===4){
        // A matched trap. A permanent obstruction here and a positive
        // exception on the other site reverse the ordinary convention.
        return {...a,mode:'ordinary'};
      }
      if(s!==2)return {...a,mode:'porous'};
    }
    if(i===1&&(j===3||j===4||s===2&&j!==2&&j!==5&&j!==6))return {...a,mode:'unlimited'};
    return a;
  });
  const v=base(j,roles[s]??'composition',kind,r.shuffle(sites),q);
  if(j===3||j===4){v.rollback=true;v.slack=j===4?3:0}
  return v;
}
export function trials(seed,system){
  const keys=convention(original,system);
  const common=[seed,system,'counterexample','trial'];
  const scenes=[];
  for(let s=0;s<=4;s++)for(let j=0;j<challenges.length;j++){
    const shared=[0,3,4].includes(j)?1:j;
    const key=[...common,s,shared];
    const v=target(s,j,keys,key);
    for(let view=0;view<2;view++)scenes.push(draw(v,keys,key,j===6,view,'trial'));
  }
  return scenes;
}
