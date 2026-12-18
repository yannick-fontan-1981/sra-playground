import assert from 'node:assert/strict'
import {seq,rows,event,history} from './juge-gi03.mjs'
import {scene,segment,motion} from './vision-ga05.mjs'

const frame=(image,diagonal=false)=>scene(history([event('a',{},{image})]),'a',{background:0,diagonal})
const id=(x,y)=>JSON.stringify([x,y])
let grids=0,components=0,images=0
// Juge direct par pavage 2D depuis chaque pixel, sans factoriser par axe.
function check(image,diagonal=false){
  const h=image.length,w=image[0].length,{grid,proof}=frame(image,diagonal),want=[],motif=[]
  for(let k=1;k<=w;k++)for(let l=1;l<=h;l++)for(let r=0;r<k;r++)for(let s=0;s<l;s++){
    let valid=true
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(image[y][x]){
      const u=x-(x+k-r)%k,v=y-(y+l-s)%l
      for(let a=u;a<u+k;a++)for(let b=v;b<v+l;b++)if(image[b]?.[a]!==image[y][x])valid=false
    }
    if(valid){
      want.push([k,r,l,s])
      for(let x=r;x+k<=w;x+=k)for(let y=s;y+l<=h;y+=l)
        motif.push([k,r,l,s,(x-r)/k,(y-s)/l,image[y][x]])
    }
  }
  rows(grid,'Grid',want);rows(grid,'Motif',motif)
  const reach=[]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(image[y][x]){
    const stack=[[x,y]],seen=new Set()
    while(stack.length){
      const [i,j]=stack.pop()
      if(seen.has(id(i,j))||image[j]?.[i]!==image[y][x])continue
      seen.add(id(i,j));reach.push([id(x,y),id(i,j)])
      for(const a of [-1,0,1])for(const b of [-1,0,1])if(diagonal||!a||!b)stack.push([i+a,j+b])
    }
  }
  rows(proof,'In',reach)
  components+=reach.length;grids+=want.length;images++
}
for(const m of seq(64))for(const diagonal of [false,true])
  check(seq(2).map(y=>seq(3).map(x=>m>>(3*y+x)&1)),diagonal)
for(const scale of [1,2,3]){
  const image=seq(1+scale*2).map(y=>seq(1+scale*2).map(x=>x*y?1+Number((x<=scale)===(y<=scale)):0))
  check(image);check(image.map(row=>row.map(x=>x?3-x:0)))
  assert(frame(image).grid('Grid').some(([k,r,l,s])=>k===scale&&l===scale&&r===1%scale&&s===1%scale))
}
const pattern=frame([[2,2,1,1,2,2,1,1]])
assert(pattern.x('Fundamental').some(([k,r,d])=>k===2&&r===0&&d===2))
assert(!frame([[1,2,1,1]]).x('Period').some(([k,r])=>k===1&&r===0))
let partitions=0
for(const n of seq(5)){
  const f=frame([n?Array(n).fill(1):[0]]),p=segment(f).proof
  const cuts=p('Segmentation').map(([h])=>seq(n-1).map(i=>
    Number(!p('Together').some(([k,a,b])=>k===h&&a===id(i,0)&&b===id(i+1,0)))).join(''))
  assert.equal(new Set(cuts).size,2**Math.max(0,n-1))
  partitions+=cuts.length
}
const bar=frame([[1,1,1]])
assert.equal(segment(bar,{must:[[id(0,0),id(2,0)]]}).proof('Segmentation').length,1)
assert.equal(segment(bar,{apart:[[id(0,0),id(1,0)]]}).proof('Segmentation').length,2)
assert.equal(segment(bar,{},2).status,'interrupted')
assert.equal(scene(history([event('a',{},{image:[[1]],revision:3})],{asOf:2}),'a',{background:0}).status,'unknown')
const tracks=['p','q','r'],frames=['a','b','c'],pos=[[[2,0],[3,1],[1,0]],[[1,1],[2,2],[1,1]],[[2,2],[3,3],[1,2]]]
const reports=frames.map((e,i)=>event(e,{Point:tracks.map((p,j)=>[p,...pos[i][j]])},{revision:i}))
const spec={frames,tracks,size:4}
rows(motion(history(reports),spec),'Together',[['p','p'],['p','q'],['q','p'],['q','q'],['r','r']])
rows(motion(history(reports,{asOf:1}),spec),'Together',[])
console.log(JSON.stringify({images,grids,componentPairs:components,partitions}))
