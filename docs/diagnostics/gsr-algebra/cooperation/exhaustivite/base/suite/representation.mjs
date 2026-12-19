// B261. Somme disjointe de programmes de B23. Aucune énumération du
// domaine local. La clé d'instance est absente des colonnes métier.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'

export function bundle(signatures,{successor=false}={}){
  const layers=[],modules=new Map(),vocabulary=new Set()
  for(const [id,rules] of signatures){
    assert(!modules.has(id)&&rules.length,'signature répétée ou vide')
    program(rules,{successor}) // valider avant de lier la clé
    const prefix='m'+modules.size+'_',guard=prefix+'scope'
    const names=new Map(),defined=new Set(),variables=new Set()
    const parsed=rules.map(layer=>layer.map(rule=>rule.split(',').map((item,i)=>{
      const [token,...args]=item.trim().split(/\s+/)
      const name=token.replace(/^!/,'')
      if(!names.has(name))names.set(name,prefix+names.size)
      if(!i)defined.add(name)
      for(const x of args)variables.add(x.replace(/^\+/,''))
      return {name,args,negative:token.startsWith('!')}
    })))
    let key='scope'
    while(variables.has(key))key+='_'
    const lift=({name,args,negative})=>[(negative?'!':'')+names.get(name),key,...args].join(' ')
    parsed.forEach((layer,j)=>{
      layers[j]??=[]
      for(const [head,...body] of layer){
        layers[j].push([lift(head),guard+' '+key,...body.map(lift)].join(','))
      }
    })
    const inputs=[...names.keys()].filter(name=>!defined.has(name))
    vocabulary.add(guard)
    for(const name of inputs)vocabulary.add(names.get(name))
    modules.set(id,{guard,names,inputs})
  }
  const execute=program(layers,{successor})
  return (requests,budget)=>{
    const facts=Object.fromEntries([...vocabulary].map(name=>[name,[]]))
    const active=new Map()
    for(const {id,context,input} of requests){
      assert(modules.has(id),'fiche absente')
      assert(typeof context==='string'||Number.isSafeInteger(context),'clé invalide')
      const {guard,names,inputs}=modules.get(id)
      if(!active.has(id))active.set(id,new Set())
      assert(!active.get(id).has(context),'contexte répété')
      active.get(id).add(context)
      assert.deepEqual(Object.keys(input).sort(),[...inputs].sort(),'signature incomplète')
      facts[guard].push([context])
      for(const name of inputs)for(const row of input[name]){
        assert(Array.isArray(row))
        facts[names.get(name)].push([context,...row])
      }
    }
    const db=execute(facts,budget)
    return {
      // Le signal technique du lot ne devient jamais un fait négatif local.
      interrupted:db.interrupted,
      read(id,context,relation){
        assert(active.get(id)?.has(context),'contexte inactif')
        const table=modules.get(id).names.get(relation)
        assert(table,'relation inconnue')
        return db(table).filter(([c])=>c===context).map(([, ...row])=>row)
      }
    }
  }
}
