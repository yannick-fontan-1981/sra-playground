// Rebuild the revisable memory of each autonomous game from its own
// journal, then link every cited outcome to the signed decision receipt.
// A supported claim is still a belief of the agent, not a game truth.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { checked, armSummary, paired, versusInitial } from './campaign.mjs';
import { digest, evidence, read, save, sum } from './harness.mjs';
import { inspect, pathFor } from './panel.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const plus=(a,k,v=1)=>{a[k]=(a[k]??0)+v;};
function add(t,s){
  for(const [k,n]of Object.entries(s))plus(t,k,n);
}
const corpus=(games,prop)=>{
  const result={};
  for(const r of games)add(result,r[prop]);
  return result;
};
export function investigate(receipt){
  const {unified:{knowledge,decisions},code}=receipt;
  const {journal,stats,diagnoses}=knowledge;
  const k=new Knowledge(journal);
  assert.equal(k.keys.size,knowledge.claims);
  assert.equal(k.beliefs.proofs.size,knowledge.witnesses);
  assert.equal(digest(k.checkpoint()),digest(journal));
  const outgoing=new Map(decisions.map((d,i)=>[d.exchange.source,i]));
  const incoming=new Map(decisions.map((d,i)=>[d.receipt.after,i]));
  assert.equal(outgoing.size,decisions.length);
  assert.equal(incoming.size,decisions.length);
  const kinds={},states={},relations={},diagnostic={},organs={},questions={},orders={},verdicts={};
  const response={confirmed:0,refuted:0,unresolved:0};
  const facts=new Map();
  let tested=0,negative=0,dependent=0,undo=0,restore=0;
  for(const p of journal){
    if(p.kind==='suspend')undo++;
    if(p.kind==='restore')restore++;
    if(p.kind!=='justify')continue;
    const {source:s,claim,premises}=p;
    assert.notEqual(s.kind,'distilled');
    const i=incoming.get(s.ref);
    assert(i!==undefined,code+' must have a public result');
    const d=decisions[i];
    if(s.before||s.source){
      const before=outgoing.get(s.before??s.source);
      assert(before!=null&&before<=i);
      plus(orders,before<i?'earlier':'same');
    }else plus(orders,'resultOnly');
    if(s.action&&s.author){
      assert.equal(s.author,d.exchange.author);
      assert.equal(s.action,d.exchange.command);
    }
    if(s.kind==='credit'||s.kind==='arrival-credit')assert(d.receipt.credit);
    if(premises.length)dependent++;
    if(claim.startsWith('against/'))negative++;
    const key=claim.replace(/^against\//,'');
    if(!facts.has(key))facts.set(key,[]);
    facts.get(key).push(i);
    plus(kinds,s.kind);
  }
  for(const id of k.keys.values()){
    const state=k.status(id).state;
    plus(states,state);
    const relation=k.meaning(id).relation;
    plus(relations,relation+'/'+state);
  }
  const crossScene=[];
  for(const [i,d]of decisions.entries()){
    const w=d.receipt.subscribers.world;
    assert(w);
    for(const prop of Object.keys(response))response[prop]+=w[prop];
    for(const v of w.diagnosis){
      plus(diagnostic,v.reason);
      plus(organs,v.organ);
    }
    const q=d.exchange.expectations.world;
    for(const [id,label]of q?.investigation?.programs??[]){
      plus(questions,label);
      const outcome=w.investigation?.[label];
      if(typeof outcome==='boolean')tested++;
      plus(verdicts,typeof outcome==='boolean'?outcome?'yes':'no':'inconclusive');
    }
    for(const t of q?.tests??[]){
      const prior=(facts.get(t.id)??[]).filter(n=>n<i);
      assert(prior.length);
      const last=Math.max(...prior);
      if(receipt.steps[last].level<receipt.steps[i].level){
        assert.equal(t.kind,'contact');
        crossScene.push({at:i+1,from:last+1,claim:t.id});
      }
    }
  }
  assert.equal(crossScene.length,stats.reuse);
  assert.deepEqual(diagnostic,diagnoses);
  for(const [key,n]of Object.entries(response))assert.equal(n,stats[key]);
  assert.equal(sum(Object.values(response)),stats.issued);
  assert.equal(kinds.credit??0,stats.terminal);
  return {code,stats,states,kinds,relations,diagnoses,organs,questions,verdicts,orders,
    events:{claims:k.keys.size,witnesses:k.beliefs.proofs.size,negative,dependent,undo,restore,tested,
      actions:decisions.length},crossScene};
}
export function study(label,root,savePrefix,prior){
  const packetsPath=evidence+savePrefix+'-receipts.json.gz';
  const campaign=checked(label);
  const records=root?campaign.rows.map(r=>read(pathFor(root,r.policy,r.view,r.code))):read(packetsPath);
  assert.equal(records.length,campaign.rows.length);
  const games=records.map((raw,i)=>{
    const reference=campaign.rows[i],row=inspect(raw);
    for(const p of ['receipt','audit','hash','code','policy','view','source','fingerprint'])
      assert.equal(row[p],reference[p],p);
    return investigate(raw.receipt);
  });
  const stats={};
  for(const prop of ['stats','states','kinds','relations','diagnoses','organs','questions','verdicts','orders','events'])
    stats[prop]=corpus(games,prop);
  const {terminal,views,reuse}=stats.stats;
  assert.equal(terminal,campaign.totals.won);
  assert.equal(stats.events.actions,campaign.totals.gestures);
  assert(views>=stats.events.actions);
  const counts={gamesWithReuse:games.filter(r=>r.stats.reuse).length,reuse,
    distinctContacts:sum(games,r=>new Set(r.crossScene.map(p=>p.claim)).size),
    acrossScenes:sum(games,r=>r.crossScene.length),
    unacted:games.filter(q=>q.stats.views!==q.events.actions).map(q=>q.code)};
  const result={panel:armSummary(campaign),archive:digest(records.map(q=>q.sha256)),stats,counts,
    initial:versusInitial(campaign),prior:paired(checked(prior).rows,campaign.rows),games};
  const file=evidence+savePrefix+'.json';
  if(root){save(packetsPath,records);save(file,result)}
  assert.deepEqual(result,read(file));
  return result;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [dir,label='U57e-native',file='U57e-learning',prior='U57b-native']=process.argv.slice(2);
  const result=study(label,dir==='--verify'?undefined:dir,file,prior);
  console.log(result.stats.events,result.stats.states,result.stats.diagnoses,result.counts);
}
