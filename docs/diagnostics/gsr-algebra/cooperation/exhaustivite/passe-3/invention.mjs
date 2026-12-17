// Expériences finies du catalogue. L'environnement d'observation et les
// vérifications sont séparés des deux fonctions de construction.
import assert from 'node:assert/strict'

export function words(alphabet, n) {
  if (!n) return [[]]
  return words(alphabet,n-1).flatMap(w=>alphabet.map(a=>[...w,a]))
}
const table = (inputs, f) => inputs.map(f).join('')
const bits = [0,1]
const candidates = words(bits,4).map(d=>d.join(''))

// Ensemble des fonctions engendrées sans constante implicite. Chaque entrée
// garde deux prédécesseurs déjà construits, ce qui fournit une preuve finie.
export function closure(arity, basis) {
  const inputs = words(bits,arity)
  const nodes = new Map()
  for (let i=0;i<arity;i++) nodes.set(table(inputs,x=>x[i]),{variable:i})
  let old = -1
  while (old !== nodes.size && nodes.size < 2**inputs.length) {
    old = nodes.size
    const keys = [...nodes.keys()]
    for (const op of basis) for (const a of keys) for (const b of keys) {
      const result = table(inputs,(_,j)=>op[2*Number(a[j])+Number(b[j])])
      if (!nodes.has(result)) nodes.set(result,{op,a,b})
    }
  }
  return nodes
}
function check(arity, basis, nodes) {
  // Rejouer les arbres sur valeurs, sans se servir des tables de résultats
  // intermédiaires pour calculer la sortie.
  for (const x of words(bits,arity)) {
    const values = new Map()
    const index = parseInt(x.join(''),2)
    for (const [label,node] of nodes) {
      if (node.variable !== undefined) values.set(label,x[node.variable])
      else {
        assert(basis.includes(node.op) && values.has(node.a) && values.has(node.b))
        const key = String(values.get(node.a))+String(values.get(node.b))
        values.set(label,Number(node.op[parseInt(key,2)]))
      }
      assert.equal(values.get(label),Number(label[index]))
    }
  }
}
const before = closure(2,[])
assert.equal(before.size,2)
const accepted = candidates.filter(op=>words(bits,1).every(([a])=>
  Number(op[a])===a && Number(op[2*a])===a && Number(op[3*a])===0))
assert.deepEqual(accepted,['0110'])
assert(!before.has(accepted[0]))
const sizes = candidates.map(op=>{
  const nodes = closure(2,[op])
  check(2,[op],nodes)
  return [op,nodes.size]
})
const complete = sizes.filter(([,n])=>n===16).map(([op])=>op)
assert.deepEqual(complete,['1000','1110'])
assert.equal(closure(2,accepted).size,4)
const next = complete.map(op=>{
  const nodes = closure(3,[op])
  check(3,[op],nodes)
  return nodes.size
})
assert.deepEqual(next,[256,256])

// Les observations sont seulement des étiquettes (ab,bc,ac).
// La règle de composition et les témoins s'infèrent de leurs occurrences.
function induce(observations) {
  const rows = new Map()
  observations.forEach(([ab,bc,ac],i)=>{
    const key = JSON.stringify([ab,bc])
    if (!rows.has(key)) rows.set(key,new Map())
    const cases = rows.get(key)
    if (!cases.has(ac)) cases.set(ac,i)
  })
  return rows
}
function audit(rows,data) {
  let missing=0,wrong=0,single=0
  for (const [a,b,c] of data) {
    const rule = rows.get(JSON.stringify([a,b]))
    if (!rule) missing++
    else if (!rule.has(c)) wrong++
    else if (rule.size===1) single++
  }
  return {total:data.length,missing,wrong,single}
}
function observe(n, sensor) {
  return words(Array.from({length:n},(_,i)=>i),3)
    .map(([x,y,z])=>[sensor(x,y),sensor(y,z),sensor(x,z)])
}
const order = (a,b)=>['m','k','v'][Math.sign(a-b)+1]
const train = observe(3,order)
const learned = induce(train)
const holdout = [4,5,6].flatMap(n=>observe(n,order))
const circular = observe(3,(x,y)=>['k','m','v'][(y-x+3)%3])
const tests = {
  shortToThree:audit(induce(observe(2,order)),train),
  reserved:audit(learned,holdout),
  circular:audit(learned,circular),
  cycleToOrder:audit(induce(circular),train)
}
assert.equal(learned.size,9)
assert.equal([...learned.values()].filter(r=>r.size===1).length,7)
assert.equal(tests.shortToThree.missing,2)
assert.equal(tests.shortToThree.wrong,4)
assert.equal(tests.reserved.total,405)
assert.equal(tests.reserved.missing+tests.reserved.wrong,0)
assert.equal(tests.shortToThree.single,21)
assert.equal(tests.reserved.single,207)
assert.deepEqual(tests.circular,{total:27,missing:0,wrong:6,single:15})
assert.deepEqual(tests.cycleToOrder,{total:27,missing:0,wrong:6,single:21})
for (const [key,r] of learned) for (const [value,i] of r)
  assert.deepEqual(train[i],[...JSON.parse(key),value])
// Distinguer deux hypothèses sans décoder le nom des étiquettes.
const alternative = induce(circular)
const probes = [...learned].filter(([key,values])=>{
  const other = alternative.get(key)
  return other && [...values.keys()].every(label=>!other.has(label))
}).map(([key])=>JSON.parse(key))
assert.deepEqual(probes,[['m','m'],['v','v']])
function decision(rows,condition) {
  return [...rows.get(JSON.stringify(condition)).keys()]
}
for (const q of probes) {
  const answers = [learned,alternative].map(model=>decision(model,q))
  for (const [index,records] of [train,circular].entries()) {
    const observed = records.find(([a,b])=>a===q[0] && b===q[1])
    const retained = answers.map(values=>values.includes(observed[2]))
    assert.deepEqual(retained, [index===0,index===1])
  }
}
export const report = {
  probes,
  before:before.size, accepted, sizes:Object.fromEntries(sizes), complete, next,
  rules:Object.fromEntries([...learned].map(([key,r])=>[key,[...r.keys()].sort()])), tests
}
if (process.argv.includes('--rapport')) console.log(JSON.stringify(report,null,2))
