import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {cohort} from '../../scripts/unified/coupling-comparison.mjs';
import {trials,verifyAdvice} from '../../scripts/unified/model-comparison.mjs';

function archive(tag){
  const data=read('docs/unified/evidence/'+tag+'-model.json.gz');
  const {name,source,runs,pairs}=data;
  assert.deepEqual(runs.map(r=>r.tag),Object.keys(trials[name]));
  assert.equal(pairs.length,runs.length*(runs.length-1)/2);
  for(const r of runs){
    assert.equal(r.policy,'counted-factored'+trials[name][r.tag]);
    assert.equal(r.source,source);
    assert.match(r.proof,/^[a-f0-9]{64}$/);
    assert.deepEqual(r.code.literalMatches,[]);
    assert.deepEqual(r.records.map(t=>t.code).sort(),cohort);
    if(r.counts)verifyAdvice(r.counts,r.gestures,r.won);
    for(const t of r.records){
      assert.equal(t.input,runs[0].records.find(c=>c.code===t.code).input);
      if(!t.counts)continue;
      verifyAdvice(t.counts,t.gestures,t.won);
      assert.equal(t.selected.length,t.counts.issued);
    }
  }
  for(const p of pairs){
    const a=runs.find(r=>r.tag===p.left),b=runs.find(r=>r.tag===p.right);
    assert.equal(p.gains-p.losses,b.won-a.won);
    for(const k of ['decisions','questions','physical'])
      assert.deepEqual(p[k],a.records.filter(r=>r[k]!==b.records.find(s=>s.code===r.code)[k]).map(r=>r.code));
  }
  return data;
}

test('Public advisory runs preserve all ten trajectories in the first four intact conditions',()=>{
  const {runs,pairs}=archive('U641i');
  assert.equal(runs[0].won,80);
  assert.equal(runs[0].gestures,4231);
  for(const p of pairs)for(const k of ['changes','questions','physical','decisions'])assert.deepEqual(p[k],[]);
  for(const {counts:t}of runs.slice(1)){
    assert.equal(t.issued,0);
    assert.equal(t.offers,t.agreements+t.protected);
    assert.equal(t.confirmed,503);
    assert.equal(t.nominations,0);
    assert.equal(t.limited,2358);
  }
});

test('One decision after removal of a proposer changes the trajectory without earning a level',()=>{
  const {runs,pairs}=archive('U641j');
  for(const r of runs)assert.equal(r.won,29);
  assert.deepEqual(pairs[0].changes.map(v=>[v.code,v.first,v.delta]),[['SS09',2,0]]);
  assert.deepEqual(pairs[2].changes,[]);
  assert.deepEqual(pairs[2].questions,[]);
  assert.equal(runs[1].counts.issued,1);
  assert.equal(runs[1].counts.own,0);
});

test('An indiscriminate measurement loses three levels even when the direct copy agrees',()=>{
  const a=archive('U642n');
  assert.deepEqual(a.runs.map(r=>r.won),[80,77,77]);
  assert.deepEqual(a.pairs[0].changes.map(x=>[x.code,x.first,x.delta]),[['SS09',178,-3]]);
  assert.deepEqual(a.pairs.at(-1).changes,[]);
  const b=archive('U642o');
  assert.deepEqual(b.runs.map(r=>r.won),[29,36,38,38,38,35]);
  const p=b.pairs.find(x=>x.left==='U642k'&&x.right==='U642i');
  assert.deepEqual(p.changes.map(x=>[x.code,x.first,x.gestures,x.delta]),[['SS07',15,-6,0]]);
});

test('Only the stripped controls gain with the grounded question and a supported continuation',()=>{
  const a=archive('U644k'),base=archive('U641i').runs[0];
  for(const k of ['hash','input','decisions','questions']){
    for(const t of a.runs[0].records)assert.equal(t[k],base.records.find(x=>x.code===t.code)[k]);
  }
  assert(a.runs.every(r=>r.won===80&&r.counts.issued===0));
  const b=archive('U644l');
  assert.deepEqual(b.runs.map(r=>r.won),[39,39,39,39,39,38]);
  const qty=tag=>b.runs.find(r=>r.tag===tag);
  assert.equal(qty('U644d').counts.issued,234);
  assert.deepEqual(b.pairs.find(x=>x.left==='U644d'&&x.right==='U644e').changes,[]);
  assert.deepEqual(b.pairs.find(x=>x.left==='U644g'&&x.right==='U644j').changes
    .map(x=>[x.code,x.first,x.delta]),[['DIM6',244,-1]]);
  const answer=(code,at)=>qty('U644b').records.find(t=>t.code===code).answered.find(d=>d.at===at);
  const relation=answer('SS07',14);
  assert.deepEqual(relation.answer.links,[{condition:0,receiver:153,reversed:true}]);
  assert.equal(relation.answer.check[0].verdict,'confirmed');
  assert.equal(relation.answer.explained,false);
  assert.equal(answer('DIM6',244).prior.incumbent.d,3);
  assert.deepEqual(answer('DIM6',244).prior.proposed,{d:6,p:[45,18]});
  for(const i of [250,274])assert.equal(answer('DIM6',i).answer.revision.kind,'borrow');
});

test('Masked evaluation records two real displacements and zero change in score',()=>{
  const v=read('docs/unified/evidence/U644z-verdict.json');
  assert.equal(v.source,archive('U644k').source);
  assert.equal(v.baseline.key,'U447z');
  assert.deepEqual([v.examined,v.totals.finished,v.totals.won,v.totals.gestures],[138,62,455,16476]);
  assert.equal(v.baseline.unchanged,138);
  assert.equal(v.modelAdvice.issued,2);
  assert.equal(v.modelAdvice.displaced,2);
  assert.notEqual(v.trajectory,read('docs/unified/evidence/U641z-verdict.json').trajectory);
  assert(v.replay.length);
  verifyAdvice(v.modelAdvice,v.totals.gestures,v.totals.won);
});

test('The new observer and the no-retention control leave every intact act, decision and question unchanged',()=>{
  const x=archive('U667v');
  assert.deepEqual(x.runs.map(t=>[t.won,t.gestures]),Array(4).fill([80,4231]));
  assert(x.pairs.every(p=>!(p.changes.length+p.decisions.length+p.questions.length+p.physical.length)));
  const summaries=x.runs.slice(1).map(({counts:c})=>[c.observations,c.absent,c.limited,c.offers,c.complete,c.issued]);
  assert.deepEqual(summaries,[[4231,54,2358,1289,1169,0],[4231,5,2368,1380,1213,0],
    [4231,491,3388,260,174,0]]);
});

test('U667 privation separates changed actions, effects of retention and both directions of error',()=>{
  const x=archive('U667w');
  assert.equal(x.source,'b6f062ff670892bf56437295fe1063c23c123573');
  const run=c=>x.runs.find(t=>t.tag==='U667'+c);
  const pair=(a,b)=>x.pairs.find(t=>t.left==='U667'+a&&t.right==='U667'+b);
  assert.deepEqual(x.runs.map(t=>t.won),[29,39,29,38,38,38,36,29,29,38]);
  assert.equal(x.runs.reduce((n,t)=>n+t.gestures,0),24148);
  assert.deepEqual([pair('g','i').gains,pair('g','i').losses],[1,2]);
  assert.deepEqual(pair('g','i').changes.map(t=>[t.code,t.delta,t.first]),
    [['SS06',1,34],['SS07',-2,1],['SS10',0,1]]);
  for(const k of ['j','k','o']){
    assert.deepEqual(pair('i',k).decisions,[]);
    assert.deepEqual(pair('i',k).physical,[]);
  }
  const lost=run('k').records.find(r=>r.code==='SS07').answered.find(t=>t.at===1).prior;
  assert.deepEqual(lost.proposed,{d:6,p:[15,18]});
  assert.deepEqual(lost.incumbent,{d:6,p:[35,42]});
  assert.equal(lost.eligible,false);
  assert.equal(lost.inquiry.obstruction,undefined);
  assert.equal(lost.inquiry.support.shortage.required-lost.inquiry.support.shortage.available,1);
  const gain=run('k').records.find(r=>r.code==='SS06');
  assert.equal(gain.selected[0].at,34);
  assert.equal(gain.selected[0].model.horizon,41);
  assert.deepEqual(gain.reached,[33,71]);
});

test('U667 active sharing on the ten intact starts has no action authority over a protected plan',()=>{
  const x=archive('U667x');
  assert.equal(x.source,'b6f062ff670892bf56437295fe1063c23c123573');
  assert.deepEqual(x.runs.map(t=>[t.won,t.gestures]),Array(7).fill([80,4231]));
  assert.equal(x.runs.reduce((n,t)=>n+t.gestures,0),29617);
  for(const r of x.runs)assert.deepEqual([r.counts.issued,r.counts.own],[0,0]);
  for(const p of x.pairs){
    assert.deepEqual([p.changes.length,p.decisions.length,p.physical.length],[0,0,0]);
    assert.equal(p.questions.length,[p.left,p.right].includes('U667t')?10:0);
  }
  const r=x.runs.find(t=>t.tag==='U667r').counts;
  assert.deepEqual([r.absent,r.limited,r.offers,r.agreements,r.protected,r.revised],[5,2368,1380,1219,161,27]);
  assert.equal(r.agreements+r.protected,r.offers);
});

test('U671 links the missing supply to the proposed experiment before the first click',()=>{
  const x=archive('U671s');
  assert.equal(x.source,'8838857a0f115616bf839a9561d211428f1a134d');
  const record=(c,k)=>x.runs.find(t=>t.tag==='U671'+c).records.find(r=>r.code===k);
  const pair=(a,b)=>x.pairs.find(t=>t.left==='U671'+a&&t.right==='U671'+b);
  assert.deepEqual(x.runs.map(t=>t.won),[38,40,38,40,40,40,39,29,29]);
  assert.equal(x.runs.reduce((n,t)=>n+t.gestures,0),22617);
  assert.deepEqual(pair('b','e').changes.map(t=>[t.code,t.delta,t.first]),[['SS07',2,1]]);
  assert.deepEqual(pair('e','h').changes.map(t=>[t.code,t.delta,t.first]),[['SS06',-1,34],['SS10',0,1]]);
  for(const [a,b]of ['bd','ce','ef','eg','ij']){
    const p=pair(a,b);
    assert.deepEqual([p.physical,p.decisions],[[],[]]);
    if(b!=='g'&&b!=='j')assert.deepEqual(p.questions,[]);
  }
  const r=record('g','SS07'),first=r.answered[0];
  const {incumbent,proposed,eligible,chosen,inquiry}=first.prior;
  assert.deepEqual([first.at,incumbent,proposed,eligible,chosen],[1,{d:6,p:[35,42]},{d:6,p:[15,18]},true,true]);
  const short=inquiry.support.shortage,[bound]=inquiry.obstruction;
  assert.deepEqual([short.required,short.available,bound.target,bound.gap],[3,2,short.to,1]);
  assert.deepEqual([first.answer.links,r.reached],[[],[41,100]]);
  assert.deepEqual(r.answered.find(t=>t.at===14).answer.links,[{condition:0,receiver:153,reversed:true}]);
  assert.deepEqual(record('g','SS06').reached,[33,71]);
});

test('U667 offers more choices at lower expansion counts but does not change the masked trajectory',()=>{
  const v=read('docs/unified/evidence/U667z-verdict.json'),m=v.modelAdvice;
  const earlier=read('docs/unified/evidence/U644z-verdict.json');
  assert.equal(v.source,archive('U667x').source);
  assert.equal(v.policy,'counted-factoredmodelmeans');
  assert.equal(v.baseline.key,'U447z');
  assert.deepEqual([v.examined,v.totals.finished,v.totals.won,v.totals.gestures],[138,62,455,16476]);
  assert.deepEqual([v.baseline.unchanged,v.baseline.gains,v.baseline.losses],[138,0,0]);
  assert(v.replay.length&&v.baseline.accepted);
  assert.equal(v.trajectory,earlier.trajectory);
  assert.equal(v.qualification.eligible.length,0);
  assert.deepEqual([m.observations,m.absent,m.limited,m.offers,m.agreements,m.protected,m.displaced],
    [16477,8114,5791,1749,1424,323,2]);
  assert(m.expansions<earlier.modelAdvice.expansions&&m.checks>earlier.modelAdvice.checks);
  verifyAdvice(m,v.totals.gestures,v.totals.won);
});

test('U671 eight intact arms issue the same commands even as proposals change',()=>{
  const x=archive('U671t');
  assert.equal(x.source,'8838857a0f115616bf839a9561d211428f1a134d');
  assert.deepEqual(x.runs.map(t=>[t.finished,t.won,t.gestures]),Array(8).fill([10,80,4231]));
  assert.equal(x.runs.reduce((n,t)=>n+t.gestures,0),33848);
  for(const r of x.runs.filter(r=>r.counts))assert.deepEqual([r.counts.issued,r.counts.own],[0,0]);
  for(const p of x.pairs){
    assert.deepEqual([p.changes.length,p.decisions.length,p.physical.length],[0,0,0]);
    assert.equal(p.questions.length,[p.left,p.right].includes('U671q')?10:0);
  }
  const c=x.runs.find(t=>t.tag==='U671o').counts;
  assert.deepEqual([c.absent,c.limited,c.offers,c.agreements,c.protected,c.revised],[5,2363,1384,1220,164,26]);
  assert.equal(c.agreements+c.protected,c.offers);
});

test('U671 resolves more questions but does not change the masked trajectory',()=>{
  const v=read('docs/unified/evidence/U671z-verdict.json'),m=v.modelAdvice;
  const earlier=read('docs/unified/evidence/U667z-verdict.json');
  assert.equal(v.source,archive('U671t').source);
  assert.equal(v.policy,'counted-factoredmodelregionbound');
  assert.equal(v.baseline.key,'U447z');
  assert.deepEqual([v.examined,v.totals.finished,v.totals.won,v.totals.gestures],[138,62,455,16476]);
  assert.deepEqual([v.baseline.unchanged,v.baseline.gains,v.baseline.losses],[138,0,0]);
  assert(v.replay.length&&v.baseline.accepted);
  assert.equal(v.trajectory,earlier.trajectory);
  assert.equal(v.qualification.eligible.length,0);
  assert.deepEqual([m.observations,m.absent,m.limited,m.offers,m.agreements,m.protected,m.displaced],
    [16477,8114,5779,1762,1432,328,2]);
  assert(m.expansions>earlier.modelAdvice.expansions&&m.checks>earlier.modelAdvice.checks);
  verifyAdvice(m,v.totals.gestures,v.totals.won);
});

import {reviewPanel} from '../../scripts/unified/project-choice-review.mjs';

test('U676 separates successful substitutions, mere comparison and the independently verified trajectory',()=>{
  const panel=archive('U676k');
  assert.equal(panel.source,'dd867842dccfcfdd841435d5741201cabcf22656');
  assert.equal(panel.runs.reduce((n,t)=>n+t.gestures,0),37789);
  assert.deepEqual(panel.runs.map(t=>[t.won,t.gestures]),[
    [80,4231],[80,4193],[80,4231],[80,4193],[80,4165],[80,4193],[79,4197],[80,4193],[80,4193]]);
  function pair(a,b){
    return panel.pairs.find(p=>p.left==='U676'+a&&p.right==='U676'+b);
  }
  for(const [a,b]of ['bd','ce','cg','ci','ij'])assert.deepEqual(pair(a,b).changes,[]);
  const events=reviewPanel(panel);
  const group=c=>events.find(t=>t.tag==='U676'+c);
  assert.deepEqual(group('c').counts,{'untried prefix':26,concordant:9,'different anchor':1});
  assert.deepEqual(group('f').counts,{concordant:14,blocked:8,'different motion':2,'different anchor':9});
  assert.equal(group('d').issued,0);
  for(const [k,cost,n,saved]of [['c',270,9,38],['f',529,14,66]]){
    const r=group(k);
    assert.deepEqual([r.checked,r.issued,r.forecast,r.retained,r.savings],[cost,n,n,n,saved]);
    assert.deepEqual(r.episodes.filter(t=>t.saved<0).map(t=>[t.code,t.level,t.saved]),[['SS06',7,-1]]);
  }
  const first=group('c').comparisons.find(e=>e.code==='DIM6'&&e.chosen);
  assert.deepEqual([first.at,first.initial.d,first.action.d,first.price,first.duration,first.claims.length],[2,4,2,52,45,6]);
  const rejected=k=>group(k).comparisons.find(e=>e.code==='SS03'&&e.at===332);
  const protect=rejected('f'),fallback=rejected('h');
  assert.deepEqual(protect.claims,fallback.claims);
  assert.deepEqual([protect.price,protect.duration,protect.cost,protect.status,protect.chosen],[144,16,2,'blocked',false]);
  assert.deepEqual([fallback.status,fallback.action.d,fallback.result],['matched',2,'premise']);
  const change=pair('f','h').changes.find(t=>t.code==='SS03');
  assert.deepEqual([change.first,change.delta],[332,-1]);
});

test('U680 keeps the inputs and native commands fixed when no arbitration right is granted',()=>{
  const x=archive('U680v');
  assert.equal(x.source,'7ec6258d201da6d21cf87d339535771c19572e1c');
  assert.deepEqual(x.runs.map(t=>[t.won,t.gestures]),[[80,4231],[80,4231]]);
  const [p]=x.pairs;
  assert.deepEqual([p.changes,p.decisions,p.questions,p.physical],[[],[],[],[]]);
  const c=x.runs[1].counts;
  assert.deepEqual([c.observations,c.absent,c.limited,c.open,c.offers,c.issued,c.received],[4231,5,2221,439,1393,0,4231]);
  assert.equal(c.expansions,1729929);
  assert.equal(c.transitions,11782597);
});

test('U676 mask: verified substitutions change the gesture count without additional credits',()=>{
  const v=read('docs/unified/evidence/U676z-verdict.json'),m=v.modelAdvice;
  const earlier=read('docs/unified/evidence/U671z-verdict.json');
  assert.equal(v.source,archive('U676k').source);
  assert.equal(v.policy,'counted-factoredmodelaligned');
  assert.equal(v.baseline.key,'U447z');
  assert.deepEqual([v.examined,v.totals.finished,v.totals.won,v.totals.gestures],[138,62,455,16438]);
  assert.deepEqual([v.baseline.unchanged,v.baseline.gains,v.baseline.losses],[138,0,0]);
  assert(v.replay.length&&v.baseline.accepted);
  assert.notEqual(v.trajectory,earlier.trajectory);
  assert.equal(v.qualification.eligible.length,0);
  assert.deepEqual([m.observations,m.absent,m.limited,m.offers,m.agreements,m.protected,m.displaced],
    [16439,8114,5527,2010,1622,308,80]);
  assert.equal(earlier.totals.gestures-v.totals.gestures,38);
  assert(m.expansions<earlier.modelAdvice.expansions&&m.transitions<earlier.modelAdvice.transitions);
  verifyAdvice(m,v.totals.gestures,v.totals.won);
});

test('U680 privation: allowance and observation are insufficient to create another decisive occasion',()=>{
  const x=archive('U680w');
  assert.equal(x.source,'7ec6258d201da6d21cf87d339535771c19572e1c');
  const pair=(a,b)=>x.pairs.find(t=>t.left==='U680'+a&&t.right==='U680'+b);
  const record=(j,id)=>x.runs.find(t=>t.tag==='U680'+j).records.find(t=>t.code===id);
  assert.equal(x.runs.reduce((n,t)=>n+t.gestures,0),25114);
  assert.deepEqual(x.runs.map(t=>t.won),[40,40,29,29,40,40,40,40,40,29]);
  for(const [a,b]of ['de','dh','eh','fg','hi','hj','hk','hl']){
    const p=pair(a,b);
    assert.deepEqual([p.physical,p.decisions],[[],[]]);
    if(b!=='i')assert.deepEqual(p.questions,[]);
  }
  assert.deepEqual(pair('g','h').changes.map(t=>[t.code,t.delta,t.first]),
    [['DIM6',8,1],['SS06',1,34],['SS07',2,1],['SS09',0,2],['SS18',0,42]]);
  assert.deepEqual(pair('h','m').changes.map(t=>[t.code,t.delta,t.first]),
    [['DIM6',-8,2],['SS06',-1,35],['SS07',-2,3],['SS09',0,2]]);
  const [a,b,c]=record('i','SS09').answered.filter(t=>t.at>=17&&t.at<=19);
  assert.deepEqual([a.answer.status,b.answer.status,c.answer.status],['narrowed','consistent','consistent']);
  assert.deepEqual([a.prior.same,b.prior.same,c.prior.chosen],[true,true,false]);
  assert.deepEqual([c.prior.proposed,c.prior.incumbent],[{d:2},{d:3}]);
  assert.equal(record('i','SS09').won,0);
});

test('U683: measured evidence survives a peer decision and changes one continuation in deprivation',()=>{
  const x=archive('U683n');
  assert.equal(x.source,'33c699e5fc2ad7497a209a8f06741dcddff9df85');
  const run=k=>x.runs.find(t=>t.tag==='U683'+k);
  const record=(j,id)=>run(j).records.find(t=>t.code===id);
  const pair=(a,b)=>x.pairs.find(t=>t.left==='U683'+a&&t.right==='U683'+b);
  assert.equal(x.runs.reduce((n,t)=>n+t.gestures,0),15456);
  assert.deepEqual(x.runs.map(t=>t.won),[40,41,40,41,41,41]);
  assert.deepEqual(pair('b','c').changes.map(t=>[t.code,t.delta,t.first]),[['SS09',1,19]]);
  for(const [a,b]of ['bd','ce','cf','cg','fg']){
    const p=pair(a,b);
    assert.deepEqual([p.physical,p.decisions],[[],[]]);
  }
  assert.deepEqual(pair('f','g').questions,[]);
  const receipts=k=>run(k).records.flatMap(t=>t.answered).filter(t=>t.prior?.peerForecast);
  for(const [k,n,retained] of [['c',32,32],['d',32,0],['e',1215,1182]]){
    const list=receipts(k);
    assert.equal(list.length,n);
    assert.equal(list.filter(t=>t.answer?.peerReceipt?.retained).length,retained);
  }
  for(const k of ['c','d']){
    const r=record(k,'SS09'),active=k==='c';
    const [a,b,c]=r.answered.filter(t=>t.at>=17&&t.at<=19);
    assert.deepEqual(a.prior.peerForecast,{predicted:1,possible:6,any:false});
    assert.deepEqual([a.answer.prior,a.answer.left,a.answer.peerReceipt],[6,1,{confirmed:true,retained:active}]);
    assert.deepEqual([a.prior.same,a.prior.chosen,b.prior.same,b.prior.eligible],[true,false,true,active]);
    assert.deepEqual([c.prior.proposed,c.prior.incumbent,c.prior.length,c.prior.chosen],
      [{d:2},{d:3},41,active]);
    assert.deepEqual(r.reached,active?[58]:[]);
  }
});

test('U683: evidence on another proposal can regress a later level in the intact pilot',()=>{
  const x=archive('U683o');
  assert.equal(x.source,'33c699e5fc2ad7497a209a8f06741dcddff9df85');
  const run=k=>x.runs.find(t=>t.tag==='U683'+k);
  const record=(j,id)=>run(j).records.find(t=>t.code===id);
  const pair=(a,b)=>x.pairs.find(t=>t.left==='U683'+a&&t.right==='U683'+b);
  assert.deepEqual(x.runs.map(t=>[t.won,t.gestures]),[[80,4165],[73,3868],[80,4165],[72,3900],[73,3868],[73,3868]]);
  assert.deepEqual(pair('h','i').changes.map(t=>[t.code,t.delta,t.first]),
    [['SS04',0,7],['SS06',0,182],['SS09',0,63],['SS18',-7,3]]);
  assert.deepEqual(pair('i','k').changes.filter(t=>t.delta).map(t=>[t.code,t.delta,t.first]),[['SS03',-1,349]]);
  for(const [a,b]of ['hj','im','lm']){
    const p=pair(a,b);
    assert.deepEqual([p.physical,p.decisions],[[],[]]);
  }
  assert.deepEqual(pair('l','m').questions,[]);
  for(const k of ['i','j']){
    const r=record(k,'SS18'),active=k==='i';
    const [,b,c]=r.answered;
    assert.deepEqual(b.prior.peerForecast,{predicted:3,possible:4,any:false});
    assert.deepEqual(b.answer.peerReceipt,{confirmed:true,retained:active});
    assert.deepEqual([c.at,c.prior.proposed,c.prior.incumbent,c.prior.length,c.prior.chosen],
      [3,{d:1},{d:4},50,active]);
    assert.deepEqual(r.answered.filter(t=>t.prior?.peerForecast).map(t=>t.at),active?[2]:[2,346]);
    assert.deepEqual(r.reached,active?[43]:[55,111,186,226,271,322,345,425]);
    const next=r.answered.find(t=>t.at===r.reached[0]+1);
    assert.deepEqual([next.level,next.prior.owner,next.prior.chosen,next.prior.derivation.remaining],[2,'relative',false,80]);
    assert.deepEqual(next.prior.proposed,{d:6,p:[42,21]});
    assert.deepEqual(next.prior.incumbent,{d:6,p:active?[15,42]:[42,21]});
  }
});

test('U680 intact: new advances inside the reader leave all previous opening decisions intact',()=>{
  const x=archive('U680x');
  assert.equal(x.source,'7ec6258d201da6d21cf87d339535771c19572e1c');
  const run=k=>x.runs.find(t=>t.tag==='U680'+k);
  const pair=(a,b)=>x.pairs.find(t=>t.left==='U680'+a&&t.right==='U680'+b);
  assert.equal(x.runs.reduce((n,t)=>n+t.gestures,0),37645);
  assert(x.runs.every(t=>t.finished===10&&t.won===80&&t.undo===0&&t.reset===0));
  assert.deepEqual(x.runs.map(t=>t.gestures),[4231,4165,4231,4165,4165,4165,4165,4193,4165]);
  for(const [a,b]of ['co','np','pq','pr','ps','pu']){
    const t=pair(a,b);
    assert.deepEqual([t.physical,t.decisions],[[],[]]);
    if(b!=='q')assert.deepEqual(t.questions,[]);
  }
  assert.deepEqual(pair('p','t').changes.map(t=>[t.code,t.first]),[['DIM6',1]]);
  assert.deepEqual(pair('c','p').changes.map(t=>[t.code,t.first]),
    [['DIM6',1],['SS03',286],['SS06',71],['SS08',64],['SS09',371],['SS10',242]]);
  const old=archive('U676k').runs.find(t=>t.tag==='U676f');
  const key=t=>[t.code,t.hash,t.physical];
  assert.deepEqual(run('p').records.map(key),old.records.map(key));
});

test('U680 masks: additional offers keep every chosen trajectory and release no admission',()=>{
  const y=read('docs/unified/evidence/U680y-verdict.json');
  const z=read('docs/unified/evidence/U680z-verdict.json');
  const earlier=read('docs/unified/evidence/U676z-verdict.json');
  for(const v of [y,z]){
    assert.equal(v.source,archive('U680x').source);
    assert.equal(v.baseline.key,'U447z');
    assert.deepEqual([v.examined,v.totals.finished,v.totals.won,v.totals.gestures],[138,62,455,16410]);
    assert.deepEqual([v.baseline.unchanged,v.baseline.gains,v.baseline.losses],[138,0,0]);
    assert.deepEqual([v.cost.undo,v.cost.reset],[30,7]);
    assert(v.replay.length&&v.baseline.accepted);
    assert.deepEqual(v.qualification.eligible,[]);
    assert.notEqual(v.trajectory,earlier.trajectory);
    assert.equal(earlier.totals.gestures-v.totals.gestures,28);
    verifyAdvice(v.modelAdvice,v.totals.gestures,v.totals.won);
  }
  assert.equal(y.trajectory,z.trajectory);
  assert.deepEqual([y.policy,z.policy],['counted-factoredmodelalignedopening','counted-factoredmodelprovision']);
  const metrics=m=>[m.absent,m.limited,m.open,m.offers,m.complete,m.displaced,m.expansions,m.transitions];
  assert.deepEqual(metrics(y.modelAdvice),[8114,5504,496,2178,1901,212,3708235,25208759]);
  assert.deepEqual(metrics(z.modelAdvice),[8114,5362,629,2187,1905,212,3696051,25123583]);
});
