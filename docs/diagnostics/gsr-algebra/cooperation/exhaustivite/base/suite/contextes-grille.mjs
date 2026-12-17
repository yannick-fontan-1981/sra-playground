// B86. Chaque observation rapporte les pixels effacés par le geste.
// L'hypothèse physique est une partition fixe en blocs disjoints.
import {components} from './representations.mjs'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {inquiry} from './valeur.mjs'
const extract=program(components)
const canonical=ps=>[...ps].sort((a,b)=>a-b).join(',')

function proposals(image,background){
  const w=image[0].length,h=image.length
  if(!w||!image.every(row=>row.length===w))throw Error('rectangle')
  const active=range(w*h).filter(p=>image[Math.floor(p/w)][p%w]!==background)
  if(!active.length)throw Error('grille vide')
  const groups=new Map()
  // Les minima des abscisses et ordonnées occupées fixent les résidus
  // de l'origine si aucun pavé coloré n'est tronqué.
  const minX=Math.min(...active.map(p=>p%w)),minY=Math.floor(active[0]/w)
  for(let pitch=1;pitch*pitch<=active.length;pitch++){
    if(active.length%(pitch*pitch))continue
    const ox=minX%pitch,oy=minY%pitch,tiles=new Map()
    let valid=true
    for(const p of active){
      const u=p%w,v=Math.floor(p/w),color=image[v][u]
      const x=Math.floor((u-ox)/pitch),y=Math.floor((v-oy)/pitch),id=x+','+y
      if(!tiles.has(id))tiles.set(id,{x,y,color,pixels:[]})
      const t=tiles.get(id)
      if(t.color!==color){valid=false;break}
      t.pixels.push(p)
    }
    if(!valid||[...tiles.values()].some(t=>t.pixels.length!==pitch*pitch))continue
    const Pixel=[...tiles].map(([s,t])=>[s,t.color]),Seed=Pixel.map(([s])=>[s])
    for(const neighbors of [0,4,8]){
      const Near=[]
      if(neighbors)for(const [s,{x,y}] of tiles)for(const dx of [-1,0,1])for(const dy of [-1,0,1]){
        if(!(dx||dy)||(neighbors===4&&dx&&dy))continue
        const target=(x+dx)+','+(y+dy)
        if(tiles.has(target))Near.push([s,target])
      }
      const parts=new Map()
      for(const [s,t] of extract({Pixel,Seed,Near})('In')){
        if(!parts.has(s))parts.set(s,[])
        parts.get(s).push(...tiles.get(t).pixels)
      }
      const answer=new Map()
      for(const [s,t] of tiles){
        const block=canonical(parts.get(s))
        for(const p of t.pixels)answer.set(p,block)
      }
      const key=JSON.stringify(active.map(p=>answer.get(p)))
      if(!groups.has(key))groups.set(key,{answer,alternatives:[]})
      groups.get(key).alternatives.push({pitch,ox,oy,neighbors})
    }
  }
  return {active,groups:[...groups.values()]}
}

export function identifyGrid(image,erase,background=0){
  const {active,groups}=proposals(image,background)
  const available=new Set(active),trace=[]
  let live=groups
  while(live.length>1){
    // Utiliser uniquement le premier geste de B68 puis retirer le bloc réel.
    const ids=range(live.length)
    const tests=Object.fromEntries([...available].map(p=>[p,live.map(({answer},i)=>[answer.get(p),i])]))
    const [best]=inquiry(ids,ids,tests).scores(1).sort((a,b)=>b.gain-a.gain)
    if(!best?.gain)throw Error('partitions non séparées')
    const p=Number(best.name),observed=canonical(erase(p))
    trace.push({p,observed})
    live=live.filter(g=>g.answer.get(p)===observed)
    if(!live.length)return {status:'hors famille',trace}
    for(const x of observed.split(','))available.delete(Number(x))
  }
  return {status:'identifié',initial:groups.length,trace,...live[0]}
}
