// B234. N09, Z04 et E3-10.
import {program} from './strates.mjs'
import {gridProof} from './chemins-gi02.mjs'
import {induction} from './induction-ga03.mjs'
import {names} from './archive.mjs'

const paths=program([[
  'Link k x y,Neighbor k x y',
  'Same x y,Cell x i j c,Cell y a b c',
  'Allowed i x y,Any i,Cell x a b c,Cell y u v d',
  'Allowed i x y,Match i,Same x y',
  'Allowed i x y,Tint i d,Cell x a b c,Cell y u v d',
  'At z x x,Zero z,Cell x a b c',
  'Witness j s x y,At i s x,Step i j k,Link k x y,Allowed j x y',
  'At j s y,Witness j s x y',
  'Result s y,End j,At j s y'
]])
// Une étape est un voisinage 4 ou 8, avec filtre optionnel sur la couleur d'arrivée.
export function network(rows,law){
  const p=gridProof(rows),Step=[],Any=[],Match=[],Tint=[]
  law.forEach(([mode,filter],i)=>{
    if(![4,8].includes(mode))throw Error('mode')
    Step.push([i,i+1,mode])
    if(filter===undefined)Any.push([i+1])
    else if(filter==='same')Match.push([i+1])
    else if(Number.isSafeInteger(filter))Tint.push([i+1,filter])
    else throw Error('couleur')
  })
  return paths({Cell:p('Cell'),Neighbor:p('Neighbor'),Step,Any,Match,Tint,Zero:[[0]],End:[[law.length]]})
}

const replay=program([[
  'Missing x,Start x,!Lemma x',
  'Break x a y,Lemma x,Edge x a y,!Lemma y',
  'Outside x,Lemma x,!Safe x',
  'Bad,Missing x','Bad,Break x a y','Bad,Outside x'
],[
  'Verified,Closed,!Bad'
]])
export function invariant(spec,claim){
  const {p,proof}=induction({...spec,goals:[],candidate:[]})
  const lemma=claim===undefined?proof('Invariant').flat():claim
  if(!lemma.every(x=>Number.isSafeInteger(x)&&x>=0&&x<spec.size))throw Error('sommet')
  const check=replay({Lemma:lemma.map(x=>[x]),Start:p('Initial'),Safe:p('Safe'),Edge:p('Edge'),Closed:p('Closed')})
  return {lemma,check,predecessors:p('Pred'),counter:p('Counterexample'),closed:p('Closed').length>0}
}

const join=program([[
  'Path x y,Rule x y','Path x z,Path x y,Rule y z',
  'Star x x,Term x','Star x y,Path x y',
  'Loop x,Path x x','Diverges x,Star x y,Loop y',
  'Active x,Rule x y',
  'Join x y z,Star x z,Star y z','Meet x y,Join x y z',
  'Leave x z y,Rule x y,Star y z'
],[
  'Peak x y z,Star x y,Star x z,!Meet y z',
  'LocalPeak x y z,Rule x y,Rule x z,!Meet y z',
  'Terminates x,Term x,!Diverges x',
  'Normal x y,Star x y,!Active y',
  'Bad x,Peak x y z','LocalBad x,LocalPeak x y z'
],[
  'Confluent x,Term x,!Bad x','Local x,Term x,!LocalBad x',
  'AnyBad,Bad x','AnyLocalBad,LocalBad x','AnyLoop,Loop x'
],[
  'Confluence,Ready,!AnyBad','LocalConfluence,Ready,!AnyLocalBad','Termination,Ready,!AnyLoop'
]])
export function reductions(terms,rules){
  const Term=names(terms),set=new Set(terms)
  for(const [x,y] of rules)if(!set.has(x)||!set.has(y))throw Error('terme')
  return join({Term,Rule:rules,Ready:[[]]})
}
