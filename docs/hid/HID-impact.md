# Impact de la modélisation issue de CAVA sur les 137 jeux

**La mémoire entre niveaux fait passer CAVA de 2/6 à 6/6. Aucun des 136 autres jeux ne change de parcours.** La campagne reproduit les 137 comparaisons de [HID-07](HID-07.md) avec une intervention plus ciblée. La seule différence entre les trois variantes est la disponibilité de la politique de déplacement et de sa mémoire au sein du même pilote GSA.

| Depuis le niveau 1 | HID désactivé | HID sans mémoire entre niveaux | HID complet |
|---|---:|---:|---:|
| Jeux résolus sur 137 | 15 | 15 | 16 |
| Niveaux franchis sur 923 | 147 | 147 | 151 |
| Niveaux abordés | 269 | 269 | 272 |
| Actions exécutées | 8 722 | 8 722 | 8 764 |
| Actions décidées par la politique HID | 0 | 19 | 83 |
| Niveaux franchis hors CAVA | 145 | 145 | 145 |
| Durée cumulée de jeu, en secondes | 752,673 | 699,235 | 704,921 |

Les 72 lots ont réussi en 4 min 15 s, avec un pic de 20 lots simultanés. Les durées cumulées incluent la décision et les retours du jeu, hors chargement et analyse différée. Les machines partagées et la mesure unique par variante ne permettent pas de conclure à une accélération.

Dans le témoin `off`, le banc court-circuite uniquement la proposition de `LandingPolicy`. Dans `fresh`, il conserve le raisonnement à l'intérieur du niveau et efface uniquement les acquis HID lors du passage au niveau suivant. Dans `full`, il transmet sans modification la proposition de la politique. Aucun réglage du code de production n'a été modifié pour cette expérience.

Avec `fresh`, les 19 premières décisions de CAVA passent par la nouvelle politique, mais les gestes et les états restent identiques au témoin sur l'ensemble des 137 jeux. Avec `full`, il y a un gain, aucune perte et 136 trajectoires inchangées. Les 42 gestes supplémentaires proviennent du passage de 41 à 83 gestes sur CAVA. Les six crédits de CAVA ont été correctement prévus au geste qui les déclenche, sans fausse annonce.

## Où se perd le transfert entre jeux ?

Hors CAVA, les 8 681 gestes et les empreintes des retours sont identiques dans les trois variantes. Le pilote n'a abordé que 266 des 917 niveaux disponibles sur ces jeux. Les 651 niveaux non atteints ne sont pas évalués.

| Première occasion d'agir sur chaque niveau atteint hors CAVA | Niveaux |
|---|---:|
| Clic indisponible pendant tout le parcours observé | 52 |
| Aucun déplacement commun décelé entre un mobile possible et plusieurs destinations visuelles | 206 |
| Déplacement possible mais projection de la grille, du mobile et de la cible non validée | 8 |
| Plan exécuté par HID | 0 |

Sur 107 des 136 jeux, le clic est disponible à un moment du parcours. Les huit niveaux qui franchissent le premier filtre géométrique sont **DIM5 L2, DIM6 L2 et L3, RSWP L1, SS16 L1, SS21 L1, SS24 L1 et SS25 L1**. Ce sont des cas à étudier, sans présumer que le même mécanisme s'y applique.

La politique lit la scène à la première décision où le clic est disponible. Après un échec de lecture, elle s'abstient jusqu'au prochain niveau. Une contre-épreuve après la partie réexamine les 2 895 autres grilles cliquables distinctes, dédoublonnées par niveau, sans mémoire antérieure ni action supplémentaire. Le lecteur détecte un déplacement possible sur 117 grilles dans 16 jeux. Il ne valide aucune scène complète. Répéter à l'identique la lecture au fil des gestes n'aurait donc pas suffi sur ces trajectoires.

**Priorité expérimentale proposée.** Sur les huit niveaux identifiés, évaluer séparément la reconnaissance d'un mobile et la prévision de son déplacement avant d'exiger une cible et un trajet complet. Mesurer les prédictions sur la commande réellement exécutée et garder les hypothèses concurrentes quand les observations ne les départagent pas.

## Pourquoi le niveau 3 change sur CAVA

Les trois variantes débutent par 7 puis 12 actions. Le témoin et la variante qui oublie les acquis HID à chaque niveau épuisent ensuite les 22 gestes autorisés au niveau 3. Le pilote complet franchit ce niveau en 17 gestes, puis termine les suivants en 12, 15 et 20 gestes.

Après la partie, une relecture des 19 premiers gestes avec contrôle des empreintes a permis d'examiner la perception juste avant le geste 20. Les deux cases allumées en (35, 22) et (42, 29) sont compatibles avec quatre positions du mobile. Les déplacements sont comparés en valeur absolue, en autorisant la permutation des axes.

| Position candidate | Écarts entre centres, en pixels |
|---|---|
| (56, 8) | 14 et 21 |
| (49, 15) | 7 et 14 |
| (21, 43) | 14 et 21 |
| (7, 57) | 28 et 35 |

Le déplacement de 7 et 14 pixels appris au niveau 1 désigne un seul candidat. La présence de cet acquis autorise aussi le lecteur à départager quatre cibles possibles en cherchant un cadre imbriqué. Il retient (28, 57). La signature objet/emplacement apprise au niveau 2 permet alors de reconnaître un exemplaire isolé en (56, 8). Le pilote complet prévoit 17 gestes et commence par (35, 22).

### Quatre contrôles locaux complémentaires

Ces essais repartent du niveau 1 sur la révision `afe76cbe`. Ils ne sont pas comptés dans les 411 parties de la campagne. Chaque retrait vise uniquement le contenu transmis par HID au changement de niveau. Le raisonnement et la simulation à l'intérieur du niveau restent disponibles.

| Mémoire HID modifiée | Résultat | Effet observé |
|---|---:|---|
| Sans déplacement (`noMotion`) | 2/6 | Au niveau 3, pas de projection univoque. |
| Sans association objet/emplacement (`noPair`) | 2/6 | Un trajet de 3 gestes commence par (42, 29). Deux gestes plus tard, le modèle est abandonné. |
| Déplacement seul (`motionOnly`) | 2/6 | Même parcours que sans association. |
| Sans mémoire des effets des motifs (`noEffects`) | 6/6 | Les 83 actions et les états observés coïncident avec la variante complète. |

L'effet concerne la combinaison de deux acquis dans ce pilote et cette partie. Le retrait du déplacement coupe aussi l'usage du critère visuel de la cible imbriquée. Le retrait de la mémoire des effets laisse intacte la possibilité de raisonner sur les portes, les passages et les cases fragiles du niveau actuel. Il ne teste donc pas la suppression de ces mécanismes.

## Reproduction

- [Exécution GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51382245211) sur `66f26418`, dans `feat/gsa-world-models`. Les ajouts AN625 à AN631, intégrés pendant la mesure, sont extérieurs aux dépendances de ce pilote.
- Le [banc](../../scripts/hid/transfer-run.mjs) emploie un processus de décision anonyme par partie. Le moteur natif exécute ses commandes. Les références antérieures servent au partage de la charge et au contrôle des résultats après coup. Aucune intervention humaine, d'oracle, de Codex ou du solveur SIC pendant les décisions.
- Le [vérificateur](../../scripts/hid/impact-report.mjs) contrôle l'intégrité des reçus, la couverture, la révision, la graine, la grille d'ouverture, les groupes d'exclusion, les dépendances du pilote, les budgets, les commandes et les crédits. [Résultats détaillés](HID-impact.json) et [reçus archivés](HID-impact-receipts.tar.gz).
- Pour reconstruire les résultats à la racine du dépôt avec Node 24, dans un nouveau dossier de données, exécuter les commandes suivantes.

```sh
mkdir hid-impact-data
tar -xzf docs/hid/HID-impact-receipts.tar.gz -C hid-impact-data
node scripts/hid/impact-report.mjs hid-impact-data impact.json
```

Les durées varient selon les machines. Une seule graine par jeu a été utilisée. Le catalogue est connu et CAVA a servi à la conception. La campagne mesure l'effet comportemental de la politique ajoutée et de sa mémoire. Elle ne sépare pas l'origine humaine ou automatique des idées, ni toutes les contributions internes de chaque règle.
