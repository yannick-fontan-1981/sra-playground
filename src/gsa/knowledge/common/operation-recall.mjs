// The only item that can cross a credit is a relation between two
// observable classes. Never carry the winning path, addresses or masks.
import {compileQuestion} from './question-methods.mjs';
import {generation} from './generation.mjs';

const describe=t=>({shape:t.shape,alphabet:t.alphabet.slice()});
const role=(a,b)=>a.shape===b.shape&&a.alphabet.every(v=>b.alphabet.includes(v));
const fits=(sites,pattern)=>sites.length>=2&&sites[0].shape===pattern.shape;

// Select which investigation to open before spending it. If this
// prediction is wrong, the other investigation really is foregone.
export function reserveFor(prior,scene,cost){
  if(!prior)return;
  const g=generation(cost,'compare-before-enquiry');
  const facts=[];
  for(const role of [prior.control,prior.indicator]){
    const set=scene.shapes.get(role.shape)??[];
    if(!g.spend('inspected',1+set.length*3))return;
    const fits=set.length>=2&&set.length<=8&&set.every(t=>role.alphabet.includes(t.color));
    facts.push({size:set.length,fits});
  }
  if(!g.spend('formed',1,1))return;
  return {reserve:facts.every(t=>t.fits),facts,work:g.stats};
}

export function rememberRelation(m,project,cost,options={}){
  const a=project?.uses?.operation;
  if(!m||!a||m.effects.length<2||m.failures&&!options.keepStructure)return;
  const g=generation(cost,'retain-relation');
  if(!g.spend('inspected',m.effects.length*(2+m.signals.length))||
     !m.effects.some(t=>t.changes.length)||!g.spend('formed',6,1))return;
  return {control:describe(m.controls),indicator:describe(m.outputs),
    disputed:m.failures>0,
    origin:'credit-without-terminal-image',formation:g.stats};
}

// An earlier award cannot certify the meaning of a currently still mark.
// Reopen the *question* conditional on two fresh measured interventions.
const reopen=compileQuestion([
  ['consistent-contact','same-control-form','same-values'],
  ['possible-reading','prior-consequence','same-output-form'],
  ['reopen-effect','consistent-contact','possible-reading','unchanged'],
  ['reopen-effect','instant-correlation'],
  ['possible-reading','direct-assignment'],
  ['consistent-contact','local-test']
]);
export function recall(prior,ctrl,families,views,g,cost,opts,repeated,covers){
  const stop=reason=>({proof:{stop:reason}});
  if(!prior||prior.origin!=='credit-without-terminal-image')return stop('no-carried-observation');
  if(!g.spend('inspected',ctrl.cluster.sites.length*2)||!role({shape:ctrl.cluster.sites[0].shape,
      alphabet:ctrl.cluster.alphabet},prior.control))return stop('different-controller');
  if(!g.spend('links',families.length))return stop('cannot-compare');
  const sets=families.filter(t=>fits(t,prior.indicator));
  if(sets.length!==1||!covers(ctrl.buttons,sets[0],g))return stop('no-distinct-receiver');
  const track=repeated(prior.indicator.shape,sets[0],views,g,prior.indicator.alphabet);
  if(!track||track.changes.some(row=>row.length))return stop('broken-value-correspondence');
  const q={known:['same-control-form','same-values','prior-consequence','same-output-form','unchanged'],
    relation:'reopen-effect',subject:prior.indicator.shape,remaining:1};
  const a=reopen(q,cost,{join:!opts.shortRecall,reverse:opts.reverseRecall,
    flat:opts.flatRecall,equipped:opts.directRecall},1);
  const proof={question:q,way:a.way??null,path:a.path??[],work:a.work,
    ...a.proof&&{composition:a.proof.work},...!a.permission&&{stop:'no-recall-support'}};
  if(!a.permission)return {proof};
  return {proof,t:track,aliases:[]};
}
