# U778a · De la charge disponible à une expérience choisie

Suite de [U777](U777-resultats.md) et de la [fiche SS07](distillation/SS07.md). Développement F6, périmètre A+B déjà ouvert. La démonstration préalable en lecture seule porte sur les prévisions locales. Cette série change les décisions du seul modèle expérimental K. H, le relais antérieur et U447z restent intacts.

## Construction qui doit produire le geste

L’observation publique expose la géométrie, l’état, les marques et les hypothèses de contact. Le même agenda formule l’alignement des participants sur les marques et propose d’éprouver une condition sans destinataire observable. Il garde les conditions déjà rencontrées à part. Le nombre de cases à transformer sur une marche dégagée estime ce qu’il faudrait pour rejoindre les marques. Il ignore la faisabilité du transport, les barrières mobiles et les raccourcis. Plusieurs destinataires donnent une borne par maximum. Quand elle dépasse tout le stock physique, une autre modalité est nécessaire pour ce modèle de marche. Un contact encore inexpliqué et moins coûteux peut devenir l’objectif d’une expérience.

Depuis un franchissement supposé utile, le calcul remonte aux postures qui changeraient la position d’une ressource. Il cherche un ensemble minimal de capacités couvrant les contacts, puis une affectation provisoire à des acteurs différents. Le trajet physique doit rester compatible de bout en bout avec au moins une réalisation conjointe des lois. Plusieurs effets d’un même mouvement peuvent subsister. Les prédictions du projet sont ensuite recalculées à partir des domaines locaux complets. Un crédit sans image clôt l’épisode sans confirmer la loi. Les consultations historiques de plans, de premiers choix, de noms de jeux ou de niveaux restent interdites.

L’objectif, les rivalités et le calcul des postures sont programmés. Les réalisations, le besoin, les rôles, les gestes et les révisions sont construits en cours de partie. Le choix d’essayer une condition plutôt que poursuivre le but direct est encore une règle de priorité. Un support réactivé n’infléchit ici que l’ordre des premiers passages candidats en cas de pénurie locale. Un seul passage, ou deux passages équivalents, ne permettent donc pas d’attribuer une victoire à cette préférence.

## Épreuve appariée

Les premières mises au point sur les ouvertures divulguées ont trouvé sur SS07 deux crédits, un sans l’affectation et zéro en visant directement la fin. Les essais qui suivent visent la reproduction et l’attribution sur les quarante départs. Ils ne constituent aucune épreuve indépendante. Le spécialiste de H reste disponible séparément. Aucune mémoire d’un jeu natif n’entre dans un autre.

| Conditions | Interprétation |
|---|---|
| `model`, `prior`, `paid` | Modèle autonome, retrait complet avec contrôle de concordance U776d, dépense sans droit de choisir |
| `direct`, `permuted`, `first` | Calcul à hypothèses égales, permutation des apports, premier projet valide |
| `target`, `unbound`, `both` | Viser directement les marques, retirer la liaison aux porteurs en conservant son calcul, retirer les deux |
| `single`, `unassisted` | Restreindre chaque fonction à une seule loi provisoire, ou retirer l’aide spatiale et l’affectation |
| `pooled`, `depleted` | Compter tout le stock pour la pénurie, retirer seulement la préférence de renouvellement |
| `axial`, `nominal`, `restart` | Retirer les échanges à distance, retirer la comparaison à l’issue précise, reprendre la recherche à chaque geste |

Interaction par départ en niveaux de `model` moins `target` moins `unbound` plus `both`. Rapporter les exceptions au calcul direct et au premier projet, y compris à score constant. Rejeu de chaque parcours depuis la première image publique avec le graphe complet après la première exécution sur le graphe privé des autorités historiques. Comparer gestes, preuves et retours. La limite de 32 branches s’applique aux consultations de la décision. Les développements et transitions de simulation sont débités séparément sur le niveau, au maximum 60 000 et 300 000, avec huit recherches et douze essais discriminants. CPU et mémoire des processus incluent les contrôles. Les durées par geste sont mesurées hors archivage.

```sh
node --test tests/unified/common-surface-program.test.mjs
node scripts/unified/surface-projects.mjs ../u-lab/U778-matrix model,prior,paid,direct,permuted,first,target,unbound,both,single,pooled,depleted,unassisted,axial,nominal,restart 4
```
