// Compare a mark with the rest of its field. No token name, side of
// the screen, dimension, path or actuator label enters the vocabulary.
import {at,unit,by} from './scene.mjs';
import {annotate} from './facets.mjs';
import {encode} from './induction.mjs';

export const siteTerms=Object.freeze({
  material:'onlyCopy uniqueCore uniqueEdge privatePigment rareCore rareBoundary rareMember coreIsSupport edgeIsSupport sharesGround mixedGround onlyGround coreMoreFrequent bodyMoreFrequent commonCore prevalentEdge singleStyle similarPeer codeTwins diverse double plural sharedPigment siblingSupport'.split(' '),
  structure:'centralContrast insideOrder coreDominates ringDominates oneBorder diverseBorder nested asymmetric rotatedTwice rotatedOnce mirror dualMirror isolatedCentre mixedCore rimMinority completeCentre crosses touchesOutside repeatedEdges dominantCentre interiorIsland inversePair serrated stripes'.split(' '),
  neighborhood:'openNear oneExit manyExits opposed orthogonal chamber rim nearRim accessThroughCore accessThroughBody edgeThroughSupport embedded detached connected manySupports sameHeading oppositeSupport adjacentPeer parallelPeer differentPeer closeTwin distinctNeighbour allDifferent surrounded'.split(' ')
});
const group=(xs,k)=>by(xs,k);
const different=xs=>new Set(xs).size;
const dominant=(xs,value)=>xs.filter(x=>x===value).length*2>xs.length;
const same=(a,b)=>a.every((x,i)=>x===b[i]);
const motifs=lines=>{
  const n=lines.length,hi=n-1;
  const cells=lines.flat(),edge=[],inner=[],core=[],cross=[],middle=[];
  let delta=0,joins=0;
  const orientations=Array.from({length:8},()=>[]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const z=lines[y][x];
    if(!x||!y||x===hi||y===hi)edge.push(z);else inner.push(z);
    if(Math.abs(2*x-hi)<=1&&Math.abs(2*y-hi)<=1)core.push(z);
    if(Math.abs(2*x-hi)<=1||Math.abs(2*y-hi)<=1)cross.push(z);
    if(Math.abs(2*x-hi)<=1&&(!y||y===hi)||Math.abs(2*y-hi)<=1&&(!x||x===hi))middle.push(z);
    if(x){delta+=+(z!==lines[y][x-1]);joins++}
    if(y){delta+=+(z!==lines[y-1][x]);joins++}
    for(const [i,v]of [z,lines[hi-x][y],lines[hi-y][hi-x],lines[x][hi-y],
      lines[y][hi-x],lines[hi-y][x],lines[x][y],lines[hi-x][hi-y]].entries())orientations[i].push(v);
  }
  const names=orientations.map(values=>{
    const labels=new Map();
    return values.map(x=>{
      if(!labels.has(x))labels.set(x,labels.size);
      return labels.get(x);
    }).join('.');
  });
  const mirrors=orientations.slice(4).filter(t=>same(cells,t)).length;
  // Keep all joint modes. A tie never falls back to the numeric order of inks.
  function modes(all){
    const counts=group(all,x=>x),n=Math.max(0,...[...counts.values()].map(t=>t.length));
    return [...counts].filter(([,items])=>items.length===n).map(([k])=>k);
  }
  const body=modes(cells),centre=modes(core),rim=modes(edge);
  const shares=(xs,ys)=>xs.some(x=>ys.includes(x));
  const oneCentre=centre.length===1,oneRim=rim.length===1;
  const interiorIsland=inner.some(z=>!edge.includes(z));
  const d2=same(cells,orientations[2]),d4=same(cells,orientations[1]);
  const two=different(cells)===2;
  const shape={centralContrast:!shares(rim,centre),insideOrder:different(inner)===1,
    coreDominates:centre.some(z=>dominant(cells,z)),ringDominates:rim.some(z=>dominant(cells,z)),
    oneBorder:different(edge)===1,diverseBorder:different(edge)>2,nested:!!inner.length&&!shares(inner,edge),
    asymmetric:!d2&&!mirrors,rotatedTwice:d2,rotatedOnce:d4,mirror:mirrors>0,dualMirror:mirrors>=2,
    isolatedCentre:oneCentre&&interiorIsland&&centre.every(z=>!edge.includes(z)),
    mixedCore:different(core)>1,rimMinority:oneRim&&!shares(body,rim),completeCentre:different(core)===1,
    crosses:different(cross)===1,touchesOutside:shares(centre,edge),repeatedEdges:different(middle)===1,
    dominantCentre:shares(centre,body),interiorIsland,inversePair:two&&!shares(rim,centre),
    serrated:delta*2>joins,stripes:delta>0&&oneRim&&different(edge)>1&&d2};
  return {name:names.sort()[0],shape,body,centre,rim};
};

export function describeSites(m){
  annotate(m);
  const sites=m.cells.filter(t=>!t.flat),patterns=new Map(),paint=new Map(),bases=new Map();
  for(const t of m.cells){
    for(const z of t.ink)paint.set(z,(paint.get(z)??0)+1);
    if(t.flat)bases.set(t.center,(bases.get(t.center)??0)+1);
    else if(!patterns.has(t.code))patterns.set(t.code,motifs(t.lines));
  }
  const styles=group(sites,t=>patterns.get(t.code).name);
  const one=zs=>zs.some(z=>paint.get(z)===1),rare=zs=>zs.some(z=>paint.get(z)**2<m.cells.length);
  const ground=z=>(bases.get(z)??0)>1;
  const frequent=zs=>Math.max(...zs.map(z=>paint.get(z)));
  const out=[];
  for(const item of sites){
    const {name,shape,body,centre,rim}=patterns.get(item.code);
    const peers=styles.get(name);
    const near=unit.slice(1).map(v=>m.at(at(item.p,v)));
    const open=near.map(x=>x?.flat&&ground(x.center));
    const neighbors=near.filter(x=>x&&!x.flat);
    const surfaces=near.filter(x=>x?.flat).map(x=>x.center);
    const via=zs=>surfaces.some(z=>zs.includes(z));
    const n=open.filter(Boolean).length;
    const axial=open[0]&&open[1]||open[2]&&open[3];
    const shares=zs=>zs.some(ground);
    const exposed=near.flatMap((q,j)=>q?.flat&&body.includes(q.center)?[j]:[]);
    const self=item.ink;
    const material={onlyCopy:item.copies===1,uniqueCore:one(centre),uniqueEdge:one(rim),privatePigment:one(self),
      rareCore:rare(centre),rareBoundary:rare(rim),rareMember:rare(self),
      coreIsSupport:shares(centre),edgeIsSupport:shares(rim),sharesGround:shares(self),
      mixedGround:self.filter(ground).length>1,onlyGround:self.every(ground),
      coreMoreFrequent:frequent(centre)>frequent(rim),bodyMoreFrequent:frequent(body)>frequent(centre),
      commonCore:frequent(centre)*2>m.cells.length,prevalentEdge:frequent(rim)*2>m.cells.length,
      singleStyle:peers.length===1,similarPeer:peers.length>item.copies,codeTwins:item.copies===2,
      diverse:self.length>2,double:self.length===2,plural:item.copies>1,
      sharedPigment:self.some(z=>paint.get(z)>item.copies&&!ground(z)),
      siblingSupport:peers.some(t=>t.code!==item.code&&t.ink.some(z=>self.includes(z)&&ground(z)))};
    const neighborhood={openNear:n>0,oneExit:n===1,manyExits:n>=3,opposed:!!axial,
      orthogonal:(open[0]||open[1])&&(open[2]||open[3]),chamber:n===4,rim:near.includes(undefined),
      nearRim:unit.slice(1).some(v=>!m.at(at(item.p,v,2))),accessThroughCore:via(centre),
      accessThroughBody:via(body),edgeThroughSupport:via(rim),embedded:via(self),detached:!neighbors.length,
      connected:neighbors.length>1,manySupports:different(surfaces)>1,
      sameHeading:exposed.length===1,oppositeSupport:exposed.some(i=>exposed.includes(i^1)),
      adjacentPeer:neighbors.some(z=>item.code===z.code),parallelPeer:neighbors.some(z=>patterns.get(z.code).name===name),
      differentPeer:neighbors.some(z=>item.code!==z.code&&patterns.get(z.code).name===name),
      closeTwin:neighbors.some(z=>z.ink.some(c=>self.includes(c)&&!ground(c))),
      distinctNeighbour:neighbors.some(z=>z.ink.every(c=>!self.includes(c))),
      allDifferent:different(neighbors.map(z=>z.code))===4,surrounded:neighbors.length===4};
    out.push({item,material:encode(material,siteTerms.material),structure:encode(shape,siteTerms.structure),
      neighborhood:encode(neighborhood,siteTerms.neighborhood)});
  }
  return out;
}
