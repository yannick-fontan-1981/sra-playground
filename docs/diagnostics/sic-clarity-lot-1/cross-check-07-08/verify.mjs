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
    assert.equal(hash(a.publicBefore), a.publicBeforeSha256)
    assert.equal(hash(a.publicAfter), a.publicAfterSha256)
    if (last) assert.equal(last.publicAfterSha256, a.publicBeforeSha256)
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
    publicHashes:2*rows.length,joins:rows.length-1,refs,continuations,rebuilt,mechanical:[selected.filter(complete).length,selected.length],
    extra,coverage:[moments.size-missing.length,moments.size],missing,score:Math.round(50*(1-missing.length/moments.size))/10}
}
console.log(JSON.stringify([
  check('9cd99f85','SP80',[5,7,15,30,38,49,55,68,74,76,80,81,82,83,93,94,100,109,110]),
  check('9cd99f85','SS03',[6,7,8,37,38,48,49,51,52,53,63,69,103,171,209,272,274,342,343,344,345,346,347,399,400,483,490,491]),
],null,2))
