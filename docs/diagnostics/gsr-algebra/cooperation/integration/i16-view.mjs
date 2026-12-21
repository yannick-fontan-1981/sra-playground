// A portable, offline reader for the two frozen chronological campaigns.
import { readFileSync, writeFileSync } from 'node:fs';
import first from './I16.json' with { type: 'json' };
import final from './I16b.json' with { type: 'json' };
function table() {
  const [header, ...rows] = readFileSync(new URL('./I16b-levels.csv', import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((x) => x.split(','));
  return rows.map((row) => Object.fromEntries(header.map((k, i) => [k, row[i]])));
}
const levels = table(),
  s = final.summary;
const data = final.games.map((g) => ({
  game: g.code,
  target: g.target,
  prev: first.games.find((x) => x.code === g.code).active.won,
  r: g.reference.won,
  a: g.active.won,
  delta: g.delta,
  solo: g.solo.won,
  timed: g.timed,
  lines: levels.filter((l) => l.game === g.code),
  votes: final.decisions.filter((d) => d.game === g.code && d.admitted),
}));
writeFileSync(
  process.argv[2],
  `<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>GSA · 137 jeux</title><style>
body{background:#f1f4f8;margin:0;padding:4vw;color:#14273b;font:16px/1.55 system-ui}main{max-width:1050px;margin:auto}
h1{letter-spacing:-1.7px;line-height:1.1;margin:.4em 0;font-size:clamp(29px,4vw,50px)}h2{font-size:21px}small,summary span{color:#53637a}p{max-width:79ch}
.stats{display:flex;gap:10px;flex-wrap:wrap;margin:1.6em 0}.stats div{flex:1;min-width:135px;background:#12354a;color:white;border-radius:10px;padding:18px}.stats div:nth-child(2){background:#006252}b{display:block;font-size:28px;line-height:1.2}
input,select{font:inherit;border:1px solid #aabcd0;border-radius:6px;padding:.45em;max-width:93%}input{width:10em}nav{display:flex;flex-wrap:wrap;gap:.5em;margin:2em 0 1em}
details{background:white;border-bottom:1px solid #dce5ec}summary,.hdr{display:grid;grid-template-columns:1.4fr repeat(5,1fr);cursor:pointer;text-align:right;padding:10px;font-variant-numeric:tabular-nums}summary>:first-child,.hdr>:first-child{text-align:left}
details[open] summary,summary:hover{background:#deedea}.hdr{font-size:13px;font-weight:bold}section{padding:2px 12px 18px;overflow:auto}
table{border-collapse:collapse;width:100%;font-size:14px;text-align:left}td,th{padding:5px;border-bottom:1px solid #edf1f5}em{font-style:normal;color:#006252;font-weight:700}a{color:#00596c}
@media(max-width:540px){body{padding:12px}summary,.hdr{font-size:12px;padding:8px 2px}.hdr{font-size:11px}.stats div{padding:12px;min-width:108px}}
</style><main>
<small>ARC 3 &nbsp; / &nbsp; I13–I16b &nbsp; / &nbsp; ${final.source.slice(0, 9)}</small>
<h1>Quand GSA fait la différence</h1>
<p>137 jeux depuis le niveau 1. Même graine et mêmes plafonds par jeu. Cliquez sur un jeu pour comparer les gestes de chaque niveau.</p>
<div class=stats><div>Référence I12<b>${s.reference.won} / 923</b></div><div>Priorité ciblée<b>${s.active.won} / 923</b></div><div>GSA seul<b>${s.solo.won} / 923</b></div><div>Autres parcours¹<b>${final.comparison.alternate}</b></div></div>
<p>La priorité large a obtenu ${first.summary.active.won} niveaux dans la première campagne. La priorité ciblée compare GSA à la commande que SIC envisage réellement. Elle laisse à SIC ses autres plans. L'essai autonome partage l'observation et les commandes publiques, sans planificateur SIC.</p>
<small>¹ Les deux pilotes ont gagné depuis le même écran avec des gestes différents. Une suite plus longue peut contenir les mêmes gestes. Un astérisque signale une limite de temps sur l'un des deux parcours comparés.</small>
<nav><input type=search id=q placeholder="Jeu" aria-label="Chercher un jeu"><select id=filter aria-label="Sélectionner les jeux"><option value=all>Tous les jeux</option><option value=diff>Écart avec la référence</option><option value=solo>Gagnés aussi en autonomie</option><option value=rest>Niveaux encore ouverts</option><option value=vote>Interventions admises</option></select><span id=n></span></nav>
<div class=hdr><div>Jeu</div><div>I12</div><div>Large</div><div>Ciblée</div><div>Écart</div><div>Seul</div></div><div id=results></div>
<p><a href="https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50702149850">Rejeux complets sur GitHub</a></p>
</main><script>
const data=${JSON.stringify(data).replaceAll('<', '\\u003c')};
const el=id=>document.getElementById(id);
const relation={different:'Gestes différents',includes_reference:'Inclut la suite de référence',subsequence:'Suite raccourcie',different_start:'Départ différent',same:'Même suite'};
const cell=(s,c)=>s==='won'?'✓ '+c:s==='failed'?'Échec · '+c:'—';
function render(){
const q=el('q').value.trim().toUpperCase(),filter=el('filter').value;
const a=data.filter(g=>g.game.includes(q)&&({all:true,diff:g.delta,solo:g.solo,rest:g.a<g.target,vote:g.votes.length})[filter]);
el('n').textContent=a.length+' / 137';
el('results').innerHTML=a.map(g=>'<details><summary><strong>'+g.game+(g.timed?' *':'')+'</strong><span>'+g.r+'</span><span>'+g.prev+'</span><em>'+g.a+'/'+g.target+'</em><span>'+(g.delta>0?'+':'')+g.delta+'</span><span>'+g.solo+'</span></summary><section><p>Gestes par niveau · — indique un niveau non atteint.</p><table><tr><th>Niveau</th><th>I12</th><th>Ciblée</th><th>Seul</th><th>Autonomie</th></tr>'+g.lines.map(l=>'<tr><td>'+l.level+'</td><td>'+cell(l.reference,l.refSteps)+'</td><td>'+cell(l.active,l.activeSteps)+'</td><td>'+cell(l.solo,l.soloSteps)+'</td><td>'+(relation[l.relation]||'')+'</td></tr>').join('')+'</table>'+g.votes.map(v=>'<p>L'+v.level+' · geste '+v.step+' · '+v.issued+' · '+(v.projection?'Plan estimé à '+v.projection.cost+' gestes, expérience à '+v.projection.prefix+', budget restant de '+v.projection.remaining:'Vote par analogie sur la commande '+v.lead.vote.original.command)+'</p>').join('')+'</section></details>').join('');
}
el('q').oninput=el('filter').onchange=render;render();
</script></html>`,
);
