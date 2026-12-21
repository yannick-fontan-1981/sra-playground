import report from './AN56.json' with { type: 'json' };
import { writeFileSync } from 'node:fs';
import audit from './AN56-audit.json' with { type: 'json' };
const escape = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const operations = audit.caps
  .toSorted((a, b) => b.selected - a.selected || a.id.localeCompare(b.id))
  .map(
    (op) =>
      `<tr class="cap"><td>${escape(op.id)}</td><td>${escape(op.name)}</td><td>${op.selected}</td><td>${op.confirmed}</td><td>${op.refuted}</td><td>${op.terminal}</td></tr>`,
  )
  .join('');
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
    return `<details data-code="${g.code}" data-delta="${g.delta}" data-used="${+ls.some((l) => l.divergent)}" data-new="${+beyond}">
<summary><b>${g.code}${beyond ? ' ★' : ''}</b><span>${ls.map((l) => '<i title="Niveau ' + l.level + ' · ' + state[l.status] + '" class="' + (l.status === 'won' && !l.base ? 'gain' : l.status) + '"></i>').join('')}</span><span>${g.base}</span><span>${g.local}</span><b>${g.won}/${g.target}</b><span>${g.secondary}</span></summary>
<p>${ls.filter((l) => l.divergent).length} niveau(x) gagné(s) par deux chemins · ${g.analogyDelta} niveau(x) d’écart avec le témoin local</p>
<table><tr><th>Niveau</th><th>Résultat</th><th>Gestes local → AN56</th><th>Bis</th><th>Décisions</th><th>Prévisions confirmées / réfutées</th></tr>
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
      (l.divergent
        ? 'Autre chemin · ' + l.secondaryActions
        : l.secondaryWon
          ? 'Gagné'
          : l.secondaryActions
            ? 'Arrêt'
            : '—') +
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
const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>GSA · GSA autonome · AN9 à AN56</title>
<style>
body{background:#f5f7f9;color:#1b313d;max-width:1110px;margin:auto;padding:4vw;font:16px/1.5 system-ui,sans-serif}
h1{font-size:clamp(24px,4vw,44px);letter-spacing:-.04em;margin:8px 0}small,.head{text-transform:uppercase;letter-spacing:.08em;font-size:12px;font-weight:bold;color:#406175}section,nav{display:flex;flex-wrap:wrap;gap:12px;margin:20px 0;align-items:center}section div{flex:auto;padding:18px;border-radius:10px;background:white}section div:first-child{background:#054e48;color:white}strong{font-size:30px;display:block}p{max-width:90ch}input,select{padding:10px;border:1px solid #aac0c9;border-radius:7px;font:inherit}main{overflow:auto}article{min-width:740px}summary,.head{display:grid;grid-template-columns:1fr 2.5fr repeat(4,1fr);gap:8px;align-items:center;padding:12px 14px}.head{background:#dce8ed}summary{cursor:pointer}details{background:white;border-bottom:1px solid #dce8ed}details[open],summary:hover{background:#edf5f6}summary b:first-child:before{content:'＋ ';color:#107269}details[open] summary b:first-child:before{content:'− '}i{display:inline-block;width:12px;height:16px;border-radius:2px;margin:1px;vertical-align:middle}.won{background:#4770ad}.gain{background:#008767}.stopped{background:#dd802c}.unreached{background:#d6dfe4}table{border-collapse:collapse;width:100%;font-size:14px;text-align:left}td,th{padding:9px;border-top:1px solid #d1dfe5}#count{margin-left:auto}
</style>
<small>ARC 3　/　GSA autonome　/　AN56　·　${report.source.slice(0, 9)}</small>
<h1>Analogie structurelle inter-jeux</h1>
<p>Quatre parcours depuis le premier niveau à budgets égaux. AN8 sert de référence. Le témoin local retire les transferts structurels AN, en gardant les mêmes modèles et recherches qu’AN56. Le quatrième pilote privilégie une méthode alternative quand elle est disponible.</p>
<section><div><strong>${s.won} / ${levels.length}</strong>Niveaux gagnés sans SIC</div><div><strong>${base.summary.won} → ${observe.summary.won} → ${s.won}</strong>AN8 → Local → AN56</div><div><strong>+${s.analogAdded} / −${s.analogLost}</strong>Gains et pertes face au local</div><div><strong>${s.divergent}</strong>Victoires par deux chemins</div></section>
<p><i class="gain"></i> Gain　<i class="won"></i> Victoire conservée　<i class="stopped"></i> Arrêt　<i class="unreached"></i> Non atteint</p>
<p>★ Victoire supplémentaire face à la référence historique SIC + GSA. Les gains en vert sont mesurés face à AN8. La colonne « Bis » indique les victoires du quatrième pilote. « Autre chemin » exige un départ identique et des commandes différentes. Ouvrez une ligne pour voir les détails.</p>
<nav><input id="code" type="search" aria-label="Code du jeu" placeholder="Chercher un jeu"><select aria-label="Résultats" id="filter"><option value="all">Tous les jeux</option><option value="gain">Gains</option><option value="used">Deux chemins</option><option value="new">Au-delà du mixte</option></select><b id="count"></b></nav>
<main><article><div class="head"><span>Jeu</span><span>Niveaux</span><span>AN8</span><span>Local</span><span>AN56</span><span>Bis</span></div>${rows}</article></main>
<p>${games.length} jeux · ${base.summary.won} victoires du témoin · ${active.summary.actions} gestes autonomes · ${active.summary.authority} autorisation SIC. ${s.stopped} arrêts et ${s.unreached} niveaux non atteints. Les crédits terminaux sont comptés séparément.</p>
<h2>Capacités observées dans les décisions</h2>
<p>${audit.summary.selected} capacités sur ${audit.caps.length} figurent dans les décisions exécutées. Les confirmations, réfutations et crédits concernent la décision entière. Une commande peut citer plusieurs capacités. Ces compteurs ne mesurent pas l’effet individuel de chaque capacité.</p>
<nav><input type="search" id="capname" aria-label="Capacité" placeholder="Capacité ou identifiant"><label><input type="checkbox" id="only" checked> Sélectionnées seulement</label><b id="num"></b></nav>
<main><table><thead><tr><th>Code</th><th>Capacité</th><th>Décisions</th><th>Confirmations</th><th>Réfutations</th><th>Crédits</th></tr></thead><tbody>${operations}</tbody></table></main>
<script>
const find=document.querySelector('#capname'),only=document.querySelector('#only')
function filterCaps(){
 let n=0
 for(const row of document.querySelectorAll('.cap')){
 row.hidden=(only.checked&&row.cells[2].textContent==='0')||!(row.cells[0].textContent+' '+row.cells[1].textContent).toLowerCase().includes(find.value.trim().toLowerCase())
 if(!row.hidden)n++
 }
 document.querySelector('#num').textContent=n+' / ${audit.caps.length}'
}
find.oninput=only.onchange=filterCaps;filterCaps()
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
