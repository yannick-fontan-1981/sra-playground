// B183. Un sommet par configuration conjointe. Deux chemins peuvent
// partager la suite seulement si toutes les identités ont le même état.
import {assign} from './contraintes-gi04.mjs'
import {take} from './machines-gi02.mjs'
import {program} from './strates.mjs'
import {names,name} from './archive.mjs'
import {different} from './termes.mjs'
import {ticks} from './correspondances-gi01.mjs'

const paths=program([[
  'At h x p l,Value h x s,Live s p l',
  'Fact h p k v,Value h x s,Live s p l,Property s k v',
  'AliveAt h x p,At h x p l',
  'Both h x y,At h x p l,At h y q b,Distinct x y',
  'Collision h p,At h x p a,At h y p b,Distinct x y',
  'Shown h p l,At h x p l',
  'StartBad h,Value h x s,!Initial x s'
],[
  'Unseen i h p,Seen i p l,Solution h,!Shown h p l',
  'Unexpected i h p,Frame i,Shown h p l,!Mask i p,!Seen i p l',
  'Bad i h,Unseen i h p','Bad i h,Unexpected i h p','Bad i h,Frame i,Collision h p'
],[
  'Fits i h,Frame i,Solution h,!Bad i h',
  'Join i h g,Next i j,Fits i h,Fits j g',
  'Forbidden i h g,Join i h g,Value h x s,Value g x t,!Move i s t',
  'Forbidden i h g,Joint i x s t y u v,Value h x s,Value g x t,Value h y u,Value g y v'
],[
  'Arc i h j g,Join i h g,Next i j,!Forbidden i h g',
  'Forward z h,Zero z,Fits z h,!StartBad h',
  'Forward j g,Forward i h,Arc i h j g',
  'Back i h,Last i,Fits i h',
  'Back i h,Arc i h j g,Back j g',
  'Visit i h,Forward i h,Back i h',
  'Step i h j g,Forward i h,Arc i h j g,Back j g',
  'Exists,Visit i h',
  'Object i p x,Visit i h,At h x p l',
  'Possible i p k v,Visit i h,Fact h p k v',
  // Garder la configuration d'origine pour ne pas combiner des marges.
  'Trace i h i h,Visit i h,Question i p t q',
  'Trace i h j g,Trace i h k f,Step k f j g',
  'Ends i h t g x y,Question i p t q,Trace i h t g,At h x p a,At g y q b',
  'Continuous i h t g x,Ends i h t g x x',
  'Other i h t g x y,Ends i h t g x y,Distinct x y',
  'Separate i h i h x y,Question i p t q,Visit i h,At h x p a,Value h y u,Waiting u',
  'Separate i h j g x y,Separate i h k f x y,Step k f j g,!Both g x y',
  'Overlap i h j g x y,Separate i h k f x y,Step k f j g,Both g x y',
  'Overlap i h j g x y,Overlap i h k f x y,Step k f j g',
  'Replaced i h t g x y,Other i h t g x y,Separate i h t g x y,Value g x v,Retired v',
  'HasSame,Continuous i h t g x','HasOther,Other i h t g x y',
  'HasReplacement,Replaced i h t g x y'
],[
  'Impossible,Ready,!Exists',
  'Counter i p k v,Possible i p k v,Visit i h,!Fact h p k v',
  'Alternative i p x,Object i p x,Visit i h,!AliveAt h x p',
  'Exchange i h t g x y,Other i h t g x y,!Replaced i h t g x y',
  'Exchange i h t g x y,Other i h t g x y,Overlap i h t g x y',
  'HasExchange,Exchange i h t g x y',
  'SameOnly,HasSame,!HasOther',
  'OtherOnly,HasOther,!HasSame',
  'Ambiguous,HasSame,HasOther'
],[
  'Certain i p k v,Possible i p k v,!Counter i p k v',
  'Identified i p x,Object i p x,!Alternative i p x',
  'ReplacementOnly,HasReplacement,!HasSame,!HasExchange',
  'ExchangeOnly,HasExchange,!HasSame,!HasReplacement',
  'MixedCause,HasExchange,HasReplacement'
]])

export function follow({tokens,states,frames,initial,moves,forbidden=[],constraints=[],question},budget=4096){
  names(tokens)
  if(!frames.length||!states.length)throw Error('journal vide')
  const ids=states.map(s=>s.id),stages=new Map(),Live=[],Waiting=[],Retired=[],Property=[]
  names(ids)
  for(const {id,kind='live',place,look,properties=[]} of states){
    const stage=['waiting','live','retired'].indexOf(kind)
    if(stage<0)throw Error('phase')
    stages.set(id,stage)
    if(kind==='waiting')Waiting.push([id])
    if(kind==='retired')Retired.push([id])
    if(kind==='live'){
      if(!name(place)||!name(look))throw Error('observation')
      Live.push([id,place,look])
      names(properties.map(([k])=>k))
      for(const [k,v] of properties)Property.push([id,k,v])
    }
  }
  const Seen=[],Mask=[],Question=[],n=frames.length
  frames.forEach(({seen,mask=[]},i)=>{
    names(seen.map(([p])=>p));names(mask)
    for(const [p,l] of seen){
      if(mask.includes(p)||!name(l))throw Error('masque incohérent')
      Seen.push([i,p,l])
    }
    for(const p of mask)Mask.push([i,p])
  })
  for(const [x,s] of initial)if(!tokens.includes(x)||!stages.has(s))throw Error('origine')
  for(const [i,s,t] of moves){
    if(!Number.isInteger(i)||i<0||i>=n-1||!stages.has(s)||!stages.has(t)||
      stages.get(s)>stages.get(t))throw Error('transition ou résurrection')
  }
  for(const [i,x,s,t,y,u,v] of forbidden)
    if(!Number.isInteger(i)||i<0||i>=n-1||![x,y].every(a=>tokens.includes(a))||
      ![s,t,u,v].every(a=>stages.has(a)))throw Error('couplage')
  if(question){
    const [i,p,j,q]=question
    if(!Number.isInteger(i)||!Number.isInteger(j)||i>=j||
      !frames[i]?.seen.some(([x])=>x===p)||!frames[j]?.seen.some(([x])=>x===q))
      throw Error('observations requises')
    Question.push([i,p,j,q])
  }
  const config=assign(tokens,ids,constraints,false,budget)
  if(!config.proof)return config
  const proof=paths({...take(config.proof,'Solution Value'),Live,Waiting,Retired,Property,
    Initial:initial,Move:moves,Joint:forbidden,Distinct:different(tokens),Seen,Mask,Question,
    Zero:[[0]],Last:[[n-1]],Frame:frames.map((_,i)=>[i]),Next:ticks(n-1),Ready:[[]]})
  return {status:'complete',proof}
}
