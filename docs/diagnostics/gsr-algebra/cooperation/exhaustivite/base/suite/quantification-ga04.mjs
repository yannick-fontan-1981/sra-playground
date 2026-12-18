// B156. A = restriction, B = portée. Les quatre régions, dans l'ordre,
// sont A∩B, A sans B, B sans A et le complément de leur union.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {positions} from './termes.mjs'

const solve=program([[
  'Le i i,Pos i','Le i k,Le i j,Next j k',
  'Lt i k,Next i j,Le j k',
  'Sum x z x,Pos x,Zero z',
  'Sum x j v,Sum x i u,Next i j,Next u v',
  'Cells a b c d,End n,Sum x y n,Sum a b x,Sum c d y',
  'Part a b c d i k,Cells a b c d,Next i j,Le j a,Hit k',
  'Part a b c d i k,Cells a b c d,Sum a b t,Next i j,Le a i,Le j t,Miss k',
  'Part a b c d i k,Cells a b c d,Sum a b t,Sum t c u,Next i j,Le t i,Le j u,Other k',
  'Part a b c d i k,Cells a b c d,Sum a b t,Sum t c u,Next i j,Le u i,Outside k',
  'Value a b c d i a,Cells a b c d,Region i k,Hit k',
  'Value a b c d i b,Cells a b c d,Region i k,Miss k',
  'Value a b c d i c,Cells a b c d,Region i k,Other k',
  'Value a b c d i d,Cells a b c d,Region i k,Outside k',
  'Value a b c d i v,Cells a b c d,Constant i v',
  'Eval a b c d i t,Compare i x y k,Value a b c d x u,Value a b c d y v,Order k u v t',
  'Order k x y t,Less k,Lt x y,One t','Order k x y z,Less k,Le y x,Zero z',
  'Order k x x t,Equality k,Pos x,One t',
  'Order k x y z,Equality k,Lt x y,Zero z','Order k y x z,Equality k,Lt x y,Zero z',
  'Eval a b c d i t,Unary i x,Eval a b c d x u,Flip u t',
  'Eval a b c d i t,Binary i x y k,Eval a b c d x u,Eval a b c d y v,Truth k u v t',
  'Holds q a b c d t,Formula q i,Eval a b c d i t',
  // Les quatre types d'ajout d'un individu dans une seule position.
  'Cover k m a b c d e b f d,Cells a b c d,Next a e,Next f c,Restrict k,Other m',
  'Cover k m a b c d a e c f,Cells a b c d,Next b e,Next f d,Restrict k,Outside m',
  'Cover k m a b c d e f c d,Cells a b c d,Next a e,Next f b,Scope k,Miss m',
  'Cover k m a b c d a b e f,Cells a b c d,Next c e,Next f d,Scope k,Outside m',
  'Counter q k j m a b c d,Cover k m a b c d e f g h,Holds q a b c d x,Holds q e f g h y,Failure x y j',
  'Fails q k j,Counter q k j m a b c d',
  'Witness q k j m a b c d i r,Counter q k j m a b c d,Part a b c d i r',
  // Échelle des alternatives sous présupposition de restriction non vide.
  'Nonempty a b,Sum a b n,Next i n',
  'Separates q p,Holds q a b c d x,One x,Nonempty a b,Holds p a b c d z,Zero z',
  'Possible q,Holds q a b c d x,One x,Nonempty a b'
],[
  'Monotone q k j,Formula q i,Axis k,Direction j,!Fails q k j',
  'Stronger p q,Separates q p,Possible p,!Separates p q'
]])
const regions=['hit','miss','other','outside']
export function quantify({population,formulas}){
  names(population)
  names(formulas.map(([id])=>id))
  const n=population.length,Pos=[[0],...population.map((_,i)=>[i+1])]
  const Constant=[],Region=[],Compare=[],Binary=[],Unary=[],Formula=[]
  // positions sérialise la syntaxe. Les opérandes d'une comparaison sont
  // des tailles de région ou des constantes désignant une place de la chaîne.
  const terms=formulas.map(([,expr])=>expr)
  const {Fun,Edge,Root,Node}=positions(...terms)
  if(Node.length!==Fun.length)throw Error('expression non close')
  const children=new Map(Fun.map(([i])=>[i,[]])),sort=new Map()
  for(const [i,j,c] of Edge)children.get(i)[j]=c
  for(const [i,key] of [...Fun].reverse()){
    const [op,arity]=JSON.parse(key),args=children.get(i)
    if(!arity){
      if(regions.includes(op))Region.push([i,op])
      else if(/^(0|[1-9][0-9]*)$/.test(op)&&Number(op)<=n)Constant.push([i,Number(op)])
      else throw Error('région ou constante invalide')
      sort.set(i,'size')
      continue
    }
    const cmp=['eq','lt'].includes(op)
    if(!args.every(x=>sort.get(x)===(cmp?'size':'bool')))throw Error('types invalides')
    if(op==='not'&&arity===1)Unary.push([i,...args])
    else if(arity===2&&(cmp||['and','or'].includes(op)))
      (cmp?Compare:Binary).push([i,...args,op])
    else throw Error('opérateur invalide')
    sort.set(i,'bool')
  }
  for(const [i,r] of Root){
    if(sort.get(r)!=='bool')throw Error('prédicat requis')
    Formula.push([formulas[i][0],r])
  }
  return solve({Pos,Zero:[[0]],One:[[1]],End:[[n]],Next:population.map((_,i)=>[i,i+1]),
    Formula,Region,Constant,Compare,Binary,Unary,Equality:[['eq']],Less:[['lt']],
    Hit:[['hit']],Miss:[['miss']],Other:[['other']],Outside:[['outside']],
    Restrict:[['restriction']],Scope:[['scope']],Axis:[['restriction'],['scope']],
    Direction:[['up'],['down']],Failure:[[1,0,'up'],[0,1,'down']],Flip:[[0,1],[1,0]],
    Truth:[['and',0,0,0],['and',0,1,0],['and',1,0,0],['and',1,1,1],
      ['or',0,0,0],['or',0,1,1],['or',1,0,1],['or',1,1,1]]})
}
