import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {performance} from 'node:perf_hooks'
import {createGame} from './cible.mjs'

// Modèle de contrôle indépendant du rendu et de l'implémentation des clics.
// H = pupitre, S = soleil, G = goutte, R = réponse, W/F = terminaux.
// Le chiffre est l'ensemble des sources déjà mesurées (soleil 1, goutte 2).
const key = { A:'verticale', B:'horizontale' }
const label = {H:'pupitre', S:'soleil', G:'goutte', R:'réponse', W:'WIN', F:'GAME_OVER'}
function value(variant) {
  if (!Object.hasOwn(key,variant)) throw new RangeError('Variante inconnue')
  return key[variant]
}
function step(v,p,x,y) {
  if (!Number.isInteger(x) || !Number.isInteger(y)) return p
  const m = Number(p[1])
  switch(p[0]) {
    case 'H':
      if (y>=43 && y<62) {
        if (x>=1 && x<21) return 'G'+(m|2)
        if (x>=43 && x<63) return 'S'+(m|1)
      }
      if (m===3 && x>=24 && x<40 && y>=45 && y<63) return 'R'
      break
    case 'S':
    case 'G':
      if (x>=19 && x<45 && y>=50 && y<64) return 'H'+m
      break
    case 'R':
      if (y<26 || y>=54) break
      if (x>=4 && x<29) return v==='A'?'W':'F'
      if (x>=35 && x<60) return v==='B'?'W':'F'
      break
  }
  return p
}

export function annotate(variant, clicks) {
  const target=value(variant)
  let pos='H0'
  return clicks.map(([x,y],i)=>{
    const p=pos, q=pos=step(variant,p,x,y)
    const a=p[0], b=q[0]
    const ann={
      index:i+1, x, y, avant:label[a], apres:label[b],
      type:'inactif', provenance:null, lecture:null,
      premiereOuverture:false, soumission:null,
    }
    if (a==='W'||a==='F') ann.type='terminal'
    else if (p===q) {
      if (a==='G'||a==='S') ann.provenance=label[a]
    } else if (b==='G'||b==='S') {
      ann.type='lecture'
      ann.provenance=label[b]
      ann.lecture={
        source:label[b], demandee:b==='G', premiere:p[1]!==q[1],
        valeur:b==='G'?target:'horizontale',
      }
    } else if (b==='H') {
      ann.type='retour'
      ann.provenance=label[a]
    } else if (b==='R') {
      ann.type='ouverture'
      ann.premiereOuverture=true
    } else {
      ann.type='soumission'
      ann.soumission={
        choix:x<32?'gauche':'droite', valeur:x<32?'verticale':'horizontale',
        attendue:target, correcte:b==='W', etat:label[b],
      }
    }
    return ann
  })
}

const g=[10,51], s=[53,51], back=[31,56], open=[31,52], l=[16,39], r=[47,39]
const both=[g,back,s,back]
function fixtures(v) {
  return {
    H0:[], H1:[s,back], H2:[g,back], H3:both,
    S1:[s], G2:[g], S3:[g,back,s], G3:[s,back,g],
    R:[...both,open],
    W:[...both,open,v==='A'?l:r],
    F:[...both,open,v==='A'?r:l],
  }
}
function replay(v,seq) {
  const game=createGame(v)
  for (const [x,y] of seq) game.click(x,y)
  return game
}
function validateObservation(o,p) {
  assert.deepEqual(Object.keys(o),['frame','frames','palette','state','availableActionIds','level','levelsCompleted'])
  assert.equal(o.frame.length,64)
  for (const row of o.frame) {
    assert.equal(row.length,64)
    for (const c of row) assert(Number.isInteger(c)&&c>=0&&c<16)
  }
  assert.deepEqual(o.frames,[o.frame])
  assert.equal(o.palette.length,16)
  assert.equal(new Set(o.palette).size,16)
  for (const c of o.palette) assert.match(c,/^#[0-9a-f]{6}$/)
  const end=p==='W'||p==='F'
  assert.equal(o.state,end?label[p]:'NOT_FINISHED')
  assert.deepEqual(o.availableActionIds,end?[]:[6])
  assert.equal(o.level,1)
  assert.equal(o.levelsCompleted,p==='W'?1:0)
}
function equalArray(a,b) {
  if (a.length!==b.length) return false
  for(let i=0;i<b.length;i++) if (a[i]!==b[i]) return false
  return true
}
function same(o,t) {
  if (o.state!==t.state || o.level!==t.level || o.levelsCompleted!==t.levelsCompleted ||
      !equalArray(o.availableActionIds,t.availableActionIds) || !equalArray(o.palette,t.palette) ||
      o.frames.length!==1 || o.frames[0]!==o.frame || o.frame.length!==64 ||
      Object.keys(o).join(',')!=='frame,frames,palette,state,availableActionIds,level,levelsCompleted') return false
  for (let i=0;i<64;i++) if (!equalArray(o.frame[i],t.frame[i])) return false
  return true
}
function fresh(v,seq,ref) {
  const game=replay(v,seq)
  const a=game.initial(), b=game.initial()
  assert.notEqual(a,b)
  for (const k of ['frame','frames','palette','availableActionIds']) assert.notEqual(a[k],b[k])
  for (let y=0;y<64;y++) {
    assert.notEqual(a.frame[y],b.frame[y])
    a.frame[y].fill(-1)
  }
  a.frames.pop()
  a.palette.fill('x')
  a.availableActionIds.push(0)
  assert.deepEqual(b,ref)
  assert.deepEqual(game.initial(),ref)
}
function pixels(o,x,y) {
  return o.frame.slice(y-9,y+10).map(row=>row.slice(x-9,x+10))
}
function equivalence(a,b) {
  // Les sorties de la lecture demandée diffèrent exclusivement dans les points.
  for (const p of Object.keys(a)) {
    if (p[0]!=='G') assert.equal(JSON.stringify(a[p]),JSON.stringify(b[p]))
    else {
      const ca=structuredClone(a[p]), cb=structuredClone(b[p])
      assert.notDeepEqual(ca.frame,cb.frame)
      for (let y=31;y<=45;y++) for (let x=24;x<=38;x++) {
        ca.frame[y][x]=cb.frame[y][x]=0
      }
      assert.deepEqual(ca,cb)
    }
  }
  for (const [v,t] of [['A',a],['B',b]]) {
    assert.deepEqual(t.G2,t.G3)
    assert.deepEqual(t.S1,t.S3)
    const vertical=pixels(t.R,16,39), horizontal=pixels(t.R,47,39)
    assert.deepEqual(pixels(t.G2,31,38), v==='A'?vertical:horizontal)
    assert.deepEqual(pixels(t.S1,31,38),horizontal)
    assert.notDeepEqual(vertical,horizontal)
    assert.deepEqual(vertical,horizontal.map((_,i)=>horizontal.map(row=>row[i])))
    for (const p of ['H0','H1','H2','H3']) assert(!t[p].frame.flat().includes(11))
    for (const p of Object.keys(t)) {
      assert.deepEqual(t[p].palette,t.H0.palette)
      if (p!=='W' && p!=='F') assert.deepEqual(t[p].frame.slice(0,15),t.H0.frame.slice(0,15))
    }
  }
}
function exhaust(v,refs) {
  const paths=fixtures(v)
  const graph=new Map()
  let count=0
  for (const [p,path] of Object.entries(paths)) {
    const next=new Set()
    graph.set(p,next)
    fresh(v,path,refs[p])
    for(let y=0;y<64;y++) for(let x=0;x<64;x++) {
      const q=step(v,p,x,y)
      next.add(q)
      const game=replay(v,path)
      if (!same(game.click(x,y),refs[q])) throw new Error([v,p,x,y,q].join(' '))
      count++
      if (q==='R') assert(p==='R'||p==='H3')
      if (q==='W'||q==='F') assert(p==='R'||p===q)
      if (p==='R' && q!=='R') assert.equal(step(v==='A'?'B':'A',p,x,y),q==='W'?'F':'W')
    }
    for (const xy of [[-1,52],[64,51],[17.5,39],[32,NaN],[null,44],[17,64]]) {
      assert.deepEqual(replay(v,path).click(...xy),refs[p])
    }
  }
  // Distances et accessibilité en supprimant chaque famille de lectures.
  function distances(exclude) {
    const reached=new Map([['H0',0]])
    for(const [p,d] of reached) {
      for(const q of graph.get(p)) {
        if (q[0]!==exclude && !reached.has(q)) reached.set(q,d+1)
      }
    }
    return reached
  }
  const d=distances('')
  assert.equal(d.size,Object.keys(paths).length)
  assert.equal(d.get('R'),5)
  assert.equal(d.get('W'),6)
  assert.equal(d.get('F'),6)
  for(const k of ['S','G']) for(const dest of ['R','W','F']) assert(!distances(k).has(dest))
  return count
}
function checkSolutions(v,solutions,ref) {
  const sol=solutions[v]
  assert.equal(sol.valeur,value(v))
  assert.equal(sol.cout,sol.clicks.length)
  assert.equal(sol.cout,6)
  assert(sol.cout<=600)
  const tic=performance.now()
  assert.deepEqual(replay(v,sol.clicks).initial(),ref.W)
  assert(performance.now()-tic<=360000)
  assert.deepEqual(replay(v,solutions[v==='A'?'B':'A'].clicks).initial(),ref.F)
  const ann=annotate(v,sol.clicks)
  assert.deepEqual(ann.map(t=>t.type),['lecture','retour','lecture','retour','ouverture','soumission'])
  assert.equal(ann[0].provenance,sol.sourceDemandee)
  assert.equal(ann[0].lecture.valeur,sol.valeur)
  assert.equal(ann.at(-1).soumission.choix,sol.choix)
  assert(ann.at(-1).soumission.correcte)
  // Ordre inverse, relecture, faux clics et reprise après le verdict.
  const noisy=[open,s,open,back,open,s,back,g,g,back,open,[31,0],sol.clicks.at(-1),l,r]
  const logs=annotate(v,noisy)
  assert.equal(logs.filter(t=>t.premiereOuverture).length,1)
  assert.equal(logs.filter(t=>t.soumission).length,1)
  assert.equal(logs[5].lecture.premiere,false)
  assert.deepEqual(replay(v,noisy).initial(),ref.W)
  // 600 clics exactement, aucun redémarrage.
  const repeated=[...Array(297).fill([g,back]).flat(),...sol.clicks]
  assert.equal(repeated.length,600)
  assert.deepEqual(replay(v,repeated).initial(),ref.W)
}
function run() {
  const solutions=JSON.parse(readFileSync(new URL('./solutions.json',import.meta.url),'utf8'))
  const ref={}
  for (const v of ['A','B']) {
    ref[v]={}
    for (const [p,path] of Object.entries(fixtures(v))) {
      const obs=replay(v,path).initial()
      validateObservation(obs,p)
      ref[v][p]=obs
    }
    checkSolutions(v,solutions,ref[v])
  }
  equivalence(ref.A,ref.B)
  const n=exhaust('A',ref.A)+exhaust('B',ref.B)
  console.log('OK — deux variantes, '+n+' transitions sur la grille, solutions et annotations vérifiées.')
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) run()
