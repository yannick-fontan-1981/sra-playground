// B138. Juges directs sans appel aux plis, sans réutiliser l'archive E07.
import assert from 'node:assert/strict'
import {contexts} from './fenetres-archive.mjs'
import {pairs} from './paires-archive.mjs'
import {distributed} from './clotures.mjs'

const versions = [{id:'a',parents:[]},{id:'b',parents:['a']},
  {id:'c',parents:['a']},{id:'d',parents:['b','c']}]
const base = {ticks:[0,1,2,3,4],scope:'s',head:'d',versions,asOf:3}
const record = (id, data, version='a', revision=1) => ({id,version,revision,scope:'s',...data})
function compare(proof, expected) {
  const order = rows => rows.map(r => JSON.stringify(r)).sort()
  for (const [name, rows] of Object.entries(expected))
    assert.deepEqual(order(proof(name)), order(rows), name)
}
const bit = v => v ? [[]] : []
const total = {journals:0,windows:0,archives:0,orderedPairs:0,distributed:0}

// I02. Toutes les lectures de trois dates, tous les intervalles.
function checkTime(spec, visible) {
  const p = contexts(spec)
  const out = {Window:[],Seen:[],Absent:[],Complete:[],Unknown:[],Earlier:[],Hit:[],Miss:[],
    Rising:[],Falling:[],Visible:visible.map(e => [e.id]),
    OriginOf:visible.map(e => [e.id,e.version,e.scope,e.revision]),
    ObservedTrue:visible.filter(e => e.value === true).map(e => [e.id,e.signal,e.at]),
    ObservedFalse:visible.filter(e => e.value === false).map(e => [e.id,e.signal,e.at])}
  const times = spec.ticks.filter(t => t <= spec.asOf)
  for (const [i,t] of times.entries()) for (const a of times.slice(0,i+1)) out.Window.push([a,t])
  for (const x of spec.signals) {
    const values = times.map(t => visible.find(e => e.at === t && e.signal === x && e.value !== null)?.value)
    for (const [i,t] of times.entries()) {
      if (values[i] === true) out.Hit.push([x,t])
      if (values[i] === false) out.Miss.push([x,t])
      if (values.slice(0,i).includes(true)) out.Earlier.push([x,t])
      if (values[i-1] === true && values[i] === false) out.Falling.push([x,t])
      if (values[i-1] === false && values[i] === true) out.Rising.push([x,t])
      for (let j=0;j<=i;j++) {
        const seq = values.slice(j+1,i+1), key = [x,times[j],t]
        if (!seq.includes(undefined)) out.Complete.push(key)
        out[seq.includes(true) ? 'Seen' : seq.includes(undefined) ? 'Unknown' : 'Absent'].push(key)
        total.windows++
      }
    }
  }
  compare(p,out)
  total.journals++
}
for (let mask=0;mask<64;mask++) {
  const events = []
  for (const at of [1,2,3]) {
    const state = (mask >> (2*(at-1))) & 3
    if (state) events.push(record('e'+at,{at,signal:'touch',value:[undefined,null,false,true][state]},'a',at))
  }
  checkTime({...base,signals:['touch'],events},events)
}
const signals = ['touch','other']
const temporal = [
  record('1',{at:1,signal:'touch',value:true}),
  record('2',{at:2,signal:'touch',value:false},'b',3),
  record('3',{at:3,signal:'other',value:true},'c',3),
  record('4',{at:2,signal:'other',value:false},'b',4),
  record('5',{at:1,signal:'other',value:true,scope:'elsewhere'})
]
for (const [head,indices] of [['a',[0]],['b',[0,1]],['c',[0,2]],['d',[0,1,2]]])
  checkTime({...base,head,signals,events:temporal},indices.map(i => temporal[i]))
checkTime({...base,signals,asOf:4,events:temporal},temporal.slice(0,4))
checkTime({...base,signals,asOf:0,events:temporal},[])
assert.throws(() => contexts({...base,signals,events:[temporal[0],{...temporal[0],id:'new',value:false}]}),/contradictoire/)
assert.throws(() => contexts({...base,signals,events:[],versions:[{id:'a',parents:['a']}]}),/cycle/)
assert.throws(() => contexts({...base,signals,events:[temporal[0],temporal[0]]}),/événement/)

// D03. Les deux orientations sont contrôlées contre la différence de tableaux.
function checkPairs(spec, eligible) {
  const p = pairs(spec)
  const out = {Pair:[],Common:[],Changed:[],Missing:[],Isolated:[],SameContext:[],Complete:[],
    DifferentOutcome:[],EqualOutcome:[],UnknownOutcome:[],Contrast:[],Opposed:[]}
  for (const l of eligible) for (const r of eligible) if (l.id !== r.id) {
    const key = [l.id,r.id], changes = []
    out.Pair.push(key)
    let full = true
    for (const k of [-1,-2,...spec.factors]) {
      const read = e => k === -1 ? e.command : k === -2 ? e.role : e.before[k]
      const a = read(l), b = read(r)
      if (a === undefined || b === undefined) {out.Missing.push([...key,k]);full=false}
      else if (a === b) out.Common.push([...key,k])
      else {out.Changed.push([...key,k]);changes.push(k)}
    }
    const diff = l.outcome === undefined || r.outcome === undefined ? null : l.outcome !== r.outcome
    out[diff === null ? 'UnknownOutcome' : diff ? 'DifferentOutcome' : 'EqualOutcome'].push(key)
    if (full) out.Complete.push(key)
    if (full && changes.length===1) {
      out.Isolated.push([...key,changes[0]])
      if (diff) out.Contrast.push([...key,changes[0]])
    }
    if (full && !changes.length) {
      out.SameContext.push(key)
      if (diff) out.Opposed.push(key)
    }
    total.orderedPairs++
  }
  compare(p,out)
  total.archives++
}
const trials = []
for (const x of [undefined,0,1]) for (const y of [undefined,0,1]) for (const outcome of [undefined,false,true]) {
  const before = {}
  if (x !== undefined) before.x=x
  if (y !== undefined) before.y=y
  trials.push(record('t'+trials.length,{before,command:'c',role:'r',outcome}))
}
const factors = ['x','y']
checkPairs({...base,factors,events:trials},trials)
const mixed = [trials[0],trials[1],{...trials[1],id:'B',version:'b',role:'other'},
  {...trials[1],id:'C',version:'c',command:'x'},{...trials[0],id:'late',revision:4},
  {...trials[0],id:'alien',scope:'s2'}]
checkPairs({...base,factors:[],events:mixed},mixed.slice(0,4))
checkPairs({...base,head:'b',factors:[],events:mixed},mixed.slice(0,3))
checkPairs({...base,factors:['y','x'],events:[trials[0],trials[1]]},[trials[0],trials[1]])
const typed = [false,0,'0',1.5].map((x,i) => ({...trials[0],id:'v'+i,before:{x}}))
checkPairs({...base,factors:['x'],events:typed},typed)
assert.throws(() => pairs({...base,factors:[],events:typed}), /schéma/)

// E16-10. Oracle par ensembles d'indices reçus, sans calcul de préfixe récursif.
const distributedBase = {...base,positions:[0,1,2,3],threshold:2,sources:['A','B']}
const data = (source,seq,value,at=1) => record(source+seq,{kind:'data',source,seq,value,at},'a',at)
const seal = (source,last,through=2) => record(source+'m'+last,{kind:'marker',source,last,through},'a',through)
function checkStream(spec, visible = spec.events) {
  const packets = visible.filter(e => e.kind === 'data')
  const markers = visible.filter(e => e.kind === 'marker')
  const relevant = packets.filter(e => e.at < spec.threshold)
  const broken = markers.filter(m => packets.some(e => e.source === m.source && e.seq > m.last && e.at < m.through))
  const conflict = packets.some(p => packets.some(q => p.source === q.source && p.seq === q.seq &&
    (p.at !== q.at || (p.value !== null && q.value !== null && p.value !== q.value))))
  const fault = !!broken.length || conflict
  const covered = readable => spec.sources.every(s => markers.some(m => {
    if (m.source !== s || m.through < spec.threshold) return false
    const seen = new Set(packets.filter(e => e.source === s && e.seq <= m.last &&
      (!readable || e.at >= spec.threshold || e.value !== null)).map(e => e.seq))
    return seen.size === m.last
  }))
  const hit = relevant.some(e => e.value === true)
  compare(distributed(spec),{Broken:broken.map(m => [m.id]),Fault:bit(fault),
    Complete:bit(!fault && covered(false)),Decodable:bit(!fault && covered(true)),
    Incident:bit(!fault && hit),Absent:bit(!fault && !hit && covered(true)),
    Unknown:bit(!fault && !hit && !covered(true))})
  total.distributed++
}
for (let mask=0;mask<256;mask++) for (let marks=0;marks<4;marks++) {
  const events = []
  for (const [i,s] of distributedBase.sources.entries()) {
    if (marks & (1<<i)) events.push(seal(s,2))
    for (const seq of [2,1]) {
      const state = (mask >> (2*(2*i+seq-1))) & 3
      if (state) events.push(data(s,seq,[undefined,null,false,true][state]))
    }
  }
  checkStream({...distributedBase,events})
}
const good = [seal('A',0),seal('B',2),data('B',2,false),data('B',1,false)]
const delayed = [...good.slice(0,3),{...good[3],revision:4},
  {...good[3],id:'foreign',scope:'other',value:true},{...good[3],id:'sibling',version:'c',value:true}]
checkStream({...distributedBase,head:'b',events:delayed},delayed.slice(0,3))
checkStream({...distributedBase,head:'b',asOf:4,events:delayed},delayed.slice(0,4))
for (const events of [
  [seal('A',0,1),...good.slice(1)], [seal('A',0,1),seal('A',1,3),data('A',1,null,2),...good.slice(1)],
  [...good,{...good[2],id:'copy'}], [...good,{...good[2],id:'lie',value:true}],
  [...good,data('A',1,true)], [...good,data('B',3,true,2)],
  [seal('A',0),seal('B',0)], [seal('A',0),seal('B',1),data('B',1,true,2)],
  [seal('A',0),seal('B',1),data('B',1,null,2)], [seal('A',0)]
]) checkStream({...distributedBase,events})
checkStream({...distributedBase,sources:[],events:[]})
checkStream({...distributedBase,events:good,asOf:1,threshold:1},good.slice(2))
assert.throws(() => distributed({...distributedBase,events:[seal('alien',0)]}), /invalide/)
// Au-delà des petits domaines exhaustifs. Horloge irrégulière, signal
// supplémentaire, déclaration des facteurs permutée et grand préfixe inversé.
const spaced = Array.from({length:18}, (_,i) => 3*i)
const long = spaced.slice(1).map((at,i) => record('x'+i,{at,signal:'touch',value:i%4===1},'a',at))
checkTime({...base,signals,ticks:spaced,asOf:51,events:long},long)
const many = Array.from({length:12}, (_,i) => 'f'+i)
const rows = many.map((k,i) => record(k,{command:'x',role:'a',outcome:i,
  before:Object.fromEntries(many.map(f => [f, f===k]))}))
rows.push(record('zero',{command:'x',role:'a',outcome:-1,before:Object.fromEntries(many.map(f => [f,false]))}))
checkPairs({...base,factors:[...many].reverse(),events:rows},rows)
const positions = Array.from({length:33},(_,i) => i)
const sources = ['A','B','C','D','E']
const all = sources.flatMap(s => [seal(s,32),...positions.slice(1).map(i => data(s,i,false))])
checkStream({...distributedBase,positions,sources,events:all})
checkStream({...distributedBase,positions,sources,events:[...all].reverse()})
checkStream({...distributedBase,positions,sources,events:all.filter(e => e.id!=='C17')})

if (process.argv.includes('--sic')) {
  const path = '../../../../../../../src/sic/algebra/'
  const {episodes} = await import(path+'episodes.ts')
  const {temporalFields} = await import(path+'context.ts')
  const {contrasts} = await import(path+'contrasts.ts')
  total.sicWindows = 0
  for (let mask=0;mask<64;mask++) {
    const events = []
    for (const at of [1,2,3]) {
      const state = (mask >> (2*(at-1))) & 3
      if (state) events.push(record('e'+at,{at,signal:'touch',value:[undefined,null,false,true][state]},'a',at))
    }
    const p = contexts({...base,signals:['touch'],events})
    const recall = episodes(events.map(e => ({scope:e.scope,revision:e.revision,source:e.id,
      command:'c',role:'r',before:{},outcome:e.value ?? undefined})))
    for (let asOf=0;asOf<=3;asOf++) for (let entry=0;entry<=asOf;entry++) {
      const v = temporalFields(recall,{scope:'s',entry,asOf},{}).values.valueSeen
      const relation = v === undefined ? 'Unknown' : v ? 'Seen' : 'Absent'
      assert(p(relation).some(([x,a,b]) => x === 'touch' && a === entry && b === asOf))
      total.sicWindows++
    }
  }
  const p = pairs({...base,factors,events:trials})
  const result = contrasts(trials.map(t => ({...t,source:t.id})), 's',3,1000)
  assert.equal(result.status,'complete')
  total.sicPairs = result.pairs.length
  assert.equal(p('DifferentOutcome').length, 2 * result.pairs.length)
  for (const {sources:[l,r],changes} of result.pairs) {
    assert(p('DifferentOutcome').some(([a,b]) => a===l && b===r))
    const keys = p('Changed').filter(([a,b]) => a===l && b===r).map(row => row[2]).sort()
    assert.deepEqual(keys, changes.map(c => c.key).sort())
  }
}
console.log(JSON.stringify(total))
