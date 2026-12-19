// B270. Sondes réservées au diagnostic, jamais au chronométrage.
// Les deux modules historiques sont lus en mémoire et restent inchangés.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {suites} from './charges-b270.mjs'
import {program as direct} from './strates.mjs'
import {program as height,lower} from './hauteur.mjs'

const zero=()=>({rounds:0,bindings:0,bindingsCopied:0,indexRows:0,
  requests:0,guards:0,valuesFolded:0,heights:0})
async function probe(h){
  const file=new URL(h?'hauteur.mjs':'strates.mjs',import.meta.url)
  let src=readFileSync(file,'utf8').replaceAll('\r','')
  function replace(before,after){
    assert.equal(src.split(before).length,2,'sonde à revoir '+before)
    src=src.replace(before,()=>after)
  }
  const before=(token,extra)=>replace(token,extra+';'+token)
  before('const bind=new Map(env)','stats.bindings++;stats.bindingsCopied+=env.size')
  before(h?'const next=new Map()':'const pending=[]','stats.rounds++')
  before(h?'const k=key(cols.map':'const k=index(row,idx.cols)','stats.indexRows++')
  if(h){
    replace("'./strates.mjs'",JSON.stringify(new URL('./strates.mjs',file).href))
    before('let h=0','stats.heights++')
    before('h=Math.max','stats.valuesFolded++')
    replace('yield env.get(term.value)','{stats.requests++;yield env.get(term.value)}')
    replace('else for(const row of tables.get(term.source).matching(term.args,env))yield term.value',
      'else {stats.guards++;for(const row of tables.get(term.source).matching(term.args,env))yield term.value}')
  }else{
    before('if(t>=budget)','stats.requests++')
    before('if(!rel.tuples.has','stats.guards++')
  }
  src='export const stats={}\n'+src
  return import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
}

const pa=await probe(false),pb=await probe(true)
const ordered=rows=>rows.map(x=>JSON.stringify(x)).sort()
function measure(suite){
  Object.assign(pa.stats,zero())
  Object.assign(pb.stats,zero())
  const counts={rules:0,joins:0,tests:0,generated:0,cases:0,cuts:0,relations:0,
    inputRows:0,inputFields:0,facts:0,fields:0}
  for(const {layers,cases,options} of suite){
    const source=layers.flat(),plan=lower(layers,options).flat()
    assert.equal(source.length,plan.length)
    counts.rules+=plan.length
    for(const [i,{joins,equal,terms}] of plan.entries()){
      const [head,...body]=source[i].split(',')
      const guards=body.filter(x=>x.trim().startsWith('!')).length
      const plus=head.split(/\s+/).filter(x=>x.startsWith('+')).length
      assert.equal(guards,equal.length)
      assert.equal(joins.length,body.length-guards)
      assert.equal(plus,terms.filter(t=>typeof t!=='string').length)
      counts.joins+=joins.length
      counts.tests+=guards
      counts.generated+=plus
    }
    const engines=[direct,height,pa.program,pb.program].map(p=>p(layers,options))
    for(const [input,budget] of cases){
      counts.cases++
      for(const table of Object.values(input))for(const row of table){
        counts.inputRows++
        counts.inputFields+=row.length
      }
      const [ref,...others]=engines.map(run=>run(input,budget))
      counts.cuts+=Number(ref.interrupted)
      for(const other of others)assert.equal(other.interrupted,ref.interrupted)
      for(const name of new Set(plan.map(r=>r.name))){
        const rows=ref(name),expected=ordered(rows)
        counts.relations++
        counts.facts+=rows.length
        for(const row of rows)counts.fields+=row.length
        for(const other of others)assert.deepEqual(ordered(other(name)),expected,name)
      }
    }
  }
  assert.equal(pb.stats.heights,pb.stats.guards+pb.stats.requests)
  assert(pb.stats.valuesFolded>=pb.stats.requests&&pb.stats.valuesFolded<=pb.stats.heights)
  return {...counts,direct:{...pa.stats},height:{...pb.stats}}
}

// Trois entrées, un seul blocage. L'index complet du blocage est absent de B23.
const tiny=measure([{layers:[['Y x,U x,!B x']],cases:[[{U:[[0],[1],[2]],B:[[2]]}]]}])
assert.deepEqual(tiny.direct,{...zero(),rounds:2,bindings:3,guards:3})
assert.deepEqual(tiny.height,{...tiny.direct,heights:3,valuesFolded:1,indexRows:1})
assert.equal(tiny.facts,2)
const cut=measure([{layers:[['T +x,U x']],options:{successor:true},cases:[[{U:[[0],[1]]},1]]}])
assert.deepEqual(cut.direct,{...zero(),rounds:2,bindings:2,requests:2})
assert.deepEqual(cut.height,{...cut.direct,heights:2,valuesFolded:2})
assert.equal(cut.cuts,1)
const join=measure([{layers:[['P x z,A x y,B y z']],cases:[[{A:[[0,1]],B:[[1,2]]}]]}])
for(const mode of ['direct','height'])
  assert.deepEqual(join[mode],{...zero(),rounds:2,bindings:2,bindingsCopied:2,indexRows:1})

export const work=Object.fromEntries(Object.entries(suites).map(([name,suite])=>[name,measure(suite)]))
assert.equal(work.gt01.cases,188)
assert.equal(work.vm.cuts,22)
assert.deepEqual(work.closure.direct,work.closure.height)
for(const name of ['dense','sparse','successor']){
  const {direct:a,height:b}=work[name]
  assert.equal(a.requests+a.guards,4096)
  assert.equal(a.requests,b.requests)
  assert.equal(a.guards,b.guards)
}
