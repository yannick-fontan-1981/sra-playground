# RS-04F · Quelle expérience choisir pour départager les hypothèses ?

13 décembre 2026 · [Protocole et gel](PROTOCOLE.md) · [Parcours continus](parcours.json) · [Questions et réponses](questions.json) · [Cartes de transfert](transferts.json) · [Lois cachées](contre-épreuves.json) · [Chantier commun](../../RS-04.md)

**SS11 donne les huit crédits en 329 gestes depuis L1, sans reprise.** L8 en demande 71 dont 47 en continuation. Le jeu rend `WIN` et l’image `16b05ab2947c123c`. Les 258 premiers gestes, les sélections, les images et les acquittements restent identiques au parcours RS-04E. Le résultat concerne le pilote expérimental `9f7a8627a`.

## Comment le pilote a choisi

L’entrée de L8 montre deux acteurs sur des îlots séparés, des charges, de l’eau et deux buts sur un troisième îlot. Le témoin d’échange du L1 renseigne sur la charge. Il ne fixe pas à lui seul les conditions de portée dans cette nouvelle scène.

Inner Voice instancie six hypothèses en croisant trois portées (contact, sol continu, ligne de visée par-dessus l’eau) et deux ensembles de cibles (charges seules, charges et autre acteur). Ces dimensions sont programmées. Le pilote génère les combinaisons, explore les approches communes et compare les conséquences attendues pour chaque expérience accessible. C13 de la BCA relie les couples de modèles qui prédisent des effets opposés. Le score divise le nombre de ces couples par le nombre de gestes requis, sélection de l’acteur comprise.

| Moment du L8 | Test ou observation | Conséquence |
|---|---|---|
| Entrée | Une charge à distance sépare 8 paires en 3 gestes. L’autre acteur en sépare 5 en 4 gestes. | La première expérience vise la charge. |
| Geste 3 | Les deux positions s’inversent sur sol continu. | Les 2 hypothèses de contact sont écartées. |
| Après ce retour | Répéter un échange local de charge ne sépare plus aucune paire. | Le pilote choisit une traversée à distance vers l’autre acteur, 3 paires en 7 gestes. |
| Geste 10 | Les acteurs ont échangé leurs positions par-dessus l’eau. | Une règle reste compatible. Le plan de traversée est calculé sur ce nouvel état. |
| Geste 19 | Un premier appui apparaît. | Une ligne de visée devient accessible. |
| Geste 57 | Un deuxième appui apparaît au bord de l’îlot des buts. | Les deux acteurs peuvent être réunis. |
| Geste 71 | Les deux buts sont occupés. | Huitième crédit et état terminal. |

Le premier et le second tests sont exécutés dans le jeu. La seconde décision cite le retour du premier test. La suite cite le retour du second. La fonction commune `review` réévalue les modèles sur ces observations. Une confirmation signifie seulement que le modèle reste compatible avec les tests effectués. La portée commune aux deux types de cible est une hypothèse de modélisation. Les alternatives non prévues restent possibles.

La recherche géométrique est une autre contribution. Elle construit des pistes en combinant un appui qui ouvre une ligne de visée, un moyen de revenir et un pont vers les buts. Elle peut essayer jusqu’à douze pistes. Les étapes sont programmées pour cette famille de problèmes. Chaque trajectoire est recherchée sur le modèle des mouvements. À chaque nouvel échange, le pilote attend un reçu, puis reprojette les intentions restantes et vérifie qu’elles aboutissent encore. La garde de SIC peut interrompre la trajectoire.

## Comparatif depuis L1

| Politique | Gestes L8 | Cumul | États extraits par le planificateur L8 | Crédit |
|---|---:|---:|---:|---|
| RS-04E | 240 | 498 | autre recherche | non |
| RS-04F complet | 71 | 329 | 24 152 | oui |
| Modèle permissif adopté sans test | 65 | 323 | 34 025 | oui |
| Autre acteur testé en priorité | 69 | 327 | 35 554 | oui |
| Sans préparation d’un retour indépendant | 78 | 336 | 173 833 | oui |

**Les expériences coûtent ici six gestes de plus que l’adoption immédiate de la bonne règle.** Elles réduisent de 29 % les états extraits lors de la recherche de trajet. Ce compteur exclut la génération des expériences, les projections de contrôle, la persistance et le temps du moteur. Il ne mesure donc pas une accélération globale. La préparation d’un retour permet de gagner sept gestes par rapport à son retrait.

Le crédit de L8 est acquis avec le nouveau planificateur, y compris quand l’hypothèse correcte est postulée au départ. Le gain propre d’Inner Voice concerne l’acquisition de preuves et la sélection de tests. On ne peut pas lui attribuer seul le nouveau crédit. Sur cette loi particulière, tester l’acteur en premier suffit même à sélectionner directement une des six hypothèses.

## Transfert après gel

Les cartes repartent de la mémoire acquise à l’entrée de L8. L1–L7 ne sont pas rejoués pour chaque carte. Après le gel, neuf variantes déplacent les acteurs et modifient le repère, les commandes et les noms des couleurs. Six autres cartes sont construites séparément, avec six charges, des dimensions d’îlots différentes et un îlot rectangulaire à la place de celui en L. Elles conservent la mécanique des échanges.

| Politique | Variantes | Nouvelles cartes | Gestes sur les 15 | États extraits |
|---|---:|---:|---:|---:|
| Choix informatif | 9/9 | 6/6 | 1 042 | 366 450 |
| Adoption immédiate | 9/9 | 6/6 | 970 | 441 004 |
| Priorité à l’acteur | 9/9 | 6/6 | 1 050 | 454 072 |

Le choix informatif dépense en moyenne 4,8 gestes de plus que l’adoption immédiate et réduit de 16,9 % les états extraits. Le pilote choisit parfois l’acteur en premier quand son coût change. Un test de contradiction empêche volontairement le mouvement au geste 3. La garde constate l’écart et interrompt le plan.

### Test indépendant des lois cachées

Le second banc utilise six lois de réponse codées séparément du sélecteur, dans quatre orientations. Chaque question est posée sur une grille rétablie. Les réponses peuvent être négatives. Ce test porte sur la discrimination entre lois connues de la famille. Il ne compte pour aucun crédit de jeu.

| Stratégie | Lois identifiées | Questions | Coût cumulé des approches et des tests simulés |
|---|---:|---:|---:|
| Choix informatif | 24/24 | 68 | 192 |
| Priorité à l’acteur | 24/24 | 72 | 284 |

Le coût simulé baisse de 32,4 %. Les deux méthodes identifient la bonne règle à chaque fois. Les tests avec un reçu absent ou identique à la source ne valident aucune hypothèse. En jeu, un retour inattendu peut arrêter le plan. La poursuite autonome après toutes les contradictions reste à développer.

## Limites et prochain objectif

Ce pilote expérimental reste dans le dossier de diagnostic. Le moteur publié, le site et les 109 jeux n’ont pas été modifiés. Le contrôle de continuité historique réutilise 25 archives et le préfixe SS10. Le contrôle dédié de SS11 vérifie aussi les huit niveaux, rejoue les quatre succès depuis L1, compare les images, les appuis et les positions échangées. Les commentaires du lecteur sont éditoriaux et ne comptent pas comme phrases dynamiques du Resolution Summary.

La prochaine expérience devrait retirer la supposition de portée commune, ajouter des lois hors catalogue et donner un coût à l’erreur. L’objectif serait de savoir quand tester, quand agir avec un modèle encore incertain et quand produire une nouvelle hypothèse après réfutation. Une autre famille de jeux est nécessaire pour évaluer ce transfert.

## Reproduction depuis la racine avec Node 24

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique/rs04/hypotheses"
$r = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
node "$d/banc.mjs" témoin "$r/f-base.jsonl"
foreach ($mode in "complet","sans-sonde","pair-prioritaire","sans-retour") {
  node "$d/banc.mjs" $mode "$r/f-$mode.jsonl"
}
node "$d/mesurer.mjs" $r.FullName "$r/prefixeF.jsonl"
node "$d/variantes.mjs" "$r/f-base.jsonl.8.json"
node "$d/contre-épreuves.mjs"
node "$d/lecteur.mjs" $r.FullName "$r/SS11-RS04F.html"
```
