// The host supplies only the ordinary observation. A detected pattern is
// not an order to complete it. Require a binding justified by measurements.
import {record} from '../atlas/catalogue.mjs';
import {contains} from '../../factors/scene.mjs';
import {canonical} from './knowledge.mjs';
import {withEvidence} from './surface-inquiry.mjs';
import {observeMarks} from './symbol-observations.mjs';
import {extrapolate} from './series-evidence.mjs';
import {indexed} from './symbol-index.mjs';

// Reuse the existing scene index. Sliding a second detector over
// every pixel is unnecessary when no repeated supports even exist.
export function plausible(s,menu){
  if(menu.includes(6)){
    for(const group of s.cells.values())
      if(group.length>=6&&group[0].a>2&&group[0].b>2)return true;
  }
  if(![1,2,3,4].every(d=>menu.includes(d)))return false;
  let n=0;
  for(const t of s.all)if(t.a>2&&t.b>2&&!t.rectangular&&++n>=4)return true;
  return false;
}

const mark=(x,i)=>x.forms[x.words[i].symbols[0]];
const vacant=x=>x.words.flatMap((t,i)=>t.symbols[0]===null?[i]:[]);
function locate(r,command){
  if(command.d!==6||!r.law.external)return;
  return r.law.external.find(i=>contains(r.relation.words[i].box,command.p));
}
function forecast(x,scene,command,cost){
  const r=x.request;
  if(!r||!cost.assess(0,r.law.external.length))return;
  const k=locate(r,command);
  if(k==null)return;
  const target=r.law.missing[0],shape=mark(r.relation,k),site=r.relation.places[target];
  const credit=x.chosen===k&&vacant(r.relation).length===1;
  return {view:{change:credit?'credit':'symbol-substitution',site,shape,origin:r.relation.places[k]},
    credit,target,shape};
}

function examine(x,before,after,t,cost,_base,menu){
  const next=observeMarks(after,menu,cost).report;
  if(!next||!next.lines.length)return {status:'unmeasured',stop:'unregistered-layout'};
  const i=next.places.findIndex(p=>canonical(p)===canonical(t.view.site));
  if(i<0)return {status:'unmeasured',stop:'missing-support'};
  const actual=mark(next,i);
  if(!actual||t.credit||canonical(actual)!==canonical(t.shape))
    return {status:'contradicted',stop:'substitution-refused',actual:actual??null};
  x.report=next;x.request=undefined;x.chosen=undefined;
  return {status:'confirmed',site:t.view.site,actual,remaining:vacant(next).length};
}

export function propose(requests,context,options,x){
  const offers=[],attempts=[];
  const {menu,cost}=context;
  if(!menu.includes(6)||!requests.every(r=>r.law.spans))
    return {offers,lack:'unknown-realization'};
  // Competing unmarked gaps do not justify applying one answer to all.
  if(requests.length!==1)return {offers,lack:'ambiguous-support'};
  const [r]=requests;
  const answer=extrapolate(r,cost,options);
  attempts.push({expression:answer,...answer.cut&&{cut:answer.cut}});
  x.request=r;
  const single=answer.live.length===1;
  if(!single&&!options.firstAvailable)
    return {offers,attempts,lack:answer.conflict?'incompatible-predictions':'underdetermined-value'};
  const i=single?answer.live[0]:answer.live[0]??r.law.external[0];
  x.chosen=i;
  const sites=r.law.missing;
  offers.push({steps:[{d:6,p:r.relation.places[i]}],earliest:1,scope:[r.id],
    done:[sites],basis:[{id:r.id,remaining:sites,sites,position:i,tests:answer.rounds}],
    info:[],exposure:0,sideEffects:[],constraint:'observed-substitution',
    ...options.noRight&&{measureOnly:true}});
  return {offers,attempts};
}
export function createInquiry(options){return withControls(options)}
export function withControls({expression={},...settings}={},controls){
  record(expression,[],['disabled','whole','noPaint','noCounting','noAngular','noPairs','commonContext',
    'flatEvidence','firstAvailable','noRight','onlyUnexplained','ungated','oneRule','indexed','openLattice','openBridge']);
  if(Object.values(expression).some(t=>typeof t!=='boolean'))throw Error('Unknown evidence control');
  if(expression.disabled)return withEvidence(settings);
  const options=Object.freeze({...expression});
  let current;
  return withEvidence(settings,{
    activate(state,menu,cost){
      current=undefined;
      if(options.onlyUnexplained&&state.available.size)return;
      if(!options.ungated&&!plausible(state.scene,menu))return;
      if(options.indexed){
        const ticket=indexed(state.scene,menu,cost,options);
        if(!ticket.admit){state.missing.expression=ticket.reason;return}
      }
      const result=observeMarks(state.scene,menu,cost,controls?.reading);
      if(!result.report){state.missing.expression=result.lack;return}
      current={report:result.report};
      if(result.partition)current.partition=result.partition;
      if(controls&&current.report.focus)controls.open(current);
      state.available.set('expression',current);
    },
    measurements:{expression:[
      (x,...args)=>x.terms?controls.forecast(x,...args):forecast(x,...args),
      (x,...args)=>x.terms?controls.examine(x,...args):examine(x,...args)
    ]},
    effects:{complete:(r,c)=>current?.terms?controls.build(r,c,current):propose(r,c,options,current)}
  });
}
