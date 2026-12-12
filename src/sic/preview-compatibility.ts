import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import { previewReading } from './witness-preview-reading.ts';
import { action, check, count, input, noun, relate, sentences, site } from './reasoning-english.ts';
import type { ReadOffer } from './witnessed-preview-transfer.ts';

const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const point=(p:readonly number[])=>site(p[0]!/2+1,p[1]!/2+1,'pixel');

// The new producer adds the measured arrival to Why and a stable count
// to Check. Only recover the old projection for the exact typed expansion
// without peers. Do not remove facts or accept a different prediction.
export function priorPreviewForm(c:Choice):Choice|undefined {
  if(c.criterion!=='prepared.recheck_witnessed_preview'||c.continuation||c.facts.contrast)return;
  const p=c.facts.preview as ReadOffer|undefined, w=p?.witness;
  if(!p||!w||!/^ACTION[1-4]$/.test(p.command)||p.command!==w.command||!same(p.peers,[])||!same(w.peers,[])
    ||!Array.isArray(p.indicated)||!Array.isArray(w.arrived)||!Array.isArray(p.from))return;
  const command=input(Number(p.command.slice(-1))), destination=point(p.indicated);
  const prediction=action('predict',{subject:noun('indicator',{modifier:'matching'}),object:noun('arrival',{article:'a'}),
    tense:'past',destination:{preposition:'in',term:noun('level',{article:'a',modifier:'earlier'})}});
  const mark=action('mark',{subject:noun('indicator',{modifier:'current'}),object:destination});
  const piece=noun('piece',{location:point(p.from)});
  const probe=action('test',{object:command,purpose:check(action('cover',{subject:piece,object:noun('mark',{modifier:'current'})}))});
  const produced=action('produce',{subject:command,object:noun('arrival',{article:'a'}),
    destination:{preposition:'at',term:point(w.arrived)},tense:'past'});
  const cover=action('cover',{subject:piece,object:destination});
  const stable=action('stay',{subject:noun('count',{of:noun('piece',{modifier:'matching',plural:true})}),state:'unchanged'});
  if(!same(c.clause,sentences(produced,prediction,relate('so',mark,probe,'comma')))
    ||!same(c.expected,check(relate('while',cover,stable))))return;
  const prior={...c,clause:sentences(prediction,mark,action('test',{subject:command,object:noun('rule',{modifier:'observed'}),
    destination:{preposition:'at',term:noun('arrangement',{modifier:'current'})},tense:'can'})),expected:check(cover)};
  if(previewReading(prior,'reason')&&previewReading(prior,'expectation'))return prior;
}
