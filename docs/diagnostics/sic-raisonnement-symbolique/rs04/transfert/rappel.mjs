import {review} from '../../../../../src/sic/inner-voice-common.ts';
import {preparer} from '../priorite.mjs';
import {famille,prémisses,vue} from './apprendre.mjs';

export function valide(p,actuel){
  if(!p||p.relation!==famille||!Array.isArray(p.premises)||p.premises.length!==prémisses.length
    ||!prémisses.every(r=>p.premises.includes(r))||p.evidence?.length!==2)return false;
  const refs=[p.source,...p.evidence,p.credit];
  if(!refs.every(r=>typeof r==='string'&&vue(r))||vue(p.source)===vue(actuel))return false;
  const n=r=>Number(r.split(':revision:')[1]?.split(':')[0]);
  const session=p.source.split(':epoch:')[0];
  return refs.every((r,i)=>r.startsWith(session+':epoch:')&&Number.isSafeInteger(n(r))&&(!i||n(r)>n(refs[i-1])));
}

// Même classement de production dans les deux bras. Le rappel ne change que la priorité
// des états où une charge alimente le passage tant qu'un acteur en dépend.
export function rappeler(scene,input,origine,preuve,actif,branches,ordinaire,options={}){
  const {model:m,start}=scene;
  const local=preparer(scene,input,origine,'C',options);
  const {choix,projections}=local.trace;
  const passage=choix?.type==='passage';
  const preuveValide=valide(preuve,input.evidence);
  const besoin={preuve:preuveValide,passage,réutilisation:actif};
  const cmd=branches(m,start,false,true).map(b=>{
    const t=b.steps[0];
    return {acteur:t.actor,action:t.action,coût:origine(b.state)+b.steps.length+Number(t.actor!==m.activeActor)};
  }).sort((a,b)=>a.coût-b.coût);
  const accord=choix?.type==='relève'&&cmd[0]?.acteur===m.activeActor&&cmd[0]?.action===choix.action;
  const avis=review({premises:besoin,claims:[{id:'lier',needs:Object.keys(besoin),tested:true,
    witness:!!local.traverséeEnCours}],boundary:false,handled:false,goal:'lier'});
  const lié=avis.propose.keep.includes('lier');
  // Une charge pour maintenir le passage et une pour chaque commande distincte
  // qui isole les buts. L'égalité exprime un risque de concurrence, sans interdire
  // un autre ordre d'exécution ou une relève par un acteur.
  const commandes=passage?[...new Set([choix.contact,...choix.portes.map(g=>g.control)])]:[];
  const marge=start.loads.length-commandes.length;
  const partager=lié&&commandes.length>1&&marge===0;
  const réemploi=partager?preparer(scene,input,ordinaire,'D',options).rank:undefined;
  const motif=partager?'réemploi après activation':accord?'relève déjà prioritaire':!passage?'passage à établir':!actif?'rappel retiré':
    !preuveValide?'preuve inapplicable':'maintien sous charge';
  const trace={source:input.evidence,motif,commandes,marge,besoin,accord,projections,premier:cmd[0],manque:avis.missing.lier,
    liaison:passage?{commande:choix.contact,traversée:choix.pont,transmission:choix.axe}:undefined,
    preuve:lié?preuve:undefined,extractions:0,changements:0};
  function avantage(s){
    // Dans le bras de secours, compter les deux effets (activation et passage),
    // indépendamment de la longueur du pont.
    return passage&&local.traverséeEnCours(s)&&s.loads.includes(choix.contact)?(options.secours?2:choix.pont.length):0;
  }
  const rank=s=>{
    if(réemploi){
      const autre=réemploi(s);
      if(autre!==origine(s))trace.changements++;
      return autre;
    }
    const gain=lié?avantage(s):0;
    if(gain)trace.changements++;
    return origine(s)-gain;
  };
  rank.inspect=(i,q)=>{
    trace.extractions=i+1;
    if(réemploi||!lié||trace.écart||!avantage(q[0].branch.state))return;
    const premier=q[0],sans=premier.cost+origine(premier.branch.state);
    const rival=q.find(n=>n.priority<sans&&n.priority>premier.priority&&!avantage(n.branch.state));
    if(rival){
      const offre=n=>({état:n.branch.state,avec:n.priority,sans:n.cost+origine(n.branch.state)});
      trace.écart={extraction:i+1,retenu:offre(premier),autre:offre(rival)};
    }
  };
  return {rank,trace};
}
