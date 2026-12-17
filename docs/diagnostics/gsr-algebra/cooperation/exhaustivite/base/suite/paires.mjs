// B76. Certificats suffisants pour un diagnostic à partir des seules
// paires. Les rangs sont les positions des états existants.
import {derive} from './file.mjs'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const run=program([[
  'Lt x y,Next x y',
  'Lt x z,Lt x y,Next y z',
  'Ne x y,Lt x y',
  'Ne y x,Lt x y',
  'Split s t a,Move s a v u,Move t a w z,Ne v w',
  'Together s t a u z,Move s a v u,Move t a v z',
  'Diff s t,Split s t a',
  'Diff s t,Together s t a u z,Diff u z',

  // Égalité sur tous les mots jusqu'au rang d, puis à stabilisation.
  'Agree s t d,State s,State t,Zero d',
  'EqualStep s t a d,Together s t a u z,Agree u z d',
  'Prefix s t a d,EqualStep s t a d,Head a',
  'Prefix s t b d,Prefix s t a d,More a b,EqualStep s t b d',
  'Agree s t e,Prefix s t a d,Tail a,Depth d e',
  'Equal s t,Agree s t d,End d',
  'Impossible,Initial s,Initial t,Label s v,Label t w,Ne v w,Equal s t',
  // Chaque premier geste laisse une branche avec deux réponses devenues
  // indiscernables, éventuellement une paire différente pour chaque geste.
  'Fatal a,Initial s,Initial t,Label s v,Label t w,Ne v w,Together s t a u z,Equal u z',
  'Blocked a,Fatal a,Head a',
  'Blocked b,Blocked a,More a b,Fatal b',
  'Impossible,Blocked a,Tail a',

  // Une commande sûre ne peut fusionner une paire séparable utile.
  'Preserve s t a,Label s v,Label t v,Action a',
  'Preserve s t a,Equal s t,Action a',
  'Preserve s t a,Split s t a',
  'Preserve s t a,Together s t a u z,Diff u z',
  'Through a p,Preserve s t a,Pair p s t,First p',
  'Through a q,Through a p,Later p q,Pair q s t,Preserve s t a',
  'Safe a,Through a p,Last p',

  // Un mot de gestes sûrs peut séparer une paire. Le tout premier
  // geste peut être quelconque s'il prépare toutes les branches.
  'Separate s t,Safe a,Split s t a',
  'Separate s t,Safe a,Together s t a u z,Separate u z',
  // Une branche réduite à deux états peut utiliser n'importe quel
  // mot qui les sépare, même si ce mot détruit une autre distinction.
  'Candidate a v u z,Test p s t,Move s a v u,Move t a v z,Diff u z',
  'Fits a v u z i,Candidate a v u z,Slot i s,Move s a v u',
  'Fits a v u z i,Candidate a v u z,Slot i s,Move s a v z',
  'Fits a v u z i,Candidate a v u z,Slot i s,Move s a w j,Ne v w',
  'Cover a v u z i,Fits a v u z i,Begin i',
  'Cover a v u z j,Cover a v u z i,Across i j,Fits a v u z j',
  'Ready s t a,Cover a v u z i,Final i,Move s a v u,Move t a v z',
  'Ready s t a,Label s v,Label t v,Action a',
  'Ready s t a,Split s t a',
  // Préserver Diff ne suffit pas si la suite exige une commande dangereuse.
  // Toutes les distinctions utiles doivent être réalisables avec Safe seul.
  'Covered s t,Label s v,Label t v',
  'Covered s t,Equal s t',
  'Covered s t,Separate s t',
  'PrefixSafe p,First p,Pair p s t,Covered s t',
  'PrefixSafe q,PrefixSafe p,Later p q,Pair q s t,Covered s t',
  'Complete,PrefixSafe p,Last p',
  'Ready s t a,Complete,Together s t a u z,Separate u z',
  'Checked a p,Ready s t a,Test p s t,Begin p',
  'Checked a q,Checked a p,After p q,Test q s t,Ready s t a',
  'Good a,Checked a p,Finish p',
  'Guaranteed,Good a'
]])

export function pairs(initial,answers,tests){
  const n=answers.length,states=range(n),actions=Object.keys(tests)
  if(!initial.length||!actions.length||!initial.every(s=>states.includes(s)))throw Error('entrée')
  const symbols=new Map(),Move=[]
  function code(x){
    if(!Number.isSafeInteger(x)&&typeof x!=='string')throw Error('symbole')
    if(!symbols.has(x))symbols.set(x,symbols.size)
    return symbols.get(x)
  }
  for(const a of actions)for(const s of states){
    const [o,t]=tests[a][s]??[]
    if(!states.includes(t)||answers[s]!==answers[t])throw Error('transition')
    Move.push([s,a,code(o),t])
  }
  const Label=states.map(s=>[s,code(answers[s])])
  const chain=xs=>xs.slice(1).map((v,i)=>[xs[i],v])
  const list=xs=>xs.map(x=>[x])
  const cross=xs=>xs.flatMap((s,i)=>xs.map((t,j)=>[i*xs.length+j,s,t]))
  const Pair=cross(states),Test=cross(initial)
  const r=run({Label,Move,State:list(states),Initial:list(initial),Action:list(actions),
    Zero:[[0]],End:[[n-1]],Depth:chain(states),Next:chain(range(symbols.size)),
    Head:[[actions[0]]],Tail:[[actions.at(-1)]],More:chain(actions),
    Pair,First:[[0]],Last:[[Pair.length-1]],Later:chain(range(Pair.length)),
    Slot:initial.map((s,i)=>[i,s]),Across:chain(range(initial.length)),Final:[[initial.length-1]],
    Test,Begin:[[0]],Finish:[[Test.length-1]],After:chain(range(Test.length))})
  const yes=r('Guaranteed').length,no=r('Impossible').length
  if(yes&&no)throw Error('contradiction')
  return {status:yes?'garanti':no?'impossible':'indéterminé',proof:r}
}

// Le verdict seul est demandé. Les certificats intermédiaires ne donnent
// ni l'arbre entier ni le coût minimax du diagnostic.
export function decide(initial,answers,tests,addressBudget){
  const quick=pairs(initial,answers,tests)
  if(quick.status!=='indéterminé')return {status:quick.status,source:'B76'}
  const full=derive(initial,answers,tests,addressBudget)
  return {status:full.status,source:'B71'}
}
