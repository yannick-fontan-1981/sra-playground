import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {trackedReturn} from '../src/sic/tracked-return.ts';
import {reactiveApproachChoice} from '../src/sic/choice-motion-rationales.ts';
import {panelChoice} from '../src/sic/choice-panel-rationales.ts';
import {preparedChoiceRationale} from '../src/sic/choice-prepared-rationale.ts';
import {isReasoningClause,renderSentence} from '../src/sic/reasoning-english.ts';

const dir=new URL('../docs/diagnostics/sic-clarity-lot-1/',import.meta.url);
const ledger=JSON.parse(readFileSync(new URL('bilan-21.json',dir))).games;
function load(game) {
  const {sourceSha,proofSha256}=ledger.find(row=>row.game===game);
  const zip=readFileSync(new URL('native-'+sourceSha.slice(0,8)+'/'+game+'-source-proof.json.gz',dir));
  assert.equal(createHash('sha256').update(zip).digest('hex'),proofSha256);
  const proof=JSON.parse(gunzipSync(zip));
  assert.equal(proof.sourceSha,sourceSha);
  return n=>structuredClone(proof.examples[n-1]);
}
const words=clause=>{assert.ok(isReasoningClause(clause));return renderSentence(clause)};
const read=x=>trackedReturn(x.choice,x.command.id,x.publicBefore.frame,x.publicAfter.frame);
const project=x=>reactiveApproachChoice(x.choice.facts,x.choice.evidence);

test('Use native site coordinates for a transfer experiment, not doubled preview centres',()=>{
  const {choice}=load('REGN')(92), f=choice.facts;
  const experiment={...f,transfer:{index:0,plan:{entry:f.entry,exit:f.exit,steps:[f.step],priority:f.priority,alternatives:f.alternatives}}};
  const r=preparedChoiceRationale(experiment,0,choice.evidence);
  assert.match(words(r.clause),/pixel \(15, 38\).*pixel \(39, 38\)/);
  assert.match(words(r.expected),/pixel \(12, 61\)/);
  experiment.transfer.plan.entry=[6,11];
  assert.match(words(preparedChoiceRationale(experiment,0,choice.evidence).clause),/pixel \(7, 12\)/);
});

test('Measure tool and support on two successive returns with distinct immediate and final positions',()=>{
  const sample=load('DC22');
  const a=sample(569),b=sample(570);
  const r=panelChoice(a.choice.facts,a.choice.evidence);
  assert.match(words(r.clause),/required|intermediate/);
  assert.match(words(r.clause),/A click at pixel \(51, 33\) can move the support/);
  assert.match(words(r.expected),/move together from row 19, column 23 to row 15, column 23/);
  assert.match(words(read(a).clause),/moved together from row 19, column 23 to row 15, column 23/);
  assert.match(words(read(b).clause),/moved together from row 15, column 23 to row 11, column 23/);
  assert.equal(read(a).facts.matched,true);
  assert.equal(read({...a,publicAfter:a.publicBefore}),undefined);
  assert.equal(read({...a,command:{id:1}}),undefined);
});

test('Keep projections of pushes, remaining targets, pickup and later contact separate',()=>{
  const sample=load('FUIT');
  const push=sample(51), approach=sample(174), pick=sample(188), contact=sample(189);
  assert.match(words(project(push).expected),/obstacle moves from pixel \(24, 8\) to pixel \(29, 8\)/);
  assert.match(words(read(push).clause),/obstacle moved from pixel \(24, 8\) to pixel \(29, 8\)/);
  const decision=project(approach),why=words(decision.clause);
  assert.match(why,/pixel \(19, 48\).*12 squares.*11 squares.*pickup.*pixel \(34, 23\).*14 additional commands/);
  assert.doesNotMatch(why,/capture/);
  assert.match(words(decision.expected),/2 moving targets at pixel \(34, 8\) and pixel \(44, 18\)/);
  assert.match(words(read(approach).clause),/2 moving targets at pixel \(34, 8\) and pixel \(44, 18\)/);
  assert.match(words(project(pick).expected),/obstacle at pixel \(34, 23\) changes its appearance/);
  assert.match(words(read(pick).clause),/free appearance.*held appearance/);
  assert.match(words(read(contact).clause),/held obstacle moved from pixel \(34, 23\).*pixel \(34, 18\).*1 moving target at pixel \(34, 8\)/);
  assert.match(words(project(sample(190)).expected),/no moving targets/);
  const before = words(project(approach).expected);
  approach.publicAfter=approach.publicBefore;
  assert.equal(words(project(approach).expected),before);
  assert.equal(read(approach).facts.matched,false);
  assert.match(words(read(approach).clause),/contradicted/);
  assert.equal(read({...approach,command:{id:5}}),undefined);
  const ambiguous=sample(51), {actor,peers}=ambiguous.choice.facts.projected;
  const [x,y]=actor,[u,v]=peers[0];
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)ambiguous.publicAfter.frame[y+j][x+i]=ambiguous.publicAfter.frame[v+j][u+i];
  assert.equal(read(ambiguous),undefined);
});
