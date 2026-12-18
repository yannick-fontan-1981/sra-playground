// B225. E12-03. Coefficients par puissances croissantes.
import {cardinal} from './contraintes-ga01.mjs'
import {calculus} from './calcul-ga02.mjs'
import {natural,scale} from './echelle-ga06.mjs'
import {program} from './strates.mjs'

function coefficients(c,gates){
  const tests=gates.map(x=>c.cmp(x,c.zero)),r=c.solve()
  while(tests.length&&r.order.get(tests.at(-1))==='Equal')tests.pop()
  return gates.slice(0,tests.length).map(r.value)
}
export function derivative(poly){
  const c=calculus()
  return coefficients(c,poly.slice(1).map((x,i)=>c.mul(c.scalar(i+1),c.scalar(x))))
}
export function evaluate(c,poly,x){
  return poly.reduceRight((s,a)=>c.add(c.mul(s,x),c.scalar(a)),c.zero)
}
// Multiplier par la valeur absolue du coefficient dominant du diviseur.
// Tout le reste conserve le signe de la division euclidienne ordinaire.
function oppositeRemainder(a,b){
  if(b.length===1)return []
  const t=calculus(),q=t.cmp(t.scalar(b.at(-1)),t.zero)
  const negative=t.solve().order.get(q)==='Less'
  while(a.length>=b.length){
    const c=calculus(),lead=c.scalar(a.at(-1)),by=c.scalar(b.at(-1)),offset=a.length-b.length
    const factor=negative?c.neg(by):by,m=negative?c.neg(lead):lead
    const step=a.slice(0,-1).map((v,i)=>{
      const left=c.mul(factor,c.scalar(v))
      return i<offset?left:c.sub(left,c.mul(m,c.scalar(b[i-offset])))
    })
    a=coefficients(c,step)
  }
  const c=calculus()
  return coefficients(c,a.map(x=>c.neg(c.scalar(x))))
}
function sturm(poly){
  const c=calculus(),p=coefficients(c,poly.map(c.scalar))
  const chain=p.length?[p]:[]
  let f=derivative(p)
  while(f.length){
    chain.push(f)
    f=oppositeRemainder(chain.at(-2),f)
  }
  return chain
}

const variations=program([[
  'Opp i j,Sign i x,Sign j y,Next i j,!Sign i y'
],[
  'Count z z,Zero z',
  'Count j m,Count i n,Opp i j,Inc n m',
  'Count j n,Count i n,Next i j,!Opp i j',
  'Result n,Count i n,End i'
]])
const countRoots=program([[
  'Walk x z,Low x,Zero z',
  'Walk y m,Walk x n,Inc x y,Inc n m',
  'Total n,Walk x n,High x',
  'Single,Total i,Inc z i,Zero z',
  'Empty,Total z,Zero z'
]])
function count(Sign){
  const {Inc,Zero}=scale(Sign.length-1)
  return variations({Sign,Next:Inc,Inc,Zero,End:[[Sign.length-1]]})('Result')[0][0]
}
// Utiliser les signes unilatéraux, même si tous les termes s'annulent en une racine multiple.
function at(chain,x){
  const left=[],right=[]
  let root=false
  for(const [i,p] of chain.entries()){
    let f=p,odd=false
    while(f.length){
      const c=calculus(),q=c.cmp(evaluate(c,f,c.scalar(x)),c.zero),s=c.solve().order.get(q)
      if(s!=='Equal'){
        right.push([i,s]);left.push([i,odd?(s==='Less'?'More':'Less'):s])
        break
      }
      if(i===0)root=true
      odd=!odd;f=derivative(f)
    }
  }
  return {x,root,left:count(left),right:count(right)}
}
// Représenter les bornes sur une même grille pour éviter de mettre au carré
// le dénominateur à chaque pas de dichotomie.
function grid(left,right){
  const c=calculus(),a=c.scalar(left),b=c.scalar(right),q=c.cmp(a,b)
  const r=c.solve(),[u,v]=r.value(a),[w,z]=r.value(b)
  if(r.order.get(q)==='More')throw Error('segment')
  const d=calculus(),mul=(x,y)=>d.mul(d.scalar([x,'1']),d.scalar([y,'1']))
  const gates=[mul(u,z),mul(w,v),mul(v,z)],out=d.solve()
  return {points:gates.map(g=>out.value(g)[0]),same:r.order.get(q)==='Equal'}
}
function split([u,v,d]){
  const c=calculus(),[x,y,z]=[u,v,d].map(s=>c.scalar([s,'1']))
  const gates=[c.add(x,x),c.add(x,y),c.add(y,y),c.add(z,z)],r=c.solve()
  return gates.map(g=>r.value(g)[0])
}
export function isolate({poly,left,right},budget=4096){
  natural(budget)
  const {points,same}=grid(left,right),[u,v,d]=points,chain=sturm(poly)
  if(!chain.length)return {status:'all',segment:[[u,d],[v,d]],count:same?'1':'infinite',chain}
  const {Inc,Zero}=scale(chain.length),roots=[],trace=[]
  const a=at(chain,[u,d]),b=same?a:at(chain,[v,d])
  const point=p=>{if(p.root)roots.push({point:p.x})}
  point(a)
  const stack=same?[]:[{a,b,points}]
  if(!same)point(b)
  while(stack.length){
    if(trace.length>=budget)return {status:'interrupted',chain,trace}
    const {a,b,points}=stack.pop()
    const p=countRoots({Low:[[b.left]],High:[[a.right]],Inc,Zero})
    trace.push({a,b,number:p('Total')[0][0]})
    if(p('Empty').length)continue
    if(p('Single').length){
      roots.push({open:[a.x,b.x]})
      continue
    }
    const [x,y,z,d]=split(points),mid=at(chain,[y,d])
    point(mid)
    stack.push({a:mid,b,points:[y,z,d]},{a,b:mid,points:[x,y,d]})
  }
  return {status:'complete',count:cardinal(roots),chain,roots,trace}
}
