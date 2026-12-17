// Témoins indépendants des lignes du catalogue. Aucune dépendance au moteur.
import assert from 'node:assert/strict'
const checks = []
const test = (id, f) => { f(); checks.push(id) }
const near = (a,b) => assert(Math.abs(a-b)<1e-10, a+' ≠ '+b)
const bits = [0,1]
const triples = bits.flatMap(a=>bits.flatMap(b=>bits.map(c=>[a,b,c])))
const add = xs=>xs.reduce((a,b)=>a+b,0)
test('E19-02',()=>{
  const c=5/4, r2=(c-0.5)**2+c*c
  near(2*c*c,1+r2)
})
test('E19-03',()=>{
  // Nord → axe x → axe y → Nord. Chaque rotation d'un quart de tour
  // réalise le transport le long d'un arc de grand cercle.
  const aroundY=([x,y,z])=>[z,y,-x]
  const aroundZ=([x,y,z])=>[-y,x,z]
  const aroundX=([x,y,z])=>[x,-z,y]
  const trip = v=>aroundX(aroundZ(aroundY(v))).map(x=>x+0)
  assert.deepEqual(trip([0,0,1]),[0,0,1])
  assert.deepEqual(trip([1,0,0]),[0,1,0])
})
test('E19-10',()=>near(Math.min(...[-1,0,1,2,3].map(x=>x*x+(2-x)**2)),2))
test('E20-04',()=>near(1-0.75**2,7/16))
test('E20-09',()=>{
  let q=0
  for (let i=0;i<60;i++) q=0.25+0.75*q*q
  near(q,1/3)
  near(0.25+0.75,1)
})
test('E20-15',()=>{
  let delta=2**-12
  for (let i=0;i<10;i++) delta=2*delta%1
  near(delta,0.25)
})
test('E21-05',()=>{
  for (let x=-10;x<=10;x++) assert.equal((2*x)%2===0,true)
  assert(2%4!==0)
})
test('E21-07',()=>{
  const vals=[]
  for (let x=0;x<=2;x++) for (let y=0;x+y<=4;y++) vals.push(3*x+2*y)
  near(Math.max(...vals),2*4+2)
})
test('E22-11',()=>near(0.5/(0.5+0.5*0.25),4/5))
test('E23-06',()=>{
  near(add(triples.filter(v=>add(v)>=2).map(v=>0.7**add(v)*0.3**(3-add(v)))),0.784)
})
test('E23-07',()=>{
  const voters=[[1,1,1],[1,0,0],[0,1,0]]
  assert(voters.every(([p,q,r])=>p*q===r))
  const result=[0,1,2].map(i=>Number(add(voters.map(v=>v[i]))>1))
  assert.deepEqual(result,[1,1,0])
})
test('E23-12',()=>{
  const counts = {A:0,B:0,C:0}
  for (const order of ['ABC','ACB','BAC','BCA','CAB','CBA']) {
    const active = new Set()
    for (const member of order) {
      active.add(member)
      if(active.has('A') || (active.has('B')&&active.has('C'))) {counts[member]++;break}
    }
  }
  assert.deepEqual(counts,{A:4,B:1,C:1})
})
test('E24-01',()=>assert(!triples.some(([a,b,c])=>a!==b&&b!==c&&a!==c)))
test('E24-02',()=>{
  const data=triples.filter(([a,b,c])=>(a^b)===c)
  assert.equal(data.length,4)
  for (const [i,j] of [[0,1],[0,2],[1,2]])
    assert.equal(new Set(data.map(t=>2*t[i]+t[j])).size,4)
  assert(!data.some(t=>add(t)===3))
})
test('E24-03',()=>{
  const a=[[9,10],[20,100]], b=[[80,100],[1,10]]
  const rate=([x,n])=>x/n
  assert(a.every((v,i)=>rate(v)>rate(b[i])))
  const pooled=r=>add(r.map(v=>v[0]))/add(r.map(v=>v[1]))
  assert(pooled(a)<pooled(b))
  assert(add(a.map(rate))>add(b.map(rate)))
})
test('E24-06',()=>near(0.9**3,0.729))
test('E25-08',()=>{
  const injective = a=>new Set([0,1,2,3,4,5].map(x=>(a*x)%6)).size===6
  assert.deepEqual([0,1,2,3,4,5].filter(injective),[1,5])
})
test('E26-03',()=>{
  // Lois jointes [[p, 1/2-p], [1/2-p,p]].
  for(const p of [0,0.125,0.25,0.5]) {
    const rows=[[p,0.5-p],[0.5-p,p]]
    assert(rows.every(r=>add(r)===0.5))
    near(rows[0][0]+rows[1][1],2*p)
  }
})
test('E26-04',()=>{
  const d=r=>Math.log((1+r)/(1-r))
  assert(d(0.4)<1 && d(0.6)>1 && d(0.5)>1)
})
test('E26-07',()=>{
  assert.equal(180%180,0)
  assert.notEqual(180%360,0)
  assert.equal((60+60+240)%360,0)
})
test('E26-13',()=>near((5-0.5-1)/2,1.75))
test('E26-18',()=>{
  for(let n=1;n<=30;n++) near((1-2**-n)-2**-n*(2**n-1),0)
})
test('E26-29',()=>{
  for(let n=1;n<=5;n++) for(let q=1;q<=n;q++) {
    const size=m=>m.toString(2).replaceAll('0','').length
    const sets=Array.from({length:2**n},(_,i)=>i).filter(m=>size(m)===q)
    let min=n
    for(const a of sets) for (const b of sets) for(const c of sets)
      min=Math.min(min,size(a&b&c))
    assert.equal(min,Math.max(0,3*q-2*n))
  }
})
test('E26-31',()=>{
  for (const p of bits) {
    assert(bits.some(q=>q===p))
    assert(bits.some(q=>q!==p))
    assert(!bits.some(q=>q===p && q!==p))
  }
})
export default checks
