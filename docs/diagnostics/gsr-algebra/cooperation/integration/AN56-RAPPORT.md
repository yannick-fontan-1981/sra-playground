# AN9 à AN56 · Bilan de qualification GSA

**123 niveaux gagnés sur 923, soit 13,3 %.** Le moteur autonome gagne 18 niveaux supplémentaires par rapport à AN8, sans perdre de victoire. Les 18 étaient déjà gagnés par le mixte historique I16b. SS14 L1 reste la seule victoire autonome hors des 773 gains du mixte. Il reste 800 niveaux, dont 651 que le mixte gagnait.

[Registre des 48 lots](AN56-LOTS.md) · [Étapes et réserves](AN-NUIT.md) · [Jeux](AN56-games.csv) · [Niveaux](AN56-levels.csv) · [Écarts](AN56-ecarts.csv) · [Capacités](AN56-capacites.csv) · [Bilan calculé](AN56-bilan.json)

## Résultats des quatre campagnes

| Version et exécution | AN8 rejoué | Témoin | Principal | Autre priorité | Durée | Lots |
|---|---:|---:|---:|---:|---:|---:|
| [AN26](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50728028523) | 105 | 107 | 110 | — | 4 min 40 s | 72 |
| [AN40](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50729131630) | 105 | 111 | 111 | — | 4 min 20 s | 72 |
| [AN51](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50729958391) | 105 | 123 | 123 | — | 4 min 28 s | 72 |
| [AN56](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50730496819) | 105 | 119 | 123 | 123 | 5 min 32 s | 96 |

Les témoins répondent à des questions différentes. AN26 retire la projection et l'accès au modèle rival. AN40 et AN51 peuvent produire ce rival localement et conservent le transfert historique d'AN8. AN56 retire aussi le transfert historique. L'exploration GSA préexistante, les connaissances de conception et les primitives partagées restent présentes. Les jeux ont servi à la mise au point. Il ne s'agit pas d'une généralisation démontrée sur un catalogue tenu secret.

[Version qualifiée](https://github.com/yannick-fontan-1981/sra-playground/commit/f62bebe9c931fb30ff82a462c62ad128645c3d82) sur feat/gsa-world-models. Les quatre campagnes totalisent 1 781 parcours depuis le premier niveau, 312 lots, un pic de 20 lots simultanés, 19 minutes de durées murales additionnées et 4 h 43 min 06 s cumulées sur les lots de rejeu. Le temps de développement et de contrôle local est exclu. Les graines et budgets d'origine sont conservés et chaque jeu est séquentiel. Zéro autorisation d'action SIC. Les fonctions de perception, de transition et d'analyse réutilisées restent communes. Aucun joueur publié n'a été remplacé.

## Les dix-huit niveaux supplémentaires

| Jeu | AN8 | AN56 | Apport observé |
|---|---:|---:|---|
| DIM2 | 1 | 2 | Composition des appuis et recherche d'affectation |
| DIM5 | 0 | 1 | Traction rivale confirmée au premier geste de L1 |
| DIM6 | 0 | 3 | Recherche sur contacts puis traction et coordination |
| M0R0 | 1 | 2 | Évitement des zones incertaines et suivi des pièces en contact |
| COMB | 0 | 6 | Couverture des configurations d'un produit de cycles |
| LOGI | 0 | 6 | Interventions sur des commandes, bascules et réseaux de portes |

Ces gains comparent des versions complètes. Les retraits ne séparent pas l'effet de chaque fonction. Sur les 137 jeux, 40 ont au moins une victoire et 13 sont terminés. Sur les 247 niveaux atteints, 124 se soldent par un arrêt. Les 676 suivants restent inaccessibles en parcours chronologique.

## Ce que change l'analogie

**SKBN.** Le témoin AN56 évite désormais la première impasse du L1 par un raisonnement rétrograde. Au L3, le huitième geste différencie l'essai local et l'approche guidée par la poussée transférée. À état initial identique, la version active gagne en 26 commandes, le témoin s'arrête après 79. L'écart de quatre victoires comprend ce crédit directement comparable et trois niveaux auxquels le témoin n'accède pas. Le bras de secours termine également SKBN en privilégiant la recherche rétrograde. Aucune nécessité absolue de la projection n'est établie.

**DIM5 et DIM6.** Les deux contacts de traction projetés sont confirmés. Leur utilité pour proposer un modèle est distincte d'un gain de niveau quand le même modèle est accessible par génération locale. Les quatre commandes supplémentaires liées à ce transfert sont des approches.

**COMB et LOGI.** Les 74 épisodes de 19 groupes fournissent 38 arbitrages dans le bras principal. 23 changent l'option locale préférée. Aucun gain de niveau, avec 13 gestes supplémentaires sur AN51. L'hypothèse selon laquelle la fréquence d'une procédure chez les donneurs suffirait à prioriser une commande efficace n'est pas soutenue ici. Sur PORT, les trois projections directes restent confirmées sans victoire supplémentaire.

**Redondance.** Les 123 mêmes niveaux sont gagnés par les deux priorités. Seuls SKBN L2 à L6 et COMB L1 ont deux séquences de commandes différentes gagnantes depuis un état initial strictement identique. Les départs de COMB L2 à L6 diffèrent. Le total de 123 ne doit pas être interprété comme 123 solutions indépendantes.

## Raisonnements mobilisés

Sur 443 capacités, 21 apparaissent dans des décisions exécutées, dont 18 sur des gestes terminaux. 422 n'ont pas de sélection attestée par ces étiquettes. Les 32 fonctions instrumentées se répartissent sur sept modules des 57 de la bibliothèque. Les appels internes peuvent se répéter et ne constituent pas une preuve d'utilité. Les compteurs par opération et les codes de niveau sont dans [l'audit](AN56-audit.json).

Le calcul par omission accompagne 270 décisions de rôles. C14 apparaît 270 fois, C21 et C28 chacune 267 fois, C10 et C27 chacune 185 fois. Les 23 autres cohérences n'ont pas de déclenchement attesté par ce calcul. Aucune mise en concurrence de deux plans terminaux complets n'a été observée par ce canal. Le mécanisme de reprise a tenté trois autres interactions, deux silencieuses sur LP85 et une avec changement sur DIM3, sans gain de niveau supplémentaire.

## Reprise et suite

Depuis la racine, Node 24 et les dépendances du projet, définir la variable PowerShell suivante.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/an-verify.mjs"
node "$lab/an-replay.mjs" dossier-des-recus-an56 SKBN AN56 active observe off
node --test "$lab/an-night.test.mjs" "$lab/an.test.mjs" "$lab/a12.test.mjs" "$lab/a11.test.mjs" "$lab/i16.test.mjs" "$lab/i9.test.mjs"
```

Les 41 tests et TypeScript ont réussi. Les extractions de procédures et de mouvements relatifs sont reproductibles à l'octet. Les rejeux ciblés AN56 de SKBN dans trois variantes et de COMB dans deux variantes reproduisent les états publics et crédits des 543 commandes. Les archives de chaque phase réconcilient les quatre rapports et la référence AN8.

Le premier script crée un répertoire temporaire, redécompresse les archives et compare les résultats recalculés. Le dossier AN56 de ce répertoire sert au second contrôle ciblé. Le tableau HTML produit permet de filtrer les jeux, les deux chemins gagnants et les 443 capacités. Le contrôle de continuité a été relancé sur les 35 journaux historiques, sans nouvelle campagne mixte.

**Priorité de reprise.** Étudier les 83 arrêts exclusivement exploratoires, devant les 26 retours à l'exploration et les 15 réfutations. Relever pour chaque lecteur ses raisons d'abstention et exposer deux plans complets réellement exécutables avant d'affiner le score de contribution. Réserver des familles de validation avant de régler la préférence apprise. Le prochain essai devra battre le témoin capable de générer les mêmes modèles, à budget égal. L'invention autonome d'algorithmes et la distillation intégrale des 121 identifiants historiques restent ouvertes.
