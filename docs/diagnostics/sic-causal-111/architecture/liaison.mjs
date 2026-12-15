// Only grids and dispatched points go to the readers. All aggregation stays outside.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const load=(tag,p)=>import(pathToFileURL(resolve(process.argv[2],tag,p)));
const b='docs/diagnostics/sic-bca-experiment/';
const {review,consumes}=await load('veille','src/sic/inner-voice-common.ts');
const {supposer,objection}=await load('veille','docs/diagnostics/sic-raisonnement-symbolique/rs04/supposer.mjs');
const {veille}=await load('veille',b+'BCA-02d/veille.mjs');
const {watch}=await load('acces',b+'BCA-02d/acces.mjs');
const report={synthese:{},archives:[]};
const count=(obj,key)=>obj[key]=(obj[key]??0)+1;
function project(pred,res){
  const {link,links}=pred;
  const tested=!!link;
  const v=res?.link;
  const witness=v==='supported'?true:v==='contradicted'?false:null;
  // An addressed but ambiguous or already suspended edge cannot be retested as a single link.
  const claim={id:'source',needs:links.length?['unique']:[],tested,witness};
  const claims=[claim,{id:'convention',needs:['regle'],tested:false,witness:null}];
  return review({goal:'source',claims,premises:{unique:tested,regle:null},boundary:false,handled:false}).verdicts;
}
const probe={link:{source:'a'},links:[{}]};
const controls=[
  project(probe,{link:'supported'}),project(probe,{link:'contradicted'}),
  project(probe,null),project({link:null,links:[]},{}),project({link:null,links:[{},{}]},{}),
];
assert.deepEqual(controls.map(v=>v.source),['confirmed','contradicted','unknown','not-tested','suspended']);
assert(controls.every(v=>v.convention==='suspended'));
report.controlesConstruits=controls;
for(const [tag,start] of [['veille',veille],['acces',watch]]){
  const {packets}=await load(tag,b+'BCA-02b/flux.mjs');
  const {id}=await load(tag,b+'BCA-02b/indices.mjs');
  const stats=report.synthese[tag]={envois:0,histoires:0,source:{},C24:0,retraits:0,autresRetires:0,pointIdentique:0};
  const histories=new Set();
  for(const key of ['A-all','B-all','A-without-value','B-without-value']){
    let reader,pending,n=0;
    const events=[],views=[],origins=[];
    const file=resolve(process.argv[2],tag,b,'BCA-02/recus',key+'.jsonl.gz');
    for await(const {rows,xy} of packets(file)){
      if(!reader){reader=start(rows);views.push(id(rows));continue}
      if(xy){
        assert(!pending);
        ++n;
        const pre=reader.before(),plan=pre.plan??pre;
        const {focus,proof,target,withoutTarget}=plan.answer;
        let c24=null;
        if(focus && proof && proof.source===target){
          const past=origins.filter(o=>o.after===proof.returned&&o.before===proof.prior&&o.source===target);
          if(past.length===1){
            const origin=past[0];
            assert(origin.n<n);
            const context={contexte:'episode',instant:n};
            const facts=[{contexte:'episode',instant:origin.n,ref:origin.after,fait:['origine',origin.after,target]},
              {contexte:'episode',instant:n,ref:plan.frame,fait:['utilisation',focus,origin.after]}];
            const candidates=f=>supposer(f,context).filter(x=>x.id==='C24');
            const possible=candidates(facts);
            assert.equal(possible.length,1);
            assert.equal(candidates(facts.slice(1)).length,0);
            for(const mod of [{fin:n},{instant:n+1},{contexte:'other'},{ref:''}])
              assert.equal(candidates([{...facts[0],...mod},facts[1]]).length,0);
            // Constructed contract probes only, never a native VoiceEntry or a credit.
            const h=possible[0];
            const ret={cle:h.cle,contexte:'episode',instant:n+1,ref:'constructed',comparable:true,verdict:'contredit'};
            assert(!objection(h,{...ret,comparable:false}));
            assert(!objection(h,{...ret,instant:n}));
            assert(!objection(h,{...ret,verdict:'inconnu'}));
            const against=objection(h,ret);
            assert(against);
            assert.equal(supposer(facts,{...context,instant:n+1,memoire:[against]}).find(x=>x.id==='C24').statut,'contestée');
            const read={session:'test',scope:'lecture',subject:target,property:'motif',version:proof.value,
              before:origin.before,after:origin.after};
            const fact={...read,order:origin.n,verdict:'confirmed'};
            assert(consumes(fact,read,'test',n,[origin.after]));
            assert(!consumes(fact,read,'test',n,[]));
            assert(!consumes(fact,read,'test',origin.n,[origin.after]));
            assert(!consumes(fact,{...read,subject:'different'},'test',n,[origin.after]));
            assert(!consumes(fact,read,'other',n,[origin.after]));
            assert(!consumes({...fact,verdict:'unknown'},read,'test',n,[origin.after]));
            c24={origine:origin.n,statut:h.statut,source:target,copie:focus,sansSource:withoutTarget,
              sansAutres:plan.answer.withoutOthers,pointIdentique:focus===String(xy)};
            if(focus===plan.answer.withoutOthers)stats.autresRetires++;
            if(c24.pointIdentique)stats.pointIdentique++;
            stats.C24++;
            if(!withoutTarget)stats.retraits++;
          }
        }
        const sent=reader.sent(xy);
        assert.deepEqual(sent.xy,xy);
        assert.equal(sent.forecast.prediction.prior,plan.frame);
        assert.equal(plan.frame,views.at(-1));
        pending={sent,pre,seal:id([pre,sent]),c24};
        continue;
      }
      assert(pending);
      const {sent,pre,seal,c24}=pending;
      const {outcome}=reader.returned(rows);
      const p=sent.forecast.prediction;
      assert.equal(seal,id([pre,sent]));
      assert.equal(outcome.before,p.prior);
      assert.equal(outcome.after,id(rows));
      const verdict=project(p,outcome);
      if(verdict.source==='confirmed'&&outcome.local==='provisional')
        origins.push({n,source:p.link.source,after:outcome.after,before:outcome.before});
      count(stats.source,verdict.source);
      stats.envois++;
      views.push(outcome.after);
      events.push({n,xy:sent.xy,role:sent.kind,liaison:outcome.link,lecture:outcome.local,
        verdict,variation:outcome.changed,c24,avant:seal,apres:outcome.after});
      pending=null;
    }
    assert(!pending);
    assert.equal(events.length,55);
    const histoire=id([views,events.map(e=>e.xy)]);
    histories.add(histoire);
    report.archives.push({lecteur:tag,archive:key,histoire,empreinte:id(events),
      extraits:events.filter(e=>e.liaison!=='untested'||e.n>=51||e.c24)});
  }
  stats.histoires=histories.size;
}
assert.deepEqual(report.archives.slice(0,4).map(e=>e.histoire),report.archives.slice(4).map(e=>e.histoire));
for(const stats of Object.values(report.synthese)){
  assert.equal(stats.histoires,2);
  assert.equal(stats.C24,12);
  assert.equal(stats.retraits,12);
  assert.equal(stats.autresRetires,12);
}
// K fixtures adapted from tests/sic-relation-engine.test.ts. No dispatch.
const {deliberate,coverageEdits}=await load('k','src/sic/relation-hypotheses.ts');
const {assessPersistence}=await load('k','src/sic/selective-dependence.ts');
const event={before:'p',after:'q',command:'turn'};
const reading={event,reference:'q',source:{...event,from:[0,2],to:[1,2],axis:0},
  values:[1,2],correspondence:true,incomplete:true};
const edit={axis:1,protect:0,action:'fill',expected:[1,3],cost:1};
const proposal=deliberate(reading,[edit]);
const mismatched=deliberate({...reading,event:{...event,command:'other'}},[edit]);
assert(proposal.selected && !mismatched.selected);
const outcomes=[[1,3],[0,3],undefined].map(v=>assessPersistence(proposal.selected.trial,v,true));
assert.deepEqual(outcomes.map(v=>v.selective),['confirmed','contradicted','suspended']);
const missing=new Set(['1,1','1,0','0,2','1,2']);
const costs=n=>coverageEdits([0,1],[[0,1],[0,1,2]],['x','y'],missing,n).map(e=>e.cost);
assert.deepEqual(costs(1400),[1,0]);
assert.deepEqual(costs(0),[1,1]);
report.K={regles:proposal.active,manqueSiCommandeDifferente:mismatched.missing,retours:outcomes,
  coutsAvecRecherche:costs(1400),coutsSansDeveloppement:costs(0)};
console.log(JSON.stringify(report));
