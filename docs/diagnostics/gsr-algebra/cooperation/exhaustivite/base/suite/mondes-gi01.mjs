// B186. Interprétations étiquetées et tables d'opérateurs.
import {program} from './strates.mjs'
import {worlds} from './clauses-ga03.mjs'
import {tuples} from './motifs-gi06.mjs'
import {different} from './termes.mjs'
import {names,name} from './archive.mjs'
import {expressive} from './expressivite-gi08.mjs'
import {take} from './machines-gi02.mjs'
import {key} from './fixes-gi02.mjs'
import {bits,interrupted} from './logique-gi01.mjs'

const evaluate=program([[
  'Bind h x a,Digit h j a,Position j x',
  'Agree f h t z,Predicate f p n,Atom t p,Row h,Zero z',
  'Agree f h t j,Agree f h t i,Argument f i j x,Bind h x a,Cell t j a',
  'AtomValue f h w b,Agree f h t n,Predicate f p n,Bit w t b',
  'Clash x h k,Variable x,Bind h y a,Bind k y b,Ne x y,NeValue a b'
],[
  'Update x h a k,Variable x,Row h,Bind k x a,!Clash x h k',
  'Truth f h w b,AtomValue f h w b',
  'Truth f h w b,Constant f b,Row h,World w',
  'Truth f h w b,Equal f x y,Bind h x a,Bind h y a,World w,One b',
  'Truth f h w b,Equal f x y,Bind h x a,Bind h y c,NeValue a c,World w,Zero b',
  'Truth f h w b,Neg f g,Truth g h w c,Flip c b',
  'Truth f h w b,Gate f g k op,Truth g h w c,Truth k h w d,Table op c d b',
  // Exists cherche le bit 1 et forall le bit 0. L'autre résultat exige tout le parcours.
  'Truth f h w b,Quant f x g b,Update x h a k,Element i j a,Truth g k w b',
  'Prefix f h w z,Quant f x g b,Row h,World w,Zero z',
  'Prefix f h w j,Prefix f h w i,Element i j a,Quant f x g b,Update x h a k,Truth g k w c,Flip b c',
  'Truth f h w c,Prefix f h w n,End n,Quant f x g b,Flip b c',
  'Rejected w f,Sentence f,Truth f h w z,Zero z','Invalid w,Rejected w f'
],[
  'Model w,World w,!Invalid w',
  'InClass w a,Model w,Class f x,Truth f h w b,One b,Bind h x a,Element i j a'
]])

function syntax(signature,sentences,query){
  names(signature.map(([p])=>p))
  const arities=new Map(signature),vars=new Set(),Predicate=[],Argument=[],Equal=[],Quant=[],Gate=[],Neg=[],Constant=[]
  let id=0
  function visit(term,env){
    const f=id++
    if(typeof term==='boolean'){Constant.push([f,Number(term)]);return f}
    const [op,...args]=term,[x,y]=args
    if(op==='pred'&&arities.get(x)===args.length-1&&arities.has(x)){
      Predicate.push([f,x,args.length-1])
      args.slice(1).forEach((v,i)=>{
        if(!env.has(v))throw Error('variable libre')
        Argument.push([f,i,i+1,v])
      })
    }else if(op==='eq'&&args.length===2&&env.has(x)&&env.has(y))Equal.push([f,x,y])
    else if(op==='not'&&args.length===1)Neg.push([f,visit(x,env)])
    else if(['and','or'].includes(op)&&args.length===2)Gate.push([f,visit(x,env),visit(y,env),op])
    else if(['some','all'].includes(op)&&args.length===2&&name(x)){
      vars.add(x);Quant.push([f,x,visit(y,new Set([...env,x])),Number(op==='some')])
    }else throw Error('formule')
    return f
  }
  const Sentence=sentences.map(f=>[visit(f,new Set())]),Class=[]
  if(query){
    if(!name(query.variable))throw Error('variable')
    vars.add(query.variable);Class.push([visit(query.formula,new Set([query.variable])),query.variable])
  }
  const list=[...vars]
  return {Predicate,Argument,Equal,Quant,Gate,Neg,Constant,Sentence,Class,
    Position:list.map((x,i)=>[i+1,x]),Variable:names(list),Ne:different(list)}
}

const summarize=program([[
  'Consistent,Valid n w','Inhabited,Witness n w a'
],[
  'Unsat,Ready,!Consistent','EmptyClass,Asked,Consistent,!Inhabited'
]])
export function models({signature,sentences,query,min=0,max},budget=4096){
  if(![min,max].every(Number.isSafeInteger)||min<0||max<min)throw Error('borne')
  const form=syntax(signature,sentences,query),sizes=[],Valid=[],Witness=[]
  for(let n=min;n<=max;n++){
    if(n>budget)return interrupted
    const domain=Array.from({length:n},(_,i)=>String(i))
    const Atom=[],Cell=[]
    for(const [p,k] of signature){
      const product=tuples(domain,k,budget)
      if(!product)return interrupted
      for(const [i] of product.Row)Atom.push([key(p,i),p])
      for(const [i,j,a] of product.Digit)Cell.push([key(p,i),j,a])
    }
    const w=worlds(Atom.map(([t])=>t),budget)
    const env=tuples(n?domain:['void'],form.Variable.length,budget)
    if(!w||!env)return interrupted
    const proof=evaluate({...form,...env,...bits,World:w.World,Bit:w.Bit,Atom,Cell,NeValue:different(domain),
      Element:domain.map((a,i)=>[i,i+1,a]),End:[[n]],Flip:[[0,1],[1,0]],
      Table:[['and',0,0,0],['and',0,1,0],['and',1,0,0],['and',1,1,1],
        ['or',0,0,0],['or',0,1,1],['or',1,0,1],['or',1,1,1]]})
    sizes.push({n,proof})
    for(const [q] of proof('Model'))Valid.push([n,q])
    for(const [q,a] of proof('InClass'))Witness.push([n,q,a])
  }
  return {status:'complete',sizes,proof:summarize({Valid,Witness,Ready:[[]],Asked:query?[[]]:[]})}
}

const verify=program([[
  'Eval t h f a,Node t,Row h,Constant f a',
  'Eval t h f a,Node t,Digit h j a,Variable f j',
  'Read t h f p z,Node t,Row h,Call f,Point p,Zero z',
  'Read t h f p j,Read t h f p i,Arg f i j g,Eval t h g a,Coordinate p j a',
  'Eval t h f a,Read t h f p n,Arity n,Cell t p a',
  'Same t h f g,Eval t h f a,Eval t h g a',
  'Violation t h f g,Different f g,Same t h f g',
  'New t,Full k,Missing k t',
  'Old t,Full k,Reached k t'
],[
  'Counter t h f g,Equal f g,Node t,Row h,!Same t h f g',
  'Bad t,Counter t h f g','Bad t,Violation t h f g'
],[
  'Solution t,Node t,!Bad t',
  'Invented t,Solution t,New t',
  'Found,Invented t','Exists,Solution t'
],[
  'NoNovel,Arity n,!Found','Impossible,Arity n,!Exists'
]])
// Les termes sont une variable, {constant: valeur}, ou une liste d'arguments de l'opérateur cherché.
export function invent({domain,arity,base=[],variables,equations},budget=4096){
  names(variables)
  const result=expressive({domain,arity,operations:base},budget)
  if(result.status!=='complete')return interrupted
  const env=tuples(domain,variables.length,budget)
  if(!env)return interrupted
  const Constant=[],Variable=[],Call=[],Arg=[],Equal=[],Different=[]
  let next=0
  function term(t){
    const f=next++
    if(Array.isArray(t)&&t.length===arity){
      Call.push([f]);t.forEach((a,i)=>Arg.push([f,i,i+1,term(a)]))
    }else if(variables.includes(t))Variable.push([f,variables.indexOf(t)+1])
    else if(t&&domain.includes(t.constant))Constant.push([f,t.constant])
    else throw Error('terme')
    return f
  }
  for(const [op,l,r] of equations){
    if(op!=='='&&op!=='!=')throw Error('équation')
    const pair=[term(l),term(r)]
    if(op==='=')Equal.push(pair)
    else Different.push(pair)
  }
  const proof=verify({...env,...take(result.algebra,'Cell Coordinate Point'),...take(result.proof,'Node Missing Reached'),
    Full:result.library('Full'),Zero:[[0]],Constant,Variable,Call,Arg,Equal,Different,Arity:[[arity]]})
  return {status:'complete',proof,result}
}
