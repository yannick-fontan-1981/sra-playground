// B231. E12-11 et E20-14. Champ k produit (x-r_i)^m_i.
import {calculus} from './calcul-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {compact} from './regions-ga02.mjs'
import {completeRoot} from './completion-ga02.mjs'
import {program} from './strates.mjs'
import {natural} from './echelle-ga06.mjs'
import {one,zero} from './rationnels-ga02.mjs'

const partition=program([[
  'Sign i s,Rightmost i s',
  'Sign i s,Step i j,Even i,Sign j s',
  'Sign i s,Step i j,Odd i,Sign j t,Flip s t',
  'FromLeft i,Step i j,Sign i s,Plus s',
  'FromRight i,Step i j,Sign j s,Minus s',
  'Stable i,FromLeft i,FromRight i',
  'Attractor i,Stable i',
  'Flows i x,Sign i s,Plus s,Upper i x',
  'Flows i x,Sign i s,Minus s,Lower i x',
  'Touches i,Point i a b,!More a,!Less b',
  'Intersects i,Open i a b,More a,Less b',
  'Outcome i,Touches i','Outcome x,Intersects i,Flows i x'
],[
  'Repeller i,Step i j,!FromLeft i,!FromRight i',
  'Semi i,FromLeft i,!FromRight i','Semi i,FromRight i,!FromLeft i',
  'Multiple,Outcome x,Outcome y,Other x y'
]])
export function basins({factor,roots,interval}){
  const c=calculus(),[l,u]=c.vec(interval)
  c.requireSign(u,undefined,l)
  const sign=c.cmp(c.scalar(factor),c.zero),n=roots.length
  const values=roots.map(([x,m])=>{
    if(!natural(m))throw Error('multiplicité')
    return c.scalar(x)
  })
  for(let i=1;i<n;i++)c.positive(c.sub(values[i],values[i-1]))
  const Point=[],Open=[],Step=[],Even=[],Odd=[],Upper=[],Lower=[]
  for(let i=0;i<=n;i++){
    if(i<n){
      Step.push([i,i+1]);(roots[i][1]%2?Odd:Even).push([i])
      Point.push([i,c.cmp(l,values[i]),c.cmp(u,values[i])])
    }
    // Intervalle ouvert entre deux équilibres. Une borne infinie passe toujours le test.
    Open.push([i,i?c.cmp(u,values[i-1]):c.cmp(c.one,c.zero),i<n?c.cmp(l,values[i]):c.cmp(c.zero,c.one)])
    Lower.push([i,i?i-1:'-infinity']);Upper.push([i,i<n?i:'+infinity'])
  }
  const r=c.solve(),s=r.order.get(sign)
  if(s==='Equal')return {status:'stationary',limits:[r.value(l),r.value(u)],stable:true,attracting:false}
  const ids=['-infinity',...roots.map((_,i)=>i),'+infinity']
  const Other=ids.flatMap(x=>ids.filter(y=>y!==x).map(y=>[x,y]))
  const {Less,More}=r.tests
  const proof=partition({Step,Even,Odd,Point,Open,Lower,Upper,Other,Less,More,
    Rightmost:[[n,s==='More'?1:-1]],Flip:[[1,-1],[-1,1]],Plus:[[1]],Minus:[[-1]]})
  return {status:'complete',proof,points:values.map(r.value)}
}

// E20-12. x'=a*x²+b*x+c+d*mu, a*d non nul.
export function fold({a,b,c,d,mu}){
  const t=calculus(),[A,B,C,D,M]=t.vec([a,b,c,d,mu],5),two=t.scalar(2),four=t.scalar(4)
  const den=t.mul(two,A),slope=t.mul(four,t.mul(A,D))
  t.requireSign(slope,['Less','More'])
  const base=t.sub(t.mul(B,B),t.mul(four,t.mul(A,C)))
  const delta=t.sub(base,t.mul(slope,M)),minusB=t.neg(B)
  const tests=[delta,slope,A].map(x=>t.cmp(x,t.zero))
  const r=t.solve(),[kind,direction,orientation]=tests.map(q=>r.order.get(q))
  const div=(x,y)=>compact(ratios([[x,y]])[0])
  const threshold=div(r.value(base),r.value(slope)),center=div(r.value(minusB),r.value(den))
  const result={threshold,center,twoWhen:direction==='More'?'below':'above',discriminant:r.value(delta)}
  if(kind==='Less')return {...result,branches:[]}
  if(kind==='Equal')return {...result,branches:[{point:center,stability:'semi',
    attractingSide:orientation==='More'?'left':'right'}]}
  const root=completeRoot(compact(r.value(delta)),0)
  const branches=[-1,1].map(sign=>{
    const formula={base:r.value(minusB),sign,radicand:r.value(delta),den:r.value(den)}
    if(!root.rational)return {point:formula,stability:sign<0?'attracting':'repelling'}
    const f=calculus(),v=f.scalar(root.value)
    const num=f.add(f.scalar(formula.base),sign===1?v:f.neg(v))
    return {point:div(f.solve().value(num),formula.den),stability:sign<0?'attracting':'repelling'}
  })
  return {...result,branches}
}

// E20-13. Section d'angle fixé, r>0, r'=r(g-d*r), theta'=omega.
export function section({growth,damping,omega,radius}){
  const c=calculus(),g=c.natural(c.scalar(growth)),d=c.natural(c.scalar(damping))
  const w=c.requireSign(c.scalar(omega),['Less','More']),x=c.positive(c.scalar(radius))
  const tests=[g,d,w,c.sub(g,c.mul(d,x))].map(a=>c.cmp(a,c.zero))
  const twice=c.scalar(2),reverse=c.neg(w),r=c.solve()
  const [G,D,W,move]=tests.map(q=>r.order.get(q))
  const periodPi=compact(ratios([[r.value(twice),r.value(W==='Less'?reverse:w)]])[0])
  const reciprocal=compact(ratios([[one,r.value(x)]])[0])
  if(G==='Equal'){
    if(D==='Equal')return {periodPi,move,kind:'neutral',returns:r.value(x),limit:r.value(x)}
    const f=calculus(),v=f.mul(f.scalar(periodPi),f.scalar(r.value(d)))
    return {periodPi,move,kind:'collapse',limit:zero,inverseReturn:{base:reciprocal,plusPi:f.solve().value(v)}}
  }
  const [base]=ratios([[r.value(d),r.value(g)]])
  const f=calculus(),amplitude=f.sub(f.scalar(reciprocal),f.scalar(base))
  const exponentPi=f.neg(f.mul(f.scalar(r.value(g)),f.scalar(periodPi))),out=f.solve()
  const inverseReturn={base,amplitude:out.value(amplitude),exponentPi:out.value(exponentPi)}
  if(D==='Equal')return {periodPi,move,kind:'escape',limit:'+infinity',inverseReturn}
  return {periodPi,move,kind:'attracting',limit:compact(ratios([[r.value(g),r.value(d)]])[0]),inverseReturn}
}
