import assert from 'node:assert/strict'
import {evaluate} from './binaire.mjs'
import {range} from './reductions.mjs'

const word=n=>n.toString(2)
const read=(r,id)=>BigInt('0b'+r.output.get(id))
const cmp=(x,y)=>x===y?'Equal':x<y?'Less':'More'
let pairs=0
for(const x of range(16)){
  const Input=range(16).map(y=>[y,word(y)]),Add=[],Mul=[],Ask=[]
  for(const y of range(16)){
    Add.push(['s'+y,x,y])
    Mul.push(['p'+y,x,y])
    Ask.push([y,'s'+y,'p'+y])
  }
  const r=evaluate(8,{Input,Add,Mul,Ask})
  for(const y of range(16)){
    assert.equal(read(r,'s'+y),BigInt(x+y))
    assert.equal(read(r,'p'+y),BigInt(x*y))
    assert.equal(r.order.get(y),cmp(x+y,x*y))
    pairs++
  }
}
// Tester les deux sources de troncation, décalage et retenue.
let rejected=0
for(const x of range(8))for(const y of range(8))for(const op of ['Add','Mul']){
  const data={Input:[[0,word(x)],[1,word(y)]],[op]:[[2,0,1]]}
  const v=op==='Add'?x+y:x*y
  if(v<8)assert.equal(read(evaluate(3,data),2),BigInt(v))
  else{
    assert.throws(()=>evaluate(3,data),/largeur/)
    rejected++
  }
}
assert.throws(()=>evaluate(4,{Input:[[0,'11']],Add:[[1,1,0]]}),/incomplet/)
assert.throws(()=>evaluate(4,{Input:[[0,'11']],Mul:[[0,0,0]]}),/redéfinie/)
const width=67,n=(1n<<64n)-1n
const huge=evaluate(width,{Input:[[0,word(n)],[1,'101'],[2,'1']],Add:[[4,3,2]],Mul:[[3,0,1]]})
assert.equal(read(huge,4),5n*n+1n)
assert.equal(huge.cells,width*width+width)
console.log({pairs,rejected,cells:huge.cells,value:read(huge,4).toString()})
