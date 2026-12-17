// Banc indépendant. L'étiquette est fixée avant le rendu.
import {range} from './reductions.mjs'
import assert from 'node:assert/strict'

export const laws=['forme','teinte','double','union']
export function scene(law,n,seed,kind='source'){
  let state=seed
  function rand(m){
    state=(Math.imul(1664525,state)+1013904223)>>>0
    return Math.floor(m*state/2**32)
  }
  function shuffle(xs){
    for(let i=xs.length-1;i>0;i--){
      const j=rand(i+1)
      ;[xs[i],xs[j]]=[xs[j],xs[i]]
    }
    return xs
  }
  const source=kind==='source'
  const a=source?[[2,0],[2,1],[3,0],[3,1],[4,0],[4,1]].slice(0,n)
    :range(n).map(i=>[2+i%5,(i+seed)%3])
  const b=a.slice()
  if(kind==='isolé')b[0]=[7,3]
  if(kind==='déficit')b[0]=b[1]
  shuffle(a)
  shuffle(b)
  const actual=kind==='rupture'?laws[(laws.indexOf(law)+1)%laws.length]:law
  const table=a.flatMap(([x,c])=>b.map(([y,d])=>
    ({forme:x===y,teinte:c===d,double:x===y&&c===d,union:x===y||c===d})[actual]))
  if(kind==='exception')table[table.indexOf(true)]=false
  const image=range(44).map(()=>range(22*n).map(()=>0))
  const slots=shuffle(range(2*n))
  function draw([tips,color],slot){
    const points=[[0,0]]
    if(source){
      for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]].slice(0,tips)){
        const len=1+rand(4)
        for(let d=1;d<=len;d++)points.push([dx*d,dy*d])
      }
    }else{
      const half=tips-1
      for(let x=-half;x<=half;x++)if(x)points.push([x,0])
      for(let x=2-half;x<half;x+=2){
        const len=1+rand(4),sign=rand(2)?1:-1
        for(let d=1;d<=len;d++)points.push([x,d*sign])
      }
    }
    const cx=(slots[slot]%n)*22+9+rand(4),cy=Math.floor(slots[slot]/n)*22+9+rand(4)
    const turn=rand(2),flip=rand(2)?1:-1
    for(const [x,y] of points){
      const [dx,dy]=turn?[y,x]:[x,y]
      assert.equal(image[cy+dy][cx+flip*dx],0)
      image[cy+dy][cx+flip*dx]=(source?1:11)+color
    }
    return [cx,cy]
  }
  const coords=[...a,...b].map(draw)
  return {view:{image,ports:[coords.slice(0,n),coords.slice(n)]},table}
}
