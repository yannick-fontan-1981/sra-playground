// B35. Nouvelle primitive C≤ sur fibres unaires complètes.
// Une ligne est [paramètres..., élément]. Chaque groupe est un ensemble.
// Le compteur natif est ici le coût explicite de la primitive candidate.
import {program} from './strates.mjs'
const key=JSON.stringify
// B37–42. Les derniers champs forment une clé de comptage.
// Un tuple ne devient jamais un nouvel objet du domaine.
export function cardinalTable(arity=1){
  if(!Number.isSafeInteger(arity)||arity<1)throw RangeError('arité de comptage')
  const table=new Map()
  // Un contexte est clos en un seul dépôt. Libérer ensuite les témoins.
  function insert(rows,side=0){
    const fresh=new Map()
    for(const row of rows){
      if(row.length<arity)throw RangeError('tuple incomplet')
      const k=side+key(row.slice(0,-arity))
      if(!fresh.has(k))fresh.set(k,new Set())
      fresh.get(k).add(arity===1?row.at(-1):key(row.slice(-arity)))
    }
    for(const [k,values] of fresh){
      if(table.has(k))throw Error('contexte déjà clos')
      table.set(k,values.size)
    }
  }
  const size=(row,side)=>table.get(side+key(row))??0
  return {insert,le:(i,j,side=0)=>size(i,0)<=size(j,side)}
}
export function comparison(left,right=left,arity=1){
  const table=cardinalTable(arity)
  table.insert(left)
  if(right!==left)table.insert(right,1)
  return (i,j=i)=>table.le(i,j,right===left?0:1)
}
export function atMost(contexts,left,right){
  const le=comparison(left,right)
  return contexts.filter(row=>le(row))
}

// Séquencer des blocs positifs E07, séparés par une comparaison.
// Le compilateur fournit des noms frais pour toutes les tables dérivées.
export function withComparison(blocks){
  const steps=blocks.map(({rules,comparison})=>{
    const inputs=new Set(),outputs=new Set()
    for(const rule of rules){
      const [head,...body]=rule.split(',').map(a=>a.split(' ')[0])
      outputs.add(head)
      for(const a of body)inputs.add(a)
    }
    for(const h of outputs)inputs.delete(h)
    const run=program([rules])
    return db=>{
      const facts=run(Object.fromEntries([...inputs].map(name=>[name,db[name]])))
      for(const h of outputs)db[h]=facts(h)
      if(comparison){
        const [out,contexts,witness]=comparison
        db[out]=atMost(db[contexts],db[witness],[])
      }
    }
  })
  return input=>{
    const db={...input}
    for(const step of steps)step(db)
    return name=>db[name]
  }
}
