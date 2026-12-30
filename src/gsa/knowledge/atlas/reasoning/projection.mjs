import {chapter} from '../contracts.mjs';
import {same,plus} from '../lattice.mjs';
const isLaw=a=>a.every(x=>x>=0)&&Math.abs(a.reduce((s,x)=>s+x,0)-1)<1e-10;

function stochastic(e,v){
  if(!isLaw(v))return;
  const m=v.map(()=>[]);
  for(const [i,j,x] of e){if(!m[i]||!m[j])return;m[i].push([j,x])}
  for(const [i,r] of m.entries()){
    if(!r.length)r.push([i,1]);
    else if(!isLaw(r.map(([j,x])=>x)))return;
  }
  return m;
}
function step(m,v){const a=v.map(()=>0);for(const [i,r] of m.entries())for(const [j,x] of r)a[j]+=x*v[i];return a}

export default chapter('reasoning','projection',"Prévision conditionnelle et comparaison de futurs",[
  ["difference","origins:path actualTargets:path","movedIndices:set","Quels participants ont une position prévue différente de leur position initiale sous l'hypothèse retenue ?",
    (a,b)=>a.length===b.length?a.flatMap((x,i)=>same(x,b[i])?[]:[i]):undefined,
    "Conserver le même ensemble de positions tout en permutant deux individus","origins Vérifier les identités à travers la transition."],
  ["branch","freeTargets:path actualTargets:path origins:path","holdEvidence:seq","Quels rôles distinguer entre pas inchangé par l'obstacle, arrêt à l'origine, redirection et immobilité déjà attendue à vide ?",
    (f,a,p)=>{if(f.length!==a.length||a.length!==p.length)return;return f.map((x,i)=>same(x,a[i])?same(x,p[i])?0:1:same(a[i],p[i])?2:3)},
    "Supprimer le support de l'arrêt sans changer le geste","actualTargets Vérifier si l'immobilité était déjà prévue sous la trajectoire libre."],
  ["counterfactual","freeTargets:path actualTargets:path assigned:path","roleContribution:seq","Quel participant gagne ou perd sa cible propre sous l'effet du blocage relativement au déplacement libre ?",
    (f,a,t)=>f.length===a.length&&a.length===t.length?f.map((x,i)=>Number(same(a[i],t[i]))-Number(same(x,t[i]))):undefined,
    "Conserver un obstacle et changer seulement le participant attendu à cet emplacement","assigned Vérifier si le succès dépend réellement d'une attribution."],
  ["prefix","paths:rows observable:set","isolatedAt:seq","Après combien de lectures chaque hypothèse devient-elle seule dans sa classe observable, si tous les symboles invisibles partagent la même apparence et si moins un indique une ambiguïté persistante ?",
    (a,s)=>{if(!a.length||a.some(q=>q.length!==a[0].length))return;const ok=new Set(s),dates=a.map(()=>a.length===1?0:-1);let labels=dates.slice();for(let i=0;i<a[0].length;i++){const m=new Map(),count=[];labels=a.map((r,j)=>{const k=labels[j]+','+(ok.has(r[i])?r[i]:'?');if(!m.has(k)){m.set(k,m.size);count.push(0)}const v=m.get(k);count[v]++;return v});labels.forEach((v,j)=>{if(count[v]===1&&dates[j]<0)dates[j]=i+1})}return dates},
    "Séparer un premier scénario sans lever l'ambiguïté entre les deux autres","observable Vérifier la capacité du capteur à distinguer les symboles proposés."],
  ["sets","scenarios:sets trajectories:rows","possibleAt:sets","Quelles issues à chaque horizon restent possibles pour les seuls scénarios encore compatibles avec au moins un groupe d'hypothèses ?",
    (s,t)=>{const ids=[...new Set(s.flat())];if(!ids.length||ids.some(x=>!t[x]||t[x].length!==t[ids[0]].length))return;return t[ids[0]].map((_,i)=>[...new Set(ids.map(j=>t[j][i]))])},
    "Retirer le dernier groupe soutenant une issue rare","scenarios Vérifier les hypothèses encore possibles sans additionner leurs probabilités."],
  ["uncertain","outcomes:rows command:n horizon:n starts:set","reachableStages:sets","Comment évolue la frontière des états possibles sous la répétition d'un même geste à effets multivoques explicitement énumérés ?",
    (r,c,h,s)=>{if(h>128||r.some(a=>a.length!==3))return;const out=[],m=new Map();for(const [x,k,y] of r)if(k===c){if(!m.has(x))m.set(x,[]);m.get(x).push(y)}for(let i=0;i<h;i++){s=[...new Set(s.flatMap(x=>m.get(x)??[]))];out.push(s)}return out},
    "Donner deux successeurs au même couple état et commande","command Vérifier l'identité publique de la commande répétée."],
  ["mass","transition:arcs initial:line steps:n","stateLaw:line","Quelle distribution reste après propagation répétée d'une loi d'état par un réseau probabiliste stationnaire aux impasses absorbantes ?",
    (e,v,n)=>{const m=stochastic(e,v);if(!m||n*(e.length+v.length)>150000||n>1024)return;while(n--)v=step(m,v);return v},
    "Introduire une probabilité de demeurer sur place","transition Vérifier la stationnarité de la loi et la somme des probabilités."],
  ["hit","transition:arcs initial:line targets:set horizon:n","arrivalLaw:line","Quelle masse de première visite de la cible est prévue à chaque date, sans recompter les retours ?",
    (e,v,t,h)=>{const m=stochastic(e,v);if(!m||h*(e.length+v.length)>150000||h>1024||t.some(i=>v[i]==null))return;const a=[];for(let k=0;k<=h;k++){let n=0;for(const x of t){n+=v[x];v[x]=0}a.push(n);v=step(m,v)}return a},
    "Rendre la cible non absorbante après la première visite","targets Distinguer occupation et première atteinte."],
  ["interval","initial:i changes:windows","bounds:windows","Quelles bornes successives couvre la somme cumulative de variations indépendantes données par intervalles entiers ?",
    ([l,h],w)=>w.map(([a,b])=>[l+=a,h+=b]),
    "Ajouter deux variations opposées dont les incertitudes se cumulent","changes Vérifier si les variations sont corrélées."],
  ["envelope","forecasts:matrix","outerRange:matrix","Quelle enveloppe inférieure et supérieure de valeurs est atteinte à chaque instant par les scénarios complets ?",
    m=>m[0].length<=128?m[0].map((_,i)=>[Math.min(...m.map(r=>r[i])),Math.max(...m.map(r=>r[i]))]):undefined,
    "Faire croiser deux trajectoires sans autoriser leur échange en cours de route","forecasts Vérifier si les extrêmes successifs appartiennent à la même histoire."],
  ["prefixRisk","risks:line escape:line","failureAt:line","Quelle probabilité de premier échec porte chaque étape si une sortie sûre peut d'abord soustraire les survivants au risque conditionnel de cette étape ?",
    (p,q)=>{if(p.length!==q.length||[...p,...q].some(x=>x<0||x>1))return;let live=1;return p.map((x,i)=>{live*=1-q[i];const loss=live*x;live-=loss;return loss})},
    "Déplacer une possibilité de sortie avant un risque tardif","escape Vérifier l'ordre des événements conditionnels."],
  ["correlation","choices:rows target:seq","realizable:b","La suite cible est-elle compatible avec au moins un scénario complet, en conservant les corrélations entre positions ?",
    (r,t)=>r.some(s=>s.length===t.length&&s.every((x,i)=>x===t[i])),
    "Construire une cible dont chaque valeur existe séparément sans coexister","choices Vérifier la conservation des dépendances lors de la projection."],
  ["order","prefixes:rows waiting:sets","synchronizable:set","Quelles suites peuvent se prolonger sans geste après leur fin jusqu'à l'horizon commun en ne stationnant que sur les états autorisés par leur propre hypothèse ?",
    (p,w)=>{if(p.length!==w.length)return;const h=Math.max(...p.map(a=>a.length));return p.flatMap((r,i)=>r.length===h||w[i].includes(r.at(-1))?[i]:[])},
    "Raccourcir une suite qui finit sur une case instable","waiting Vérifier si la présence au terme est durable."],
  ["defer","due:seq established:seq withdrawn:seq","availabilityAtNeed:bits","Quelles conditions seront déjà réalisées et encore valides quand le plan les consommera, une date de retrait négative indiquant aucune fin prévue ?",
    (d,a,b)=>d.length===a.length&&a.length===b.length?d.map((x,i)=>+(a[i]<=x&&(b[i]<0||x<b[i]))):undefined,
    "Retirer une condition entre sa réalisation et son premier usage","withdrawn Vérifier la date où le plan en a vraiment besoin."],
  ["regime","trajectories:rows accepted:set","lastStable:seq","À quelle date chaque futur entre-t-il pour la dernière fois dans un état acceptable sans le quitter avant la fin observée ?",
    (a,s)=>{const ok=new Set(s);return a.map(q=>{let i=q.length;while(i&&ok.has(q[i-1]))i--;return i<q.length?i:-1})},
    "Prévoir un succès provisoire suivi d'une sortie","accepted Vérifier la longueur de l'horizon justifiant la stabilité."],
  ["actionTree","paths:rows observations:rows","inconsistent:edges","Quelles paires exigent des gestes distincts avant qu'une observation passée ait permis de les départager ?",
    (p,o)=>{if(p.length!==o.length||p.length>86||p.some((a,i)=>a.length!==o[i].length))return;const e=[];for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)for(let k=0;k<Math.min(p[i].length,p[j].length);k++){if(p[i][k]!==p[j][k]){e.push([i,j]);break}if(o[i][k]!==o[j][k])break}return e},
    "Décaler la première lecture discriminante d'un geste","observations Vérifier qu'aucune décision ne lit l'effet de son propre geste."],
  ["inertia","position:p velocity:p accelerations:path","trajectory:path","Comment évolue une position si chaque impulsion modifie la vitesse avant le mouvement sans la remettre à zéro ?",
    (p,v,a)=>a.map(x=>{v=plus(v,x);return p=plus(p,v)}),
    "Donner une impulsion nulle après une accélération","velocity Vérifier si la vitesse est conservée."],
  ["reversal","trace:path reverse:path","restoredDepth:n","Combien de positions antérieures à la position finale le retour effectif retrace-t-il exactement avant le premier écart ?",
    (t,r)=>{let n=0;while(n<r.length&&n+1<t.length&&same(t[t.length-2-n],r[n]))n++;return n},
    "Revenir à l'origine par un détour","reverse Distinguer restauration pas à pas et retour au seul point de départ."],
  ["linear","state:line dynamics:matrix impulses:matrix","terminalState:line","Quel état final résulte de l'application répétée d'une dynamique linéaire avec impulsion additive à chaque pas ?",
    (a,m,u)=>{if(a.length!==m.length||m[0].length!==a.length||u[0].length!==a.length||u.length*a.length**2>200000)return;for(const q of u)a=m.map((r,i)=>r.reduce((s,x,j)=>s+x*a[j],q[i]));return a},
    "Permuter l'ordre de deux impulsions opposées","dynamics Revoir l'ordre entre évolution autonome et commande."],
  ["bifurcation","baseline:seq alternative:seq","divergenceWindow:i","Entre quels indices extrêmes deux historiques de même durée diffèrent-ils avant une éventuelle reconvergence ?",
    (a,b)=>{if(a.length!==b.length)return;const d=a.flatMap((x,i)=>x!==b[i]?[i]:[]);if(d.length)return [d[0],d.at(-1)]},
    "Faire rejoindre les trajectoires après une bifurcation temporaire","alternative Vérifier si l'accord final masque une intervention intermédiaire."]
]);
