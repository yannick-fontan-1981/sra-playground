// B267. Deux schémas, clôture positive D et hauteur d'une fibre de naturels.
// B23 valide le programme source. Son évaluateur n'est jamais appelé ici.
import assert from 'node:assert/strict'
import {program as validate} from './strates.mjs'

export function height(values){
  let h=0
  for(const n of values){
    assert(Number.isSafeInteger(n)&&n>=0,'adresse naturelle')
    h=Math.max(h,n+1)
  }
  return h
}
const zero=height([])
const key=JSON.stringify

// Compilation vers des jointures positives, égalités et termes de hauteur.
// Une fibre liée contient une valeur par preuve de son atome positif.
// La hauteur est insensible aux doublons.
export function lower(layers,options={}){
  validate(layers,options)
  return layers.map(layer=>layer.map(line=>{
    const [[name,...fields],...body]=line.split(',').map(a=>a.trim().split(/\s+/))
    const joins=[],equal=[]
    for(const [rel,...args] of body){
      if(rel.startsWith('!'))equal.push({source:rel.slice(1),args,value:zero})
      else joins.push({rel,args})
    }
    const terms=fields.map(x=>x.startsWith('+')?{value:x.slice(1)}:x)
    return {name,terms,joins,equal}
  }))
}

// Index de jointure local au calcul. Les consultations de fibres utilisent
// exclusivement les lignes de relations déjà closes.
function table(arity){
  const rows=new Map(),indexes=new Map()
  function insert({cols,buckets},row){
    const k=key(cols.map(i=>row[i]))
    if(!buckets.has(k))buckets.set(k,[])
    buckets.get(k).push(row)
  }
  return {
    rows,
    add(row){
      assert(row.length===arity&&row.every(x=>typeof x==='string'||Number.isSafeInteger(x)))
      const k=key(row)
      if(rows.has(k))return false
      rows.set(k,row)
      for(const idx of indexes.values())insert(idx,row)
      return true
    },
    matching(args,env){
      const cols=args.flatMap((x,i)=>env.has(x)?[i]:[])
      if(!cols.length)return rows.values()
      const id=key(cols)
      if(!indexes.has(id)){
        const idx={cols,buckets:new Map()}
        for(const row of rows.values())insert(idx,row)
        indexes.set(id,idx)
      }
      return indexes.get(id).buckets.get(key(cols.map(i=>env.get(args[i]))))??[]
    }
  }
}

function* fiber(term,env,tables){
  if(term.source===undefined)yield env.get(term.value)
  else for(const row of tables.get(term.source).matching(term.args,env))yield term.value
}

export function program(layers,options={}){
  const plan=lower(layers,options),arity=new Map(),defined=new Set()
  for(const {name,terms,joins,equal} of plan.flat()){
    defined.add(name)
    arity.set(name,terms.length)
    for(const {rel,args} of joins)arity.set(rel,args.length)
    for(const {source,args} of equal)arity.set(source,args.length)
  }
  return (input,budget)=>{
    if(options.successor)assert(Number.isSafeInteger(budget)&&budget>=0)
    const tables=new Map([...arity].map(([k,n])=>[k,table(n)]))
    for(const k of arity.keys())if(!defined.has(k))assert(Object.hasOwn(input,k),'entrée manquante '+k)
    for(const [k,rows] of Object.entries(input)){
      assert(arity.has(k)&&!defined.has(k),'entrée non déclarée '+k)
      for(const row of rows)tables.get(k).add(row)
    }
    let interrupted=false
    for(const layer of plan){
      let delta
      for(;;){
        const next=new Map()
        for(const {name,terms,joins,equal} of layer){
          // Tout fait nouveau après le premier tour a une prémisse nouvelle.
          const pivots=delta?joins.filter(j=>delta.has(j.rel)):[null]
          for(const pivot of pivots){
            const atoms=pivot?[pivot,...joins.filter(j=>j!==pivot)]:joins
            function visit(i,env){
              if(i===atoms.length){
                for(const term of equal)if(height(fiber(term,env,tables))!==zero)return
                const row=terms.map(t=>typeof t==='string'?env.get(t):height(fiber(t,env,tables)))
                if(terms.some((t,j)=>typeof t!=='string'&&row[j]>budget)){
                  interrupted=true
                  return
                }
                if(tables.get(name).rows.has(key(row)))return
                if(!next.has(name))next.set(name,table(row.length))
                next.get(name).add(row)
                return
              }
              const atom=atoms[i],{rel,args}=atom
              const from=(atom===pivot?delta:tables).get(rel)
              candidate:for(const row of from.matching(args,env)){
                const bind=new Map(env)
                for(const [j,x] of args.entries()){
                  if(bind.has(x)&&bind.get(x)!==row[j])continue candidate
                  bind.set(x,row[j])
                }
                visit(i+1,bind)
              }
            }
            visit(0,new Map())
          }
        }
        if(!next.size)break
        for(const [k,t] of next)for(const row of t.rows.values())tables.get(k).add(row)
        delta=next
      }
    }
    return Object.assign(name=>[...tables.get(name).rows.values()],{interrupted})
  }
}
