# Lot 05 · Première expérimentation de production conditionnelle

**Lot clos. Gain causal de cinq actions sur G50T dans le périmètre testé. Substitution partielle de code validée. Aucune qualification de transfert entre deux jeux.** 11 décembre 2026.

## Versions et preuves

- Main de départ et de clôture `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`.
- Source des huit cellules et des contrôles de continuité `162f8ff85dab1dc49d22f42ab1d46203680b9d22`.
- Branche moteur `experiment/sic-ebg-production-20261211`, tête `86df9c157379b6d0bd296068b7dad4ee3caafd27`. Le dernier commit ajoute seulement la consolidation des reçus.
- [Run expérimental 48713907139](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48713907139), 20 jobs réussis.
- [Consolidation 48716157006](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48716157006), réussie sans rejeu. Artefact `16487961876`.
- [Protocole antérieur au code](PROTOCOLE.md), [mécanisme](MECANISME.md), [mesures](replays.json), [décisions ciblées](decisions-ciblees.json), [continuité](continuite.json), [manifestes de validation](validation.json).
- Programme, compilateur, tests et variations publiques dans la branche moteur. Le dossier `docs/diagnostics/sic-ebg-production-20261211/` y conserve aussi les données de compilation et les 14 variations.
- Code poussé et références distantes vérifiées. Aucune intégration à main, aucune publication du site. Aucun SS10–SS25 exécuté ou utilisé comme donnée de développement.

## 1. Résultats natifs depuis L1

Toutes les cellules utilisent un worker, les mêmes plafonds par niveau, les sept niveaux dans leur ordre natif et la même source propre. Aucun reset ni undo.

| Cellule | Niveaux | Actions | Temps mural en secondes |
| --- | --- | --- | --- |
| SIC référence | 7/7 | 301 | 174,467 |
| SIC candidat | 7/7 | 296 | 197,018 |
| SIC candidat privé de la dépendance | 7/7 | 301 | 152,737 |
| Fallback référence | 7/7 | 301 | 154,792 |
| Fallback candidat | 7/7 | 296 | 130,345 |
| Fallback candidat privé de la dépendance | 7/7 | 301 | 204,444 |
| Fallback référence avec retrait seul | 7/7 | 301 | 208,362 |
| Fallback référence avec priorité seule | 7/7 | 301 | 169,306 |

Les candidats exécutent `[27,32,64,31,50,49,43]` actions par niveau. Les six autres cellules exécutent `[27,32,65,32,51,50,44]`.

Les deux candidats ont exactement la même empreinte de trajectoire, `35f93a47c6617fbce1e71be9c873ad54d54613496f2bc5fb6dbace1400a339b9`. Les six autres cellules partagent `3439182e859d557cbabe18d6955270bde6036bf1ad888c418617571f827f182c`.

La privation garde le programme compilé, les connaissances acquises et les autres mécanismes. Elle retire seulement la consommation du contraste dans la priorité de revalidation. Le retour exact à la référence attribue le gain de cinq gestes à cette dépendance, sur ces parcours.

Le gain de temps n’est pas établi. SIC candidat est plus lent sur cette mesure, Fallback candidat est plus rapide. Il n’y a qu’un rejeu par cellule sur des runners distincts. Les limites actives d’origine restent respectées.

Les six ouvertures réfutées de la référence deviennent une seule ouverture réfutée, A28. Aucune expérience de production supplémentaire n’est ajoutée. Les trois séries natives de deux gestes sont conservées dans les huit cellules.

## 2. Première différence utile et contribution

Les numéros ci-dessous désignent le candidat. Les clauses et certains critères de F diffèrent déjà de main avant ce chantier. Ces changements éditoriaux ne sont pas attribués au prototype.

| Moment | Résultat vérifié |
| --- | --- |
| A11 L1 | Témoin d’arrivée locale acquis après un changement antérieur. Le verdict global de l’essai initial reste indécis. |
| A28 L2 | Premier essai hérité conservé. Il est réfuté avec une séquence entièrement immobile. Aucun retour futur ne pouvait justifier de le retirer. |
| A29 L2 | Premier besoin natif de production, conservé avant la proposition suivante. Le geste Left reste identique à la référence. |
| A60 L3 | Première commande divergente. Up engage la préparation. La référence tente encore ACTION5 sans changement. |
| A67–68 | Le déplacement de l’obstruction distante puis sa persistance sont observés. |
| A70–71 | Le second contact produit son retour, puis ACTION5 enregistre le trajet et contrôle la restauration. |
| A72 | Première utilisation dans le plan. Le déplacement préparatoire est prévu au pas 8 et l’accès au sol libéré au pas 11. |
| A79 | La préparation est physiquement reproduite au pas prévu. |
| A82 | Premier accès physique à la case libérée. Le retour reproduit aussi les 23 changements du second contact. |
| A89 | Première exploitation physique de ces 23 changements. L’acteur traverse pendant que la pièce enregistrée maintient le contact. |

Les preuves du besoin sont les observations du changement A2, du témoin A11 et de l’échec A28. Leurs références sont déjà présentes dans les connaissances disponibles avant A29 et A60. Les captures des choix portent les séquences 28 et 59.

L’intervention donne la priorité à une préparation déjà proposée par le producteur existant. Elle ne démontre pas que le besoin a synthétisé cette préparation. Les images complètes du suffixe ne sont pas toutes identiques après suppression d’un geste. Les contrôles physiques ciblés sont conservés.

## 3. Ce que le Resolution Summary a permis de générer

`scripts/ebg-compile-production.mjs` est un compilateur hors ligne. Il lit les faits structurés antérieurs du Summary et produit `src/sic/production-program.ts`. Les phrases anglaises et les verdicts de victoire ne servent pas d’entrées.

Le programme retient deux modalités de production, événement persistant et impulsion. L’interpréteur exige aussi une cible liée. Cette partie remplace effectivement le test d’admission correspondant de `chooseRecording`.

| Contrôle de compilation | Résultat |
| --- | --- |
| Décisions du domaine « recorded » | 268 |
| Accord des faits entre Summary, choix brut et décision native | 268/268 |
| Erreurs des prédictions faites avant lecture de l’étiquette | 3 |
| Révisions | A29, A31 et A137 |
| Reconstruction avec le programme final | 268/268 |
| Enregistrements dans cette reconstruction | 12 |
| Suffixe après la dernière révision | 161 décisions, sept enregistrements, aucune erreur |
| Équivalence sur les entrées booléennes de la substitution | Huit configurations vérifiées |

Le vocabulaire et la garde de liaison viennent de l’analyste. Les événements disponibles sont déjà reconnus par le spécialiste. Le programme final est réinjecté comme code appris hors ligne, puis rejoué sur le même jeu de développement. Le suffixe a été délimité rétrospectivement. Ces points empêchent d’en faire une preuve de synthèse autonome ou de généralité indépendante.

La reconnaissance, le choix du trajet, les préparations auxiliaires, le contrôle du retour et les contributions restent présents. La substitution porte sur une partie précise de la décision.

## 4. Hypothèses physiques réfutées

Les 14 variations publiques exécutées hors score utilisent uniquement les commandes et observations de l’adaptateur officiel. Les sept préfixes L1 menant aux essais L2 concordent image par image avec F.

- Un mouvement sans contact suivi d’ACTION5 enregistre bien un trajet au L1 et au L2.
- Un aller-retour fonctionne aussi. Un déplacement net n’est donc pas nécessaire.
- Les enregistrements sans contact sont ensuite rejoués visiblement.
- Aucun mouvement, trois ACTION5 et huit commandes bloquées ne produisent pas cet enregistrement dans les essais.
- La nécessité du contact et du changement distant est réfutée dans ces situations. Le simple nombre de commandes bloquées ne suffit pas.
- Une mémoire de trajet non vide, un événement lié au déplacement et certaines conditions temporelles restent possibles. La durée physique équivalente n’a pas été contrôlée.
- Aucune contribution à une obligation n’est démontrée pour les enregistrements sans contact.

La condition du producteur spécialisé sélectionne des occasions utiles à son modèle de plan. Elle ne décrit pas toutes les occasions physiques de produire l’enregistrement. Une compilation doit préserver cette distinction.

## 5. Fallback et contrôles de continuité

Le retrait de `sic_verify_remote_replay` est attesté dès A1 dans les cellules concernées. La cellule « priorité seule » conserve cette famille. Les trois modalités Fallback partagent la même barrière initiale. Elles restaurent les états de familles avant la seconde sélection.

`sic_learn_remote_replay` demeure actif après le retrait et effectue 293 gestes via le même module. Les résultats Fallback ne démontrent donc pas le remplacement complet du producteur spécialisé.

Les 12 groupes de continuité ont validé les 26 témoins autorisés, soit 170 niveaux en référence et 170 en candidat, avec les assertions originales et les budgets d’origine. Vingt-cinq trajectoires sont identiques. GABA conserve ses six victoires et passe de 447 à 446 gestes, uniquement au L6. Cet écart n’a pas été étudié comme deuxième paire.

Trente et un tests ciblés passent. Ils comprennent deux variantes d’observations natives, le cas inconnu, un changement d’interface et une réussite à froid qui révise le contraste. Le typage ciblé du moteur commun passe. Le contrat complet incluant SS10 et la compilation de tout le site n’ont pas été utilisés pour qualifier ce lot.

La seule paire recherchée, G50T et AS66, demeure un contraste. AS66 A137 comporte neuf images animées avant de retrouver son image initiale. Le mécanisme d’exploitation examiné diffère de la revalidation héritée de G50T. Les anciens contrastes des lots 04 et 04b restent inchangés.

## 6. Corrections de développement et limites

Un premier rejeu local de référence a été interrompu à A109 et n’est pas compté comme parcours qualifié. Le premier prototype ajoutait deux essais, 126 gestes jusqu’au L3 contre 124 dans la référence. La revalidation avait été placée dans un groupe trop précoce. Cette erreur a été corrigée avant la source figée.

La relecture a également corrigé la propagation d’une animation manquante vers un faux état négatif, lié chaque contraste à son interface observée et isolé le contrôle Fallback de conservation de la famille. Les huit résultats ci-dessus portent sur la version corrigée.

La coupure de l’environnement local en fin de travail a été contournée par une consolidation distante des artefacts existants. Aucun jeu n’a été rejoué pour cette consolidation.

Le prototype n’établit pas une régression complète depuis une obligation terminale jusqu’au choix d’une expérience. Il ne prouve pas qu’un changement quelconque suffit physiquement à produire l’effet. Il n’établit aucun transfert positif entre deux jeux ni une absence de régression sur les 109 jeux. Aucun site n’est livré avec ce prototype.

## 7. Premier enseignement généralisable

**Reproduire un effet ne suffit pas à démontrer sa contribution au plan.**

Le Summary peut fournir les variables, les preuves et une décision à compiler. Ici, une substitution limitée conserve les décisions du spécialiste et une condition révisable améliore la priorité. La suite doit préserver les obligations, les conditions de production, les ressources et les contrôles du retour dans le code généré.

La prochaine investigation bornée peut partir de l’écart GABA conservé par les contrôles. Il faudra expliquer cet écart avant d’en faire une nouvelle paire, puis déterminer si une autre partie de la décision peut être compilée depuis les preuves du Summary. Une nouvelle paire éventuelle appartient à une nouvelle conversation.
