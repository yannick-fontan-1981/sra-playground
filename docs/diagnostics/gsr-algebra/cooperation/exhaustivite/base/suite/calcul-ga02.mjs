// B222. Câblage des circuits de B147, sans arrondi ni flottants.
import {geometry} from './reperes-ga01.mjs'

export function calculus(){
  const c=geometry()
  const sum=xs=>xs.reduce(c.add,c.zero)
  function power(x,n){
    if(!Number.isSafeInteger(n)||n<0)throw Error('exposant')
    let g=c.one
    for(let i=0;i<n;i++)g=c.mul(g,x)
    return g
  }
  const checks=[]
  function requireSign(x,allowed=['More','Equal'],y=c.zero){
    checks.push([c.cmp(x,y),allowed])
    return x
  }
  const positive=x=>requireSign(x,['More'])
  const natural=x=>requireSign(x)
  const solve=()=>{
    const r=c.solve()
    for(const [q,allowed] of checks)if(!allowed.includes(r.order.get(q)))throw Error('domaine')
    return r
  }
  return {...c,requireSign,positive,natural,sum,power,solve}
}
