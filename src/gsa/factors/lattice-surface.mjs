// First infer periodic supports in the world, without consulting the
// legend. A shared displacement of several differently shaped faces
// gives a unit cell. Only then look elsewhere for an annotated example.
import {by,grain,inside,key,midpoint,scan,vector,at} from './scene.mjs';
import {latticeBases} from './lattice.mjs';

const extent=a=>[Math.min(...a.map(t=>t.x)),Math.min(...a.map(t=>t.y)),
  Math.max(...a.map(t=>t.r)),Math.max(...a.map(t=>t.s))];
const first=(t,u)=>t.y-u.y||t.x-u.x;
const framed=t=>!t.rectangular&&t.area===2*(t.a+t.b)-4&&
  t.mask.every(([x,y])=>x===0||y===0||x===t.a-1||y===t.b-1);

export function* supports(s){
  for(const border of s.all){
    if(!framed(border))continue;
    const board=border.bbox;
    const parts=s.objects.filter(t=>t.copies>=4&&t.area>1&&t.color!==border.color&&inside(t.bbox,board));
    if(parts.length<4)continue;
    const orbits=[];
    for(const group of by(parts,t=>t.kind).values()){
      if(group.length<4)continue;
      group.sort(first);
      const offsets=group.map(t=>vector(group[0].p,t.p));
      orbits.push({group,offsets,periods:offsets.map(key).join('/'),paper:group[0].color});
    }
    for(const tracks of by(orbits,t=>t.periods).values()){
      for(const [paper,families]of by(tracks,t=>t.paper)){
        const {offsets}=families[0];
        const bases=latticeBases(offsets);
        if(!bases.length)continue;
        const faces=families.map(t=>t.group[0]);
        const centre=midpoint(extent(faces));
        const anchors=offsets.map(q=>at(centre,q));
        const sides=faces.map(t=>{
          const cells=t.mask.map(([u,v])=>vector(centre,[t.x+u,t.y+v]));
          const mean=[0,1].map(j=>cells.reduce((v,p)=>v+p[j],0)/cells.length);
          return {cells,mean,p:vector(centre,t.point)};
        });
        yield {board,paper,anchors,centre,faces,bases,sides};
      }
    }
  }
}
function* annotations(s,{faces,board,paper}){
  const translations=faces.map(t=>{
    const other=s.shapes.get(t.shape).filter(u=>u.color!==paper&&!inside(u.bbox,board));
    return new Map(other.map(u=>[key(vector(t.p,u.p)),u]));
  });
  for(const k of translations[0].keys()){
    const copy=translations.map(t=>t.get(k));
    if(copy.every(Boolean)&&new Set(copy.map(t=>t.color)).size===copy.length)yield copy;
  }
}
function reference(s,copy,palette,paper){
  const unseen=new Set([...palette].flatMap(c=>s.inks.get(c)).filter(t=>!copy.includes(t)));
  const groups=[];
  for(const t of unseen){
    const group=new Set([t]);
    for(const u of group){
      unseen.delete(u);
      for(const i of u.neighbors)if(unseen.has(s.all[i]))group.add(s.all[i]);
    }
    if(new Set([...group].map(t=>t.color)).size===palette.size)groups.push([...group]);
  }
  if(groups.length!==1)return;
  const [x,y,r,b]=extent(groups[0]);
  const tokens=[];
  for(let j=y;j<=b;j++)for(let i=x;i<=r;i++){
    const c=s.rows[j][i];
    if(!palette.has(c)&&c!==paper)return;
    tokens.push(c===paper?undefined:c);
  }
  return {a:r+1-x,b:b+1-y,tokens};
}

export function* examples(scene){
  const zoom=grain(scene);
  const s=zoom===1?scene:scan(scene.rows.filter((_,j)=>j%zoom===0).map(r=>r.filter((_,i)=>i%zoom===0)));
  for(const surface of supports(s)){
    const {faces,paper}=surface;
    if(faces.length<2)continue;
    for(const copy of annotations(s,surface)){
      const palette=new Set(copy.map(t=>t.color));
      const target=reference(s,copy,palette,paper);
      if(!target)continue;
      const sides=surface.sides.map((side,i)=>({...side,ink:copy[i].color}));
      yield {...surface,zoom,sides,palette,target};
    }
  }
}