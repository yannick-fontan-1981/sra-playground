// Estimate the site just beyond a confirmed mover on a credited input.
// These are tentative destinations. A remote trigger, scrolling or a
// changed actor can invalidate the extrapolation. No access to private
// state, terminal boards, names or memorized paths at choice time.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest,sum,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {inspect,decode} from './distill-records.mjs';
import {move,scan} from '../../src/gsa/factors/scene.mjs';
import {Witness,cues,rate} from '../../src/gsa/factors/facets.mjs';
import {prospectiveTiles,describeArrivals,arrivalFeatures} from '../../src/gsa/factors/arrival.mjs';
import {induce,balanced,predict} from '../../src/gsa/factors/induction.mjs';

const raw=evidence+'U234a-destinations.json.gz',file=evidence+'U234a-priors.json.gz';
export const candidates=prospectiveTiles;
class Reader extends Witness{
  examples=[];
  note(role,m,t){
    if(role!=='finish')return;
    const pool=candidates(m);
    if(!pool.includes(t)||pool.length<2)return;
    const others=pool.filter(x=>x!==t);
    if(this.paired){
      const pairs=describeArrivals(m,this.detector.selected.tag);
      const correct=pairs.find(q=>q.t===t);
      const rivals=pairs.filter(q=>q.t!==t);
      this.examples.push({index:this.index,yes:[correct.mask],no:rivals.map(q=>q.mask),
        acting:pairs.filter(q=>q.actor).length,self:rivals.findIndex(q=>q.actor),overlap:correct.actor,plain:t.flat});
      return;
    }
    this.examples.push({index:this.index,yes:[t.mask],no:others.map(t=>t.mask),
      old:{yes:Number(t.enclosed&&t.rim!==t.center),no:others.map(x=>Number(x.enclosed&&x.rim!==x.center))},
      plain:t.flat});
  }
}
export function sample({code,source,trace},paired=false){
  inspect(source,trace);
  const {events}=trace,reader=new Reader();
  reader.paired=paired;
  const field=t=>scan(decode(t.frame,t.w));
  let s;
  if(events.some(t=>move(t.d)))for(const [i,t] of events.entries()){
    reader.index=i;
    s??=field(t);
    const n=!t.credit&&events[i+1]?field(events[i+1]):undefined;
    reader.see(s,n,{d:t.d,p:t.xy},t.credit,i);
    s=n;
    if(t.credit)reader.start();
  }
  return {code,hash:source.hash,examples:reader.examples};
}
export function rank(positive,others){
  const above=others.filter(x=>x>positive).length;
  const ties=1+others.filter(x=>x===positive).length;
  return {above,ties,first:above?0:1/ties,alone:!above&&ties===1,places:others.length+1};
}
function evaluate(model,row,paired){
  const score=mask=>paired?predict(model,mask,null,arrivalFeatures):rate(model,{mask});
  const positive=score(row.yes[0]),negative=row.no.map(score);
  const result=rank(positive,negative);
  const first=Math.max(positive,...negative);
  const chosen=first>.5&&Number(first===positive)+negative.filter(x=>x===first).length===1;
  return {old:rank(row.old.yes,row.old.no),learned:result,chosen,
    good:chosen&&result.alone,plain:row.plain,first};
}
export function teach(data=read(raw),paired=false){
  matchSet(data,successes);
  const kin=new Map(read(evidence+'U146s-inventory.json').rows.map(t=>[t.code,t.kinship]));
  const used=data.filter(t=>t.examples.length),scores=[];
  const folds=read(evidence+'U28-bank.json.gz').cohorts.map(({train,test})=>{
    const omit=new Set(test.map(t=>kin.get(t)));
    const admitted=used.filter(t=>train.includes(t.code)&&!omit.has(kin.get(t.code)));
    const donors=admitted.map(t=>t.code);
    const pooled=Object.values(Object.groupBy(admitted,t=>kin.get(t.code)));
    assert(!test.some(t=>donors.includes(t)));
    const finish=induce(pooled.map(group=>balanced(group.flatMap(t=>t.examples))),
      {vocabulary:paired?arrivalFeatures:cues,depth:4,sources:2});
    const models={finish};
    for(const t of used.filter(t=>test.includes(t.code)))scores.push({code:t.code,list:t.examples.map(q=>evaluate(finish,q,paired))});
    return {donors,test,models,hash:digest(models)};
  });
  matchSet(scores,used.map(t=>t.code));
  const all=scores.flatMap(t=>t.list);
  const summary={games:used.length,families:new Set(used.map(t=>kin.get(t.code))).size,levels:all.length,
    simple:sum(all,t=>t.old.first),learned:sum(all,t=>t.learned.first),
    voted:all.filter(t=>t.chosen).length,good:all.filter(t=>t.good).length,
    alternate:all.filter(t=>t.good&&!t.old.alone).length,plain:all.filter(t=>t.plain).length};
  return {folds,scores,summary,trace:digest(data)};
}
export function compareRoles(rows){
  const orig=read(raw);
  const arms=[false,true].map((removeSelf)=>{
    const mapped=rows.map(({code,hash,examples})=>{
      const ref=orig.find(r=>r.code===code);
      assert.equal(hash,ref.hash);assert.equal(examples.length,ref.examples.length);
      return {code,hash,examples:examples.map((q,i)=>{
        const r=ref.examples[i];
        assert.equal(q.index,r.index);assert.equal(q.no.length,r.no.length);
        const filter=list=>list.filter((_,i)=>!removeSelf||q.self!==i);
        assert(!q.overlap&&q.acting===Number(q.self>=0));
        return {...q,no:filter(q.no),old:{yes:r.old.yes,no:filter(r.old.no)}};
      })};
    });
    return {removeSelf,...teach(mapped,true)};
  });
  return {arms,rows};
}
if(import.meta.main){
  const [mode,folder,source,k,n]=process.argv.slice(2);
  const path=c=>join(folder,c+'.json.gz');
  if(mode==='--run'||mode==='--paired'){
    for(const [i,c]of successes.entries())if(i%Number(n)===Number(k)){
      const trial=sample(read(join(source,c+'.json.gz')),mode==='--paired');
      save(path(c),trial);
      console.log(c,trial.examples.length);
    }
  }else if(mode==='--pair-pack'||mode==='--pair-check'){
    const pathOut=evidence+'U234b-pairs.json.gz';
    const bundle=compareRoles(mode==='--pair-pack'?successes.map(c=>read(path(c))):read(pathOut).rows);
    if(mode==='--pair-pack')save(pathOut,bundle);
    else assert.deepEqual(bundle,read(pathOut));
    console.log(bundle.arms.map(t=>t.summary));
  }else{
    const rows=mode==='--pack'?successes.map(c=>read(path(c))):read(raw);
    const bundle=teach(rows);
    if(mode==='--pack'){save(raw,rows);save(file,bundle)}
    else assert.deepEqual(bundle,read(file));
    console.log(bundle.summary);
  }
}
