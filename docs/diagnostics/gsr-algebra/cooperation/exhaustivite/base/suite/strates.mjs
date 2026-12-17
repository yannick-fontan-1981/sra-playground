// B23. Règles positives par strate. Les absences sont testées seulement
// après fermeture d'une strate antérieure (ou sur une entrée complète).
// Tous les champs de règle sont des variables. Les données sont des chaînes
// ou des entiers sûrs. Aucune création d'identifiant pendant la déduction.
import assert from 'node:assert/strict'
const code=JSON.stringify
function relation(arity){
  const tuples=new Map(),indices=new Map()
  const index=(row,cols)=>code(cols.map(i=>row[i]))
  const register=(idx,row)=>{
    const k=index(row,idx.cols)
    if(!idx.data.has(k))idx.data.set(k,[])
    idx.data.get(k).push(row)
  }
  return {
    arity,tuples,
    add(row){
      assert(row.length===arity&&row.every(v=>typeof v==='string'||Number.isSafeInteger(v)))
      const k=code(row)
      if(tuples.has(k))return false
      tuples.set(k,row)
      for(const idx of indices.values())register(idx,row)
      return true
    },
    match(args,env){
      const cols=args.flatMap((x,i)=>env.has(x)?[i]:[])
      if(!cols.length)return tuples.values()
      const k=code(cols)
      if(!indices.has(k)){
        const idx={cols,data:new Map()}
        for(const row of tuples.values())register(idx,row)
        indices.set(k,idx)
      }
      return indices.get(k).data.get(code(cols.map(i=>env.get(args[i]))))??[]
    }
  }
}
function parse(text){
  const [name,...args]=text.trim().split(/\s+/)
  return {name:name.replace(/^!/,''),negative:name.startsWith('!'),args}
}
export function program(layers){
  const definitions=new Map(),arity=new Map()
  const compiled=layers.map((lines,i)=>lines.map(line=>{
    const [head,...body]=line.split(',').map(parse)
    assert(!head.negative&&body.length>0)
    assert(!definitions.has(head.name)||definitions.get(head.name)===i,'plusieurs strates')
    definitions.set(head.name,i)
    return {head,body}
  }))
  for(const [i,layer] of compiled.entries())for(const {head,body} of layer){
    const bound=new Set()
    for(const {name,negative,args} of [...body,head]){
      assert(!arity.has(name)||arity.get(name)===args.length,'arité')
      arity.set(name,args.length)
      const delta=i-(definitions.get(name)??-1)
      assert(negative?delta>0:delta>=0,'dépendance non stratifiée')
      if(negative)assert(args.every(k=>bound.has(k)),'négation non liée')
      else if(args!==head.args)args.forEach(x=>bound.add(x))
    }
    assert(head.args.every(x=>bound.has(x)),'variable libre')
  }
  return input=>{
    const db=new Map([...arity].map(([k,n])=>[k,relation(n)]))
    for(const k of arity.keys())if(!definitions.has(k))assert(Object.hasOwn(input,k),'entrée manquante '+k)
    for(const [name,rows] of Object.entries(input)){
      assert(arity.has(name)&&!definitions.has(name),'entrée non déclarée '+name)
      for(const row of rows)db.get(name).add(row)
    }
    for(const layer of compiled){
      for(;;){
        const pending=[]
        for(const {head,body} of layer){
          function visit(i,env){
            if(i===body.length){
              const dest=db.get(head.name),row=head.args.map(x=>env.get(x))
              if(!dest.tuples.has(code(row)))pending.push([dest,row])
              return
            }
            const {name,args,negative}=body[i],rel=db.get(name)
            if(negative){
              // Équivalent à E15-13 entre le singleton lié et la table.
              if(!rel.tuples.has(code(args.map(x=>env.get(x)))))visit(i+1,env)
              return
            }
            next:for(const row of rel.match(args,env)){
              const bind=new Map(env)
              for(let j=0;j<args.length;j++){
                const x=args[j]
                if(bind.has(x)&&bind.get(x)!==row[j])continue next
                bind.set(x,row[j])
              }
              visit(i+1,bind)
            }
          }
          visit(0,new Map())
        }
        if(!pending.length)break
        for(const [dest,row] of pending)dest.add(row)
      }
    }
    return name=>[...db.get(name).tuples.values()]
  }
}
assert.throws(()=>program([['P x,U x,!P x']]),/stratifiée/)
assert.throws(()=>program([['P x,U x,!Q y']]),/non liée/)
assert.throws(()=>program([['P y,U x']]),/libre/)
assert.throws(()=>program([['P x,U x,!Q x']])({U:[[0]]}),/manquante/)
