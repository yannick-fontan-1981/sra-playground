// Render only data retained from the native, active arm. Descriptions below
// explain the schema, not a natural-language reasoning trace.
const branches = {
  translation: [
    'Correspondance · décalage commun',
    'Deux groupes présentent le même décalage entre éléments correspondants.',
    'Participant',
    'partenaire possible',
    'Après le geste, le partenaire change-t-il tandis qu’un autre membre reste stable ?',
    'Un motif répété peut être décoratif.',
  ],
  equalCount: [
    'Correspondance · quantités égales',
    'Deux populations ont le même effectif.',
    'Participants',
    'destinations possibles',
    'Peut-on construire un appariement puis vérifier l’occupation ?',
    'Les deux groupes peuvent être indépendants.',
  ],
  twin: [
    'Correspondance · jumeaux',
    'Deux composantes ont la même signature visuelle.',
    'Membre',
    'autre exemplaire',
    'L’autre exemplaire réagit-il au geste ?',
    'Les deux exemplaires peuvent être indépendants.',
  ],
  enclosure: [
    'Inclusion · encadrement',
    'Une marque est entourée par un contour rectangulaire fermé.',
    'Marque',
    'cadre',
    'Le cadre se transforme-t-il quand on agit sur la marque ?',
    'Le cadre peut rester fixe.',
  ],
  contrast: [
    'Distinction · exception',
    'Une couleur distingue une seule occurrence d’une forme répétée.',
    'Exception',
    'groupe majoritaire',
    'Au moins un autre exemplaire change-t-il quand on agit sur l’exception ?',
    'La différence peut être sans rapport avec la commande.',
  ],
  stationTarget: [
    'Dépendance · but',
    'Un trajet vers une destination passe par un élément intermédiaire.',
    'Intermédiaire',
    'destination',
    'Ce passage est-il nécessaire ?',
    'Le détour peut être facultatif.',
  ],
  stationDisplay: [
    'Dépendance · effet distant',
    'Un motif distant rappelle la cible du trajet.',
    'Intermédiaire',
    'indicateur distant',
    'Le contact modifie-t-il la forme ou la couleur affichée ?',
    'L’indicateur peut évoluer indépendamment.',
  ],
};
export function worldView(world, esc, replay) {
  const active = replay.runs
    .filter((x) => x.arm === 'active' && replay.sample.includes(x.code))
    .sort((a, b) => b.score.partner - a.score.partner);
  const t = replay.totals;
  const meter = ({ partner, control, both, neither }) =>
    [partner + ' partenaire seul', control + ' témoin seul', both + ' les deux', neither + ' aucun'].join(
      ' · ',
    );
  const controls =
    '<details><summary>Relecture des masques · ' +
    active.length +
    ' jeux</summary><p>' +
    meter(t) +
    '</p><div>' +
    active.map((x) => '<p><b>' + esc(x.code) + '</b> · ' + meter(x.score) + '</p>').join('') +
    '</div><small>Les changements de niveau et les images de taille différente sont exclus. Plusieurs paires peuvent correspondre au même geste.</small></details>';

  const labels = { support: 'Appui', against: 'Objection', unknown: 'Indéterminé', open: 'Question ouverte' };
  return `<style>
 #mind{padding:1.3rem;margin:1.2rem 0;background:#fff;border:1px solid #cadbd6;border-radius:12px}
 #mind h2{margin:0 0 8px;font-size:1.5rem}#mind select{padding:.55em;border:1px solid #60897f;background:#f6faf8;max-width:100%;font:inherit}
 #mind .rel{display:flex;flex-wrap:wrap;align-items:center;gap:1em;padding:1em 0}
 #mind .rel b{border:1px solid #9abfb2;border-radius:9px;background:#eff8f3;padding:.7em 1em}
 #mind .rel b:last-child{border-style:dashed;background:#fff7e6;border-color:#a27829}
 #mind summary{cursor:pointer;padding:.4em 0;font-weight:600;color:#185d51}
 #mind details div{max-height:190px;overflow:auto;font-variant-numeric:tabular-nums}
 #mind details p{margin:.25em 0;font-size:14px}#mind small{color:#50655f}
 </style><div id="mind"><h2>Modèle du monde attendu</h2>
 <label>Relation à explorer &nbsp; <select id="branch">${Object.entries(branches)
   .map(([id, [title]]) => '<option value="' + id + '">' + title + '</option>')
   .join('')}</select></label>
 ${Object.entries(branches)
   .map(([id, [, seen, left, right, test, alternative]], i) => {
     const z = world.types['active/' + id] ?? { games: 0, echoes: 0 };
     return `<div data-schema="${id}" ${i ? 'hidden' : ''}><p>${seen}</p><div class="rel"><b>${left}</b> → hypothèse → <b>${right}</b></div>
 ${id === 'translation' ? controls : ''}
 <strong>${test}</strong> ${alternative}
 <p>${z.echoes} relations proposées dans ${z.games} jeux, répétitions incluses. ${z.support + z.against + z.unknown > 0 ? z.support + ' appuis, ' + z.against + ' objections, ' + z.unknown + ' indéterminés.' : 'Pas de verdict direct sur cette relation.'}</p>
 ${Object.entries(labels)
   .map(([verdict, label]) => {
     const items = world.examples[id + '/' + verdict] ?? [];
     if (!items.length) return '';
     return (
       '<details><summary>' +
       label +
       ' · exemples dans ' +
       items.length +
       ' jeu(x)</summary><div>' +
       items
         .map(
           (x) =>
             '<p><b>' +
             esc(x.code) +
             ' L' +
             x.level +
             '</b> · ' +
             esc(x.ticket) +
             ' · ' +
             esc(x.command) +
             (x.count
               ? ' · ' + x.count + ' paires orientées'
               : ' · ' + esc(x.source) + ' → ' + (x.size > 1 ? 'groupe de ' + x.size : esc(x.target))) +
             (x.control ? ' · témoin ' + esc(x.control) : '') +
             (x.gap ? ' · écart au motif ' + x.gap.join(' → ') : '') +
             '</p>',
         )
         .join('') +
       '</div></details>'
     );
   })
   .join('')}</div>`;
   })
   .join('')}
 <small>Premier exemple par jeu et verdict. Les identifiants e désignent des composantes de l’image courante. Un changement observé ne suffit pas à établir sa cause.</small></div>`;
}
