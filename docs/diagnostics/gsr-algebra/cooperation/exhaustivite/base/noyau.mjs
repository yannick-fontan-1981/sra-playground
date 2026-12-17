// Interprète de référence pour la preuve. Rien n'est importé du joueur.
// Le vocabulaire d'entrée n'admet que des relations extensionnelles et des variables.
export const atom = (name,...args) => ({tag:'R',name,args})
export const eq = (x,y) => ({tag:'=',args:[x,y]})
export const bar = (x,p,q) => ({tag:'B',x,p,q})
export const nand = (p,q) => bar(Symbol(),p,q)
export const not = p => nand(p,p)
export const and = (p,q) => not(nand(p,q))
export const or = (p,q) => nand(not(p),not(q))
export const implies = (p,q) => nand(p,not(q))
export const some = (x,p) => not(bar(x,p,p))
export const all = (x,p) => not(some(x,not(p)))
export function unique(predicate) {
  const x=Symbol(),y=Symbol()
  return some(x,and(predicate(x),all(y,implies(predicate(y),eq(x,y)))))
}
export function compose(r,s) {
  return (x,z)=>{
    const y=Symbol()
    return some(y,and(r(x,y),s(y,z)))
  }
}

// Les colonnes libres font partie de l'interface de l'expression.
// Les contrôles de structure ont lieu avant toute évaluation en court-circuit.
export function model(domain,relations) {
  const D = new Set(domain)
  if (!D.size || D.size!==domain.length || D.has(NaN)) throw Error('domaine invalide')
  const tables = new Map(Object.entries(relations))
  const supports = new Map()
  const varCheck = v => {
    if (typeof v!=='symbol' && typeof v!=='string') throw Error('variable invalide')
  }
  function free(p) {
    if (!supports.has(p)) {
      let vars
      if (p.tag==='B') {
        varCheck(p.x)
        vars=new Set([...free(p.p),...free(p.q)])
        vars.delete(p.x)
      } else {
        if (p.tag==='R') {
          const table=tables.get(p.name)
          if (!table || table.arity!==p.args.length) throw Error('signature invalide')
          for (const row of table.rows)
            if (row.length!==table.arity || row.some(v=>!D.has(v))) throw Error('tuple invalide')
        } else if (p.tag!=='=' || p.args.length!==2) throw Error('constructeur inconnu')
        p.args.forEach(varCheck)
        vars=new Set(p.args)
      }
      supports.set(p,vars)
    }
    return supports.get(p)
  }
  function visit(p,env) {
    if (p.tag==='=') return env.get(p.args[0])===env.get(p.args[1])
    if (p.tag==='R') return tables.get(p.name).rows.some(row=>
      row.every((v,i)=>v===env.get(p.args[i])))
    // Un lieur fictif sur D non vide exige une seule évaluation.
    if (!free(p.p).has(p.x) && !free(p.q).has(p.x))
      return !(visit(p.p,env) && (p.p===p.q || visit(p.q,env)))
    const local=new Map(env)
    for (const v of D) {
      local.set(p.x,v)
      if (visit(p.p,local) && (p.p===p.q || visit(p.q,local))) return false
    }
    return true
  }
  return (p,env=new Map())=>{
    for (const x of free(p)) if (!env.has(x)||!D.has(env.get(x))) throw Error('variable libre')
    return visit(p,env)
  }
}

// Extension séparée. La monotonie sur toutes les parties est un prérequis.
// Le contrôle local de croissance ne prouve pas cette monotonie.
export function least(carrier,step) {
  const space=new Set(carrier)
  let current=new Set()
  for (let i=0;i<=space.size;i++) {
    const next=new Set(step(new Set(current)))
    for (const v of next) if (!space.has(v)) throw Error('hors du support')
    for (const v of current) if (!next.has(v)) throw Error('itération décroissante')
    if (next.size===current.size) return current
    current=next
  }
  throw Error('borne dépassée')
}

// Extension pondérée. Pour les sommes de probabilités, fournir des cas disjoints
// et des probabilités conditionnelles appropriées. Un chemin n'est pas une preuve indépendante.
export function product(left,right,{zero,plus,times}) {
  const width=right[0]?.length
  if (!right.length || right.some(r=>r.length!==width) || left.some(r=>r.length!==right.length))
    throw Error('dimensions incompatibles')
  return left.map(row=>Array.from({length:width},(_,j)=>
    row.reduce((acc,v,k)=>plus(acc,times(v,right[k][j])),zero)))
}
