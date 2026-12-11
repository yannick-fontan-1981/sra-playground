// Replay-free reconciliation. The native receipt and each independent editorial decision stay immutable.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { selectDecisiveMoments } from '../../../../scripts/sic-explainability-rating.mjs'
import { orderedLot1Proof, operationKey } from '../../../../scripts/sic-lot1-proof-operations.mjs'

const read = path => {
  const buf = readFileSync(new URL('../' + path, import.meta.url))
  return JSON.parse(path.endsWith('.gz') ? gunzipSync(buf) : buf)
}
const canonical = v => !v || typeof v !== 'object' ? v : Array.isArray(v) ? v.map(canonical)
  : Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])]))
const hash = v => createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex')
function check(short, game, extra) {
  const root = 'native-' + short + '/'
  const proof = read(root + game + '-source-proof.json.gz')
  const review = read('reviews-' + short + '/' + game + '-editorial-' + short + '.json')
  const sessions = orderedLot1Proof(proof, read(root + 'viewer/' + game.toLowerCase() + '.json.gz'))
  assert.equal(review.sourceSha, proof.sourceSha)
  assert.equal(proof.sourceSha, read(root + 'artifact-index.json').sourceSha)
  const map = new Map(review.examples.map(x => [operationKey(x) + ':' + x.channel, x]))
  assert.equal(map.size, sessions.length * 3)
  let rebuilt = 0, refs = 0, continuations = 0, last
  const rows = sessions.map(({example:a}) => {
    const guard = a.machineChecks
    if (!a.operation) {
      assert.equal(hash(a.publicBefore), a.publicBeforeSha256)
      assert.equal(hash(a.publicAfter), a.publicAfterSha256)
    } else {
      assert.deepEqual(a.publicAfter.frame, proof.examples[a.targetAction - 1].publicBefore.frame)
      assert.deepEqual(a.targetBoard, a.publicAfter.frame)
      assert.equal(a.publicBefore.state, 'GAME_OVER')
      assert.equal(a.publicAfter.state, 'NOT_FINISHED')
      assert.equal(a.publicAfter.levelsCompleted, a.publicBefore.levelsCompleted)
      const previous = a.publicBefore.frame.flat()
      assert.equal(a.publicAfter.frame.flat().filter((v,i)=>v!==previous[i]).length, a.resultFacts.changedPixels)
    }
    if (last) assert.deepEqual(last.publicAfter, a.publicBefore)
    assert.ok(guard.capturedClauseRendersExactText)
    assert.ok(a.operation ? guard.capturedBeforeRecovery && guard.evidenceAvailableBeforeRecovery && guard.resultFactsRecomposed
      : guard.capturedBeforeCommand && guard.evidenceAvailableBeforeCommand)
    assert.equal(a.choice.capturedAt.sequence, a.sequence - (a.operation ? 0 : 1))
    if (guard.sourceFactsComposeText) rebuilt++
    const prev = a.choice.continuation
    if (prev) {
      assert.equal(prev.action, last.sequence)
      assert.equal(prev.observationRef, last.receipt.nativeCheck.observationRef)
      continuations++
    }
    last = a
    const get = c => map.get(operationKey(a) + ':' + c)
    const fields = {}
    for (const c of ['reason','expectation','result']) {
      const x = get(c)
      assert.equal(x.composedText, a.phrases[c])
      assert.equal(x.legacyText, a.legacy[c])
      assert.ok(x.reviewedSourceFacts.length)
      for (const path of x.reviewedSourceFacts) {
        if (c !== 'result') assert.ok(path.startsWith('choice.'))
        let v = a
        for (const key of path.split('.')) {
          assert.ok(v != null && Object.hasOwn(v,key), x.id+' '+path)
          v = v[key]
        }
        refs++
      }
      fields[c] = {structured: x.composedText, category:x.verdict === 'approved' ? 'composed_qualified' : 'legacy'}
    }
    return {game, sequence:a.sequence, level:a.level, kind:a.kind, operation:a.operation, choice:a.choice,
      knownCitedEvidence:a.choice.evidence, criterion:get('reason').criterion, clauseShapeSha256:get('reason').clauseShapeSha256,
      summary:{check:a.receipt?.nativeCheck},fields}
  })
  const levels = Array.from(new Set(rows.map(r=>r.level)),level=>({level,status:'won'}))
  const selected = selectDecisiveMoments(rows,levels)
  const complete = x => x.hasDynamicTriplet && x.sourceChoiceRetained && x.priorEvidenceLinked
  const moments = new Map(selected.map(x=>[x.id,x]))
  for (const seq of extra) {
    const row = rows.find(r => r.sequence === seq && !r.operation)
    assert.ok(row)
    const m = selectDecisiveMoments([row],[])[0]
    if (!moments.has(m.id)) moments.set(m.id,m)
  }
  const missing = [...moments.values()].filter(x=>!complete(x)).map(x=>x.id)
  return {game,sourceSha:proof.sourceSha,levels:levels.length,actions:proof.examples.length,operations:rows.length,
    publicHashes:2*proof.examples.length,joins:rows.length-1,refs,continuations,rebuilt,mechanical:[selected.filter(complete).length,selected.length],
    extra,coverage:[moments.size-missing.length,moments.size],missing,score:Math.round(50*(1-missing.length/moments.size))/10}
}
console.log(JSON.stringify([
  check('9cd99f85','SP80',[5,7,15,30,38,49,55,68,74,76,80,81,82,83,93,94,100,109,110]),
  check('9cd99f85','SS03',[6,7,8,37,38,48,49,51,52,53,63,69,103,171,209,272,274,342,343,344,345,346,347,399,400,483,490,491]),
  check('9cd99f85','SS04',[6,10,49,95,96,103,106,108,119,120,129,130,131,142,166,243,269,314,341,361,363,364,365,389,406,431,438,442,443]),
  check('7deb0a6a','SWCH',[7,8,9,12,19,21,24,25,26,28,34,50,158,159,160,161,162,163,164,165,166,167,168,169,197,198]),
  check('7deb0a6a','THER',[9,10,11,17,18,19,23,24,25,26,27,28,32,36,41,42,45,46,47]),
  check('7deb0a6a','TU93',[4,5,13,31,32,37,46,55,56,69,72,82,114,142,151,156,161,162,177,178,190,191,192,193,194,196,197,204,205]),
],null,2))
