// Normalize individual human decisions, never aggregate scores or family votes.
// Each adapter is limited to its versioned source documents and positive labels.
// Later deltas replace a previous decision, including when the verdict is orange.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { operationKey } from './sic-lot1-proof-operations.mjs';

export const hash = s => createHash('sha256').update(s).digest('hex');
const read = file => {
  const bytes=readFileSync(file);
  return JSON.parse(file.endsWith('.gz') ? gunzipSync(bytes) : bytes);
};
const folder = lot=>'docs/diagnostics/sic-clarity-lot-'+lot;
const channels={why:'reason',check:'expectation',observed:'result'};
const display={why:'Why',check:'Check',observed:'Observed'};
const names=Object.keys(channels);
const pick=(fields,key)=>fields?.[key] ?? fields?.[display[key]] ?? fields?.[channels[key]];
const code = v => typeof v==='string' ? v : v?.color ?? v?.editorialVerdict ?? v?.verdict ?? v?.proposedColor
  ?? v?.proposal ?? v?.decision ?? v?.editorialStatus ?? v?.status ?? v?.review;
const asList=x=>Array.isArray(x)?x:[x];
const reference = s => typeof s==='string' && /:epoch:\d+:revision:\d+:frame:[0-9a-f]{16}$/.test(s) ? s : undefined;
const SHA=/^[a-f0-9]{40}$/;
export const address=(game,sequence,channel)=>[game,sequence,channel].join('/');
const base = 'docs/diagnostics/sic-choice-rationale-109';
const integration='docs/diagnostics/sic-clarity-integration-109';

// Recoveries are reviewed on the same sequence number as the preceding command.
// Keep their original verdicts for audit only. Their admission still belongs to
// verify-sic-integration-retained.mjs, never to the command signature registry.
export function lot1CommandReviews(examples, recoveryReviews) {
  const commands=[];
  for(const row of examples) {
    const key=operationKey(row);
    const {game,level,channel,sequence,proof}=row;
    if(row.operation!=null || row.kind==='recovery' || row.occurrence!=null ||
        proof?.kind==='recovery' || proof?.operation!=null || proof?.locations?.recovery) {
      assert.equal(row.kind,'recovery',row.id);
      assert.ok(['reset','undo'].includes(row.operation),row.id);
      assert.ok(Number.isSafeInteger(row.occurrence) && row.occurrence>0,row.id);
      assert.equal(proof?.kind,'recovery',row.id);
      assert.equal(operationKey(proof),key,row.id);
      assert.equal(row.id,[game,level,key,channel].join(':'),row.id);
      assert.ok(!recoveryReviews.has(row.id),'Duplicate recovery field '+row.id);
      recoveryReviews.set(row.id,row);
      continue;
    }
    assert.equal(row.id,[game,level,sequence,channel].join(':'),row.id);
    commands.push(row);
  }
  return commands;
}

export function readFieldReviews() {
  const recoveryReviews = new Map();
  const records = new Map(), omitted = {}, sources = new Map();
  function put(lot, file, game, row, sourceSha, key, approval, legacy, composed, extra={}) {
    const channel = channels[key], sequence = row.sequence ?? row.globalAction ?? row.action;
    assert.ok(channel && /^[A-Z0-9]{4}$/.test(game) && Number.isInteger(sequence) && sequence>=1,[file,game,sequence,key].join(' '));
    const id=address(game,sequence,channel);
    if(!extra.alternative)records.delete(id);
    if(!approval)return;
    const skip=reason=>{const k=game+'/'+reason;omitted[k]=(omitted[k]??0)+1};
    if(!SHA.test(sourceSha) || !Number.isInteger(row.level) || row.level<1 || row.sourceDirty===true) return skip('invalid source');
    if(typeof legacy!=='string' && legacy!=null) return skip('no exact inherited sentence');
    const texts=[...new Set(asList(composed).filter(t=>typeof t==='string' && t.trim() && t!==legacy))];
    if(texts.length!==1)return skip('absent, equal or ambiguous wording');
    if(extra.digest && hash(texts[0])!==extra.digest)return skip('review digest mismatch');
    const content=hash(texts[0]);
    if(!sources.has(file))sources.set(file,hash(readFileSync(file)));
    const values=records.get(id)??[];
    const item={lot, file, sourceSha, game, level:row.level, sequence, channel,
      criterion:row.criterion ?? extra.criterion, composedHash:content, legacyHash:hash(legacy??''),
      before:reference(row.decisionRef??row.beforeRef??row.capturedAt?.observationRef??row.evidence?.beforeRef),
      after:reference(row.afterRef??row.returnedEvidenceRef??row.evidence?.afterRef),
      beforeHash:row.beforeSha256??row.proof?.beforeSha256, afterHash:row.afterSha256??row.proof?.afterSha256,
      clauseShape:extra.shape, reviewedSignature:extra.signature, cited:extra.cited, reviewId:row.id??extra.id};
    if(extra.alternative && (!item.before || !item.after))return skip('unbound alternative');
    records.set(id,[...values,item]);
  }
  function editorial(lot,file,allowed) {
    const doc=read(file);
    const rows=lot===1 ? lot1CommandReviews(doc.examples,recoveryReviews) : doc.examples;
    for(const r of rows) {
      const key=names.find(n=>channels[n]===r.channel);
      const verdict=r.verdict==='approved' && r.sourceDirty!==true && doc.sourceDirty!==true &&
        r.grammaticalEnglish===true && r.improvesExplanation===true && r.faithfulToDecision===true &&
        r.understandableWithoutProofPanel===true && (!allowed || allowed.has(r.id));
      put(lot,file,r.game,r,r.sourceSha,key,verdict,r.legacyText,r.composedText,
        {digest:r.composedTextSha256,shape:r.clauseShapeSha256,
         cited:Array.isArray(r.evidence)?r.evidence.filter(reference):undefined,
         criterion:allowed?.get(r.id)});
    }
  }

  // Keep only rows approved both in G's source catalogue and in its comparison.
  for(const game of ['ft09','esct','spor']) {
    const registry=read(join(base,'review-'+game+'.json'));
    const file=join(base,game+'-g-editorial-comparisons.json');
    const sha=hash(readFileSync(file)),allowed=new Map();
    for(const e of registry.entries)for(const v of e.variants) {
      for(const x of [v,v.expectedReview,v.resultReview]) {
        const att=x?.editorialReview;
        if(x?.reviewed===true && x.sourceAndCounterexampleReviewed===true && att?.reviewed===true &&
          att.document===file && att.sha256===sha) allowed.set(att.exampleId,e.criterion);
      }
    }
    editorial(0,file,allowed);
  }
  const one=folder(1);
  for(const rev of ['0ebd49b4','475de557','42e7cd34','17ead5ea','1cbf184b','73aa8ed0','9cd99f85','7deb0a6a']) {
    const dir=join(one,'reviews-'+rev);
    for(const name of readdirSync(dir).sort())if(/^[A-Z0-9]{4}-editorial-[a-f0-9]{8}\.json$/.test(name))
      editorial(1,join(dir,name));
  }

  const two=folder(2);
  const positive2 = new Set(['propose_white_for_reviewed_action','white_candidate','white_proposed','white_proposal','propose_white',
    'admissible_after_common_integration','text_pass_pending_visual_and_common_admission','favorable','white']);
  for(const gameRecord of read(join(two,'review-index.json')).games) {
    const {game,fieldReviewFiles}=gameRecord;
    const files=game==='RE86' || game==='SNAR' ? [...fieldReviewFiles].reverse() : fieldReviewFiles;
    const baseRows=new Map();
    for(const filename of files) {
      if(game==='SK48' && !filename.includes('field-review-24cb2043-'))continue;
      const file=join(two,filename),doc=read(file);
      if(game==='SNAR' && doc.anchors) {
        const row=doc.anchors['105'], binding=doc.rows.find(x=>x.sequence===row.sequence);
        put(2,file,game,{...binding,...row},doc.sourceSha,'why',positive2.has(code(binding.fields.why)),row.inherited.why,row.composed.why);
        continue;
      }
      if(game==='CONN' && doc.changedFieldVerdict) {
        const v=doc.changedFieldVerdict;
        for(const r of doc.deltas) {
          const old=baseRows.get(r.sequence);
          put(2,file,game,{...old,...r},doc.sourceSha,v.field,r.sequence===v.sequence && positive2.has(code(v)),old.inherited[v.field],r.after[v.field]);
        }
        continue;
      }
      if(doc.changedFieldReviews && game==='RECR') {
        for(const r of doc.changedFieldReviews)
          put(2,file,game,r,doc.sourceSha,'why',positive2.has(code(r.whyVerdict)),r.inherited.why,r.composed.why);
        continue;
      }
      const rows=doc.rows??doc.actions;
      if(!Array.isArray(rows))continue;
      for(const r of rows) {
        if(!r?.sequence)continue;
        if(game==='UPST' && r.field && r.newComposed) {
          put(2,file,game,{...baseRows.get(r.sequence),...r},doc.sourceSha,r.field,positive2.has(r.verdict),r.inherited,r.newComposed);
          continue;
        }
        const decisions=r.fields??r.fieldReview??r.review??r.assessment??r.editorialReview?.verdicts;
        if(!decisions || Array.isArray(decisions))continue;
        baseRows.set(r.sequence,r);
        for(const key of names) {
          const v=pick(decisions,key);
          if(!v)continue;
          const expected=r.composed??r.texts?.after??r.after;
          const legacy=pick(r.inherited??r.texts?.inherited,key) ?? v.legacy ?? v.inherited;
          let value=pick(expected,key)??r.texts?.['composed'+display[key]+(key==='observed'?'Alternatives':'')]??v.composed??v.composedCandidates;
          let pass=positive2.has(code(v));
          if(key==='observed' && Array.isArray(value)){
            const indexes=r.editorialReview?.acceptedObservedCandidateIndexes??v.acceptedAlternativeIndexes;
            const index=v.candidateIndex??v.selectedAlternative??indexes?.[0];
            if(Number.isSafeInteger(index))value=value[index];
            if(Array.isArray(v))pass=v.some(item=>positive2.has(code(item)) && item.candidateIndex===index);
          }
          put(2,file,game,r,r.sourceSha??doc.sourceSha,key,pass,legacy,value);
        }
      }
    }
  }
  const three=folder(3);
  editorial(3,join(three,'editorial-comparisons.json'));
  const positive3=new Set(['candidate_for_common_admission','propose','editorial_pass_proposed_not_admitted']);
  // Ordered reread. Overlapping earlier LP85 and PRTL judgments may be revoked here.
  for(const suffix of ['51b3','86c99','ff9333','b6a4e4','26a616','804e4e']) {
    for(const name of readdirSync(three).sort().filter(x=>x.endsWith('-native-review-'+suffix+'.json'))) {
      const file=join(three,name),doc=read(file);
      const game=name.slice(0,4).toUpperCase(), source=doc.sourceSha??doc.nativeSourceSha;
      for(const row of doc.actions??doc.fields??[]) {
        if(!row?.fields)continue;
        for(const key of names) {
          const f=pick(row.fields,key);
          if(f)put(3,file,game,row,source,key,positive3.has(code(f)),f.legacy,f.candidate??f.composed,
            {digest:f.textSha256??f.composedSha256});
        }
      }
    }
  }

  // Reviewed independently on the two full public trajectories. Apply last
  // so an explicit reserve also retires any earlier vote on that field.
  const rounds = ['series-17-review.json','series-18-review.json','series-19-review.json'];
  // The first run collects evidence only. No new decisions exist until the independent review.
  if (existsSync(join(three,'series-20-review.json'))) rounds.push('series-20-review.json');
  if (existsSync(join(three,'series-21-review.json'))) rounds.push('series-21-review.json');
  if (existsSync(join(three,'series-22-review.json'))) rounds.push('series-22-review.json');
  if (existsSync(join(three,'series-23-review.json'))) rounds.push('series-23-review.json');
  if (existsSync(join(three,'series-24-review.json'))) rounds.push('series-24-review.json');
  if (existsSync(join(three,'series-25-review.json'))) rounds.push('series-25-review.json');
  for (const filename of rounds) {
    const positions=join(three,filename);
    const physical=read(positions);
    for(const r of physical.decisions) {
      assert.ok(['SS01','SS05'].includes(r.game));
      for(const key of names) {
        const channel=display[key];
        put(3,positions,r.game,r,physical.source,key,r.approved.includes(channel),r.legacy[channel],r.text[channel],
          {digest:r.sha256[channel],cited:r.links});
      }
    }
  }

  // Complementary lot-three decisions only grant individually reviewed new fields.
  // A reserve here leaves the existing historical vote in place.
  for (const panel of ['series-22-panel-review.json','series-23-panel-review.json','series-24-panel-review.json','series-25-panel-review.json'].map(name=>join(three,name)))
  if (existsSync(panel)) for (const row of read(panel).decisions) {
    if (!row.approved) continue;
    assert.ok(!['SS01','SS05'].includes(row.game));
    const key = names.find(k=>display[k]===row.channel);
    assert.ok(key);
    put(3,panel,row.game,row,row.source,key,true,row.legacy,row.text,
      {digest:hash(row.text)});
  }

  // S26 is a delta. A rejected or absent candidate cannot activate an older address.
  const panel26=join(three,'series-26-review.json');
  if (existsSync(panel26)) {
    const review=read(panel26);
    assert.equal(review.schema,'sic.lot3.exact-delta.v1');
    const used=new Set();
    for(const row of review.decisions) {
      const key=names.find(k=>display[k]===row.channel);
      assert.ok(key);
      const id=address(row.game,row.action,channels[key]);
      assert.ok(!used.has(id),id);
      used.add(id);
      assert.equal(records.has(id),row.renewed,id);
      put(3,panel26,row.game,row,review.source,key,true,row.legacy,row.text,{digest:hash(row.text)});
      assert.ok(records.has(id),id);
    }
  }

  // Keep the S25 signature. Only an independently bound successor of an
  // admitted field can qualify on the integrated native decision.
  const bindings26=join(three,'bindings-26.json');
  if (existsSync(bindings26)) {
    const review=read(bindings26);
    const seen=new Set();
    for(const row of review.decisions){
      const key=names.find(k=>display[k]===row.channel);
      assert.ok(key);
      const id=address(row.game,row.action,channels[key]);
      assert.ok(records.has(id) && !seen.has(id),id);
      seen.add(id);
      put(3,bindings26,row.game,row,review.sourceSha,key,true,row.legacy,row.candidate,
        {alternative:true,digest:hash(row.candidate),signature:row.current});
    }
    assert.equal(seen.size,29);
  }

  // S27 signs one Why at a time. A later import must preserve every existing vote.
  const bindings27=join(three,'bindings-27.json');
  if (existsSync(bindings27)) {
    const review=read(bindings27);
    assert.equal(review.schema,'sic.lot3.selected-alignment.v1');
    for (const row of review.reviews) {
      const id=address(row.game,row.action,'reason');
      assert.equal(row.channel,'Why');
      assert.ok(!records.has(id),id);
      assert.match(row.signature,/^[a-f0-9]{64}$/);
      put(3,bindings27,row.game,row,review.sourceSha,'why',true,row.legacy,row.text,
        {digest:hash(row.text),signature:row.signature});
      assert.ok(records.has(id),id);
    }
  }

  // Same independent decisions as sic-clarity-lot-4/check-review.py.
  const four=folder(4);
  const positive4=new Set(['pass','white','eligible_white','eligible_white_after_integration','candidate_white']);
  for(const g of read(join(four,'review-index.json')).games) {
    const file=join(four,g.reviewFile),doc=read(file);
    if(!g.completeTextReview)continue;
    if(g.game==='TICT') {
      for(const r of doc.examples) {
        const key=names.find(k=>channels[k]===r.channel);
        put(4,file,g.game,r,g.sourceSha,key,positive4.has(r.editorialDecision),r.legacyText,r.composedText);
      }
      continue;
    }
    const rows=g.game==='HANO'?doc.games.find(x=>x.game===g.game).rows:doc.rows??doc.actions??doc.review;
    assert.equal(rows.length,g.reviewedActions,g.game);
    for(const r of rows) {
      const fields=r.channels??r.judgments??r.fieldReview??r.judgement??r.fields??r.review?.fieldDecisions;
      for(const key of names) {
        const f=pick(fields,key);
        const verdict=f.color??f.candidate??f.editorialStatus??f.verdict??f.decision;
        put(4,file,g.game,r,g.sourceSha,key,positive4.has(verdict),pick(r.legacy,key)??f.legacy,pick(r.composed,key)??f.composed);
      }
    }
  }

  const five=folder(5);
  const positive5=new Set(['eligible_white','pass_candidate','pass','candidate_text_accepted_pending_integration','pass-candidate',
    'pass_text_candidate','candidate_for_common_admission']);
  const physical5=new Set(['eligible_after_common_integration','pass_candidate_pending_common_integration','pass-candidate',
    'pass_text_candidate_deferred_integration','candidate_text_accepted_pending_common_renderer','pass','candidate_for_common_admission']);
  for(const entry of read(join(five,'review-register.json')).entries) {
    if(!entry.fieldCandidates || !entry.review.endsWith('.json') || !entry.sourceSha)continue;
    const {game,sourceSha}=entry,file=join(five,entry.review),doc=read(file);
    const rows=doc.rows??doc.records??doc.entries??doc.reviews;
    if(!Array.isArray(rows))continue;
    if(game==='MOTO') {
      for(const f of doc.fields) {
        const row={...rows.find(r=>r.action===f.action),criterion:f.criterion};
        put(5,file,game,row,sourceSha,f.field,positive5.has(f.editorialVerdict),f.texts.inherited,f.texts.composed,{digest:f.textSha256.composed});
        if(f.field==='observed')put(5,file,game,row,sourceSha,f.field,
          physical5.has(f.proposedFamilyReturnReview?.editorialVerdict),f.texts.inherited,f.texts.proposedFamilyReturn,{alternative:true});
      }
      continue;
    }
    for(const r of rows) {
      const fields=r.fields??r.verdicts??r.fieldReview??r.review;
      for(const key of names) {
        const f=pick(fields,key);
        const legacy=pick(r.inherited,key)??f?.inheritedText??f?.inherited;
        const text=pick(r.composed,key)??f?.composedText??f?.composed;
        put(5,file,game,r,sourceSha,key,positive5.has(code(f)),legacy,text);
        if(key!=='observed')continue;
        // The candidate for a structured return is separate from any active
        // Observed text. A delayed/deferred claim is not an immediate finding.
        const p=r.typedObserved??r.proposedObserved;
        const verdict=code(fields?.proposedObserved??r.proposedObservedReview??(typeof p==='object'?p:null));
        const when=r.publication?.availableAtAction??p?.publishedAtAction;
        const timely=(!when || when===r.action) && (!p?.publication || p.publication==='immediate')
          && (!r.publication?.kind || r.publication.kind==='immediate') && !r.deferredObserved;
        put(5,file,game,r,sourceSha,key,physical5.has(verdict) && timely,legacy,typeof p==='string'?p:p?.text,
          {alternative:true,digest:p?.textSha256??p?.sha256});
      }
    }
  }
  const more=join(integration,'observed-comparisons.json');
  if(existsSync(more))for(const r of read(more)) {
    assert.equal(r.channel,'result');
    put(2,more,r.game,r,r.sourceSha,'observed',r.verdict==='approved' && !!r.reviewNotes,
      r.legacyText,r.composedText,{alternative:true});
  }
  // Reviewed field deltas bind one displayed sentence and one native decision.
  // Shared retained checks are historical controls. Their independent lot-two
  // re-projection and its newer evidence keep authority over those addresses.
  const deltas=join(five,'reader-admissions.json');
  if(existsSync(deltas)) {
    const review=read(deltas),seen=new Set();
    assert.equal(review.schema,'sic.lot5.reader-admissions.v1');
    for(const r of review.entries) {
      const key=names.find(k=>channels[k]===r.field);
      const id=address(r.game,r.action,r.field);
      assert.ok(key && !seen.has(id) && /^[a-f0-9]{64}$/.test(r.signature),id);
      seen.add(id);
      if(r.retained===true)continue;
      put(5,deltas,r.game,r,r.source??review.source,key,true,r.inherited,r.text,
        {signature:r.signature,id});
      assert.equal(records.get(id)?.[0]?.reviewedSignature,r.signature,id);
    }
  }
  return {records,recoveryReviews,omitted,sources:Object.fromEntries(sources)};
}
