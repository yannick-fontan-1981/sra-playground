import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {OrientedLandings,exposedFloor,floorPose} from '../../src/gsa/oriented-landings.mjs';
import {name,arrived,transition,forecastBar} from '../../src/gsa/landing-search.mjs';
import {ways,adjacent} from '../../src/gsa/portal-floors.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
function* branches(m,b){
  const links=m.maps.get(m.s.z).links;
  if(m.s.entry||ways.some(d=>links.has(adjacent(m,m.s.p,d)))||m.elapsed===0)
    for(const d of ways)yield act(m.axes[d-1]);
  if(m.s.entry&&b.o.available_action_refs.includes('ACTION7'))yield act(7);
}
function analyze(m,b,c,n,credit){
  const d=m.axes.indexOf(numberOf(c))+1;
  const {kind,s}=transition(m,m.s,d);
  const v=exposedFloor(m,n,credit),actual=v&&floorPose(v),known=m.maps.get(s.z);
  const interval=d?forecastBar(m.allowance,m.bar.w,m.elapsed+1):[m.bar.w,m.bar.w];
  const key=kind==='transfer'&&m.maps.get(m.s.z).land.has(adjacent(m,s.p,s.entry));
  return {fromPose:m.s,projection:s,actual,kind,first:!known,supported:key,
    range:interval,observed:v?.remaining,matches:[v?name(actual)===name(s):null,credit===arrived(m,s),
      v&&known?v.pattern===known.pattern:null,v?v.remaining>=interval[0]&&v.remaining<=interval[1]:null]};
}
const out=await intervene(code,OrientedLandings,branches,analyze);
save(file,out);
console.log(out.path.length,out.trials.length,out.undo,out.rebuilt);
for(const [k,a] of Object.entries(Object.groupBy(out.trials,t=>t.kind)))
  console.log(k,a.length,a.filter(t=>!t.actual).length,[0,1,2,3].map(i=>a.filter(t=>t.matches[i]===false).length));
