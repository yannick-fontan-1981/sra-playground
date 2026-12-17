// B71. Un programme fixe E07 + S construit des croyances et décide
// le diagnostic sur des machines totales, sans liste de croyances en entrée.
import {program} from './strates.mjs'
import {winningRules} from './continu.mjs'

const solve=program([[
  'Less x y,Succ x y',
  'Less x z,Less x y,Succ y z',
  'Apart x y,Less x y',
  'Apart y x,Less x y',

  // Une case par hypothèse initiale. Une case écartée reste écartée.
  'Cell b i s,Zero b,Slot i s q',
  'Live b i q,Cell b i s,State s,Slot i t q',
  'Mixed b,Live b i q,Live b j r,Apart q r',
  'Fits b i q,Live b i q',
  'Fits b i q,Cell b i s,Dead s,Question q',
  'Consistent b i q,Fits b i q,Begin i',
  'Consistent b j q,Consistent b i q,After i j,Fits b j q',
  'Pure b,Consistent b i q,End i',

  // Row b t traite la croyance b avec t comme dernière adresse allouée.
  'Row b b,Zero b',
  'Finish b t,Row b t,Pure b',
  'Task b e t,Row b t,Mixed b,Start e',
  'Task b f t,Done b e t,Then e f',
  'Finish b t,Done b e t,Stop e',
  'Row c t,Finish b t,Link b c,Le c t',
  'Closed b,Finish b b',

  // Pour chaque geste et lecture, former le vecteur des successeurs.
  'Trial b e i u,Task b e t,Event e a o,Cell b i s,Move s a o u',
  'Trial b e i d,Task b e t,Event e a o,Cell b i s,Move s a v u,Apart o v,Dead d',
  'Trial b e i d,Task b e t,Cell b i d,Dead d',

  // Une coïncidence se prouve case par case. Un désaccord a un témoin.
  'Same b e j i,Trial b e i s,Cell j i s',
  'Common b e j i,Same b e j i,Begin i',
  'Common b e j i,Common b e j h,After h i,Same b e j i',
  'Match b e j,Common b e j i,End i',
  'Diff b e j,Trial b e i s,Cell j i u,Apart s u',
  'Fresh b e j,Diff b e j,Zero j',
  'Fresh b e k,Fresh b e j,Link j k,Diff b e k',

  // Seul appel au constructeur S. Il exige l'exclusion de toutes les adresses.
  'Append b e t +t,Task b e t,Fresh b e t',
  'Link t u,Append b e t u',
  'Cell u i s,Append b e t u,Trial b e i s',
  'Le b b,Zero b',
  'Le u u,Link t u',
  'Le j u,Le j t,Link t u',
  'Done b e u,Append b e t u',
  'Done b e t,Task b e t,Match b e j,Le j t',
  'Branch b a e j,Match b e j,Event e a o',
  'First b a e,Mixed b,Head a e',
  'Last b a e,Mixed b,Tail a e',
  'Next b a e f,Mixed b,More a e f',
  ...winningRules,

  // Le rang maximal utile est la dernière adresse. En partant des
  // croyances mixtes, chaque geste doit garder un contre-exemple.
  'Open b d,Mixed b,Zero d',
  'Bad b a d,Branch b a e j,Open j d',
  'Failed b a d,Bad b a d,Head a e,Start e',
  'Adjacent a c,Tail a e,Then e f,Head c f',
  'Failed b c d,Failed b a d,Adjacent a c,Bad b c d',
  'Open b u,Failed b a d,Tail a e,Stop e,Link d u',
  'Lost b,Open b d,Closed d'
]],{successor:true})

// Convention d'entrée. Numéros locaux des lectures et des réponses,
// listes ordonnées des cases et des couples (commande, lecture).
export function derive(initial,answers,tests,budget){
  const actions=Object.entries(tests),n=answers.length
  const valid=s=>Number.isInteger(s)&&s>=0&&s<n
  if(!initial.length||!initial.every(valid)||!actions.length)throw Error('départ ou gestes')
  const readings=new Map(),labels=new Map(),Move=[],Event=[],Head=[],Tail=[],More=[]
  function intern(map,v){
    if(typeof v!=='string'&&!Number.isSafeInteger(v))throw Error('symbole')
    if(!map.has(v))map.set(v,map.size)
    return map.get(v)
  }
  const Slot=initial.map((s,i)=>[i,s,intern(labels,answers[s])])
  const State=Array.from({length:n},(_,s)=>[s])
  for(const [a,table] of actions)for(const [s] of State){
    const [v,t]=table[s]??[]
    if(!valid(t)||answers[s]!==answers[t])throw Error('transition')
    Move.push([s,a,intern(readings,v),t])
  }
  for(const [a] of actions){
    Head.push([a,Event.length])
    for(const v of readings.values()){
      const e=Event.length
      if(v)More.push([a,e-1,e])
      Event.push([e,a,v])
    }
    Tail.push([a,Event.length-1])
  }
  const chain=(a,b)=>Array.from({length:b-a},(_,i)=>[i+a,i+a+1])
  const end=Slot.length-1,stop=Event.length-1
  const result=solve({State,Slot,Move,Event,Head,Tail,More,Dead:[[-1]],Zero:[[0]],
    Question:[...labels.values()].map(q=>[q]),Succ:chain(-1,Math.max(n,readings.size)-1),
    Begin:[[0]],End:[[end]],After:chain(0,end),Start:[[0]],Stop:[[stop]],Then:chain(0,stop)},budget)
  const complete=!result.interrupted&&result('Closed').length===1
  if(!complete)return {status:'interrompu'}
  const win=result('Win').some(([b])=>b===0)
  const lost=result('Lost').some(([b])=>b===0)
  if(win===lost)throw Error('verdict incomplet ou contradictoire')
  return {status:win?'garanti':'impossible',result,readings}
}
