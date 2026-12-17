import {cardinalTable,atMost} from './comparateur.mjs'
import {weighted} from './ponderation.mjs'

// B39. Les clés du cache oublient les noms, jamais les multiplicités.
// Il sert uniquement à réutiliser une table déjà construite par E07.
export function priorities(){
  const table=cardinalTable(2),memo=new Map()
  function total(terms){
    const signature=JSON.stringify(terms.map(([xs,ys])=>[xs.map(()=>0),ys.map(()=>0)]))
    if(memo.has(signature))return memo.get(signature)
    const c='sum'+memo.size,weights=[],values=[]
    for(const [t,[xs,ys]] of terms.entries()){
      for(const x of xs)weights.push([c,t,x])
      for(const y of ys)values.push([c,t,y])
    }
    table.insert(weighted(weights,values))
    const key=[c]
    memo.set(signature,key)
    return key
  }
  function order(a,b){
    if(a===b)return 0
    if(!table.le(a,b))return 1
    return table.le(b,a)?0:-1
  }
  return function rank(candidates,balanceOnly){
    const keys=candidates.map(({i,a,b,va,vb})=>({
      i,loss:balanceOnly?null:total([[a,va],[b,vb]]),balance:total([[a,b]])
    }))
    return keys.sort((a,b)=>order(a.loss,b.loss)||order(b.balance,a.balance)||a.i-b.i)
      .map(({i})=>i)
  }
}

// Un jeton par sommet utilisé dans le couplage haut ou libre dans le bas.
// Les deux côtés de chaque couple sont déjà des identifiants distincts.
export function units(vertices,high,low){
  const free=atMost(vertices.map(x=>[x]),low,[])
  return [...high.map(([x])=>'H'+x),...free.map(([x])=>'L'+x)]
}
