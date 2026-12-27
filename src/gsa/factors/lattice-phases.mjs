// Test checker phases separately from the adjacency law. They can
// indicate two interleaved supports or just a change of floor tint.
import {key,at} from './scene.mjs';
import {latticeBases} from './lattice.mjs';
const centre=t=>[t.x+Math.floor(t.a/2),t.y+Math.floor(t.b/2)];
// The historical census fixes a single half-open pixel convention.
// For a live address, use the neighbouring phase to resolve the two
// central pixels of an even-sized inset independently on both axes.
function centres(t,symmetric){
  const p=centre(t);
  if(!symmetric||t.a%2)return [p];
  return [p,at(p,[-1,0]),at(p,[0,-1]),at(p,[-1,-1])];
}
export function* phases(s,{symmetric=false}={}){
  const square=t=>t.a===t.b&&t.a>=2;
  for(const population of s.kinds.values()){
    const t=population[0];
    if(population.length<5||!square(t)||!t.rectangular)continue;
    const points=population.map(centre);
    const spaces=latticeBases(points);
    const first=spaces.find(q=>{
      const [u,v]=q.basis;
      return u[0]&&u[0]===v[0]&&u[1]===-v[1]&&Math.abs(u[1])===u[0]&&t.a<=u[0]&&t.a*2>=u[0];
    });
    if(!first)continue;
    const pitch=first.basis[0][0],grid=new Map();
    for(const u of s.objects){
      if(!square(u)||u.a>pitch||2*u.a<pitch||u.color===t.color)continue;
      const possible=centres(u,symmetric).filter(p=>!first.locate(p)&&first.locate(at(p,[pitch,0])));
      if(possible.length!==1)continue;
      const [p]=possible;
      let adjacent=0;
      for(const v of [[pitch,0],[0,pitch],[-pitch,0],[0,-pitch]]){
        const q=first.locate(at(p,v));
        if(q&&first.has(q))adjacent++;
      }
      if(adjacent>=2)grid.set(key(p),p);
    }
    if(grid.size>=4)yield {pitch,points,second:[...grid.values()],basis:first.basis};
  }
}