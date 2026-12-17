// B29. Les ports sont des coordonnées autorisées de la grille. Leur côté
// est fourni, aucune couleur ni géométrie n'est associée à un rôle fixe.
import {metrics} from './mesure-grille.mjs'
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

export const components=[[
  'In s s,Seed s',
  'In s q,In s p,Near p q,Pixel s c,Pixel q c',
  'Arc s p q,In s p,Near p q,Pixel s c,Pixel q c'
]]
const extract=program(components)
const bits=(n)=>range(n*n).map(i=>1n<<BigInt(i))
export function represent({image,ports},measure=relational){
  const [left,right]=ports,n=left.length,w=image[0].length,h=image.length
  assert(n>0&&n===right.length)
  const points=[...left,...right],cells=new Map(),indices=new Map()
  const seeds=points.map(([x,y])=>y*w+x)
  assert(new Set(seeds).size===2*n)
  const Pixel=[]
  image.forEach((row,y)=>row.forEach((color,x)=>{
    if(!cells.has(color))cells.set(color,[])
    cells.get(color).push([y*w+x,color])
  }))
  for(const color of new Set(points.map(([x,y])=>image[y][x])))Pixel.push(...cells.get(color))
  const attributes=new Map()
  function add(level,name,values){
    assert.equal(values.length,points.length)
    attributes.set(name,{level,values})
  }
  add(0,'teinte',points.map(([x,y])=>image[y][x]))
  for(const [i,label] of ['colonne','ligne'].entries())add(0,label,points.map(p=>p[i]))
  const geometry=new Map()
  for(const neighbours of [4,8]){
    const Near=[]
    for(const [p] of Pixel)for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      if((!dx&&!dy)||(neighbours===4&&dx*dy!==0))continue
      const x=p%w+dx,y=Math.floor(p/w)+dy
      if(x>=0&&y>=0&&x<w&&y<h)Near.push([p,y*w+x])
    }
    const result=extract({Near,Pixel,Seed:seeds.map(x=>[x])})
    const values=measure({neighbours,result,seeds,Pixel,w,n})
    for(const [name,{level,mask}] of values)geometry.set(neighbours+'.'+name,{level,mask})
  }
  const flags=bits(n)
  for(const [key,{level,values}] of attributes){
    const mask=flags.reduce((m,f,i)=>values[Math.floor(i/n)]===values[n+i%n]?m|f:m,0n)
    indices.set(key,{level,mask})
  }
  for(const [name,value] of geometry)indices.set(name,value)
  return {n,flags,indices}
}

// Le capteur expose les coordonnées et leur ordre de lecture.
// Aucune taille de composante ni de groupe n'est calculée ici.
function relational({neighbours,result,seeds,Pixel,w,n}){
  const {names,solve}=metrics(neighbours)
  const Pair=seeds.slice(0,n).flatMap(a=>seeds.slice(n).map(b=>[a,b]))
  const Row=Pixel.map(([p])=>[p,Math.floor(p/w)])
  const Col=Pixel.map(([p])=>[p,p%w])
  const Before=[]
  for(const [p,c] of Pixel)for(const [q,d] of Pixel)
    if(c===d&&p<q)Before.push([p,q])
  const facts=solve({In:result('In'),Arc:result('Arc'),Before,Row,Col,Pair})
  const values=new Map(names.map((name,i)=>[name,{level:i<3?1:2,mask:0n}]))
  const pos=new Map(seeds.map((s,i)=>[s,i]))
  for(const [name,a,b] of facts('Equal')){
    values.get(name).mask|=1n<<BigInt(pos.get(a)*n+pos.get(b)-n)
  }
  return values
}

// La grammaire est figée indépendamment du banc et des étiquettes de succès.
// On conserve aussi les expressions indiscernables sur les sources.
export function language(representation,depth=3){
  const atoms=[...representation.indices].filter(([,v])=>v.level<=depth)
  const formulas=[]
  for(const [i,[x,{level}]] of atoms.entries()){
    formulas.push({text:x,level,apply:r=>r.indices.get(x).mask})
    if(depth<3)continue
    for(const [y] of atoms.slice(0,i)){
      const pair=r=>[r.indices.get(x).mask,r.indices.get(y).mask]
      formulas.push({text:x+' ET '+y,level:3,apply:r=>pair(r).reduce((a,b)=>a&b)})
      formulas.push({text:x+' OU '+y,level:3,apply:r=>pair(r).reduce((a,b)=>a|b)})
    }
  }
  return formulas.sort((a,b)=>a.level-b.level)
}
