// Témoins numériques et finis. Aucun appel au moteur.
// Les exemples sont indépendants des tableaux et ne certifient pas leurs énoncés généraux.
import assert from 'node:assert/strict'
const checked = []
function witness(id, f) { f(); checked.push(id) }
const near = (a, b) => assert(Math.abs(a - b) < 1e-12, a + ' ≠ ' + b)
witness('E11-04', () => {
  for (const t of [0.25, 0.5, 1, 2, 4]) {
    const [x, y, z] = [2*t, t, t]
    assert.deepEqual([x/z, y/z], [2, 1])
    assert.equal((x-1)/z === 1, t === 1)
  }
})
witness('E11-05', () => {
  const cr = ([a,b,c,d]) => (c-a)*(d-b)/((c-b)*(d-a))
  const x = [0,1,2,3]
  near(cr(x), 4/3)
  near(cr(x.map(t => t/(1+t))), 4/3)
})
witness('E11-11', () => {
  const fits = theta => 3*Math.abs(Math.sin(theta)) <= 2
  assert(fits(0) && !fits(Math.PI/2))
})
witness('E11-13', () => {
  let previous = 350
  for (const [raw, lifted] of [[10,370], [30,390]]) {
    const candidates = [-1,0,1,2].map(k => raw + k*360)
    assert.deepEqual(candidates.filter(v => Math.abs(v-previous)<180), [lifted])
    previous = lifted
  }
})
witness('E12-08', () => {
  const x = [0,0.5,1]
  const area = x.slice(1).reduce((s,b,i) => s+(x[i]**2+b**2)*(b-x[i])/2, 0)
  near(area, 3/8)
  near(area-1/3, 1/24)
})
witness('E12-15', () => {
  const delta = 1/1024, eta = 1/64
  const y = (2+delta+eta-2)/delta
  near(y-1, 16)
})
witness('E13-08', () => {
  // Trois animaux dont un seul chat, éveillé. Les deux autres dorment.
  const animals = [false,true,true]
  assert(animals.filter(Boolean).length > animals.length/2 && !animals[0])
})
witness('E14-03', () => {
  const cuts = []
  for (const sent of [0,1]) for (const received of [0,1])
    if (received <= sent) cuts.push([sent,received,sent-received])
  assert.deepEqual(cuts, [[0,0,0],[1,0,1],[1,1,0]])
})
witness('E14-06', () => {
  const bits = n => n.toString(2).replaceAll('0','').length
  for (const [size, lower] of [[2,0],[3,1]]) {
    const sets = Array.from({length:32},(_,i)=>i).filter(i=>bits(i)===size)
    assert.equal(Math.min(...sets.flatMap(x=>sets.map(y=>bits(x & y)))),lower)
  }
})
witness('E14-11', () => {
  const m = (a,b) => (a+b)/2
  assert.deepEqual([m(m(0,0),4), m(0,m(0,4))], [2,1])
})
witness('E15-07', () => {
  const worlds = Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)&1])
  const p = f => worlds.filter(([a,b,c])=>f(a,b,c)).length / worlds.length
  assert.equal(p((a,b,c)=>(a && b) || (a && c)), 3/8)
  assert.equal(1-(1-p((a,b)=>a&&b))*(1-p((a,b,c)=>a&&c)),7/16)
})
witness('E15-14', () => {
  const deviations = [-0.1,0.1].flatMap(x=>[-0.05,0.05].map(y=>2*x+y))
  near(Math.max(...deviations.map(Math.abs)),0.25)
})
witness('E15-15', () => {
  const histories = [[false,true,false],[false,false,true]]
  assert(histories.every(h=>h.some(Boolean)))
  assert(!histories[0].some((_,t)=>histories.every(h=>h[t])))
})
witness('E16-04', () => {
  for (const [side, fits] of [[1.8,false],[1.5,true]]) {
    const points = [[0,0],[side,0],[side/2,side*Math.sqrt(3)/2]]
    const distances = points.map(([x,y])=>Math.hypot(x-side/2,y-side*Math.sqrt(3)/6))
    assert(distances.every(d=>(d<=1)===fits))
    // La moyenne des carrés des distances est minimale au barycentre.
    near(distances.reduce((s,d)=>s+d*d,0)/3, side*side/3)
  }
})
witness('E16-06', () => {
  const delays = [10,12].flatMap(r=>[9,11].map(s=>r-s))
  assert.equal(Math.max(...delays),3)
  assert.equal(Math.min(...delays),-1)
})
witness('E16-08', () => {
  const know = states => states.every(Boolean)
  const states = [true,false]
  const after = states.filter(p=>p && !know(states))
  assert.deepEqual(after,[true])
  assert(!after.some(p=>p && !know(after)))
})
// Épreuve transversale. Extrema aux coins car âge et vitesse interviennent
// monotonement. On conserve les lectures individuelles pour chacun des deux bords.
for (const [age, delay, total, perSide, B] of [
  [2,0,35,17.5,[]], [0,0,43,21.5,[76,79]], [2,2,27,13.5,[]], [2,4,19,9.5,[]]
]) {
  const travel = [0,age].flatMap(a=>[0,2].map(v=>v*(a+delay+3)))
  const pairs = travel.flatMap(left=>travel.map(d=>[left,155-d]))
  const gaps = pairs.map(([l,r])=>[77.5-50-l,r-77.5-50])
  near(Math.min(...gaps.map(([a,b])=>a+b)),total)
  near(Math.min(...gaps.flat()),perSide)
  const lo = Math.max(...pairs.map(([l])=>l+70))
  const hi = Math.min(...pairs.map(([,r])=>r-70))
  assert.deepEqual(lo<=hi ? [lo,hi] : [],B)
}
export default checked
