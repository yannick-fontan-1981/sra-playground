// B108. Anti-unification de deux termes clos. Une paire ordonnée de
// sous-termes désigne la même variable à toutes ses occurrences.
import {program} from './strates.mjs'
import {positions,different,slots} from './termes.mjs'

const compare=[
  'Similar x y,Fun x f,Fun y f',
  'Apart x y,Fun x f,Fun y g,Different f g',
  'Apart x y,Edge x p a,Edge y p b,Apart a b',
  'Same x y,Similar x y,Leaf x',
  'EqualArg x y p,Similar x y,Edge x p a,Edge y p b,Same a b',
  'Prefix x y p,EqualArg x y p,Start x p',
  'Prefix x y q,Prefix x y p,After x p q,EqualArg x y q',
  'Same x y,Prefix x y p,End x p',
  'Visit x y,RootPair x y',
  'Visit a b,Visit x y,Similar x y,Edge x p a,Edge y p b'
]
const solve=program([[...compare,
  'Skip x i,Apart x i,First i',
  'Skip x j,Skip x i,Next i j,Apart x j',
  'Name x i,Same x i,First i',
  'Name x j,Skip x i,Next i j,Same x j',
  'Keep x y f,Visit x y,Similar x y,Rigid x f',
  'Child x y p a b,Keep x y f,Edge x p a,Edge y p b',
  // Un désaccord dans un descendant ne remplace pas le constructeur courant.
  'Hole x y a b,Visit x y,Fun x f,Fun y g,Different f g,Name x a,Name y b',
  'Hole x y a b,Visit x y,Symbolic x,Similar x y,Name x a,Name y b'
]])

export function generalize(left,right){
  const {Fun,Var,Bind,Edge,Root,Next}=positions(left,right)
  if(Var.length||Bind.length)throw Error('termes clos requis')
  return solveGeneralization({Fun,Edge,Root,Next})
}

// Les variables des deux exemples ouverts sont des feuilles syntaxiques.
// La troisième colonne de leur étiquette les distingue des constantes.
export function generalizeOpen(left,right){
  const {Fun,Var,Bind,Edge,Root,Next}=positions(left,right)
  if(Bind.length)throw Error('termes libres requis')
  const leaves=Var.map(([x,v])=>[x,JSON.stringify([v,0,'var'])])
  return solveGeneralization({Rigid:Fun,Symbolic:Var.map(([x])=>[x]),Fun:[...Fun,...leaves],Edge,Root,Next})
}
function solveGeneralization({Fun,Edge,Root,Next,Rigid=Fun,Symbolic=[]}){
  const root=Root.map(r=>r[1])
  const p=solve({Rigid,Symbolic,Fun,Edge,Next,...slots(Fun),First:[[0]],RootPair:[root],
    Different:different(Fun.map(r=>r[1]))})
  return {root,keep:p('Keep'),children:p('Child'),holes:p('Hole')}
}

// Décodeur du banc. Le graphe relationnel précédent est la sortie du calcul.
export function pattern({root,keep,children,holes}){
  const nodes=new Map()
  for(const [x,y,a,b] of holes)nodes.set([x,y].join(),{variable:[a,b].join()})
  for(const [x,y,f] of keep){
    const [symbol,n]=JSON.parse(f)
    nodes.set([x,y].join(),n?[symbol]:symbol)
  }
  for(const [x,y,p,a,b] of children)nodes.get([x,y].join())[p+1]=nodes.get([a,b].join())
  return nodes.get(root.join())
}

// B112. Rejouer un motif sur un terme clos. Les chemins sont imposés.
// Un préfixe certifie la cohérence de chaque variable, puis un second
// préfixe certifie toutes les positions du motif, sans test d'absence.
const replay=program([[...compare,
  'At x v a,Visit x a,Var x v',
  'Agree x i,At x v a,Fun i f',
  'Agree x i,At x v a,Var i w,Distinct v w',
  'Agree x i,At x v a,At i v b,Same a b',
  'Checked x i,Agree x i,First i',
  'Checked x j,Checked x i,Next i j,Agree x j',
  'OK x,Checked x i,Last i',
  'OK x,Visit x y,Similar x y',
  'Through x,First x,OK x',
  'Through y,Through x,Next x y,OK y',
  'Yes,Through i,Last i',
  'No,Visit x y,Fun x f,Fun y g,Different f g',
  'No,At x v a,At i v b,Apart a b',
  'Binding v a,Yes,At x v a'
]])
export function matchClosed(template,target){
  const {Fun,Var,Bind,Edge,Root,Next}=positions(template,target)
  const {matched,bindings}=replayPositions({Fun,Var,Bind,Edge,Root,Next})
  return {matched,bindings}
}

export function replayPositions({Fun,Var,Bind,Edge,Root,Next}){
  const root=Root.map(r=>r[1]),end=root[1]-1
  if(Bind.length||Var.some(([i])=>i>end))throw Error('cible close et motif libre requis')
  const proof=replay({Fun,Var,Edge,Next:Next.slice(0,end),...slots(Fun),
    First:[[0]],Last:[[end]],RootPair:[root],Different:different(Fun.map(r=>r[1])),
    Distinct:different(Var.map(r=>r[1]))})
  const yes=!!proof('Yes').length,no=!!proof('No').length
  if(yes===no)throw Error('certificat manquant ou contradictoire')
  return {matched:yes,bindings:proof('Binding'),proof}
}
