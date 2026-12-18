// B153. Le graphe syntaxique B116 reste partagé entre les situations.
// Un état sémantique contient la vérité brute et une marque de concordance.
import {chart} from './derivations-gi04.mjs'
import {program} from './strates.mjs'
import {name,names} from './archive.mjs'

const End=[[0,0,0],[1,0,1],[0,1,1],[1,1,0]]
const And=[[0,0,0],[0,1,0],[1,0,0],[1,1,1]]
const Or=[[0,0,0],[0,1,1],[1,0,1],[1,1,1]]
const compose=program([[
  'Permit i l,Local i l','Permit i l,Any i,Language l',
  'Word i w l h f d,Leaf h i j n w,Lex w l h f d,Permit i l',
  'Known i,Word i w l h f d',
  'Test x y f o,Feature f,Fact x y f,One o',
  'Test x y f z,Scene x y,Feature f,!Fact x y f,Zero z',
  'Test x y z o,Scene x y,Zero z,One o',
  'Merge k a b c d e z,Both k,End a b u,End c d v,And u v e,Zero z',
  'Merge k a b c d e z,Either k,End a b u,End c d v,Or u v e,Zero z',
  'Merge k a b c d e z,Negate k,End a b u,End c d v,Flip v w,And u w e,Zero z',
  'Merge k a b c d e m,Concord k,And a c e,Or b d m',
  'Atom h i j x y w l f a d,Word i w l h f d,Leaf h i j n w,Test x y f a',
  'Value h i j x y a d,Atom h i j x y w l f a d',
  'Join h i j x y a d k u m b e v c f,Split h i j n u m t v s,Rule h u v k,Value u i m x y b e,Value v m j x y c f,Merge k b e c f a d',
  'Value h i j x y a d,Join h i j x y a d k u m b e v c f',
  'Contrast h i m j x y b c,Join h i j x y a d k u m p e v q f,ContrastOp k,End p e b,End q f c',
  'Reading x y b,Root h i j,Value h i j x y a d,End a d b',
  'Parsed,Reading x y b',
  'Possible x y,Reading x y o,One o',
  'Goal h x y,Root h i j,Possible x y',
  'Opposed x y,Reading x y z,Zero z',
  'Disputed x y,Possible x y,Opposed x y',
  'Feasible,Possible x y'
],[
  'Certain x y,Possible x y,!Opposed x y',
  'RobustGoal h x y,Root h i j,Certain x y',
  'UnknownToken i,Position i,!Known i',
  'Unparsed,!Parsed',
  'Impossible,Parsed,!Feasible'
]])
const ops=['and','or','negate','concord','contrast']
export function interpret({tokens,lexicon,rules,start},domain){
  const {Scene,Fact,features,closed}=domain
  if(closed!==true||!Scene.length||!tokens.length||!name(start))throw Error('domaine clos et texte non vide requis')
  const keys=new Set(Scene.map(pair=>JSON.stringify(pair)))
  if(Scene.some(pair=>pair.length!==2)||keys.size!==Scene.length||
    !Fact.every(([x,y,f,...rest])=>!rest.length&&features.includes(f)&&keys.has(JSON.stringify([x,y]))))
    throw Error('situation invalide')
  const Feature=names(features),Lex=[],read=[],Language=[],Any=[],Local=[]
  for(const row of lexicon){
    const [word,lang,cat,f,d]=row
    if(row.length!==5||![word,lang,cat].every(name)||!(f===null||features.includes(f))||
      ![0,1].includes(d))throw Error('entrée lexicale invalide')
    Lex.push([word,lang,cat,f??0,d])
    read.push([cat,word])
    Language.push([lang])
  }
  if(!rules.every(r=>r.length===4&&r.slice(0,3).every(name)&&ops.includes(r[3])))throw Error('règle invalide')
  const arcs=tokens.map((token,i)=>{
    if(name(token)){Any.push([i]);return [i,token,i+1]}
    if(!Array.isArray(token)||token.length!==2||!token.every(name))throw Error('segment invalide')
    Local.push([i,token[1]])
    return [i,token[0],i+1]
  })
  const syntax=chart({read,rules:rules.map(r=>r.slice(0,3))},arcs,tokens.length)
  return compose({Scene,Fact,Feature,Lex,Language,Any,Local,Position:arcs.map(([i])=>[i]),
    Leaf:syntax.leaves,Split:syntax.splits,Rule:rules,Root:[[start,0,tokens.length]],
    Zero:[[0]],One:[[1]],End,And,Or,Flip:[[0,1],[1,0]],Both:[['and'],['contrast']],
    Either:[['or']],Negate:[['negate']],Concord:[['concord']],ContrastOp:[['contrast']]})
}

// Le second champ vaut 0 pour un monde simple et désigne la cible pour un arc.
export function situations({worlds,features,facts,closed}){
  names(features)
  if(!facts.every(r=>r.length===2&&worlds.includes(r[0])&&features.includes(r[1])))throw Error('fait inconnu')
  return {Scene:names(worlds).map(([x])=>[x,0]),Fact:facts.map(([x,f])=>[x,0,f]),features,closed:closed===true}
}
