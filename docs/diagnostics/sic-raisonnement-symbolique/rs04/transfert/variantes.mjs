// Seul le banc connaît la légende. Le décideur voit la même observation publique
// que dans un jeu natif, avec les rôles archivés des niveaux précédents.
import assert from 'node:assert/strict';
import {appendFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createObservedActorComposition} from '../../../../../src/sic/observed-actor-composition.ts';
import {measureNativeObservation,publicFrameHash} from '../../../../../src/logos-engine/v6-native-observer.ts';
import {DuoPuzzleSession} from '../../../../../experiments/sinking-star-ss10/src/core.ts';
import {SS10_LEVELS} from '../../../../../experiments/sinking-star-ss10/src/levels.ts';

const [, ,mode,jeuDeTest,sortie]=process.argv;
const spec=SS10_LEVELS[6];
const {x,y}=spec.circuits.find(c=>c.id==='sortie').buttons[0];
const key=(x,y)=>x+64*y;
const vus=new Set([key(x,y)]);
const exclus=spec.gates.map(g=>key(g.at.x,g.at.y));
const contacts=spec.circuits.flatMap(c=>c.buttons.map(b=>key(b.x,b.y)));
for(const p of vus)for(const v of [p-1,p+1,p-64,p+64]){
  if(!exclus.includes(v)&&['.','o'].includes(spec.rows[v>>6]?.[v%64]))vus.add(v);
}
const sites=[...vus].filter(v=>spec.rows[v>>6][v%64]==='.'&&!contacts.includes(v));

async function tester(niveau,num){
  const jeu=new DuoPuzzleSession(SS10_LEVELS.map((s,i)=>i===6?niveau:s));
  const rôle=JSON.parse(readFileSync(new URL('../../../sic-bca-experiment/bca28/roles10.json',import.meta.url)));
  const famille=createObservedActorComposition();
  rôle.explanations=[];
  for(const item of Object.values(rôle.roles))item.effects={};
  famille.restore({transfer:rôle});
  const reçus=[],série=[];
  let revision=1;
  async function lire(screen){
    const rows=screen.frame;
    const o=await measureNativeObservation({frame_rows:rows,frame_hash:await publicFrameHash(rows),
      level:7,levels_completed:6+screen.levelsCompleted,state:'NOT_FINISHED',
      palette:screen.palette.map(p=>p.toUpperCase()),available_action_refs:rôle.interface.split(',')},revision,'essai-'+num);
    return {rows,o};
  }
  let b=await lire(jeu.selectLevel(7));
  const vue=b.o.observation_ref.split(':frame:').at(-1);
  let continus=0,applications=0;
  while(revision<=150){
    const p=await famille.propose(b.o,b.rows,{},151-revision);
    if(!p?.steps?.length||!famille.state().relayField?.access)return {vue,issue:'sans plan',gestes:série.length};
    for(let i=0;i<p.steps.length;i++){
      const s=p.steps[i],act=s.action;
      const gate=await famille.before(p,i,{frame_rows:b.rows},b.o);
      assert.ok(gate.admitted,gate.reason);
      const result=jeu.action(Number(act.action_ref.slice(6)),act.data);
      revision++;
      const a=await lire(result);
      const verdict=await famille.after(p,i,b.o,a.o,b.rows,a.rows,[]);
      await famille.record(b.o,a.o,act,b.rows,a.rows,p,i,[]);
      assert.ok(verdict.matched);
      if(i)continus++;
      const ref=a.o.observation_ref.split(':frame:').at(-1);
      série.push([act.action_ref,act.data,ref]);
      for(const c of s.coherences??[])if(['C08','C26'].includes(c.rule))reçus.push([revision-1,c.rule,ref]);
      for(const app of s.applications??[])if(app.relation==='impulse_holds_crossing'){
        assert.ok(app.proof.credit&&app.proof.evidence.length===2);
        applications++;
      }
      if(result.levelsCompleted){
        assert.ok(reçus.some(t=>t[1]==='C08')&&reçus.some(t=>t[1]==='C26'));
        assert.equal(applications>0,['avec','secours'].includes(mode));
        return {vue,issue:'crédit',gestes:série.length,continus,applications,reçus,
          empreinte:createHash('sha256').update(JSON.stringify(série)).digest('hex')};
      }
      b=a;
      if(verdict.seal_prefix)break;
    }
  }
  return {vue,issue:'plafond',gestes:série.length};
}


if(jeuDeTest==='ressources'){
  // Deux situations contraires. Le corps de réserve manque ou le couloir est coupé.
  for(const [num,condition] of ['sans réserve','couloir coupé'].entries()){
    const niveau=structuredClone(spec);
    if(!num)niveau.rows[1]=niveau.rows[1].replace('o','.');
    else niveau.rows[4]=niveau.rows[4].replace('T.','T~');
    const r=await tester(niveau,num);
    appendFileSync(sortie,JSON.stringify({condition,...r})+'\n');
  }
}else for(const [num,v] of sites.entries()){
  const niveau=structuredClone(spec);
  if(['pénurie','combiné'].includes(jeuDeTest))niveau.rows[1]=niveau.rows[1].replace('o','.');
  // Extension de la rive en amont de la dernière plateforme.
  // Même liste de commandes que sur la grille initiale.
  if(['extension','combiné'].includes(jeuDeTest))niveau.rows[7]=niveau.rows[7].replace('~~~~~~~~.','~~~~~~~..');
  const cible={x:v%64,y:v>>6};
  niveau.circuits.find(c=>c.id==='sortie').buttons=[cible];
  const r=await tester(niveau,num);
  appendFileSync(sortie,JSON.stringify({cible,...r})+'\n');
}
