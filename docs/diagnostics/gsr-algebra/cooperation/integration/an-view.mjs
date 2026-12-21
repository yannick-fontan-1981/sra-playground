import report from './AN8.json' with { type: 'json' };
import { writeFileSync } from 'node:fs';
const { summary: s, active, base, observe, games, levels } = report;
const state = { won: 'Gagné', stopped: 'Arrêt', unreached: 'Non atteint' };
const labels = {
  'team-select': 'Sélection',
  'team-push': 'Contact ou poussée',
  'team-move': 'Déplacement',
  'team-transfer': 'Transfert',
  'team-overlap': 'Superposition',
  'grip-select': 'Sélection',
  'grip-contact': 'Prise',
  'grip-transfer': 'Transfert de charge',
  'grip-move': 'Déplacement',
  frontier: 'Exploration',
  repeat: 'Répétition',
  contrast: 'Comparaison',
};
const rows = games
  .toSorted((a, b) => b.delta - a.delta || b.projections - a.projections || a.code.localeCompare(b.code))
  .map((g) => {
    const ls = levels.filter((l) => l.code === g.code);
    const beyond = ls.some((l) => !l.teacher && l.status === 'won');
    return `<details data-code="${g.code}" data-delta="${g.delta}" data-used="${g.projections}" data-new="${+beyond}">
<summary><b>${g.code}${beyond ? ' ★' : ''}</b><span>${ls.map((l) => '<i title="Niveau ' + l.level + ' · ' + state[l.status] + '" class="' + (l.status === 'won' && !l.base ? 'gain' : l.status) + '"></i>').join('')}</span><span>${g.base}</span><span>${g.local}</span><b>${g.won}/${g.target}</b><span>${g.projections}</span></summary>
<p>${g.donors.length ? 'Sources des projections · ' + g.donors.join(', ') + '　/　' + g.tests + ' tests directs' : 'Aucune projection sélectionnée'}${g.firstDifference ? '　/　Premier écart au L' + g.firstDifference.level + ', geste ' + g.firstDifference.step + ' · ' + g.firstDifference.local + ' → ' + g.firstDifference.active : ''}</p>
<table><tr><th>Niveau</th><th>Résultat</th><th>Gestes local → AN8</th><th>Test direct</th><th>Décisions</th><th>Prévisions confirmées / réfutées</th></tr>
${ls
  .map(
    (l) =>
      '<tr><td>L' +
      l.level +
      '</td><td>' +
      state[l.status] +
      '</td><td>' +
      (l.localActions ?? '—') +
      ' → ' +
      (l.actions ?? '—') +
      '</td><td>' +
      (l.tests
        .map((v) => ({ confirmed: 'Confirmé', credit: 'Crédit', refuted: 'Réfuté' })[v] ?? v)
        .join(', ') || '—') +
      '</td><td>' +
      (Object.entries(l.methods ?? {})
        .map(([k, v]) => (labels[k] ?? k) + ' × ' + v)
        .join(' · ') || '—') +
      '</td><td>' +
      (l.outcomes ? (l.outcomes.confirmed ?? 0) + ' / ' + (l.outcomes.refuted ?? 0) : '—') +
      '</td></tr>',
  )
  .join('')}</table></details>`;
  })
  .join('');
const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>GSA · Analogie structurelle inter-jeux</title>
<style>
body{background:#f5f7f9;color:#1b313d;max-width:1110px;margin:auto;padding:4vw;font:16px/1.5 system-ui,sans-serif}
h1{font-size:clamp(24px,4vw,44px);letter-spacing:-.04em;margin:8px 0}small,.head{text-transform:uppercase;letter-spacing:.08em;font-size:12px;font-weight:bold;color:#406175}section,nav{display:flex;flex-wrap:wrap;gap:12px;margin:20px 0;align-items:center}section div{flex:auto;padding:18px;border-radius:10px;background:white}section div:first-child{background:#054e48;color:white}strong{font-size:30px;display:block}p{max-width:90ch}input,select{padding:10px;border:1px solid #aac0c9;border-radius:7px;font:inherit}main{overflow:auto}article{min-width:740px}summary,.head{display:grid;grid-template-columns:1fr 2.5fr repeat(4,1fr);gap:8px;align-items:center;padding:12px 14px}.head{background:#dce8ed}summary{cursor:pointer}details{background:white;border-bottom:1px solid #dce8ed}details[open],summary:hover{background:#edf5f6}summary b:first-child:before{content:'＋ ';color:#107269}details[open] summary b:first-child:before{content:'− '}i{display:inline-block;width:12px;height:16px;border-radius:2px;margin:1px;vertical-align:middle}.won{background:#4770ad}.gain{background:#008767}.stopped{background:#dd802c}.unreached{background:#d6dfe4}table{border-collapse:collapse;width:100%;font-size:14px;text-align:left}td,th{padding:9px;border-top:1px solid #d1dfe5}#count{margin-left:auto}
</style>
<small>ARC 3　/　GSA autonome　/　AN8　·　${report.source.slice(0, 9)}</small>
<h1>Analogie structurelle inter-jeux</h1>
<p>Trois pilotes autonomes partent du premier niveau avec les mêmes budgets. Le témoin local ajoute à A12 la recherche de trajectoires et les essais sur place. AN8 peut aussi projeter un effet observé dans une autre famille avant le premier essai.</p>
<section><div><strong>${s.won} / ${levels.length}</strong>Niveaux gagnés</div><div><strong>${base.summary.won} → ${observe.summary.won} → ${s.won}</strong>A12 → Local → AN8</div><div><strong>+${s.analogAdded} / −${s.analogLost}</strong>Gains et pertes face au local</div><div><strong>${s.analogGames} / 137</strong>Jeux avec projection</div></section>
<p><i class="gain"></i> Gain　<i class="won"></i> Victoire conservée　<i class="stopped"></i> Arrêt　<i class="unreached"></i> Non atteint</p>
<p>★ Victoire supplémentaire face à la référence historique SIC + GSA. Les gains en vert sont mesurés face à A12. « Proj. » inclut les approches. Ouvrez un jeu pour distinguer les tests directs des autres prévisions.</p>
<nav><input id="code" type="search" aria-label="Code du jeu" placeholder="Chercher un jeu"><select aria-label="Résultats" id="filter"><option value="all">Tous les jeux</option><option value="gain">Gains</option><option value="used">Avec projection</option><option value="new">Au-delà du mixte</option></select><b id="count"></b></nav>
<main><article><div class="head"><span>Jeu</span><span>Niveaux</span><span>A12</span><span>Local</span><span>AN8</span><span>Proj.</span></div>${rows}</article></main>
<p>${games.length} jeux · ${base.summary.won} victoires du témoin · ${active.summary.actions} gestes autonomes · ${active.summary.authority} autorisation SIC. ${s.stopped} arrêts et ${s.unreached} niveaux non atteints. Les crédits terminaux sont comptés séparément.</p>
<script>
const q=document.querySelector('#code'),f=document.querySelector('#filter')
function update(){
let n=0
for(const row of document.querySelectorAll('details')){
const d=row.dataset
row.hidden=!d.code.includes(q.value.trim().toUpperCase())||!({all:true,gain:+d.delta>0,used:+d.used>0,new:+d.new>0})[f.value]
if(!row.hidden)n++
}
document.querySelector('#count').textContent=n+' / ${games.length}'
}
q.oninput=f.onchange=update;update()
</script></html>`;
writeFileSync(process.argv[2], html);
