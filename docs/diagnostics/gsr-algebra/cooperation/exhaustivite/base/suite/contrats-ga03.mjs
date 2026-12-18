import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {theories,unknown} from './clauses-ga03.mjs'

const connect=program([[
  'Failure i q c,Link i p r,Model p q,Violation r q c',
  'Gap i,Failure i q c',
  'Empty p,Prefix p,!Consistent p',
  'Blocked,Empty p','Blocked,Gap i'
],[
  'Matched i,Link i p r,Consistent p,!Gap i',
  'Certified,!Blocked'
]])
// Pipeline sur le même langage. Le dernier raccord est la spécification finale.
export function pipeline({variables,initial,stages,post,limit=1024}){
  const scopes=[{id:'p0',clauses:initial}],Prefix=[['p0']],Link=[]
  for(const [i,{requires,ensures}] of stages.entries()){
    const parent='p'+i,id='p'+(i+1)
    scopes.push({id:'r'+i,clauses:requires},{id,parent,clauses:ensures})
    Prefix.push([id])
    Link.push([i,parent,'r'+i])
  }
  scopes.push({id:'post',clauses:post})
  Link.push([stages.length,'p'+stages.length,'post'])
  const w=theories(variables,scopes,limit)
  if(!w)return unknown
  const result=connect({Link,Prefix,Model:w.db('Model'),Consistent:w.db('Consistent'),
    Violation:w.db('Violation')})
  return {...w,status:'complete',result}
}

const project=program([[
  'Self i i,Owner i x a',
  'Noncanonical q,Private x,Bit q x b,One b'
],[
  'Collision i j x,Owner i x a,Owner j x a,!Self i j',
  'Ancient q,Model t q,Base t,!Noncanonical q',
  'LostLiteral q x b,Ancient q,Old x,Bit q x a,Opposite a b',
  'Disagree q r,Ancient q,Old x,Bit q x a,Bit r x b,Opposite a b'
],[
  'Lift t q r,Extension t,Ancient q,Model t r,!Disagree q r',
  'HasLift t q,Lift t q r'
],[
  'Lost t q,Extension t,Ancient q,!HasLift t q',
  'NewClause t q x b,Lost t q,LostLiteral q x b',
  'Restricts t,Lost t q'
],[
  'Conservative t,Extension t,!Restricts t'
]])
// Le vocabulaire externe de chaque module est fixé. Tous les autres noms
// doivent être déclarés dans son interface privée, même lorsqu'ils coïncident.
export function extensions({variables,base,modules,fresh=false,limit=1024}){
  const Old=names(variables),all=variables.map(x=>JSON.stringify(['old',x]))
  const encode=(clauses,rename)=>clauses.map(c=>c.map(l=>{
    if(!Array.isArray(l)||l.length!==2)throw Error('littéral invalide')
    return [rename(l[0]),l[1]]
  }))
  const old=x=>{
    if(!variables.includes(x))throw Error('symbole non déclaré')
    return JSON.stringify(['old',x])
  }
  const scopes=[{id:'base',clauses:encode(base,old)}],combined=[],aux=new Set()
  const Owner=[]
  for(const [i,m] of modules.entries()){
    names(m.private)
    const rename=x=>m.private.includes(x)?JSON.stringify(['aux',fresh?i:null,x]):old(x)
    for(const x of m.private){
      if(variables.includes(x))throw Error('capture de symbole ancien')
      aux.add(rename(x))
      Owner.push([i,x,rename(x)])
    }
    const clauses=encode(m.clauses,rename)
    scopes.push({id:'m'+i,parent:'base',clauses})
    combined.push(...clauses)
  }
  scopes.push({id:'joint',parent:'base',clauses:combined})
  const w=theories([...all,...aux],scopes,limit)
  if(!w)return unknown
  const result=project({Owner,Base:[['base']],Extension:w.Theory.slice(1),Old:Old.map(([x])=>[old(x)]),
    Private:names([...aux]),Bit:w.Bit,One:[[1]],Opposite:[[0,1],[1,0]],Model:w.db('Model')})
  return {...w,status:'complete',Owner,result}
}
