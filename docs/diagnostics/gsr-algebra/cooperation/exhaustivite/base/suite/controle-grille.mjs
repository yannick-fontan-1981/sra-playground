import {range} from './reductions.mjs'
import assert from 'node:assert/strict'
import {scene,laws} from './grilles.mjs'
import {represent,language} from './representations.mjs'

// Ancien calcul B29 isolé comme témoin.
const group=(xs,key)=>new Set(xs.map(key)).size
function reference({seeds,neighbours,w,result,n}){
  const sites=new Map(seeds.map(s=>[s,new Map()]))
  for(const [s,p] of result('In'))sites.get(s).set(p,0)
  for(const [s,p] of result('Arc')){
    const object=sites.get(s)
    object.set(p,object.get(p)+1)
  }
  const objects=seeds.map(s=>sites.get(s))
  const values=new Map()
  function feature(level,name,f){
    const attrs=objects.map(f)
    let mask=0n
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)
      if(attrs[i]===attrs[j+n])mask|=1n<<BigInt(i*n+j)
    values.set(name,{level,mask})
  }
  feature(1,'taille',o=>o.size)
  feature(1,'lignes',o=>group([...o.keys()],i=>Math.floor(i/w)))
  feature(1,'colonnes',o=>group([...o.keys()],i=>i%w))
  // Inventaire uniforme de tous les degrés géométriquement possibles.
  for(const k of range(neighbours+1))
    feature(2,'degré'+k,o=>[...o.values()].filter(d=>d===k).length)
  return values
}

const seen=new Set()
let scenes=0,checks=0
function check(view){
  scenes++
  const key=JSON.stringify(view)
  if(seen.has(key))return
  seen.add(key)
  const before=represent(view,reference),after=represent(view)
  assert.deepEqual(after,before)
  const formulas=language(after)
  assert.deepEqual(formulas.map(f=>f.text),language(before).map(f=>f.text))
  for(const f of formulas){
    assert.equal(f.apply(after),f.apply(before))
    checks++
  }
}
for(const law of laws){
  check(scene(law,4,12).view)
  check(scene(law,6,17).view)
  for(const seed of [100,213,581,1207])for(const kind of ['stable','isolé','déficit','rupture','exception'])
    for(const n of [7,8,9])check(scene(law,n,seed+n,kind).view)
}
// Carré plein, diagonales, trous, plusieurs points d'une même composante.
check({image:[[1,1,1,2,3],[1,1,1,3,2],[1,1,1,2,3],[4,5,4,2,2]],
  ports:[[[1,1],[0,3],[3,0]],[[0,1],[1,3],[4,0]]]})
console.log({scenes,distinct:seen.size,checks})
