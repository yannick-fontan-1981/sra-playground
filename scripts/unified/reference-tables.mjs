// All values are computed from committed runs. Each version remains
// visible even when its results are identical to another version's.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {read} from './harness.mjs';
const out='docs/unified/U828-tableaux.md';
const url='https://github.com/yannick-fontan-1981/sra-playground/commit/';
const sha=t=>'['+t.slice(0,9)+']('+url+t+')';
const line=cells=>'| '+cells.map(t=>t??'—').join(' | ')+' |';
const command=t=>t?t[1]+(t[2]?' ('+t[2].join(', ')+')':''):'arrêt';
const list=x=>x.complete+'/'+x.games+' · '+x.won+'/'+x.levels+' · '+x.steps;
const titles={
  H:'Pilote intact',HP:'Observation passive',R:'Coexistence U723',
  V:'Privation',VP:'Privation et observation',VB:'Emprunt',VD:'Emprunt direct',VS:'Emprunt systématique',
  O:'Projets fournis',O0:'Projets bruts',OD:'Calcul direct sur projets',OS:'Premier plan vérifié',
  K0:'Reconstruction U733',K:'Reconstruction K10',K0term:'Sans correspondances',Kwatch:'Sans droit de choisir',
  Klearn:'Sans apprentissage des effets',Krigid:'Exemples immuables',Kforget:'Oubli entre niveaux',
  KD:'Calcul direct K10',KS:'Première affectation',Kcache:'Contrôle par cache',Korder:'Producteurs permutés',
  F:'Relais F12',Fmin:'Protection initiale',Fsingle:'Un acteur',Fimm:'Expérience immédiate',Flate:'Cession tardive',
  Kunit:'Unité commune',Kdelay:'U822 réexécuté',Krep:'Réessai simple'
};
export function rendered({sources,matrix,versus}){
  const lines=['# U828 · Comparaisons natives','',
    '[Interprétation et limites](U828-synthese.md) · [Calcul vérifiable](evidence/U828-integrated.json.gz) · [Registre des réussites](distillation/registre.md)','',
    '## Versions et pièces','',
    'Chaque ligne associe le code du pilote exécuté, le commit contenant la preuve et le fichier original. La privation porte sur AMZE, CAVA et ZIPP uniquement.','',
    '| Série | Code | Remise | Preuve | Détail |','|---|---|---|---|---|'];
  for(const [k,{revision,release,filename,document}]of Object.entries(sources)){
    const [name,anchor]=document.split('#');
    lines.push(line([k,sha(revision),sha(release),'['+filename.split('/').at(-1)+']('+filename.slice(13)+')',
      '[Méthode]('+name+'.md'+(anchor?'#'+anchor:'')+')']));
  }
  lines.push('','## Matrice','',
    'Chaque cellule de score donne les jeux terminés, les niveaux franchis et les gestes. Un tiret signale une population absente. La colonne Départs compte les parties avec au moins un geste et Premier crédit celles avec au moins un niveau gagné. Les commandes de retour et de reprise sont comprises.','',
    '| Bras | Description | A | B | Ensemble du bras | Départs | Premier crédit | Undo | Reset |',
    '|---|---|---|---|---|---:|---:|---:|---:|');
  for(const [k,{table:t}]of Object.entries(matrix)){
    assert(titles[k]);
    const f=t.all;
    lines.push(line([k,titles[k],...[t.A,t.B,f].map(x=>x.games?list(x):null),
      f.games-f.inactive,f.first,f.undo,f.reset]));
  }
  const get=(arm,code)=>matrix[arm].list.find(t=>t.code===code);
  lines.push('','## Départs et attribution','',
    'Chaque cellule indique les crédits et les gestes. La colonne F détaille les crédits de K puis de H sur une même partie du relais. Les premières décisions divergentes se lisent sur le préfixe commun R et K10. Les numéros de geste commencent à 1. Une suite identique s’arrête au même moment et reproduit les mêmes retours publics.','',
    '| Jeu | Groupe | Niveaux | H | R | O | K0 | K10 | F | K puis H dans F | Écart K10 face à R |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|');
  for(const {code,set,levels}of matrix.H.list){
    const t=versus['K/R'].items.find(x=>x.code===code),f=get('F',code);
    const gap=t.equal?'identique':t.at+' · '+command(t.left)+' contre '+command(t.right);
    lines.push(line([code,set,levels,...['H','R','O','K0','K','F'].map(k=>{
      const a=get(k,code);
      return a.won+' / '+a.steps;
    }),f.fromK+' + '+f.fromH,gap]));
  }
  lines.push('','## Même score avec ou sans plans fournis','',
    'Les ouvertures avec un choix différent entre K0 et O sont affichées même si le score final est identique. Chaque geste est décrit par sa commande et ses coordonnées éventuelles.','',
    '| Jeu | Geste | Niveau | K0 | O | Crédits K0 | Crédits O |',
    '|---|---:|---:|---|---|---:|---:|');
  for(const t of versus['K0/O'].items.filter(t=>!t.equal))
    lines.push(line([t.code,t.at,t.left?.[0]??t.right?.[0],command(t.left),command(t.right),
      get('K0',t.code).won,get('O',t.code).won]));
  lines.push('','## Comparaisons appariées','',
    'Le premier bras est comparé au second. Un parcours plus long désigne une continuation strictement après le dernier geste témoin. Un choix différent exige deux commandes distinctes au même instant.','',
    '| Paire | Jeux gagnés | Jeux perdus | Niveaux gagnés | Niveaux perdus | Identiques | Choix différents | Plus longs | Plus courts | Δ gestes |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
  for(const [k,{summary:{all:t}}]of Object.entries(versus)){
    assert.equal(t.paired,t.same+t.diverging+t.longer+t.shorter);
    lines.push(line([k,t.gained,t.lost,t.more,t.less,t.same,t.diverging,t.longer,t.shorter,t.stepsDelta]));
  }
  return lines.join('\n')+'\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const text=rendered(read('docs/unified/evidence/U828-integrated.json.gz'));
  if(process.argv[2]==='--write')writeFileSync(out,text);
  assert.equal(readFileSync(out,'utf8').replaceAll('\r\n','\n'),text);
  console.log('checked',out);
}