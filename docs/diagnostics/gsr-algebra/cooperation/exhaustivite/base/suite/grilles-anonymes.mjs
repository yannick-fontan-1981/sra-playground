import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {readWords} from './numeration.mjs'
import {anonymous,histogram} from './reperes.mjs'

let numbers=0,colors=0,inputs=0,checks=0,ambiguous=0
function test(image,a,b,flip){
  const w=image[0].length,h=image.length,n=w*h
  const cells=range(n),x=p=>p%w,y=p=>Math.floor(p/w)
  const id=p=>'u'+(flip?(p* (n-1)+7)%n:p)
  const color=p=>image[y(p)][x(p)]
  const near=p=>cells.filter(q=>Math.abs(x(p)-x(q))+Math.abs(y(p)-y(q))===1)
  const Pixel=cells.map(p=>[id(p),color(p)])
  const Near=cells.flatMap(p=>near(p).map(q=>[id(p),id(q)]))
  if(flip){Pixel.reverse();Near.reverse()}
  const facts=anonymous({Pixel,Near,Seed:[[id(a)],[id(b)]],Pair:[[id(a),id(b)]]})
  const counts=histogram({Pixel,Near})
  assert.equal(counts.size,new Set(cells.map(color)).size)
  for(const [c,word] of counts){
    assert.equal(word,cells.filter(p=>color(p)===c).length.toString(2))
    colors++
  }
  const words=new Map(readWords(facts).map(([key,w])=>[JSON.stringify(key),w]))
  assert.equal(words.size,8*8*2)
  const frames=facts('Frame')
  assert.equal(frames.length,8)
  const ids=new Map(cells.map(p=>[id(p),p]))
  const orders=new Set(facts('Before').map(row=>row.join('/')))
  assert.equal(orders.size,8*n*(n-1)/2)
  function measures(p){
    const seen=new Set([p])
    for(const q of seen)for(const r of near(q))if(color(p)===color(r))seen.add(r)
    const points=[...seen],degrees=points.map(q=>near(q).filter(r=>seen.has(r)).length)
    const m={taille:seen.size,lignes:new Set(points.map(y)).size,colonnes:new Set(points.map(x)).size}
    for(const k of range(5))m['degré'+k]=degrees.filter(d=>d===k).length
    return m
  }
  const left=measures(a),right=measures(b)
  const expected={Equal:[],Fewer:[],More:[]}
  const all=new Set(Object.keys(left))
  for(const [o,d] of frames){
    const p=ids.get(o),q=ids.get(d),swap=x(p)===x(q)
    assert.equal(near(p).length,2)
    assert(near(p).includes(q))
    function index(i){
      const col=Math.abs(x(i)-x(p)),row=Math.abs(y(i)-y(p))
      return swap?col*h+row:row*w+col
    }
    for(const i of cells)for(const j of cells)if(index(i)<index(j))
      assert(orders.has([o,d,id(i),id(j)].join('/')))
    for(const c of Object.keys(left)){
      const k=swap?({lignes:'colonnes',colonnes:'lignes'})[c]??c:c
      const key=left[k]===right[k]?'Equal':left[k]<right[k]?'Fewer':'More'
      for(const [site,ref] of [[a,left],[b,right]]){
        assert.equal(words.get(JSON.stringify([o,d,c,id(site)])),ref[k].toString(2))
        numbers++
      }
      expected[key].push([o,d,c,id(a),id(b)])
      if(key!=='Equal')all.delete(c)
      checks++
    }
  }
  if((left.lignes===right.lignes)!==(left.colonnes===right.colonnes))ambiguous++
  for(const k of Object.keys(expected))assert.deepEqual(facts(k).sort(),expected[k].sort())
  assert.deepEqual(facts('Invariant').sort(),[...all].map(c=>[c,id(a),id(b)]).sort())
  inputs++
}
for(const flip of [false,true]){
  for(let mask=0;mask<64;mask++)test([0,1].map(j=>range(3).map(i=>(mask>>(j*3+i))&1)),0,5,flip)
  test(['11','11'],0,3,flip)
  test(['122','212','122'],0,4,flip)
  test(['10002','11122','10002','11022'],0,4,flip)
  test(['100020','111222','100020','101020','111022'],0,4,flip)
}
assert(ambiguous>0)
console.log({inputs,checks,ambiguous,numbers,colors})
