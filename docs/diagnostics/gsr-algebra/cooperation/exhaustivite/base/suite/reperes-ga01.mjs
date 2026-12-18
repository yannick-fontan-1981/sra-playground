// B210. B147 porte les signes et les fractions. Une entrée est un entier
// sûr ou un couple binaire [numérateur signé, dénominateur positif].
import {program} from './strates.mjs'
import {exact} from './rationnels-ga02.mjs'
import {names} from './archive.mjs'

export function geometry(){
  const c=exact(),{add,mul,neg,cmp}=c
  const scalar=x=>c.input(Number.isSafeInteger(x)?[x.toString(2),'1']:x)
  const vec=(v,n=2)=>{
    if(v.length!==n)throw Error('dimension')
    return v.map(scalar)
  }
  const zero=scalar(0),one=scalar(1),sub=(x,y)=>add(x,neg(y))
  const plus=(u,v)=>u.map((x,i)=>add(x,v[i])),minus=(u,v)=>u.map((x,i)=>sub(x,v[i]))
  const scale=(u,a)=>u.map(x=>mul(x,a))
  const dot=(u,v)=>u.map((x,i)=>mul(x,v[i])).reduce(add)
  const det=([x,y],[a,b])=>sub(mul(x,b),mul(y,a))
  function solve(){
    const result=c.solve(),cache=new Map()
    const value=t=>{
      const k=t.join(',')
      if(!cache.has(k))cache.set(k,result.value(t))
      return cache.get(k)
    }
    return {...result,value}
  }
  return {...c,solve,scalar,vec,zero,one,sub,plus,minus,scale,dot,det}
}
// Les dénominateurs sont certifiés non nuls en amont.
export function ratios(rows){
  const c=geometry()
  const out=rows.map(([n,d])=>c.mul(c.input(n),c.input(d,true)))
  const r=c.solve()
  return out.map(r.value)
}

const certify=program([[
  'Invalid,Required q,Equal q'
],[
  'Defined,Required q,!Invalid',
  'Preserved,Compare q,Equal q,!Invalid',
  'Changed,Compare q,!Equal q,!Invalid'
]])

// H06. Les axes sont les colonnes de la base, exprimées dans la carte commune.
export function change({from,to,coordinates,vector=false}){
  const c=geometry(),{vec,det,plus,minus,scale,cmp,zero}=c
  if(from.axes.length!==2||to.axes.length!==2)throw Error('base')
  const [u,v]=from.axes.map(x=>vec(x)),[a,b]=to.axes.map(x=>vec(x))
  const [x,y]=vec(coordinates)
  const offset=vector?vec([0,0]):minus(vec(from.origin),vec(to.origin))
  const w=plus(offset,plus(scale(u,x),scale(v,y)))
  const d=det(a,b),n=[det(w,b),det(a,w)]
  const tests=[cmp(det(u,v),zero),cmp(d,zero)],r=c.solve()
  const proof=certify({Required:tests.map(q=>[q]),Compare:[],Equal:r.tests.Equal})
  if(proof('Invalid').length)return {status:'singular',proof}
  return {status:'complete',proof,coordinates:ratios(n.map(g=>[r.value(g),r.value(d)]))}
}

// H04. Première colonne unitaire. La chiralité détermine la seconde.
const align=program([[
  'Rejected a,Check a q,!Equal q'
],[
  'Allowed a,Option a,!Rejected a'
]])
export function orient({allowed,pairs,direction}){
  const c=geometry(),{vec,neg,plus,scale,cmp,dot,one}=c
  const Option=names(allowed.map(([a])=>a)),Check=[],images=new Map()
  for(const [a,first,flip] of allowed){
    if(typeof flip!=='boolean')throw Error('orientation')
    const u=vec(first),[x,y]=u,v=flip?[y,neg(x)]:[neg(y),x]
    const apply=([p,q])=>plus(scale(u,p),scale(v,q))
    Check.push([a,cmp(dot(u,u),one)])
    for(const [s,t] of pairs){
      const output=vec(t)
      apply(vec(s)).forEach((g,i)=>Check.push([a,cmp(g,output[i])]))
    }
    images.set(a,apply(vec(direction)))
  }
  const r=c.solve(),proof=align({Option,Check,Equal:r.tests.Equal})
  return {proof,images:proof('Allowed').map(([a])=>[a,images.get(a).map(r.value)])}
}

// E11-05. Coordonnées homogènes sur la droite projective.
export function crossRatio(left,right){
  const c=geometry(),{vec,det,mul,cmp,zero}=c
  const invalid=[]
  function build(list){
    if(list.length!==4)throw Error('quadruplet')
    const [a,b,x,y]=list.map(p=>vec(p))
    const n=mul(det(x,a),det(y,b)),d=mul(det(x,b),det(y,a))
    invalid.push(cmp(d,zero))
    return [n,d]
  }
  const [a,b]=build(left),[x,y]=build(right)
  const q=cmp(mul(a,y),mul(b,x)),r=c.solve()
  const proof=certify({Required:invalid.map(i=>[i]),Compare:[[q]],Equal:r.tests.Equal})
  if(proof('Invalid').length)return {status:'undefined',proof}
  return {status:proof('Preserved').length?'same':'different',proof,
    values:ratios([[r.value(a),r.value(b)],[r.value(x),r.value(y)]])}
}

// E19-03. Sur la sphère unité, transporter le numérateur v en conservant
// un dénominateur commun d. Aucun angle ni sinus approché.
const validate=program([[
  'Invalid,Requirement q,!Equal q',
  'Ambiguous i,Arc i q,Equal q',
  'Open,Loop q,!Equal q',
  'Changed,End q,!Equal q',
  'Gap,Ambiguous i'
],[
  'Valid,Ready,!Invalid,!Gap'
],[
  'Closed,Valid,!Open',
  'Returned,Closed,!Changed',
  'Holonomy,Closed,Changed'
]])
export function parallel({path,tangent}){
  if(!path.length)throw Error('origine')
  const c=geometry(),{vec,dot,cmp,zero,one,scale,minus,plus,add,mul}=c
  const points=path.map(p=>vec(p,3)),start=points[0],w=vec(tangent,3)
  const Requirement=points.map(p=>[cmp(dot(p,p),one)])
  Requirement.push([cmp(dot(start,w),zero)])
  let v=w,d=one
  const Arc=[],trace=[[v,d]]
  for(let i=1;i<path.length;i++){
    const p=points[i-1],q=points[i],a=add(one,dot(p,q))
    Arc.push([i,cmp(a,zero)])
    v=minus(scale(v,a),scale(plus(p,q),dot(v,q)))
    d=mul(d,a)
    trace.push([v,d])
  }
  const Loop=start.map((x,j)=>[cmp(x,points.at(-1)[j])])
  const End=w.map((x,j)=>[cmp(mul(x,d),v[j])])
  const r=c.solve(),proof=validate({Requirement,Arc,Loop,End,Equal:r.tests.Equal,Ready:[[]]})
  return {proof,transport:proof('Valid').flatMap(()=>trace.map(([u,z])=>
    ratios(u.map(g=>[r.value(g),r.value(z)]))))}
}
