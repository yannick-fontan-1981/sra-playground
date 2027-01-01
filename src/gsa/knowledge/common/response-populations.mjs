// A repeated address can be a controller while the state that matters
// lives at other addresses. Infer both populations from interventions.
import {key,contains,at,vector} from '../../factors/scene.mjs';
import {recall} from './operation-recall.mjs';
import {generation} from './generation.mjs';
import {coincide} from './effect-observation.mjs';
import {compileQuestion} from './question-methods.mjs';

const order=(a,b)=>a.p[1]-b.p[1]||a.p[0]-b.p[0];
export const changedCells=(left,right)=>left.flatMap((c,i)=>c!==right[i]?[i]:[]);
function repeated(shape,sites,views,g,prior){
  if(!g.spend('inspected',sites.length*views.length*4))return;
  const tones=[];
  for(const view of views){
    const values=[];
    for(const t of sites){
      const v=view.label(t.point);
      if(!v||v.shape!==shape||!coincide(v.p,t.p))return;
      values.push(v.color);
    }
    tones.push(values);
  }
  const alphabet=prior??[...new Set(tones.flat())];
  if(alphabet.length!==2||prior&&tones.some(row=>row.some(v=>!prior.includes(v))))return;
  const track=tones.map(row=>row.map(v=>alphabet.indexOf(v)));
  const changes=track.slice(1).map((v,i)=>changedCells(track[i],v));
  if(!prior&&changes.every(s=>!s.length))return;
  return {sites,tones,alphabet,track,changes};
}

function controls(cluster,buttons,commands,g){
  if(cluster.sites.length!==buttons.length)return;
  const indices=[],offsets=[];
  for(const [j,c]of commands.entries()){
    if(!g.spend('comparisons',buttons.length*3))return;
    const cells=buttons.flatMap((v,i)=>contains(v.bbox,c.p)?[i]:[]);
    if(cells.length!==1||cluster.changes[j].length!==1)return;
    const [i]=cells;
    if(indices.includes(i)||cluster.changes[j][0]!==i)return;
    indices.push(i);
    offsets.push(vector(buttons[i].p,c.p));
  }
  if(!buttons.every((v,i)=>contains(v.bbox,cluster.sites[i].p)))return;
  const addresses=buttons.map((t,i)=>{
    const j=indices.indexOf(i);
    if(j>=0)return commands[j].p;
    return offsets.every(v=>coincide(v,offsets[0]))?at(t.p,offsets[0]):t.point;
  });
  if(!addresses.every((v,i)=>contains(buttons[i].bbox,v)))return;
  return {buttons,cluster,indices,addresses};
}

function covers(local,far,g){
  if(local===far||!g.spend('comparisons',local.length*far.length*2))return;
  return far.every(v=>local.every(t=>!contains(t.bbox,v.p)&&!contains(v.bbox,t.p)));
}
// A border and its centre can report one and the same effect. Merge
// only after matching addresses and the whole history of changes.
const signature=cluster=>JSON.stringify([cluster.sites.map(t=>t.p),cluster.changes]);
const representation=cls=>({shape:cls.sites[0].shape,at:cls.sites.map(t=>t.point),
  centers:cls.sites.map(t=>t.p),alphabet:cls.alphabet});
const address=t=>({at:t.point,center:t.p,box:t.bbox,extent:[t.a,t.b],area:t.area,
  unique:t.copies===1,equals:t.comparable,peers:t.copies,prominence:1});

const premises=[
  ['selectable','multiple-addresses','separate-replies'],
  ['selectable','independent-address-witness'],
  ['downstream','other-region','common-representation'],
  ['downstream','intervention-disjoint'],
  ['responsive','downstream','measured-difference'],
  ['responsive','measured-relay'],
  ['action-relation','selectable','responsive'],
  ['action-relation','complete-finite-law']
];
const justify=compileQuestion(premises);
// Reserve one candidate family, the clauses for a single joint proof
// and the continuation kept by the query. Competing families may still cut.
export const populationDemand=1+premises.length+1;

export function discover(views,commands,cost,options={},memory){
  const g=generation(cost,'associate-operations'),first=views[0];
  const proof={work:g.stats,families:0,variable:0,controls:0,outlets:0,collapsed:0};
  const stop=reason=>({proof:{...proof,stop:reason}});
  if(commands.length<2||commands.length+1!==views.length||
     !commands.every(t=>t.d===6&&t.p))return stop('missing-comparisons');
  const families=[],clusters=[];
  for(const [shape,set]of first.shapes){
    if(!g.spend('inspected',1))return stop('capacity');
    if(set.length<2||set.length>8)continue;
    if(!g.spend('comparisons',set.length**2))return stop('capacity');
    const sites=set.slice().sort(order);
    families.push(sites);
    const item=repeated(shape,sites,views,g);
    if(item)clusters.push(item);
  }
  proof.families=families.length;proof.variable=clusters.length;
  const sources=new Map();
  for(const f of families)for(const t of clusters){
    if(!g.spend('links'))return stop('capacity');
    const local=controls(t,f,commands,g);
    if(!local)continue;
    const key=JSON.stringify([local.addresses,local.indices]);
    const prior=sources.get(key);
    if(!prior||prior.buttons[0].area>f[0].area)sources.set(key,local);
  }
  proof.controls=sources.size;
  if(sources.size!==1)return stop(sources.size?'ambiguous-addresses':'no-repeatable-address');
  const [src]=sources.values();
  const alternatives=new Map();
  for(const t of clusters){
    if(!covers(src.buttons,t.sites,g))continue;
    if(!g.spend('links',t.sites.length*3))return stop('capacity');
    const id=signature(t);
    if(alternatives.has(id)){alternatives.get(id).aliases.push({...representation(t),signals:t.track.at(-1)});proof.collapsed++;continue}
    if(!g.spend('formed',1,1))return stop('capacity');
    alternatives.set(id,{t,aliases:[]});
  }
  proof.outlets=alternatives.size;
  if(g.stats.cuts.length)return stop('capacity');
  if(alternatives.size>1)return stop('rival-readouts');
  let [match]=alternatives.values();
  if(!match&&memory&&options.recall){
    const candidate=recall(memory,src,families,views,g,cost,options,repeated,covers);
    proof.recall=candidate.proof;
    if(candidate.t)match=candidate;
  }
  if(!match)return stop('no-remote-effect');
  const {t:other,aliases}=match;
  const facts=['multiple-addresses','separate-replies','other-region','common-representation','measured-difference'];
  const q={known:facts,relation:'action-relation',subject:src.addresses.map(key).join(';'),remaining:1};
  if(!proof.recall){
    const a=justify(q,cost,{join:!options.onceOnly,reverse:options.reversed,
      flat:options.byScan,equipped:options.byClosure},1);
    proof.relation={question:q,way:a.way??null,path:a.path??[],work:a.work,...a.proof&&{composition:a.proof.work}};
    if(!a.permission)return stop('missing-relation');
  }
  const effects=src.indices.map((i,j)=>({index:i,changes:other.changes[j],input:src.cluster.track[j],
    output:other.track[j],reply:other.track[j+1]}));
  const blocked=other.track.slice(1).filter(v=>v.every(x=>x===v[0])).map(t=>t[0]);
  const model={sites:src.buttons.map(address),addresses:src.addresses,controls:representation(src.cluster),
    outputs:representation(other),aliases,inputs:src.cluster.track.at(-1),signals:other.track.at(-1),
    effects,rejected:[...new Set(blocked)],failures:0};
  g.held(families.length+clusters.length+sources.size+alternatives.size);
  proof.sources=src.addresses;
  proof.recipients=other.sites.map(t=>t.p);
  proof.effects=effects;
  return {model,proof};
}

export function populationReport(x,after,c){
  const m=x.law.matrix;
  x.report={relation:'response',width:after.w,height:after.h,sites:m.sites,
    observed:'local-rewrite',previous:c.p,vector:null,location:null,extent:null,
    question:'reuse-measured-change',partial:false,witness:{
      mode:'operation',addresses:m.addresses,inputs:m.inputs,readouts:m.outputs.centers,
      states:m.signals,observations:m.effects.length,failures:m.failures,
      history:m.effects,rejected:m.rejected}};
}

export function comparePopulations(x,before,after,c,cost,out){
  if(c.d!==6||!c.p||x.options.one||x.options.simple)return;
  if(!x.history){x.firstScreen={before,c};return}
  if(!x.firstScreen)return;
  const {before:start,c:first}=x.firstScreen;
  delete x.firstScreen;
  const {model,proof}=discover([start,before,after],[first,c],cost,x.options,x.recollection);
  out.revision.population=proof;
  if(!model)return;
  x.law={mode:'operation',matrix:model};
  populationReport(x,after,c);
  out.revision.next=x.report.question;
  return true;
}
