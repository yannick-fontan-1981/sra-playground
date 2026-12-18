// B234. Z05. Modèle fini prédicatif, tables dans l'ordre du domaine.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {natural} from './echelle-ga06.mjs'
import {interrupted} from './logique-gi01.mjs'

const formation=program([[
  'Below i j,Succ i j','Below i k,Below i j,Succ j k',
  'Allowed i i,Level i','Allowed i j,Below i j',
],[
  'Error x y,Needs x y,Rank x a,Rank y b,!Allowed b a',
  'Error x y,Code x y,Rank x a,Rank y b,!Below b a'
]])
const extend=program([['Join i v,Prefix i,Member v']])
const check=program([[
  'Value i t x,Literal i t x,Member t x',
  'Value i u y,Apply i j k,Value j t f,Value k s x,Pi t s,At t f x u y',
  'Verified,Target i t,Value i t x'
]])
const encode=x=>{
  if(typeof x==='string'&&x.length)return JSON.stringify(x)
  if(!Array.isArray(x))throw Error('valeur')
  return '['+x.map(encode).join(',')+']'
}
// Les univers finis contiennent uniquement les codes déclarés, toujours de niveau inférieur.
export function dependent({types,term,goal},budget=4096){
  natural(budget)
  names(types.map(t=>t.id))
  const prior=new Set(),Needs=[],Code=[],Rank=[],Level=[[0]],Succ=[]
  for(const {id,level,atoms,codes,domain,fibers} of types){
    natural(level)
    if(level>budget)return interrupted
    while(Level.length<=level){Succ.push([Level.length-1,Level.length]);Level.push([Level.length])}
    Rank.push([id,level])
    if([atoms,codes,domain].filter(x=>x!==undefined).length!==1)throw Error('formation')
    if(atoms!==undefined)names(atoms)
    if(codes!==undefined)names(codes)
    const refs=codes??(atoms?[]:[domain,...fibers])
    for(const x of refs){
      if(!prior.has(x))throw Error('type absent ou récursif')
      if(codes)Code.push([id,x])
      else Needs.push([id,x])
    }
    prior.add(id)
  }
  const ranks=formation({Level,Succ,Rank,Needs,Code})
  if(ranks('Error').length)return {status:'ill-formed',ranks}
  const values=new Map(),Member=[],Pi=[],At=[]
  for(const {id,atoms,codes,domain,fibers} of types){
    let rows=atoms??codes
    if(rows===undefined){
      const xs=values.get(domain)
      if(xs.length!==fibers.length)throw Error('famille incomplète')
      Pi.push([id,domain])
      rows=[[]]
      for(const u of fibers){
        const choices=values.get(u)
        if(rows.length*choices.length>budget)return interrupted
        const p=extend({Prefix:rows.map((_,i)=>[i]),Member:choices.map((_,i)=>[i])})
        rows=p('Join').map(([i,j])=>[...rows[i],choices[j]])
      }
      for(const row of rows)row.forEach((v,i)=>At.push([id,encode(row),encode(xs[i]),fibers[i],encode(v)]))
    }
    if(rows.length>budget)return interrupted
    values.set(id,rows)
    for(const v of rows)Member.push([id,encode(v)])
  }
  const Literal=[],Apply=[]
  let count=0
  function visit(t){
    if(!Array.isArray(t)||t.length!==3)throw Error('terme')
    const [op,a,b]=t,i=count++
    if(op==='value')Literal.push([i,a,encode(b)])
    else if(op==='app')Apply.push([i,visit(a),visit(b)])
    else throw Error('terme')
    return i
  }
  const proof=check({Literal,Apply,Member,Pi,At,Target:[[visit(term),goal]]})
  return {status:'complete',values,proof,valid:proof('Verified').length===1}
}
