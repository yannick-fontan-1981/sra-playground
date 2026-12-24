// Evaluator. Rebuild learner state, object tracks, control options and
// predictions from the public prefix before checking the signed returns.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {inspect,pathFor} from './panel.mjs';
import {checked} from './campaign.mjs';
import {replay} from './replay.mjs';
import {facing,inBasis} from './world-replay.mjs';
import {localMenu} from './plan-probes.mjs';
import {gridPermanence} from '../../src/sic/algebra/grid-permanence.ts';
import {displacement} from '../../src/gsa/object-field.mjs';
import {grounding} from '../../src/gsa/coherence-invention.mjs';
import {frequencyExperiments} from '../../src/gsa/movement-inquiry.mjs';
import {EffectInquiry} from '../../src/gsa/conditional-effect.mjs';
import {projectContexts,proposeExperiments} from '../../src/gsa/alternative-probes.mjs';

const cleaned=x=>JSON.parse(JSON.stringify(x));
const equal=(a,b)=>assert.deepEqual(cleaned(a),b);
const has=t=>typeof t==='boolean';
const orientation=policy=>policy.endsWith('-frequentmotion')?null:policy.endsWith('-reversemotion')?2:0;
const choose=policy=>!policy.endsWith('-witnessmotion');
const learners=()=>[0,1,2,3].map(()=>new EffectInquiry());
export async function examine(r,row){
  const {journal}=r.unified.knowledge;
  const ds=r.unified.decisions;
  const claims=new Map(journal.filter(t=>t.kind==='define').map(t=>[t.id,t.body]));
  const k={beliefs:{claims}};
  const receipts=new Map();
  for(const op of journal)if(op.kind==='justify'&&op.source.kind==='displacement'){
    const claim=op.claim.replace(/^against\//,'');
    const law=claims.get(claim);
    if(law.relation!=='moves-by')continue;
    assert.equal(op.premises.length,0);
    const {ref}=op.source;
    if(!receipts.has(ref))receipts.set(ref,new Map());
    const items=receipts.get(ref);
    assert(!items.has(claim));
    items.set(claim,{claim,law,proof:op.id,match:claim===op.claim,source:op.source});
  }
  const track=gridPermanence(),known=new Map(),seen=new Set();
  const events=[],choices=[],created=[],retired=[];
  let pool,spent,versions;
  const verified=await replay(row,(b,after,i,action)=>{
    const d=ds[i],x=d.exchange,y=d.receipt,view=x.expectations.world;
    const at=i+1,command=x.command,source=x.source;
    const frame=facing(b.frame,d),shape=source.split(':frame:').at(-1);
    if(i===0||ds[i-1].receipt.credit){
      track.reset();known.clear();seen.clear();
      pool=learners();spent=new Set();versions=new Map();
    }
    const left=track.begin(frame);
    assert.equal(left.size,view.tracks);
    const request=view.movementInquiry,proof=y.subscribers.world.movementInquiry;
    const allowed=new Map(localMenu(b.availableActionIds,d.reference));
    const o=request?.opportunity;
    if(o){
      assert.equal(o.source,source);
      assert(['frontier','repeat'].includes(o.rule));
      assert.equal(o.turn,orientation(row.policy));
      assert.equal(o.selected,choose(row.policy));
      assert(allowed.has(o.original)&&allowed.has(o.option.command));
      assert.notEqual(o.original,o.option.command);
      assert.equal(command,o.selected?o.option.command:o.original);
      assert.equal(allowed.get(command),action.action);
      assert.equal(d.strategy,o.selected?'question-motion':o.rule);
      const situation={at,frame,left,source,shape,previous:o.option.questions[0].schema.path[4],
        allowed:[...allowed.keys()].filter(c=>!seen.has(shape+'/'+c)),actor:view.actor,chosen:o.original};
      const plain=o.turn===null;
      const opts=plain?frequencyExperiments(situation,[...known.values()]):proposeExperiments(pool,situation,[...known.values()]);
      const index=t=>plain?0:t.outcomes[o.turn].findIndex(a=>a.expected===true);
      const ticket=t=>JSON.stringify([t.claim,plain?'frequency':t.outcomes[o.turn][index(t)].source]);
      const first=opts.find(t=>(plain?t.majority:t.predictions[o.turn]===true)&&t.previous===false&&!spent.has(ticket(t)));
      assert(first);
      equal(first,o.option);
      assert.equal(index(first),o.index);
      assert.equal(ticket(first),o.ticket);
      if(o.selected){
        assert(spent.size<3);
        spent.add(o.ticket);
        assert.equal(request.basis.law[0],first.claim);
        assert.equal(request.basis.coherence,first.questions[o.index].schema.coherence);
        assert.equal(plain?first.majority:request.votes[o.turn].expected,true);
      }
      choices.push({at,original:o.original,proposed:first.command,selected:o.selected,
        origin:first.priorAt,coherence:first.questions[o.index].schema.coherence,vector:first.vector,
        predictions:first.predictions??null,history:first.history,focused:first.focused});
    }
    seen.add(shape+'/'+command);

    const available=[...known.values()].filter(t=>t.command===command&&left.has(t.track));
    const focused=available.filter(t=>t.track===view.actor);
    const targets=focused.length?focused:available;
    const law=targets.length===1?targets[0]:null;
    const programs=view.investigation?.programs??[];
    const program=programs.find(t=>t[1]==='C11')??programs.find(t=>t[1]==='C24');
    assert.equal(!!request?.basis,!!law&&(!!program||!!o?.selected));
    assert.equal(!!request?.basis,!!proof);
    let votes;
    if(proof){
      const q=request.basis;
      if(o?.selected){
        const linked=o.option.questions[o.index];
        const g=grounding(k,[q.claim,q.coherence,linked.probe,linked.forecast]);
        equal(linked.schema,g.schema);
      }else{
        const g=grounding(k,program);
        equal(g.schema,q.schema);assert.equal(q.claim,g.claim);
      }
      assert.equal(q.coherence,q.schema.coherence);
      assert.equal(claims.get(q.claim).scope,law.scope);
      assert.equal(q.track,law.scope+'/'+law.track);
      assert.equal(q.at,at);assert.equal(q.frame,shape);
      assert(law.at<q.at);
      assert.deepEqual(q.law,[law.claim,law.at,law.proof]);
      assert.deepEqual(request.counts,law.tally);
      assert.equal(request.previous,law.last);
      const facts=projectContexts(frame,left,law);
      equal(facts,request.facts);
      votes=pool.map((v,j)=>v.propose({...q,facts:facts[j]}));
      equal(votes,request.votes);
      equal(votes[0].source.map(t=>versions.get(t)),request.concepts);
    }
    // Only here does the evaluator consult the new public observation.
    let right;
    if(!y.credit){
      const next=inBasis(after.frame,d.reference);
      assert(y.after.endsWith(':frame:'+digest(next).slice(0,16)));
      right=track.locate(next);
    }
    const returns=receipts.get(y.after)??new Map();
    if(proof){
      const m=returns.get(law.claim);
      const vector=right?displacement(left,right,law.track):null;
      const result=m?{match:m.match,proof:m.proof}:null;
      assert.deepEqual(result,proof.response);
      assert.equal(!!m,!!vector);
      if(m)assert.equal(m.match,vector.join()===law.vector.join());
      const revisions=pool.map(v=>v.record(result));
      equal(revisions,proof.revisions);
      const {created:fresh,retired:prior}=revisions[0];
      if(fresh){
        const id=proof.created,def=claims.get(id);
        assert.equal(def.relation,'conditional-motion');
        assert.equal(def.subject,law.claim);
        equal(fresh.rules,def.object);
        equal(fresh.examples,def.when.examples);
        assert.equal(def.when.coherence,fresh.coherence);
        assert.equal(new Set(fresh.examples.map(t=>t.value)).size,2);
        versions.set(fresh.id,id);
        created.push({at,id,law:law.claim,coherence:fresh.coherence,examples:fresh.examples.length,
          hypotheses:fresh.rules.length,arity:Math.max(...fresh.rules.map(q=>q.terms.length))});
      }
      if(prior){
        assert.equal(proof.retired,versions.get(prior));
        retired.push({at,id:proof.retired});
        versions.delete(prior);
      }
      const predictions=votes.map(t=>t.expected??null);
      if(predictions.some(has)||o?.selected){
        events.push({at,concepts:request.concepts,coherence:request.basis.coherence,
          origin:law.at,law:law.claim,argument:request.basis.claim,proof:law.proof,transfer:votes[0].transfer,
          previous:law.last,majority:law.tally[0]>=law.tally[1],focused:!!focused.length,predictions,
          vector:law.vector,result:result?.match??null,observed:vector??null,credit:!!y.credit,
          selected:!!o?.selected});
      }
    }
    for(const t of returns.values()){
      assert.equal(t.source.before,x.source);assert.equal(t.source.action,x.command);
      if(!known.has(t.claim)){
        assert(t.match);
        known.set(t.claim,{claim:t.claim,command,at,proof:t.proof,vector:t.law.object,
          scope:t.law.scope,track:t.law.subject,origin:t.source.before,tally:[0,0]});
      }
      const m=known.get(t.claim);
      m.last=t.match;
      m.tally[Number(!m.last)]++;
    }
  });
  assert.equal(row.steps.length,verified.count);
  if(row.physical)assert.equal(verified.physical,row.physical);
  return {code:row.code,receipt:row.receipt,physical:verified.physical,
    trials:ds.filter(d=>d.exchange.expectations.world.movementInquiry?.basis).length,
    choices,events,created,retired};
}

export function summarize(games,turn){
  const events=games.flatMap(t=>t.events);
  const tally=(a,i)=>{
    const forecast=t=>i===null?t.majority:t.predictions[i];
    const b=a.filter(t=>has(forecast(t))&&has(t.result));
    const hits=f=>b.filter(t=>t.result===f(t)).length;
    return {asked:a.length,emitted:a.filter(t=>has(forecast(t))).length,judged:b.length,
      correct:hits(forecast),recent:hits(t=>t.previous),majority:hits(t=>t.majority)};
  };
  return {games:games.length,trials:games.reduce((n,t)=>n+t.trials,0),
    generated:games.flatMap(t=>t.created).length,retired:games.flatMap(t=>t.retired).length,
    compound:games.flatMap(t=>t.created).filter(t=>t.arity>1).length,
    proposals:games.flatMap(t=>t.choices).length,
    participating:games.filter(t=>t.choices.length).map(t=>t.code),
    active:tally(events.filter(t=>t.selected),turn),all:tally(events,0),
    transferred:tally(events.filter(t=>t.transfer),0),focused:tally(events.filter(t=>t.focused),0)};
}
export async function audit(id,folder){
  const label=id+'-native';
  const panel=checked(label);
  const packets=folder?null:read(evidence+id+'-learning-receipts.json.gz');
  const games=[];
  for(const [i,row]of panel.rows.entries()){
    const p=folder?read(pathFor(folder,row.policy,row.view,row.code)):packets[i];
    const inspected=inspect(p);
    for(const key of ['source','fingerprint','hash','code','audit','receipt','policy'])assert.equal(row[key],inspected[key]);
    games.push(await examine(p.receipt,row));
    console.log(games.length,row.code,games.at(-1).choices.length);
  }
  return {id,summary:summarize(games,orientation(panel.rows[0].policy)),games};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,op,folder]=process.argv.slice(2);
  const data=await audit(id,folder),path=evidence+id+'-inquiry.json.gz';
  if(op==='--write')save(path,data);
  equal(data,read(path));
  console.log(JSON.stringify(data.summary));
}
