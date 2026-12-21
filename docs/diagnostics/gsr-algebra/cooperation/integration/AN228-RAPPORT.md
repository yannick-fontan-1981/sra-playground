# AN217–228 · Noyau ontologique du monde

**146 victoires sur 923. Aucun niveau gagné ou perdu face à AN216b.** Les quatre variantes ont tenté les mêmes 268 niveaux sur les 137 jeux, avec 122 arrêts et 655 niveaux non atteints. L’ontologie modifie les décisions. Le bonus de priorité lié aux relations ne justifie pas une activation générale.

[Campagne corrigée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50855510815) · [Pilote figé](https://github.com/yannick-fontan-1981/sra-playground/commit/08fb7f1f718b647146f9c462a168c2fcec7d49b4) · [Comparaisons](AN228b-ontology.json) · [137 jeux](AN228b-games.csv) · [923 niveaux](AN228b-levels.csv) · [443 capacités](AN228b-capabilities.csv) · [28 cohérences](AN228b-coherences.csv) · [Lots et relectures](AN228b-actions.json)

## Ce qui est construit

| Lots | État | Réalisation et limite |
|---|---|---|
| AN217 | Vérifié sur le catalogue | [Registre reproductible](AN217-registre.json) des sources Logos, SIC et GSA, 57 modules, 443 contrats, 28 motifs et sept schémas. Huit identifiants partagés entre catalogues et 60 méthodes associées à plusieurs contrats. Un chevauchement de nom ou de méthode ne prouve aucune équivalence. Les rapprochements de sens restent à expertiser. |
| AN218–220 | Opérationnel dans le pilote expérimental | [Fiches versionnées](../../../../../src/gsa/world-ontology.json) et [chargeur](../../../../../src/gsa/ontology.mjs). Types, unités, arités, références, cycles de spécialisation, conditions et exceptions. Les sept schémas préexistent à la scène. Les détecteurs géométriques restent dans SemanticWorld. Les traces du monde, ses retours et toutes les trajectoires du mode observation coïncident avec le témoin pour les 8 746 gestes. |
| AN221–223 | Partiel | Héritage multiple, suspension locale, rôles et arguments manquants interrogeables. Le graphe conserve les populations, les composantes et leurs relations. La reconnaissance d’une partie physique et l’héritage des besoins sont testables séparément. L’identité ambiguë reste signalée, sans reconstruction persistante des objets cachés. |
| AN224–225 | Opérationnel sur les réponses immédiates, partiel sur la révision | Le pilote émet des prévisions par rôle avant le geste. Les croyances gardent des témoins par site et contexte dans le niveau. Une correction invalide les dérivations qui en dépendent dans le banc. En partie, les prédictions utilisent les compteurs de réponses. Le pilote ne rejoue pas encore automatiquement toutes les dépendances causales. |
| AN226 | Partiel en jeu | [Banc des trois marques](an228.test.mjs) reliant perception, affectation Q02, essai de présence, départ, décor et visite mémorisée. E01 relie préfixe et retour. Dans le banc, le témoin, le délai et la valeur du détour sont fournis. En partie, les recherches de trajet existantes restent en place. Aucune commande supplémentaire n’est inventée. |
| AN227 | Opérationnel | [Prévisions et classement](../../../../../src/gsa/world-trials.mjs) avant observation du retour, score des représentants, nouveau vote, correction et [juge indépendant](an228-audit.mjs). Les liens modifient le classement des essais libres. |
| AN228 | Couverture complète du banc | 548 parcours autonomes depuis L1. Les quatre politiques utilisent les mêmes budgets, graines, partitions et commandes publiques. Le pilote ne demande aucune décision au solveur SIC. Aucun changement du site ou de la politique par défaut. |

Le noyau sépare les concepts préalables, les instances perçues, les hypothèses et les gestes possibles. Les liens permettent d’interroger une scène sans avoir déjà choisi une action. Les attentes migrées restent circonscrites à la correspondance, la répétition, l’inclusion, la distinction et la médiation. Le registre de faits est local. La mémoire sémantique persistante et l’induction de nouvelles fiches ne sont pas encore implantées.

## Expérience appariée

| Variante | Niveaux gagnés | Gestes | Sondes de rôle | Réponses locales, distantes ou couplées | Temps cumulé des niveaux |
|---|---:|---:|---:|---:|---:|
| AN216b rejoué, base | 146 | 8 746 | 86 | 19 | 481 s |
| Fiches et prévisions sans effet supplémentaire, observe | 146 | 8 746 | 86 | 19 | 646 s |
| Prévision hiérarchique sans bonus, off | 146 | 8 694 | 86 | 25 | 630 s |
| Prévision et bonus relationnel, active | 146 | 8 746 | 97 | 23 | 673 s |

Le mode off désactive uniquement le bonus de la nouvelle politique. Il conserve les connaissances et les autres mécanismes antérieurs. Le témoin reproduit les parcours archivés d’AN216b. Un travailleur par parcours. Les temps varient avec les machines et les charges. Le surcoût cumulé observé du pilote actif est de 40 % face au témoin. Les 96 lots de la campagne corrigée ont tous réussi en 8 min 06 s de temps mural sur GitHub, avec un maximum de 20 lots simultanés et 5 174 s cumulées dans les étapes de rejeu. La vérification locale est séparée.

**Contribution.** Sur 268 départs comparables, le pilote actif diverge du témoin sur 34 niveaux de 33 jeux. Trois victoires suivent un parcours différent. LOGI L2 coûte autant, REWI L2 économise un geste et UPST L1 en coûte un de plus. Ces écarts ne démontrent pas trois méthodes indépendantes. Face à AN204, les archives donnent 50 trajectoires différentes, huit victoires par un autre parcours, 14 gestes supplémentaires sur les victoires conservées et aucun crédit nouveau.

**Effet propre du bonus.** Comparé au seul classement hiérarchique, le bonus modifie 34 parcours et ajoute 52 gestes sur les victoires conservées. Au premier écart, 27 des 34 essais actifs restent inertes. Le classement hiérarchique seul change sept parcours face au témoin. Ses 52 gestes économisés sont concentrés sur un seul niveau.

### REWI L2 · Pourquoi le bonus peut nuire

Le témoin gagne en 72 gestes, le partage statistique seul en 20 et le pilote actif en 71. À la décision 18, les deux nouveaux classements partagent le même passé, le même état et la même proposition initiale. Le meilleur candidat sans bonus a une probabilité de silence de 19,3 % et un score de 0,642. Son concurrent a une probabilité de silence de 87,0 % et un score de 0,634. Le cumul de liens avec témoin de contrôle fait passer ce dernier à 0,947, devant le premier à 0,833. La première action produit une réponse locale, la seconde reste inerte. Les 51 gestes d’écart mesurent les deux suites complètes, sans attribuer le coût entier à une seule commande. Ce cas illustre le risque d’assimiler une distinction de rôles à une progression vers le but.

### Présence ou visite mémorisée

Deux arrivées avec déplacement unique sont attestées sur les masques. DAME L2, ticket 14 de la partie, est gagné. SS09 L2, ticket 57, reste bloqué. Ni l’indicateur local, ni le délai, ni l’isolement de l’effet ne sont établis. À la commande suivante sur SS09, l’identité au départ est ambiguë. Le modèle garde donc les trois interprétations ouvertes. Une occupation observée ne démontre pas que l’occupation est une condition de victoire.

### Prévision et activation

Le classement estime quatre réponses possibles à partir des observations antérieures du même jeu. Une distribution uniforme reçoit les observations globales, puis celles de la classe, puis celles de la classe dans le contexte précédent. À chaque étape, quatre pseudo-observations portent la distribution parente. Le score de Brier multiclasse est la somme des carrés des écarts aux quatre indicatrices du résultat, moyennée sur les retours interprétables. Plus il est bas, mieux c’est.

Sur les 4 627 retours interprétables en observation, la prévision globale donne 0,3421, la classe seule 0,3906, le contexte seul sans repli 0,4285 et le partage hiérarchique 0,2453. La réduction de 28,3 % face au global est mesurée sur les mêmes gestes. Le pilote actif émet 4 705 questions de rôle, 4 620 avec réponse interprétable. Son score hiérarchique de 0,2461 concerne une autre distribution de gestes. Le bonus intervient sur 975 des 1 516 représentants classés. Les 20 observations signalant une contradiction locale ne sont pas 20 causes identifiées.

**56 capacités appelées sur 443**, contre 55 au départ. Q02 fournit 3 766 affectations uniques dans 77 jeux. Elles dépendent des correspondances géométriques proposées et peuvent concerner plusieurs fois la même scène. Le pilote contrôle le premier couple de populations translatées. Q02 vérifie une affectation proposée, sans prouver une finalité ou piloter directement le choix. Les 28 cohérences se déclenchent. C12, C18 et C25 restent sans verdict actif. Les neuf capacités associées à des premières divergences n’ont pas chacune fait l’objet d’une ablation.

## Incident, vérification et reprise

La [première campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50854890658) a été interrompue après une erreur Q02 sur DAME. Six éléments ouvrent 46 656 affectations brutes pour un budget de 4 096. Le garde général teste la taille du produit avant l’appel. Le pilote actif a différé 208 cas au budget. Seule la campagne corrigée entre dans les chiffres.

Le contrôle TypeScript et les 239 tests d’intégration passent. Continuité SIC vérifiée sur 35 journaux historiques et les contrôles de transmission associés. La tentative de régénération locale complète de SIC a été arrêtée. Les 548 parties GSA sont nouvelles. Les relectures physiques indépendantes sur DAME, SS09, LOGI, REWI et UPST couvrent les quatre variantes et 1 912 gestes. Les vérifications de masques ciblent les sondes, témoins et occupations.

Depuis la racine avec Node 24, le contrôle hors ligne décompresse les [reçus](AN228b-native.br), reconstruit les huit sorties et les compare aux fichiers versionnés. L’option de rejeu demande les moteurs natifs et les ressources Python locales.

```powershell
$lab='docs/diagnostics/gsr-algebra/cooperation/integration'
node --test "$lab/an228.test.mjs" "$lab/an216.test.mjs" "$lab/an204.test.mjs"
node "$lab/an228-verify.mjs"
node "$lab/an228-verify.mjs" --replay
```

**Décision avant AN229.** Conserver AN216b comme référence, le partage hiérarchique comme concurrent et le bonus relationnel comme variante expérimentale. Réexaminer AN221–226 avec des indicateurs dont la portée et le délai sont appris. Comparer une question à son coût et à la prochaine précondition du but. Tester sur des cas réservés si une réponse silencieuse change réellement le plan. Exiger un retour possible pour tout détour et une confrontation à la variante sans bonus avant extension.
