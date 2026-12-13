// Expérience de classement. Les actions restent proposées, vérifiées et exécutées par SIC.
import {projectRelayReflection,relayControlOccupied as occupe} from '../../../../src/sic/observed-relay-plan.ts';
import {review} from '../../../../src/sic/inner-voice-common.ts';
import {cell,indices} from './indices.mjs';
import {supposer} from './supposer.mjs';

const distance=(a,b)=>Math.abs(a%64-b%64)+Math.abs((a>>6)-(b>>6));
function region(floor,from,extra=[],sauf){
  const sol=new Set([...floor,...extra]);
  sol.delete(sauf);
  const zone=new Set([from]);
  for(const n of zone)for(const v of [n-1,n+1,n-64,n+64])
    if(distance(n,v)===1&&sol.has(v))zone.add(v);
  return zone;
}

export function preparer(scene,input,base,mode,{memoire=[],omettre=()=>false}={}){
  const {model:m,start,access}=scene;
  const {faits,contexte}=indices({scene,input});
  const poser=()=>supposer(faits.filter(f=>!omettre(f.fait)),{contexte,instant:1,memoire});
  const fait=(origine,...fait)=>faits.push({fait,origine,instant:1,fin:2,ref:contexte,contexte});
  let propositions=poser();
  const lire=(id,test,roles)=>propositions.find(h=>h.id===id&&h.attendu[0]===test&&h.statut==='possible'
    &&Object.entries(roles).every(([k,v])=>h.roles[k]===v));
  const trace={source:contexte,scope:access.scope,indices:faits,preuves:access.evidence,projections:[],choix:null};
  const reflet=projectRelayReflection(m,start,m.activeActor);
  const substitutions=propositions.filter(h=>h.id==='C19'&&h.attendu[0]==='fonctionMaintenue'
    &&h.roles.A.startsWith('acteur@')&&h.roles.B.startsWith('charge@'));
  // Inner Voice évalue la compatibilité avec cette projection uniquement.
  // Une projection négative laisse ouverte toute autre méthode de relève.
  const possibles=substitutions.filter(h=>{
    const compatible=reflet&&start.actors.some((p,i)=>cell(p)===h.roles.C
      &&'charge@'+cell(reflet.after.actors[i])===h.roles.B&&reflet.after.loads.includes(p));
    const avis=review({premises:{projection:!!reflet},boundary:false,handled:false,goal:'compatible',
      claims:[{id:'compatible',needs:['projection'],tested:!!reflet,witness:compatible}]});
    return avis.propose.keep.includes('compatible');
  });
  trace.projections.push({essai:reflet?.action,candidates:substitutions.length,compatibles:possibles.map(h=>h.essai)});
  let aide=()=>0,cible=()=>0,traverséeEnCours;
  const passage=[];
  for(const control of new Set(m.platforms.map(p=>p.control))){
    const pont=m.platforms.filter(p=>p.control===control).map(p=>p.cell);
    const liens=pont.flatMap(p=>[
      lire('C08','actifSousAppui',{C:cell(control),P:cell(p)}),
      lire('C26','praticable',{C:cell(control),P:cell(p)})]);
    for(const [i,at] of start.actors.entries()){
      const rive=region(m.floor,at);
      const avec=region(m.floor,at,pont);
      if(m.goals.some(g=>rive.has(g))||!m.goals.some(g=>avec.has(g)))continue;
      const X='accès@'+cell(control),U='traverser@'+cell(at),T='alimenter@'+cell(control);
      fait('connectivité du sol','requiert',U,X);
      fait('connectivité du sol','manque',X);
      if(liens.every(Boolean))fait('liaison supposée','produit',T,X);
      for(const g of m.gates){
        const d=access.pistons[g.cell];
        if(!d||!occupe(start,g.cell)||!occupe(start,g.control)||!rive.has(g.control))continue;
        // Seul le contact entre le mécanisme supposé et le corps en place est disponible.
        // Les cellules intermédiaires sont des sous-buts, jamais des contacts inventés.
        const axe=[];
        let n=g.cell;
        while(distance(n+d,control)<distance(n,control)&&m.floor.has(n+d))axe.push(n+=d);
        if(n!==control||!axe.length)continue;
        const A='mécanisme@'+cell(g.cell),B='corps@'+cell(g.cell),D=String(d);
        fait('fermeture supposée','impulsionPossible',A,D);
        fait('superposition supposée','contactOrienté',A,B,D);
        propositions=poser();
        const impulsion=lire('C22','transmission',{A,B,D});
        const ordre=lire('C28','admisAprès',{U,X,T});
        if(!liens.every(Boolean)||!ordre||!impulsion)continue;
        const portes=m.gates.filter(v=>v!==g&&!occupe(start,v.control)&&avec.has(v.control)
          &&lire('C08','actifSousAppui',{C:cell(v.control),P:cell(v.cell)})
          &&m.goals.every(q=>!region(m.floor,at,pont,v.cell).has(q)));
        passage.push({i,rive,pont,axe,control,portes,liens:[...liens,impulsion,ordre]});
      }
    }
  }
  trace.propositions=propositions;
  // Une relève en un geste prime sur un enchaînement supposé. En cas d'ambiguïté on s'abstient.
  if(possibles.length===1&&possibles[0].statut==='possible'){
    const h=possibles[0];
    const at=start.actors.find(p=>cell(p)===h.roles.C);
    trace.choix={type:'relève',contact:at,liens:[h.cle],action:reflet.action};
    cible=s=>s.loads.includes(at)&&s.actors.every((p,i)=>p===reflet.after.actors[i])?-1:0;
  }else if(!possibles.length&&passage.length===1){
    const {i,rive,pont,axe,control,portes,liens}=passage[0];
    const attente=s=>rive.has(s.actors[i])||pont.includes(s.actors[i]);
    traverséeEnCours=attente;
    trace.choix={type:'passage',contact:control,axe,pont,portes,liens:liens.map(h=>h.cle)};
    // Coût relatif en cellules à préparer × cellules à franchir. Les deux obligations
    // en aval sont l'activation et la traversée. Une fois la rive quittée, relâcher.
    const travail=axe.length*pont.length;
    cible=s=>!attente(s)?0:travail*(occupe(s,control)?1:2+axe.filter(n=>!s.loads.includes(n)).length);
    // Autre contribution conservée dans E. Réserver une charge pour chaque porte
    // coupant toutes les sorties. La distance n'est affinée qu'après la traversée.
    aide=s=>portes.reduce((sum,g)=>sum+(attente(s)?travail:
      pont.length*Math.min(...s.loads.map(n=>distance(n,g.control)),m.floor.size)),0);
  }
  const rank=s=>base(s)+(mode==='C'?0:aide(s))+(mode==='D'?cible(s):0);
  function offre(n){
    const {state,steps}=n.branch;
    const t=steps.at(-1);
    return {état:state,acteur:t?.actor,action:t?.action,coût:n.cost,usuel:base(state),autre:aide(state),
      contribution:cible(state),avec:n.cost+base(state)+aide(state)+cible(state),sans:n.cost+base(state)+aide(state)};
  }
  function inspect(n,queue){
    if(n===1)trace.départ=queue.map(offre);
    if(mode!=='D'||trace.inversion||!n)return;
    // Tant que le premier écart n'est pas trouvé, comparer la même file sans la contribution.
    const retenu=offre(queue[0]);
    for(const option of queue){
      if(option.priority-cible(option.branch.state)>=retenu.sans)continue;
      const rival=offre(option);
      if(rival.avec>retenu.avec){trace.inversion={extraction:n+1,retenu,rival};break}
    }
  }
  return {rank,trace,inspect,traverséeEnCours};
}
