import {consolidate} from './discovery-close.mjs';
import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const url='https://github.com/yannick-fontan-1981/sra-playground';
const ref=sha=>'['+sha.slice(0,9)+']('+url+'/commit/'+sha+')';
const path=t=>'['+t.reference+']('+url+'/blob/'+t.proof+'/'+t.path+')';
const list=a=>a.join(', ')||'—';
const seconds=us=>(us/1e6).toFixed(2);
const ms=n=>Number(n).toFixed(3);
const lines=['# Clôture U687, registres de vérification','',
  '[Bilan et décisions](U727-cloture.md) · [Manifeste](discovery-register.json)',
  '','Toutes les mesures natives détaillées concernent des départs de développement ouverts. Le jury reste fermé.'];
const {reported,claims,grid,r,w}=consolidate();
function table(cells,data){
  lines.push('', '| '+cells.join(' | ')+' |','|'+cells.map(()=>'---').join('|')+'|');
  for(const q of data){
    assert.equal(q.length,cells.length);
    lines.push('| '+q.join(' | ')+' |');
  }
  lines.push('');
}
const value=([n,s])=>n+' · '+s;
lines.push('','## Quarante départs depuis le premier écran','',
  'Chaque case contient niveaux franchis · commandes. 0 · 0 inclut un examen de la première image et une abstention. Le partage de groupe avec A est indiqué par un astérisque sur B. Les gestes imposés de U630g sont exclus de cette table.',
  '','Mouvement correspond à U687. U693 ajoute les correspondances en relais. Les trois colonnes suivantes jouent indépendamment. Intégré désigne le relais antérieur sans placement. Les deux préférences simultanées ont la même trajectoire. R est le relais des quatre lecteurs, H le pilote complet.');
const groups=new Set(grid.filter(t=>t.population==='A').map(t=>t.fold));
const keys=['U687','U693','fields','address','placement','prior','pool','relay','H'];
table(['Départ','Groupe','Niveaux','Mouvement','U693','Correspondances','Trajet','Placement','Intégré','Simultané','R','H'],
  [...grid.toSorted((a,b)=>a.population.localeCompare(b.population)||a.code.localeCompare(b.code)).map(t=>
    [t.code,t.population+t.fold+(t.population==='B'&&groups.has(t.fold)?'*':''),t.levels,...keys.map(k=>value(t[k]))]),
    ...['A','B','A+B'].map(p=>{
      const rows=grid.filter(t=>p.includes(t.population));
      return [p,rows.length,rows.reduce((a,t)=>a+t.levels,0),...keys.map(k=>value([0,1].map(i=>
        rows.reduce((n,t)=>n+t[k][i],0))))];
    })]);
lines.push('## Consommation et fréquence des décisions','',
  'Les horloges individuelles comprennent perception et recherche des lecteurs, hors copie des journaux par l’examinateur. Le CPU est celui du parcours. Les temps mur des parcours sont additionnés. Plusieurs processus ont travaillé en parallèle. Ces relevés ne permettent pas de comparer des vitesses intrinsèques.');
table(['Bras','Jeux','Niveaux','Sans départ','Occasions','Gestes','Deux offres','CPU s','Mur s','p50 ms','p95 ms','Max ms','Branches max'],
  Object.entries(r.summary).map(([k,{both:t}])=>[k,t.finished,t.won,t.noMove,t.occasions,t.steps,t.options,
    seconds(t.cpuUs),ms(t.wallMs/1000),ms(t.clock.median),ms(t.clock.p95),ms(t.clock.max),t.peak]));
table(['Bras','Développements','Transitions','Recherches','Enquêtes','Sondes','Vérifications','Visées','Citées'],
  Object.entries(r.summary).map(([k,{both:t}])=>[k,...['search','edges','walks','investigations','probes','tests'].map(h=>t.spent[h]),
    t.interest.length,t.inProof.length]));
lines.push('## Interventions sur le relais','',
  'Chaque ligne repart des premières images. Les contrôles small et tail reproduisent les réservations de la consultation simultanée sans ajouter de lecteur concurrent. La colonne identiques indique les trajectoires égales au bras simultané. Les divergences sont mesurées par rapport au relais restauré, à partir du premier geste du jeu.');
table(['Condition','Jeux','Niveaux','Commandes','Identiques /40','Première divergence par départ','CPU s','p95 ms'],
  Object.entries(w.arms).map(([k,t])=>[k,t.finished,t.won,t.moves,t.sameAsEager,list(t.changes.map(c=>c.code+' au '+c.at)),seconds(t.cpuUs),ms(t.clocks.p95)]));
lines.push('## Dépendances du relais envers les formes','',
  'Une ligne par forme sollicitée. Les deux premières colonnes numériques comptent les jeux où la forme a été demandée ou traversée, puis les jeux où elle figure parmi les calculs d’une offre avant choix. Un usage dans la révision peut compter sans figurer dans une telle offre. Les deux dernières colonnes identifient les pertes après retrait. Une même partie apparaît dans plusieurs essais. Ne pas additionner les pertes.');
table(['Forme','Visée','Preuve','Parcours modifiés','Niveaux perdus dans','Jeux devenus incomplets'],
  w.terms.map(t=>['`'+t.id+'`',t.interest,t.inProof??0,t.changed.length,list(t.needed),list(t.game)]));
lines.push('## Versions, conditions et résultats','',
  'Chaque entrée pointe vers sa pièce versionnée. Les deux empreintes désignent le code ou gel expérimental et la remise correspondante. Les résultats de C ont tous été exposés. La qualification historique la plus récente du dossier des verdicts est '+reported+'.',
  '','Les essais libres démarrent à la première image avec le menu et le solde public, sans séquence fournie, avec les plafonds du gel. A+B H et HR gardent les budgets et entrées historiques du pilote. Les préfixes fixés suivent les gestes antérieurs. Chaque archive contient le protocole ou renvoie à sa révision. Le registre distingue les essais rejoués de ceux repris sur leurs seules pièces.');
table(['Pièce','Gel','Remise','Entrées','Politique et aides','Mesure et portée'],
  claims.map(t=>[path(t),ref(t.source),ref(t.proof),t.set,t.control,t.finding]));
const file='docs/unified/U727-registres.md',expected=lines.join('\n');
if(process.argv[2]==='--write')writeFileSync(file,expected);
else assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),expected);
console.log(grid.length,claims.length,w.terms.length);
