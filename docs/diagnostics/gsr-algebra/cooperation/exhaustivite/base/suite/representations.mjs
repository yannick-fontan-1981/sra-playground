// B29. Les ports sont des coordonnées autorisées de la grille. Leur côté
// est fourni, aucune couleur ni géométrie n'est associée à un rôle fixe.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const extract=program([[
  'In s s,Seed s',
  'In s q,In s p,Near p q,Pixel s c,Pixel q c',
  'Arc s p q,In s p,Near p q,Pixel s c,Pixel q c'
]])
const group=(xs,key)=>new Set(xs.map(key)).size
const bits=(n)=>range(n*n).map(i=>1n<<BigInt(i))
export function represent({image,ports}){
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
  for(const neighbours of [4,8]){
    const Near=[]
    for(const [p] of Pixel)for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      if((!dx&&!dy)||(neighbours===4&&dx*dy!==0))continue
      const x=p%w+dx,y=Math.floor(p/w)+dy
      if(x>=0&&y>=0&&x<w&&y<h)Near.push([p,y*w+x])
    }
    const result=extract({Near,Pixel,Seed:seeds.map(x=>[x])})
    const sites=new Map(seeds.map(s=>[s,new Map()]))
    for(const [s,p] of result('In'))sites.get(s).set(p,0)
    for(const [s,p] of result('Arc')){
      const object=sites.get(s)
      object.set(p,object.get(p)+1)
    }
    const objects=seeds.map(s=>sites.get(s))
    const feature=(level,name,f)=>add(level,neighbours+'.'+name,objects.map(f))
    feature(1,'taille',o=>o.size)
    feature(1,'lignes',o=>group([...o.keys()],i=>Math.floor(i/w)))
    feature(1,'colonnes',o=>group([...o.keys()],i=>i%w))
    // Inventaire uniforme de tous les degrés géométriquement possibles.
    for(const k of range(neighbours+1))
      feature(2,'degré'+k,o=>[...o.values()].filter(d=>d===k).length)
  }
  const flags=bits(n)
  for(const [key,{level,values}] of attributes){
    const mask=flags.reduce((m,f,i)=>values[Math.floor(i/n)]===values[n+i%n]?m|f:m,0n)
    indices.set(key,{level,mask})
  }
  return {n,flags,indices}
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
