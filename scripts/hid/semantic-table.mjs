import {readFileSync,writeFileSync} from 'node:fs';
const root='docs/hid/HID-09/';
const read=name=>JSON.parse(readFileSync(root+name+'.json'));
const {games,summary}=read('results');
const {tests,forecasts}=read('validation');
const output=['# Les 137 jeux, vague par vague','',
 'Les scores autonomes partent du premier niveau. Les colonnes de droite concernent les expériences pédagogiques réalisées séparément.',
 '« Fin » compte les paires où seule la séquence AB gagne parmi les deux ordres essayés. « Grille » compte les inversions qui modifient le résultat visuel hors des paires de fin. Un tiret signifie qu’aucune paire comparable n’a été testée.',
 'La dernière colonne indique la réduction de l’erreur quadratique de prévision des sept signatures quand on tient compte du contexte, hors collection. Une valeur négative indique une dégradation.',''];
for(const wave of 'ABCDE'){
 const t=summary.reports.find(r=>r.name===wave);
 output.push('## Vague '+wave,'',t.all.won+' niveaux cumulés, dont '+t.all.gain+' gagnés et '+t.all.loss+' perdus par rapport à la référence. '+(t.transfer.count?t.transfer.net+' gains nets sur les '+t.transfer.count+' jeux encore hors apprentissage.':'Les exemples des 137 jeux sont inclus.'),'',
 '| Jeu | Max | Avant | A | B | C | D | E | Exclusion | Gestes étudiés | Fin | Grille | Réduction |',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
 for(const g of games.filter(v=>v.wave===wave)){
  const fraction=last=>{
    const rows=tests[g.code].filter(p=>p.outcome!=='blocked'&&(p.expected==='credit')===last);
    return rows.length?rows.filter(p=>['onlyAB','onlyBA','different'].includes(p.outcome)).length+'/'+rows.length:'—';
  };
  output.push('| '+[g.code,g.levels,...summary.reports.map(v=>g.runs[v.name].won),
    Object.values(g.teaching.roles).reduce((a,b)=>a+b,0),fraction(true),fraction(false),
    forecasts.cross.byGame[g.code].improvement.toFixed(4).replace('.',',')].join(' | ')+' |');
 }
 output.push('');
}
writeFileSync(root+'jeux.md',output.join('\n'));
