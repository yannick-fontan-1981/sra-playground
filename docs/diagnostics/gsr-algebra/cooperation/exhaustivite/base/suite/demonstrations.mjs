import {archive,archiveRules,names} from './archive.mjs'
import {program} from './strates.mjs'
import {ruleTables,instantiate,consequences} from './regles-gi02.mjs'
import {take} from './machines-gi02.mjs'

const visible=program([archiveRules])
// Un épisode est une structure close, jamais l'union de toutes les dates.
export function replay(spec,versions,budget=4096){
  names(versions.map(v=>v.id))
  const log=visible(archive(spec).facts)
  const records=new Map(spec.events.map(e=>[e.id,e]))
  const runs=[]
  for(const [id,origin,scope,time] of log('OriginOf')){
    const {domain,facts}=records.get(id)
    for(const head of facts)if(head.slice(1).some(x=>!domain.includes(x)))throw Error('fait non clos')
    for(const {id:version,rules} of versions){
      const run=consequences({domain,rules:[...rules,...facts.map(head=>({head}))]},
        {positive:true,budget:budget-1})
      if(run.status!=='complete')return {status:run.status}
      runs.push({id,origin,scope,time,version,proof:run.proof})
    }
  }
  return {status:'complete',runs}
}

// Chaque application réinstancie les variables de sa règle localement.
// La position 1 vérifie la conclusion elle-même. Les suivantes sont les prémisses.
const extract=program([[
  'Valid s,Leaf s',
  'Begin s r a z,Apply s r,Row r a,Zero z',
  'Pass s r a j,Link s j b,Claim b k,Match r a j k z,Zero z,Valid b',
  'Pass s r a j,Link s j s,First j,Claim s k,Match r a j k z,Zero z',
  'Read s r a i,Begin s r a i',
  'Read s r a j,Read s r a i,BodyNext r i j,Pass s r a j',
  'Instance s r a,Read s r a n,End r n',
  'Valid s,Instance s r a',
  'Used s,Goal s,Valid s',
  'Used b,Used s,Link s j b',
  'Premise b,Used b,Leaf b',
  'Expose b,Premise b','Expose b,Goal b,Used b',
  'Literal b p,Expose b,Claim b k,Head k p',
  'Position b i x,Used b,Claim b k,Fixed k z i x,Zero z',
  'Role b i s v,Used s,Apply s r,Link s j b,Variable r j i v',
  'Anchor b i x,Used s,Apply s r,Link s j b,Fixed r j i x',
  'Eq b i b i,Position b i x',
  'Eq b i c k,Role b i s v,Role c k s v',
  'Eq b i d l,Eq b i c k,Eq c k d l',
  'Bound b i x,Eq b i c k,Anchor c k x',
  'Pinned b i,Bound b i x',
  'Constant b i x,Expose b,Bound b i x'
],[
  'Parameter b i c k,Expose b,Eq b i c k,!Pinned b i',
  'Invalid s,Goal s,!Valid s'
]])
export function explain({domain,steps,goal},budget=4096){
  names(steps.map(s=>s.id))
  const rules=[],Claim=[],Leaf=[],Apply=[],Link=[]
  if(!steps.some(s=>s.id===goal))throw Error('conclusion absente')
  for(const {id,atom,rule,uses=[]} of steps){
    if(atom.slice(1).some(x=>!domain.includes(x)))throw Error('démonstration non close')
    Claim.push([id,rules.length]);rules.push({head:atom})
    if(!rule){
      if(uses.length)throw Error('feuille avec dépendance')
      Leaf.push([id]);continue
    }
    const {head,body=[]}=rule
    if(body.length!==uses.length)throw Error('nombre de prémisses')
    Apply.push([id,rules.length])
    rules.push({...rule,body:[head,...body]})
    ;[id,...uses].forEach((b,i)=>Link.push([id,i+1,b]))
  }
  const {raw}=ruleTables({domain,rules},true),ground=instantiate(raw,budget-1)
  if(ground.interrupted)return {status:'interrupted'}
  const {Variable,Fixed,BodyNext,End,Head}=raw
  const proof=extract({...take(ground,'Row Match'),Variable,Fixed,BodyNext,End,Head,
    Claim,Leaf,Apply,Link,Goal:[[goal]],Zero:[[0]],First:[[1]]})
  return {status:'complete',proof}
}
