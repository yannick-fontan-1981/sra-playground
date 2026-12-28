// Measure alternate outcomes, not the quality of the demonstrator's
// choices. A response in the same direction does not identify its cause.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {checkTrials} from './widening-pairs.mjs';
import {decode} from './distill-records.mjs';
import {scan,move,displacements,unit,contains,key,locus} from '../../src/gsa/factors/scene.mjs';
import {sameEncoding as same,distinct} from '../../src/gsa/factors/collections.mjs';
import {factorial,interaction,population,recipients} from '../../src/gsa/factors/factorial.mjs';
const scene=s=>s.frame?.length&&s.w?scan(decode(s.frame,s.w)):undefined;

export function responses(a,b,d){
  if(!a||!b||!move(d))return;
  const {pairs}=displacements(a,b);
  // Exclude stationary marks and nonaxial events from a displacement
  // test without equating them with a demonstrated refusal.
  const axis=Number(unit[d][1]!==0);
  return pairs.filter(t=>t.d[axis]&&!t.d[1-axis]);
}
function locate(c,arms,omitted){
  const control=arms[0].history[0].cmd;
  const pos=control.point&&[control.point.x,control.point.y];
  const action=arms[0].history[1].cmd.action;
  if(!move(action)||move(control.action))return;
  const moves=arms.map(p=>{
    const [u,v]=p.history;
    return responses(scene(u.effect),scene(v.effect),v.cmd.action);
  });
  if(!moves.every(Boolean))return;
  const sites=p=>distinct(p.map(t=>key(t.old.p))).sort();
  const sets=moves.map(sites);
  const r=recipients(sets);
  const previous=scene(c.opening),picked=pos&&locus(previous,pos);
  const k=omitted?.history[0];
  const alone=k&&!k.credited?responses(previous,scene(k.effect),action):undefined;
  const shifted=!same(sets[0],sets[2])||!same(sets[1],sets[3]);
  const mobile=moves[0];
  return {first:control.action,responded:!!mobile.length,
    local:!!pos&&mobile.some(t=>contains(t.old.bbox,pos)),
    echo:!!picked&&mobile.some(t=>t.old.color===picked.color),
    sameRecipient:!!pos&&mobile.some(t=>contains(t.old.bbox,pos)&&t.old.color===picked?.color),
    shifted,interacting:r.dependent.length,constant:r.constant.length,
    differentFromOmission:alone?!same(sets[0],sites(alone)):null,
    contrasted:shifted&&!!alone&&!same(sets[0],sites(alone)),
    sameAction:!same(sets[0],sets[2])&&!!alone&&!same(sets[0],sites(alone)),
    paired:sets};
}
export function measure(c){
  const {units,i,reasons,trials}=c;
  const whole=t=>t?.full&&t.history.length===2;
  const arms=[0,1,2,3].map(n=>trials.find(t=>same(t.altered,[!!(n>>1),!!(n&1)])));
  const dropped=trials.find(t=>t.altered[0]===null);
  const base={i,units,reasons,omission:dropped?.full??false};
  if(!arms.every(whole))return {...base,status:'truncated'};
  const [a,b,g,h]=arms.map(t=>t.history[0]);
  assert.equal(a.after,b.after);assert.equal(g.after,h.after);
  for(const j of [0,1])assert.deepEqual(arms[j].history[1].cmd,arms[j+2].history[1].cmd);
  const end=arms.map(t=>t.history[1]);
  const credits=end.map(t=>Number(t.credited));
  const credit=interaction(credits);
  const info={...base,credited:credits,credit,changedFirst:a.after!==g.after};
  if(credits.some(Boolean)||end.some(t=>t.effect.state!=='NOT_FINISHED'))return {...info,status:'boundary'};
  const frames=end.map(t=>[...t.effect.frame]);
  const contrast=factorial(frames);
  if(!contrast||!frames[0].length||end.some(t=>t.effect.w!==end[0].effect.w))return {...info,status:'incomparable'};
  return {...info,status:'comparable',first:contrast.byFirst,second:contrast.bySecond,
    interaction:contrast.dependent.length,additive:!population(frames).some(t=>t.contrast),
    carrier:locate(c,arms,dropped)};
}
export function counts(rows){
  const n=f=>rows.filter(f).length;
  return {pairs:rows.length,comparable:n(t=>t.status==='comparable'),boundary:n(t=>t.status==='boundary'),
    truncated:n(t=>t.status==='truncated'),changed:n(t=>t.changedFirst),interactions:n(t=>t.interaction),
    conserved:n(t=>t.interaction&&t.additive),positiveCredits:n(t=>t.credit>0),negativeCredits:n(t=>t.credit<0),
    responders:n(t=>t.carrier),displaced:n(t=>t.carrier?.responded),local:n(t=>t.carrier?.local),
    echo:n(t=>t.carrier?.echo),both:n(t=>t.carrier?.sameRecipient),
    shifted:n(t=>t.carrier?.shifted),contrasted:n(t=>t.carrier?.contrasted),
    sameAction:n(t=>t.carrier?.sameAction),recipientInteraction:n(t=>t.carrier?.interacting),
    credited:n(t=>t.credited?.[0]),otherFirst:n(t=>t.credited?.[0]&&t.credited[2]),
    otherSecond:n(t=>t.credited?.[0]&&t.credited[1]),
    substitute:n(t=>t.credited?.[0]&&t.credited.slice(1).some(Boolean)),
    earlier:n(t=>t.credited?.[0]===0&&t.credited.slice(1).some(Boolean))};
}
export function summarize(cases){
  const quizzes=cases.map(t=>({code:t.code,rows:checkTrials(t).cases.map(measure)}));
  const units=quizzes.flatMap(({code,rows})=>distinct(rows.flatMap(t=>t.units)).map(index=>({
    origin:code+'/'+index,...counts(rows.filter(t=>t.units.includes(index)))})));
  const summary=counts(quizzes.flatMap(t=>t.rows));
  const coverage=Object.fromEntries(Object.keys(summary).map(k=>[k,sum(units,t=>Number(t[k]>0))]));
  const games=quizzes.map(({code,rows})=>({code,...counts(rows)}));
  const sources=Object.fromEntries(Object.keys(summary).map(k=>[k,sum(games,t=>Number(t[k]>0))]));
  return {quizzes,units,summary,coverage,sources};
}
if(import.meta.main){
  const {proof,cases}=read(evidence+'U240a-interactions.json.gz');
  assert.equal(proof,digest(cases));
  const report=summarize(cases);
  if(process.argv.includes('--write'))save(evidence+'U240b-effects.json.gz',{proof,...report});
  console.log(report.summary,report.coverage);
}
