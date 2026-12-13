// Lecture des reçus uniquement après exécution. Aucun accès depuis le classement.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {checkRun} from '../../../../scripts/verify-sic-continuity.mjs';
import {measureReflectedAccess} from '../../../../scripts/sic-reflected-access-continuity.mjs';
import {reviser} from './retour.mjs';
import {cell} from './indices.mjs';
const lire=f=>JSON.parse(readFileSync(f,'utf8'));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const vue=r=>r?.split(':frame:').at(-1);
const clé=t=>[t.level,t.action,t.data,t.resets,vue(t.outcome?.observation_ref),t.outcome?.matched];
const site=p=>p.x+64*p.y;
function différence(a,b){
  const n=a.findIndex((v,i)=>JSON.stringify(v)!==JSON.stringify(b[i]));
  return n<0?a.length===b.length?null:a.length+1:n+1;
}

// Comparer les deux routes créditées après l'activation. Les coordonnées
// proviennent des phases physiques du rejeu, jamais de l'entrée du classeur.
async function transport(tickets){
  const api=await import('../../../../experiments/sinking-star-ss10/src/core.ts');
  const {SS10_LEVELS}=await import('../../../../experiments/sinking-star-ss10/src/levels.ts');
  const w=api.compileLevel(SS10_LEVELS[tickets[0].level-1]);
  let s=api.initialState(w),actif=false;
  const charges=[];
  for(const [i,t] of tickets.entries()){
    const {state,phases}=api.stepDetailed(w,s,Number(t.action.slice(6)),t.data);
    if(actif)for(const p of phases)for(const m of p.moves)
      if(m.actor==='stone')charges.push([i+1,s.active,p.kind,cell(site(m.from)),cell(site(m.to))]);
    actif=state.platformActive.every(Boolean);
    s=state;
  }
  assert.ok(s.complete);
  return charges;
}

async function preuves(id,tickets,trace){
  const code='SS'+id;
  const api=await import('../../../../experiments/sinking-star-ss'+id+'/src/core.ts');
  const levels=await import('../../../../experiments/sinking-star-ss'+id+'/src/levels.ts');
  const world=api.compileLevel(levels[code+'_LEVELS'][tickets[0].level-1]);
  let state=api.initialState(world);
  const résultats=[],prévues=new Set(),signaux=[];
  let précédentes=[],pousséesSuivies=0;
  const {contact,pont}=trace.choix;
  if(!pont)assert.equal(tickets[0].action,trace.choix.action);
  for(const [i,t] of tickets.entries()){
    const {state:next,phases}=api.stepDetailed(world,state,Number(t.action.slice(6)),t.data);
    assert.ok(t.outcome.matched&&!next.failed);
    const pousses=phases.filter(p=>p.kind==='push').flatMap(p=>p.moves).filter(m=>m.actor==='stone');
    if(i&&t.planId===tickets[i-1].planId&&t.actionIndex===tickets[i-1].actionIndex+1)
      pousséesSuivies+=pousses.filter(m=>précédentes.some(p=>site(p.to)===site(m.from))).length;
    précédentes=pousses;
    const claims=t.actorPlan?.coherences??[];
    const ref=t.outcome.observation_ref;
    for(const c of claims.filter(c=>['C08','C19','C22','C26'].includes(c.rule))){
      signaux.push({geste:i+1,commande:t.action,acteur:state.active,vue:vue(ref),...c});
      if(c.rule==='C22')assert.ok(phases.some(p=>p.kind==='piston'&&p.moves.some(m=>site(m.from)===c.sites[0])
        &&p.moves.some(m=>site(m.to)===c.sites[1])));
      if(c.rule==='C26')assert.ok(next.heroes.some(h=>site(h.at)===c.sites[1]));
      if(c.sites[0]!==contact)continue;
      const relève=c.rule==='C19'&&!pont&&i===0;
      if(!relève&&!(c.rule==='C08'&&pont))continue;
      const gate=world.gates.findIndex(g=>site(g.at)===c.sites[1]);
      if(relève)assert.ok(gate>=0&&state.heroes.some(h=>site(h.at)===contact)&&!state.gateClosed[gate]);
      for(const pos of pont??[contact]){
        const k=world.platforms.findIndex(p=>site(p.at)===pos);
        if(!relève)assert.ok(k>=0&&!state.platformActive[k]);
        const retour={source:trace.source,ref,acteur:state.active,commande:t.action,comparable:true,site:pos,
          mouvement:next.stones.some(s=>!state.stones.some(d=>site(s)===site(d))),
          contact:next.stones.some(s=>site(s)===contact),ouvert:relève?!next.gateClosed[gate]:next.platformActive[k]};
        const v=reviser(trace,retour);
        assert.equal(v.verdicts.fonction,'confirmed');
        résultats.push({geste:i+1,site:cell(pos),attendu:v.prévision,verdicts:v.verdicts});
        prévues.add(JSON.stringify(v.prévision));
      }
    }
    state=next;
  }
  assert.ok(state.complete&&résultats.length);
  return {signaux,résultats,pousséesSuivies,prédictionsContrôléesParIV:prévues.size};
}

for(const id of process.argv.slice(3).length?process.argv.slice(3):['10','11']){
  const séries={},analyse=[],traces={};
  for(const mode of 'ABCDE'){
    const file=process.argv[2]+mode+id+'.jsonl';
    const run=lire(file),audit=lire(file+'.audit.json');
    assert.equal(audit.mode,mode);
    assert.equal(audit.game,'SS'+id);
    const trace=traces[mode]=audit.traces[0];
    assert.ok(run.start===1&&run.initialCompleted===0);
    const last=run.levels.at(-1);
    const tickets=run.executedTickets.filter(t=>t.level===run.finish);
    const prefix=run.executedTickets.filter(t=>t.level!==run.finish).map(clé);
    assert.equal(last.level,run.finish);
    const série=séries[mode]={prefix,last:tickets.map(clé)};
    assert.deepEqual(série.prefix,séries.A.prefix);
    assert.equal(vue(trace.source),vue(traces.A.source));
    let contrôle='OK',physique;
    try{checkRun(run)}catch(e){contrôle=e.message}
    if(mode==='A')assert.equal(contrôle,'OK');
    if(last.won&&mode!=='A')assert.match(contrôle,/lost (its )?guarded preparation|^OK$/);
    if(last.won)try{
      const effets=measureReflectedAccess('SS'+id,run.finish,tickets);
      physique=Object.fromEntries([...new Set(effets.map(e=>e.kind))].map(k=>[k,effets.filter(e=>e.kind===k).length]));
    }catch(e){
      if(mode!=='D'||id!=='10'||!e.message.includes("count('stone push')>=3"))throw e;
      physique={échec:e.message.trim()};
    }
    analyse.push({mode,niveaux:run.levels.map(l=>l.actions),crédit:last.won,total:run.executedTickets.length,
      reprises:run.resets,continus:tickets.length-new Set(tickets.map(t=>t.planId)).size,
      recherches:audit.traces.map(t=>t.examines),suppositions:trace.propositions?.length,
      empreinte:hash(run.executedTickets.map(clé)),contrôle,physique,
      ...(id==='10'&&last.won?{aprèsActivation:await transport(tickets)}:{}),
      ...(mode==='D'&&last.won?await preuves(id,tickets,trace):{})});
  }
  assert.deepEqual(séries.B,séries.C);
  assert.ok(analyse.every(a=>a.recherches.length===1));
  assert.ok(analyse[3].crédit);
  assert.deepEqual(séries.B,séries.E);
  if(id==='11')assert.deepEqual(séries.B,séries.D);
  for(const mode of 'CE'){
    const schéma=t=>t.propositions.map(h=>[h.id,h.roles,h.essai,h.attendu,h.statut]);
    assert.deepEqual(schéma(traces.D),schéma(traces[mode]));
    const trier=t=>t.départ.map(x=>JSON.stringify(x)).sort();
    assert.deepEqual(trier(traces.D),trier(traces[mode]));
  }
  const {inversion,choix,projections}=traces.D;
  const écarts={};
  for(const mode of 'ABE'){
    const i=différence(séries.D.last,séries[mode].last);
    écarts[mode]=i&&{geste:i,D:séries.D.last[i-1],autre:séries[mode].last[i-1]};
  }
  console.log(JSON.stringify({jeu:'SS'+id,entrée:vue(traces.D.source),préfixe:hash(séries.A.prefix),analyse,
    écarts,choix:{...choix,liens:undefined},projections,inversion},null,2));
}
