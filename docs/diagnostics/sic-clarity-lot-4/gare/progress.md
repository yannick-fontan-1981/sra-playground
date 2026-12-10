# GARE — reprise lot 4

Branche `codex/sic-clarity-lot-4`, base main PR318
`966661d1a2537918c5bb9be20f980efafdabd2ef`.

## Dernier SHA et résultat vérifiés

**ed3accf70678e8e32a7cafe601a9e7b56dbef820**, run **48471529024**,
job **148896677629**, artefact **16366890415**.
Typecheck, **17tests GARE** et **rejeu L1, 6/6niveaux, 56actions** réussis.
Commandes, traces, six préfixes, budgets et effets physiques inchangés.
ZIP SHA256 : `d7b2047a8c75d578dda3ca7dc5a9c402e21c4e4bde987a13fc0a0a6a1318468c`.

La revue finale est `review-ed3accf7.json/.md`. La preuve d'identité
`identity-822-to-ed3.json` constate56commandes et56boards publics avant/après
identiques, ainsi que tous les Check, Observed et textes hérités.
Les cinq Why modifiés A39/A44/A46/A48/A52 ont été relus dans l'ordre,
en reprenant la revue chronologique des56actions de822 seulement pour les
champs et images dont l'identité est prouvée. Pas d'inspection prétendue du UI.

## Défauts spécifiques corrigés et vérifiés

- A22→23 : déchargement de T, transporteur vidé, puis retour vide à droite.
- A25→27 : réception intermédiaire distincte du logement final et bon délai.
- A35 : égalité de progrès sur les logements avant le classement5/4transferts.
- A51 : cascade vers C et enlèvement de L découvrant T ; Why/Check conservent
  tous les effets. Les lettres désignent les formes vues, sans lexique inventé.
- A39/A44/A46 : première réception sur le train positionné maintenant,
  après2/3/3gestes ; terminal distinct après4/6/4gestes.
- A48/A52 : logement assorti que le déplacement actuel aligne, réception
  après2gestes, sans duplication du terminal.

Avant A39, il ne restait qu'un nombre de gestes et un saut vers la cible finale.
Après : `The current shift aligns the receiving position at pixel (35, 34)
with the projected transfer at pixel (35, 29).` La réception est annoncée
après2gestes, le logement final après4. Les retours réels A41/A47/A49/A50/A54
confirment les cinq réceptions annoncées ; voir `first-reception-verification.json`.

Les faits sont retenus avant exécution depuis les projections successives
de la route utilisée. Une réception transitoire ou après un nouveau mouvement
du même train ne justifie pas sa position actuelle. Les négatifs A32/A40 le testent.
La référence de confirmation vient seulement du vrai `record()` concordant
conservé dans `continuationEvidence`, jamais d'un repli sur l'observation courante.

## Note du périmètre et limites

**3,6/5 sur les56actions source ed3** ; historique822 :3,5 ;6148 :2,8 ;
F :0,9 surA1/A56. Aucune note d'un candidat futur. Le détecteur36/40=4,5
reste un axe de présence séparé de la qualité.

Les35Why plus clairs dans leur chaîne ne sont pas une admission globale.
Le lexique/repérage commun (`train/rail cell/arm`), les cascades denses,
les16Why/Check absents de `sic_framed_reception`, et les56Observed qui perdent
les faits physiques restent orange. Les problèmes spécifiques de première
réception identifiés sur822 sont résolus. Aucun nouveau défaut spécifique
matériel n'a été relevé dans le delta final.

## Prochaine action exacte

Terminer/sauvegarder la série03 FOGW/GABA/HANO, puis rapprocher les cas communs
des cinq lots. Pour GARE, ouvrir **L4A21–27, L5A39–50, L6A51–56** dans
Playground ; compléter avec **L3A17–18 et L5A35–36** pour les classements.
Les A sont les séquences globales. Comparer Why, Check et Observed séparément
au texte hérité, à leurs preuves et au plateau avant toute admission blanche.

Pas de nouveau rejeu avant changement de source. L'intégration main,
la campagne complète et la publication restent réservées au rapprochement commun.
