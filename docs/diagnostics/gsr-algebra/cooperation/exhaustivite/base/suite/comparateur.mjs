// B35. Nouvelle primitive C≤ sur fibres unaires complètes.
// Une ligne est [paramètres..., élément]. Chaque groupe est un ensemble.
// Le compteur natif est ici le coût explicite de la primitive candidate.
import {program} from './strates.mjs'
const key=JSON.stringify
export function atMost(contexts,left,right){
  function index(rows){
    const table=new Map()
    for(const row of rows){
      const k=key(row.slice(0,-1))
      if(!table.has(k))table.set(k,new Set())
      table.get(k).add(row.at(-1))
    }
    return row=>table.get(key(row))?.size??0
  }
  const a=index(left),b=index(right)
  return contexts.filter(row=>a(row)<=b(row))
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
