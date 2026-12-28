// Runtime binding of the blind nomination. An access here means an
// offered command predicted to elicit a particular public response.
// Feasibility and usefulness of that response both remain open.
import {proposed} from './proposed-operation.mjs';
import {derive} from './finite-relations.mjs';
import {methods} from './inquiry-methods.mjs';
import {nextContext} from './conditions.mjs';
import {indices} from './collections.mjs';
import {weightedSeparation} from './opportunity.mjs';

if(proposed.from!=='command'||proposed.to!=='access'||proposed.formula!=='difference'||
   proposed.method!=='separate')throw Error('A new semantic binding needs review');
const clear=x=>Number.isFinite(x)&&x>=0&&x<=1&&x!==.5;
const present=x=>x>.5;
const available=p=>p&&!p.route?.length&&Number.isFinite(p.utility);
const names=['unchanged','sequence','consequences'];
const without=(values,remove)=>derive(proposed.formula,values,{remove,add:[]});
const separate=methods[proposed.method];
export const inquiryCounts=()=>({initiated:0,rerouted:0,immediate:0,interrupted:0,unavailable:0,
  continued:0,reordered:0,credit:0,unreadable:0,measured:0,unchanged:0,sequence:0,consequences:0,
  reused:0});
const measure=(list,weight)=>weightedSeparation(list.map(g=>g.reduce((s,j)=>s+weight[j],0)),
  weight.reduce((s,w)=>s+w,0));

// Compute possible gains/losses, then separate hypotheses by those
// sets. One follow-up action can only test ONE membership of one set.
// A tie or an unavailable measurement is excluded from *all* versions.
export function accessTest(versions,weight,inspect){
  if(!versions.length||!Array.isArray(weight)||weight.length!==names.length||
    weight.some(x=>!Number.isFinite(x)||x<=0))return;
  const rows=indices(versions.length).filter(i=>versions[i].length===names.length&&
    Array.from(versions[i]).every(clear));
  if(!rows.some(i=>versions[i].some(p=>present(p)!==present(versions[i][0]))))return;
  const h=indices(names.length);
  const allowed=h.map(j=>rows.filter(i=>present(versions[i][j])));
  const effects=allowed.map(v=>({added:without(v,allowed[0]),lost:without(allowed[0],v)}));
  const divided=separate({hypotheses:h,project:j=>effects[j]});
  if(divided.groups.length<2)return;
  let best;
  for(const i of rows){
    const diff=effects.map(t=>t.added.includes(i)?1:t.lost.includes(i)?-1:0);
    const fragments=separate({hypotheses:h,project:j=>diff[j]}).groups;
    if(fragments.length<2)continue;
    const power=measure(fragments,weight);
    const margin=Math.min(...versions[i].map(p=>Math.abs(2*p-1)));
    const value=power*margin;
    const option={i,versions:versions[i],diff,groups:fragments,
      effects,whole:divided.groups,margin,power,value};
    inspect?.(option);
    if(!best||value>best.value)best=option;
  }
  return best;
}
function beliefs(q){
  const result={};
  for(const [k,p] of Object.entries(q))if(clear(p))result[k]=present(p);
  return result;
}
function distinctOffers(plans,read){
  const seen=new Set(),offers=[];
  for(const p of plans){
    if(!available(p)||seen.has(read(p)))continue;
    offers.push(p);seen.add(read(p));
    if(offers.length===4)break;
  }
  return offers;
}

export class AccessChanges{
  constructor(counts=inquiryCounts()){
    this.counts=counts;
    this.pending=undefined;
    this.reliability=new Map();
  }
  interrupt(){
    if(this.pending)this.counts.interrupted++;
    this.pending=undefined;
  }
  // Rival A keeps the current access. B conditions on the preceding
  // family alone. C additionally projects the effects of preparation.
  // Do not fabricate pixels or ask an environment for a future state.
  compare(ranked,left,identify,tried,forecast){
    const first=ranked[0];
    if(!available(first)||left<1)return;
    if(this.pending){
      const p=this.pending;
      if(identify(first)===p.recipient)return;
      const choice=ranked.find(t=>available(t)&&identify(t)===p.recipient&&!tried(t));
      if(!choice)return;
      const loss=Math.max(0,first.utility-choice.utility);
      if(loss>=p.gain)return;
      return {choice,proof:{stage:'test',source:p.source,feature:p.feature,net:p.gain-loss}};
    }
    if(left<2)return;
    const offers=distinctOffers(ranked,identify);
    if(offers.length<2)return;
    const command=offers.map(identify),base=offers.map(p=>forecast(p));
    const features=new Set(base.flatMap(x=>Object.keys(x)));
    const next=(pre,last)=>offers.map(p=>forecast(p,nextContext(p.forecast.b,pre,last)));
    const control=new Map();
    let winner;
    for(const [j,choice] of offers.entries()){
      const loss=Math.max(0,first.utility-choice.utility);
      if(loss>=.5||tried(choice))continue;
      const pre=choice.forecast.b.f;
      if(!control.has(pre))control.set(pre,next(pre,{}));
      const trial=next(pre,beliefs(base[j])),time=control.get(pre);
      for(const feature of features){
        const key=pre+'/'+feature;
        const evidence=this.reliability.get(key);
        const weights=names.map((_,k)=>evidence?(1+evidence.hits[k])/(2+evidence.n):.5);
        const responses=offers.map((_,i)=>[base[i][feature],time[i][feature],trial[i][feature]]);
        const test=accessTest(responses,weights,this.recordOption&&
          (t=>this.recordOption(choice,{key,feature,recipient:command[t.i],test:t,weights,gain:t.value})));
        if(!test)continue;
        const gain=test.value,net=gain-loss;
        if(net<=(winner?.proof.net??0))continue;
        winner={choice,proof:{stage:'prepare',key,feature,command,recipient:command[test.i],
          test,weights,prior:evidence?.n??0,gain,net,loss,rerouted:j!==0}};
      }
    }
    return winner;
  }
  observe(id,facts,credit,ref,proof){
    const c=this.counts;
    if(this.pending){
      const p=this.pending;
      this.pending=undefined;
      if(id!==p.recipient){c.unavailable++;return {source:p.source,same:false}}
      c.continued++;c.reordered+=Number(proof?.stage==='test');
      c.credit+=Number(credit);
      const actual=credit?undefined:facts?.[p.feature];
      if(typeof actual!=='boolean'){
        c.unreadable++;return {source:p.source,same:true,credit,actual:null};
      }
      c.measured++;
      const old=this.reliability.get(p.key)??{n:0,hits:names.map(()=>0)};
      const matches=p.test.versions.map(v=>present(v)===actual);
      for(const [k,ok] of matches.entries())if(ok){old.hits[k]++;c[names[k]]++}
      old.n++;this.reliability.set(p.key,old);
      return {source:p.source,same:true,actual,matches};
    }
    if(proof?.stage!=='prepare')return;
    c.initiated++;c.rerouted+=Number(proof.rerouted);c.reused+=Number(proof.prior>0);
    if(credit){c.immediate++;return {credit}}
    if(!facts){c.interrupted++;return {unknown:true}}
    this.pending={...proof,source:ref};
    return {planned:true,source:ref};
  }
}
