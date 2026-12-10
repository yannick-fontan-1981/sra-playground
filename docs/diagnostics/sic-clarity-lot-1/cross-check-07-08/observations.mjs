// Only retained public frames. These measurements do not qualify a sentence.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {measureRootedQuotaWithMarkSupport as measure} from '../../../../src/logos-engine/v6-rooted-quota-mark-support.ts'
function session(sha,code) {
  const path = new URL('../native-'+sha+'/'+code+'-source-proof.json.gz',import.meta.url)
  const data = JSON.parse(gunzipSync(readFileSync(path)))
  assert.equal(data.sourceSha.slice(0,8),sha)
  return [null,...data.examples]
}
function sp80() {
  const a = session('9cd99f85','SP80')
  const {model,step,projection} = a[82].choice.facts
  assert.deepEqual(step.piece.landing,[13,6])
  assert.deepEqual(projection.served,[])
  assert.equal(a[109].choice.facts.projection.served.length,4)
  const centres = model.targets.map(({opening:k})=>[model.origin[0]+k%model.width*model.unit+1,
    model.origin[1]+Math.floor(k/model.width)*model.unit+1])
  const filled = frame=>centres.map(([x,y])=>frame[y][x]===6)
  assert.ok(!filled(a[109].publicAfter.frame).some(Boolean))
  const frames = a[110].publicAfter.frames.map(filled)
  const first = centres.map((_,i)=>frames.findIndex(values=>values[i])+1)
  assert.deepEqual(first,[22,18,19,4])
  assert.ok(frames[21].every(Boolean))
  return {first,together:22,frames:frames.length}
}
function circuits() {
  const a=session('9cd99f85','SS03'), b=session('9cd99f85','SS04')
  const sample=(frame,points)=>points.map(([x,y])=>frame[y+1][x+1])
  const positions = [[20,29],[20,26],[20,23],[26,29],[35,17]]
  const initial=sample(a[343].publicBefore.frame,positions)
  const result=sample(a[343].publicAfter.frame,positions)
  assert.deepEqual(initial,[5,14,3,5,3])
  assert.deepEqual(result,[0,5,14,3,5])
  assert.equal(a[343].choice.facts.futureGateCrossing.after.actor,'26,29')
  assert.equal(sample(a[347].publicAfter.frame,[[26,29]])[0],14)
  assert.deepEqual(sample(a[491].publicAfter.frame,[[20,29],[32,17]]),[5,14])
  assert.equal(b[363].choice.facts.pressureHeldAfter,false)
  assert.equal(b[364].choice.facts.pressureHeldAfter,true)
  assert.deepEqual(sample(b[364].publicBefore.frame,[[8,41],[47,29]]),[0,9])
  assert.deepEqual(sample(b[364].publicAfter.frame,[[8,41],[47,29]]),[15,10])
  assert.deepEqual(sample(b[443].publicAfter.frame,[[50,47]]),[15])
  return {release:{initial,result,crossing:347},foothold:b[364].publicAfter.frames.map(f=>sample(f,[[47,29]])[0])}
}
function floor() {
  const a=session('7deb0a6a','SWCH')
  const tile=(rows,[x,y])=>rows.slice(y,y+5).map(row=>row.slice(x,x+5))
  const dark=[],refused=[]
  for (const x of a.slice(1)) {
    const {origin,landing,darkProbe}=x.choice.facts
    if (!darkProbe) continue
    const before=tile(x.publicBefore.frame,origin)
    const same=p=>JSON.stringify(tile(x.publicAfter.frame,p))===JSON.stringify(before)
    assert.notEqual(same(origin),same(landing))
    ;(same(origin)?refused:dark).push(x.sequence)
  }
  assert.ok(dark.includes(160)&&refused.includes(162))
  assert.equal(a[160].choice.facts.entryEvidence,a[158].receipt.nativeCheck.observationRef)
  assert.equal(a[160].choice.facts.contact,false)
  assert.equal(a[168].choice.facts.contact,true)
  assert.deepEqual(tile(a[168].publicAfter.frame,a[168].choice.facts.origin),tile(a[168].publicBefore.frame,a[168].choice.facts.origin))
  return {dark,refused,slots:[168,169,170].map(i=>a[i].choice.facts.freeCapacity)}
}
// Enumerate all prefix lengths independently of the plan. Prune only an exceeded quota.
function solutions(scene) {
  const r=scene.row_marks.slice(), c=scene.column_marks.slice(), hits=[]
  function visit(index, lengths) {
    if (index===scene.chains.length) {
      if (!r.some(Boolean)&&!c.some(Boolean)) hits.push(lengths)
      return
    }
    const cells=scene.chains[index].cells
    for(let n=0;n<=cells.length;n++){
      const prefix=cells.slice(0,n)
      for(const [x,y] of prefix){r[y]--;c[x]--}
      if (r.every(x=>x>=0)&&c.every(x=>x>=0)) visit(index+1,[...lengths,n])
      for(const [x,y] of prefix){r[y]++;c[x]++}
    }
  }
  visit(0,[])
  return hits
}
function tubes() {
  const a=session('7deb0a6a','THER')
  const records=[]
  for (const x of a.slice(26)) {
    const f=x.choice.facts, rows=x.publicBefore.frame
    const {scene}=measure(rows,4)
    assert.deepEqual(scene.row_marks,f.rowMarks)
    assert.deepEqual(scene.column_marks,f.columnMarks)
    assert.deepEqual(solutions(scene),[f.desired])
    assert.equal(f.chain,f.before.findIndex((n,i)=>n!==f.desired[i]))
    assert.deepEqual(scene.chains[f.chain].cells[0],f.anchorCell)
    const rank=f.expected[f.chain]-1, tube=scene.chains[f.chain]
    assert.deepEqual(tube.cells[rank],f.clickCell)
    assert.deepEqual(tube.points[rank],[x.command.data.x,x.command.data.y])
    const counts=board=>{
      const rs=f.rowMarks.map(()=>0),cs=f.columnMarks.map(()=>0)
      const lengths=scene.chains.map(({points,cells})=>{
        let n=0
        points.forEach(([x,y],i)=>{
          if(board[y][x]===scene.empty_content_palette)return
          assert.equal(board[y][x],12)
          assert.equal(i,n++)
          const [c,r]=cells[i];rs[r]++;cs[c]++
        })
        return n
      })
      return {lengths,rs,cs}
    }
    const before=counts(rows),after=counts(x.publicAfter.frames[0])
    assert.deepEqual(before.lengths,f.before)
    assert.deepEqual(after.lengths,f.expected)
    const [column,row]=f.clickCell
    assert.equal(after.rs[row],f.rowAfter);assert.equal(after.cs[column],f.columnAfter)
    if(f.completesCounts){
      assert.deepEqual(after.rs,f.rowMarks);assert.deepEqual(after.cs,f.columnMarks)
      records.push({sequence:x.sequence,level:x.level,solutions:1,before,after})
    }
  }
  return {commands:a.length-26,finalEdits:records}
}
function patrols(){
  const a=session('7deb0a6a','TU93')
  const overlap=[], positions=[]
  function shown([row,column]){return [column+1,row+1]}
  function matches(frame,[row,column],body,mark) {
    const square = frame.slice(row,row+3).flatMap(r=>r.slice(column,column+3))
    return square.filter(v=>v===body).length===8 && square.filter(v=>v===mark).length===1
  }
  for(const x of a.slice(178)){
    const {expected:g}=x.choice.facts.guardState
    const frame=x.publicAfter.frame
    const hidden=g.patrols.some(p=>p.position.every((v,i)=>v===g.pursuer[i]))
    if(hidden)overlap.push(x.sequence)
    const visible=fr=>matches(fr,g.at,9,4)&&g.patrols.every(p=>matches(fr,p.position,g.patrolBody,15))
    assert.ok(visible(frame))
    assert.equal(matches(frame,g.pursuer,g.pursuerBody,11),!hidden)
    if(x.sequence===205) {
      const simultaneous=x.publicAfter.frames.flatMap((fr,j)=>visible(fr)&&matches(fr,g.pursuer,g.pursuerBody,11)?[j+1]:[])
      assert.deepEqual(simultaneous,[12,13])
      positions.push({actor:shown(g.at),patrols:g.patrols.map(p=>shown(p.position)),pursuer:shown(g.pursuer),simultaneous})
    }
  }
  assert.deepEqual(overlap,[190,196])
  return {checked:a.length-178,overlap,positions}
}
console.log(JSON.stringify({SP80:sp80(),circuits:circuits(),SWCH:floor(),THER:tubes(),TU93:patrols()},null,2))
