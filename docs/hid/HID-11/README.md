# HID-11 · Construire une intention et comparer les stratégies

Le pilote GSA franchit **185 niveaux sur 923**, contre 177 avec HID-10. Il débloque trois des 84 jeux restés à zéro. **19 jeux sur 137** sont terminés dans les deux versions. Aucun jeu ne perd de niveau. Sur les 134 autres jeux, chaque action et chaque empreinte du retour natif restent identiques.

| Jeu | HID-10 | HID-11 | Gestes des niveaux franchis | Premier échec |
| --- | ---: | ---: | --- | --- |
| G50T | 0/7 | 5/7 | 17, 31, 64, 31, 52 | N6, 59 gestes |
| KEYD | 0/6 | 2/6 | 35, 6 | N3, 36 gestes |
| SWCH | 0/6 | 1/6 | 11 | N2, 25 gestes |

Le cumul passe de 8 951 à 9 214 gestes parce que le pilote accède à des niveaux supplémentaires. Les budgets par niveau restent identiques. CAVA conserve ses six niveaux en 83 gestes. Les 923 niveaux constituent le catalogue, pas le nombre de niveaux joués. Un échec interrompt le parcours du jeu.

## Comment le pilote choisit

1. À partir de la grille et des commandes disponibles, il cherche un mobile, des destinations et des relations possibles entre des éléments alignés ou reliés visuellement. En cas de scène non reconnue ou ambiguë, il laisse agir les mécanismes précédents.
2. Pour les scènes reconnues, il simule les déplacements sur des états associant position et conditions déjà satisfaites. Il compare la route directe, la préparation des passages nécessaires et l’activation de tous les éléments candidats. Des dépendances inexpliquées pénalisent un trajet court. La recherche est bornée par le budget restant et la taille de l’espace exploré.
3. Pour une cible appariée à un mobile par HID-10, il explore aussi plusieurs approches. À distance égale, il privilégie les chemins avec peu de virages. Un geste refusé peut écarter une approche, tout en conservant la cible.
4. Il engage un seul geste, compare l’observation à sa prévision puis recalcule. Une position conforme ou une image modifiée ne démontre pas à elle seule la cause supposée. Seul le crédit du moteur valide le niveau.

Sur 287 gestes relevant des nouveaux mécanismes, 268 retours sont compatibles avec l’effet local attendu, 11 le contredisent et 8 franchissent un niveau. **Six des huit séquences gagnantes** correspondent intégralement au plan proposé avant le premier geste du niveau. C’est une concordance rétrospective sur les commandes et la fin du niveau. Elle ne prouve pas que toutes les images futures avaient été anticipées.

### Trois décisions vérifiables

- **G50T** · Au N1, le trajet de 12 gestes traverse une dépendance non résolue. La préparation en 17 gestes réussit. Les plans initiaux des N2 à N4 sont également exacts. Au N5, le trajet de 50 gestes échoue localement au geste 41. Le mobile atteint l’entrée sans le transfert attendu. Le pilote ressort et revient, puis termine en 52 gestes. Un délai est compatible avec ce retour. Sa durée exacte reste inconnue. Au N6, seule une option directe entre dans la sélection initiale et le pilote échoue.
- **KEYD** · Au N1, le pilote compare 12, 17 et 35 gestes. Il choisit le troisième trajet avec trois interactions. Au N2, deux destinations concurrentes sont accessibles en six gestes. La couleur du dernier élément activé au N1 départage les candidats. Retirer ce rappel change la cible et fait perdre le niveau. Au N3, la prévision de 27 gestes est contredite au geste 14. Le pilote ne modélise pas le compte à rebours.
- **SWCH** · Le plan de huit gestes est contredit au septième. La nouvelle approche aboutit en onze gestes. Au N2, les exclusions locales ne suffisent plus. Le pilote accumule sept désaccords sans trouver d’itinéraire gagnant.

## Transferts et contrôles

| Condition sur les 137 jeux | Niveaux | Écart interprétable |
| --- | ---: | --- |
| HID-10 reproduit | 177 | Les 137 empreintes de parcours correspondent au bilan antérieur |
| HID-11 complet | 185 | +8 sur 3 jeux, aucune perte |
| Trajet direct imposé aux nouveaux plans, sans les nouveaux détours | 177 | Les 8 gains disparaissent ensemble |
| Sans rappel de la dernière activation entre niveaux | 184 | Seul KEYD N2 est perdu |
| Collection exclue des modèles HID-08 et HID-09, sans HID-11 | 176 | Référence pour la ligne suivante |
| Même exclusion, avec HID-11 | 184 | +8 sur les mêmes jeux, aucune perte |

L’exclusion modifie les parcours de SELE et POLA, avec un niveau de moins sur SELE dans les deux conditions. Elle conserve les trois parcours bénéficiaires au geste près. Le contrôle direct modifie plusieurs mécanismes à la fois. Il ne détermine pas la contribution de chacun séparément.

La comparaison des trajets réunissant des préconditions sert à la fois sur G50T (officiel) et KEYD (personnalisé). La reconnaissance visuelle en amont reste différente. Le détour bénéficie uniquement à SWCH. **Les 81 autres jeux bloqués n’emploient aucun des trois nouveaux mécanismes.** Le transfert à un jeu inédit reste à démontrer.

| Transformation des observations et des commandes | G50T | KEYD | SWCH | Niveaux conservés |
| --- | ---: | ---: | ---: | ---: |
| Aucune | 5 | 2 | 1 | 8 |
| Permutation de palette | 5 | 2 | 1 | 8 |
| Miroir horizontal | 4 | 2 | 1 | 7 |
| Échange des axes | 5 | 0 | 0 | 5 |

Ces neuf contrôles locaux supplémentaires repartent du début avec la même graine et les mêmes budgets. La permutation des 16 couleurs conserve les 367 commandes. En miroir, G50T diverge au deuxième geste du N5 et n’engage plus de stratégie HID-11 à ce niveau. Après échange des axes, SWCH et KEYD proposent toujours des plans de huit et 35 gestes. Une fois les commandes remises dans le sens initial, elles divergent respectivement aux gestes 1 et 18. Il faut vérifier comment le choix entre chemins équivalents et la gestion des obstacles dépendent de l’orientation.

## Périmètre et preuves

[Campagne GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51426327143) sur [66b8f6b8](https://github.com/yannick-fontan-1981/sra-playground/commit/66b8f6b8fd4ba129f01e30248fbf7f8d8df248e5). Les 24 lots des 84 jeux bloqués se terminent avant les 144 lots du catalogue. Les 84 parcours sont reproduits à l’identique dans la version complète. Les 906 reçus couvrent les 84 premiers essais et six passages sur 137 jeux. Durée de la campagne de 9 min 42 s, avec un maximum de 20 tâches simultanées.

- Le panel historique HID-10 est figé pour la comparaison. HDDM, ajouté depuis, est hors panel. Une graine par jeu. Départ au niveau 1. Le pilote complet atteint effectivement 303 niveaux différents.
- Un processus neuf par jeu reçoit les observations et actions publiques, sans identifiant de jeu. Aucune décision de Codex, d’un oracle ou du pilote SIC pendant les essais. Le contrôle d’autorité est nul sur les 906 reçus. Les modèles GSA déjà distillés sont conservés, sauf les exclusions explicites.
- **Limite de la généralisation** · La conception a utilisé des observations publiques de jeux bloqués et des essais ciblés de gestes avant de figer le code. Le pilote utilise des hypothèses géométriques et des règles écrites pour ces familles de scènes. Il construit ses plans en ligne sans table de solutions par jeu. Cette évaluation sur des jeux déjà examinés ne mesure pas une découverte de règles sur un panel vierge.
- [Résultats et plans par jeu](results.json), [reçus de la campagne](runs.tar.gz), [contrôles visuels](views.json), [reçus des neuf contrôles](views.tar.gz), [code de planification](../../../src/gsa/strategy.mjs). Les fichiers de grilles compressés proviennent d’un rejeu après la campagne.

### Reproduire le bilan

Depuis la racine du dépôt, avec Node 24. Les commandes suivantes relisent les archives et génèrent un rapport HTML autonome et un CSV.

```sh
mkdir audit-runs audit-views
tar -xzf docs/hid/HID-11/runs.tar.gz -C audit-runs
tar -xzf docs/hid/HID-11/views.tar.gz -C audit-views
node scripts/hid/strategy-report.mjs audit-runs audit-runs/results.json
node scripts/hid/strategy-robustness.mjs audit-runs audit-views audit-views/views.json
node scripts/hid/strategy-view.mjs outputs
```

Comparer les deux JSON régénérés aux fichiers versionnés. Pour vérifier aussi chaque image dans le moteur natif, utiliser les ressources Python et les dépendances du pilote de la campagne avec les outils de rejeu de ce bilan.

```sh
node scripts/prepare-python.mjs
node scripts/hid/strategy-replay.mjs audit-runs audit-grids full
node scripts/hid/strategy-replay.mjs audit-views audit-grids views
```
