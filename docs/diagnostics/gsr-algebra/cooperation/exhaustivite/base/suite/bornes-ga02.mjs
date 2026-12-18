// B147. Les comparaisons produisent des témoins, y compris en cas d'égalité.
import {program} from './strates.mjs'
import {exact,zero,one} from './rationnels-ga02.mjs'

const valid=program([[
  'Reversed i,Range i q,More q',
  'Unsafe,Divide,Left q,Right r,!More q,!Less r'
]])
const select=program([[
  'Larger i,Pair i j q,More q',
  'Smaller i,Pair i j q,Less q',
  'Conflict i j,Pair i j q,Less q'
],[
  'Min i,Item i,!Larger i',
  'Max i,Item i,!Smaller i'
]])
function extrema(c,gates){
  const Item=gates.map((_,i)=>[i])
  const Pair=gates.flatMap((a,i)=>gates.map((b,j)=>[i,j,c.cmp(a,b)]))
  const {tests:{Less,More},value}=c.solve()
  const proof=select({Pair,Item,Less,More})
  const bounds=['Min','Max'].map(key=>value(gates[proof(key)[0][0]]))
  return {proof,bounds}
}
export function interval(a,op,b){
  if(!['+','-','*','/'].includes(op)||a.length!==2||b.length!==2)throw Error('intervalle invalide')
  const v=exact(),z=v.input(zero)
  const [x,y]=[a,b].map(pair=>pair.map(t=>v.input(t)))
  const Range=[[0,v.cmp(...x)],[1,v.cmp(...y)]],Left=[[v.cmp(y[0],z)]],Right=[[v.cmp(y[1],z)]]
  const {tests:{Less,More}}=v.solve()
  const check=valid({Divide:op==='/'?[[]]:[],Range,Left,Right,Less,More})
  if(check('Reversed').length)throw Error('bornes inversées')
  if(check('Unsafe').length)return {status:'zero-in-divisor'}
  const c=exact(), corners=a.flatMap(s=>b.map(t=>{
    const left=c.input(s),right=c.input(t,op==='/')
    return op==='+'?c.add(left,right):op==='-'?c.add(left,c.neg(right)):c.mul(left,right)
  }))
  return {status:'exact',...extrema(c,corners)}
}
export function unitCost(lots){
  if(!lots.length)throw Error('aucun lot')
  const c=exact()
  const result=extrema(c,lots.map(([total,n])=>c.mul(c.input(total),c.input(['1',n]))))
  return {...result,status:result.proof('Conflict').length?'inconsistent':'unique'}
}

const verdict=program([[
  'Invalid i,Nonnegative i q,Less q',
  'Invalid i,AtMostOne i q,More q',
  'Certified i,Margin i q,Less q',
  'Clipped i,Bound i q,Less q'
],[
  'Use i,Bound i q,!Clipped i'
]])
// Étape affine sur la borne précédente. Le mode précise le sens des apports.
export function budget(mode,steps,{initial=zero,margin}={}){
  const error=mode==='error',conditional=mode==='conditional'
  if(!error&&!conditional&&mode!=='marginal')throw Error('garantie inconnue')
  if(!error&&(initial!==zero||margin!==undefined))throw Error('paramètres réservés aux erreurs')
  const c=exact(),z=c.input(zero),u=c.input(one)
  const Nonnegative=[],AtMostOne=[],Margin=[],Bound=[],prefix=[]
  const limit=margin===undefined?null:c.input(margin)
  if(limit)Nonnegative.push([-1,c.cmp(limit,z)])
  let previous=error?c.input(initial):u
  if(error)Nonnegative.push([0,c.cmp(previous,z)])
  function record(i){
    prefix.push(previous)
    Bound.push([i,c.cmp(previous,z)])
    if(limit)Margin.push([i,c.cmp(previous,limit)])
  }
  record(0)
  for(const [index,step] of steps.entries()){
    const i=index+1
    if(error){
      if(step.length!==2)throw Error('gain et erreur requis')
      const g=c.input(step[0]),e=c.input(step[1])
      Nonnegative.push([i,c.cmp(g,z)],[i,c.cmp(e,z)])
      previous=c.add(c.mul(g,previous),e)
    }else{
      const risk=c.input(step)
      Nonnegative.push([i,c.cmp(risk,z)])
      AtMostOne.push([i,c.cmp(risk,u)])
      previous=conditional?c.mul(previous,c.add(u,c.neg(risk))):c.add(previous,c.neg(risk))
    }
    record(i)
  }
  const {tests:{Less,More},value}=c.solve()
  const proof=verdict({Nonnegative,AtMostOne,Margin,Bound,Less,More})
  if(proof('Invalid').length)throw Error('hors domaine')
  const bounds=[]
  for(const [i] of proof('Use'))bounds[i]=value(prefix[i])
  for(const [i] of proof('Clipped'))bounds[i]=value(z)
  return {proof,bounds}
}
