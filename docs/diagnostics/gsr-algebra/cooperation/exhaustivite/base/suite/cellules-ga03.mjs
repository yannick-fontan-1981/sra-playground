// B240. E11-14. Réduction creuse sur F2 avec les chaînes de changement de base.
import {program} from './strates.mjs'
import {cardinal} from './contraintes-ga01.mjs'
import {range} from './reductions.mjs'

const sum=program([[
  'Bit k i,A k i,!B k i','Bit k i,B k i,!A k i'
]])
const quotient=program([[
  'Killed i,Pair i j',
  'Bad i,Pair i j,!Birth i'
],[
  'Generator d i,Birth i,Cell i d,!Killed i',
  'Representative d i j,Generator d i,Chain i j'
]])
// Cellule = produit d'intervalles unité et de singletons. Axe actif ssi intervalle.
function complex(d,cubes){
  const layers=range(d+1).map(()=>new Map())
  function insert(point,axes){
    const k=axes.length,id=JSON.stringify([point,axes])
    if(layers[k].has(id))return layers[k].get(id)
    const faces=[]
    for(const axis of axes){
      const rest=axes.filter(j=>j!==axis)
      faces.push(insert(point,rest))
      const upper=point.slice()
      upper[axis]++
      faces.push(insert(upper,rest))
    }
    const cell={point,axes,faces}
    layers[k].set(id,cell)
    return cell
  }
  for(const point of cubes){
    if(!Array.isArray(point)||point.length!==d||!Array.from(point).every(x=>Number.isSafeInteger(x)&&Number.isSafeInteger(x+1)))
      throw Error('cellule')
    insert(point.slice(),range(d))
  }
  const cells=layers.flatMap(layer=>[...layer.values()])
  cells.forEach((c,i)=>{c.id=i})
  return cells.map(({point,axes,faces})=>({point,axes,boundary:faces.map(f=>f.id)}))
}

export function topology(d,cubes){
  if(d!==2&&d!==3)throw Error('dimension')
  const cells=complex(d,cubes),pivots=new Map(),Birth=[],Pair=[],Chain=[]
  const bits=(rows,k)=>rows.filter(([a])=>a===k).map(([,i])=>i)
  for(const [j,{boundary}] of cells.entries()){
    let column=[...boundary.map(i=>[0,i]),[1,j]]
    for(;;){
      const support=new Set(bits(column,0))
      // Descendre les adresses jusqu'à la première ligne présente.
      let i=j-1
      while(i>=0&&!support.has(i))i--
      if(i<0){
        Birth.push([j])
        for(const h of bits(column,1))Chain.push([j,h])
        break
      }
      if(!pivots.has(i)){
        Pair.push([i,j]);pivots.set(i,column)
        break
      }
      column=sum({A:column,B:pivots.get(i)})('Bit')
    }
  }
  const proof=quotient({Cell:cells.map(({axes},i)=>[i,axes.length]),Birth,Pair,Chain})
  if(proof('Bad').length)throw Error('bord de bord non nul')
  const betti=range(d+1).map(k=>cardinal(proof('Generator').filter(([h])=>h===k)))
  return {cells,proof,betti}
}
