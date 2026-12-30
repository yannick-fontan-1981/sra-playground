import assert from 'node:assert/strict';
import {digest,save,read,evidence,sum} from './harness.mjs';
import {opportunities,cutoffs} from './combine-consequences.mjs';
import {imagineChange,proposals,scoreChange} from '../../src/gsa/factors/conserve-consequences.mjs';
import {regular} from '../../src/gsa/factors/compose-consequences.mjs';

export function plans({offers,same},prior){
  const observation=same?prior:undefined;
  const fill=(group='family',weight='regular',measured=observation)=>imagineChange(offers,measured,{group,weight});
  return {base:imagineChange(offers,undefined,{group:'whole'}),
    static:imagineChange(offers,undefined),paid:fill('whole'),hybrid:fill(),
    once:fill('family','one'),all:fill('family','all'),shuffled:fill('permuted'),
    atoms:fill('single'),donor:fill('family','regular',same?offers[0]:undefined)};
}
const fixed=x=>Number(x.toFixed(5));
function analyze(a){
  const groups=[...Map.groupBy(a,x=>x.code).values()];
  const out={n:a.length,worlds:groups.length};
  if(!a.length)return out;
  for(const method of ['raw','held']){
    const points={},contrasts={};
    for(const name of Object.keys(a[0].scores)){
      points[name]=cutoffs.map((_,j)=>fixed(sum(a,t=>t.scores[name][method][j])));
    }
    for(const [j,b]of cutoffs.entries()){
      const h=(t,k)=>t.scores[k][method][j];
      const diff=(k,l)=>t=>h(t,k)-h(t,l);
      const rules={static:diff('static','base'),paid:diff('paid','base'),hybrid:diff('hybrid','base'),
        extra:diff('hybrid','paid'),placebo:diff('hybrid','donor'),parts:diff('hybrid','shuffled'),
        support:diff('hybrid','once'),interaction:t=>h(t,'hybrid')-h(t,'paid')-h(t,'static')+h(t,'base')};
      contrasts[b]={};
      for(const [k,f]of Object.entries(rules)){
        const d=groups.map(items=>sum(items,f)),delta=sum(d);
        contrasts[b][k]={delta:fixed(delta),gain:fixed(sum(a,x=>Math.max(f(x),0))),
          loss:fixed(sum(a,x=>Math.max(-f(x),0))),better:d.filter(x=>x>1e-7).length,
          worse:d.filter(x=>x< -1e-7).length,withoutBest:fixed(delta-Math.max(...d,0))};
      }
    }
    out[method]={points,contrasts};
  }
  return out;
}
const cpu=t=>{const d=process.cpuUsage(t);return d.user+d.system};
export function main(){
  const d=read(evidence+'U534b-available.json.gz'),{identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(d.data),d.proof);
  const decisions=[],examples=[],perWorld={};
  let prepared=0,checked=0;
  for(const {code,i,donors,opportunities:cases,previous,score}of opportunities(d,identities)){
    perWorld[code]??=donors;
    for(const offer of cases){
      const {offers,j,same}=offer;
      const start=process.cpuUsage(),p=plans(offer,previous);
      prepared+=cpu(start);
      const check=process.cpuUsage();
      const y=score(j),scores={};
      for(const [name,c]of Object.entries(p))scores[name]=scoreChange(c,y,cutoffs);
      const basis=new Set(offers.flat()),missing=y.filter(k=>!basis.has(k));
      const visible=regular(y),novel=!scores.base.possible;
      decisions.push({code,i,j,same,visible,novel,missing:missing.length,scores});
      if(novel&&visible&&same&&scores.hybrid.held[3]===1&&!scores.paid.possible&&
        !scores.static.possible&&!examples.some(x=>x.code===code)&&examples.length<8){
        const selected=proposals(p.hybrid,24);
        assert(selected.some(t=>t.slice().sort().join()===y.slice().sort().join()));
        examples.push({code,i,j,previous,offers,y,missing,selected});
      }
      checked+=cpu(check);
    }
  }
  assert.equal(decisions.length,4104);
  const proof=digest({decisions,perWorld,examples});
  const uses=Object.fromEntries(Object.entries({all:()=>true,regular:x=>x.visible,
    unseen:x=>x.visible&&x.novel,invented:x=>x.visible&&x.novel&&x.missing>0,
    applicable:x=>x.same&&x.visible&&x.novel}).map(([k,f])=>[k,analyze(decisions.filter(f))]));
  assert.equal(uses.regular.n,1720);
  const before=read(evidence+'U536b-combination.json').regular;
  for(const [k,l]of [['base','whole'],['static','family'],['once','familyLocal']])
    assert.deepEqual(uses.regular.raw.points[k],cutoffs.map(b=>before.scores[l][b]));
  const summary={proof,parent:d.proof,partitions:digest(identities),cutoffs,
    protocol:digest(read(evidence+'U537a-protocol.json')),...uses};
  if(process.argv.includes('--save')){
    save(evidence+'U537b-template.json.gz',{summary,decisions,examples,perWorld});
    save(evidence+'U537b-template.json',summary);
  }
  console.log(proof,{prepared,checked,examples:examples.length});
  console.table(uses.regular.held.points);console.table(uses.regular.held.contrasts[24]);
}
if(import.meta.main)main();
