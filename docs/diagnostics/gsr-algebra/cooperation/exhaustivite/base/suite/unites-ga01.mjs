// B144. Les appartenances relient des niveaux, jamais des échelles.
import {program} from './strates.mjs'
import {name,names} from './archive.mjs'
import {positions,unifyTerms} from './termes.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'

const requests=program([['Check a b,Typed a,Typed b']])
const routes=program([[
  'Above a b,Part a b','Above a c,Above a b,Part b c',
  'LevelLink a x b y,Above a b,Level a x,Level b y',
  'SameLevel a b,Level a x,Level b x',
  'Loop a,Above a a',
  'Earlier a b,Next a b','Earlier a c,Earlier a b,Next b c',
  'Prior a b,Following a b','Prior a c,Prior a b,Following b c',
  'Arc e a b n d,Link e a b n d,Compatible a b',
  'Arc e b a d n,Link e a b n d,Compatible a b',
  'By a a z,Typed a,Zero z',
  'By a b j,By a b i,Step i j',
  'By a c j,Arc e a b n d,By b c i,Step i j',
  'Connected a b,By a b i',
  'Preceded a,Connected a b,Earlier b a'
],[
  'Root a,Typed a,!Preceded a',
  'Target a t,Connected a t,Root t',
  'Route e a b n d,Target a t,Arc e a b n d,By b t i,Step i j,!By a t i',
  'Ignored e,Link e a b n d,!Compatible a b',
  'Alternative e,Route e a b n d,Route f a c u v,Prior f e'
],[
  'Hop e a b n d,Route e a b n d,!Alternative e',
  'Verify e a b n d,Link e a b n d,Compatible a b'
]])
const qualify=program([[
  'Conflict e a,Check e a q,Less q',
  'Conflict e a,Check e a q,More q',
  'Ambiguous x,Conflict e a,Connected x a',
  'Known q,Query q a b,Typed a,Typed b'
],[
  'Incompatible q,Query q a b,Known q,!Compatible a b',
  'Missing q,Query q a b,!Known q',
  'Missing q,Query q a b,Compatible a b,!Connected a b',
  'Disputed q,Query q a b,Connected a b,Ambiguous a',
  'Allowed q,Query q a b,Connected a b,!Ambiguous a'
]])
const next=xs=>xs.slice(1).map((v,i)=>[xs[i],v])
const binary=(s,positive=false)=>{
  if (typeof s!=='string'||!/^[01]+$/.test(s)||(positive&&!s.includes('1'))) throw Error('rapport invalide')
}
function calibrate(spec) {
  const {units,links,parts=[]}=spec
  const ids=units.map(u=>u.id), known=new Set(ids)
  names(ids)
  const Typed=[], dimensions=new Map()
  for (const {id,level,type} of units) {
    if (!name(level)) throw Error('niveau absent')
    if (type===null) continue
    const {Var,Bind}=positions(type)
    if (Var.length||Bind.length) throw Error('type non clos')
    Typed.push([id])
    dimensions.set(id,type)
  }
  const Compatible=[]
  for (const [a,b] of requests({Typed})('Check'))
    if (unifyTerms(dimensions.get(a),dimensions.get(b)).matched) Compatible.push([a,b])
  const Link=links.map(([a,b,n,d],i)=>{
    if (!known.has(a)||!known.has(b)) throw Error('unité absente')
    binary(n,true);binary(d,true)
    return [i,a,b,n,d]
  })
  if (!parts.every(p=>p.length===2 && p.every(u=>known.has(u)))) throw Error('niveau invalide')
  const tree=routes({Typed,Part:parts,Level:units.map(u=>[u.id,u.level]),Compatible,Link,Next:next(ids),Zero:[[0]],
    Step:next(ids.map((_,i)=>i)),Following:next(links.map((_,i)=>i))})
  if (tree('Loop').length) throw Error('composition cyclique')
  // Câblage du DAG choisi par Hop. Aucun calcul de produit en JavaScript.
  const {word,times,ask,run}=binaryCircuit()
  const one=word('1'), scale=new Map(tree('Root').map(([a])=>[a,[one,one]]))
  const hops=new Map(tree('Hop').map(([,a,b,n,d])=>[a,[b,n,d]]))
  function gates(a) {
    if (!scale.has(a)) {
      const [b,n,d]=hops.get(a), [p,q]=gates(b)
      scale.set(a,[times(word(n),p),times(word(d),q)])
    }
    return scale.get(a)
  }
  const checks=tree('Verify').map(([e,a,b,n,d])=>{
    const [p,q]=gates(a),[u,v]=gates(b)
    return [e,a,ask(times(times(p,v),word(d)), times(times(q,u),word(n)))]
  })
  const {output,order}=run()
  const {Less,More}=signs(order)
  return {known,tree,Typed,Compatible,Check:checks,Less,More,
    scales:new Map([...scale].map(([a,gs])=>[a,gs.map(g=>output.get(g))]))}
}

// Les mesures sont [unité, signe, numérateur, dénominateur], mots binaires.
// Le résultat est dans l'unité gauche, sous la forme exacte (p - m) / d.
export function quantities(spec) {
  const {known,tree,Typed,Compatible,Check,Less,More,scales}=calibrate(spec)
  const Query=spec.queries.map((row,i)=>{
    if (row.length!==2) throw Error('paire requise')
    for (const [u,s,n,d] of row) {
      if (!known.has(u)||!['+','-'].includes(s)) throw Error('mesure invalide')
      binary(n);binary(d,true)
    }
    return [i,row[0][0],row[1][0]]
  })
  const proof=qualify({Typed,Compatible,Check,Less,More,Query,Connected:tree('Connected')})
  const {word,times,plus,zero,ask,run}=binaryCircuit()
  const pending=proof('Allowed').map(([i])=>{
    const [[a,sa,na,da],[b,sb,nb,db]]=spec.queries[i]
    const [an,ad]=scales.get(a).map(word),[bn,bd]=scales.get(b).map(word)
    const n=times(bn,ad),d=times(bd,an)
    const left=times(word(na),times(word(db),d)),right=times(word(nb),times(word(da),n))
    const signed=(g,s)=>s==='+'?[g,zero]:[zero,g]
    const [x,y]=signed(left,sa),[u,v]=signed(right,sb)
    return {i,a,test:ask(plus(x,v),plus(u,y)),
      gates:[plus(x,u),plus(y,v),times(word(da),times(word(db),d))]}
  })
  const {output,order}=run()
  const results=pending.map(({i,a,test,gates})=>({id:i,unit:a,order:order.get(test),
    sum:gates.map(g=>output.get(g))}))
  return {proof,tree,results}
}
