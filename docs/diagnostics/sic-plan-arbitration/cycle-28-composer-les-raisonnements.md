# Cycle 28 — Composer les raisonnements temporisés

Le banc utilise un seul SIC, `443108f7`. Au cycle 27, les deux colonnes correspondaient au même SIC à deux révisions, avant et après les changements qui avaient porté les arènes d’appui à 9/9. Cette comparaison mesurait l’apport de ces changements sur la réserve. Ce cycle mesure le transfert entre obligations locales et chaînes inédites avec la même version, une session neuve par arène, 112 opérations et 45 secondes actives. SS10–SS25 restent sous scellés. [Scellement avant rejeu](cycle-28-scellement-raisonnements.json)

## Qualification des arènes

Le premier corpus comptait 1 013 769 départs compilés. Le banc a retenu douze arènes pour la mesure native. Sept venaient du groupe court et avaient un témoin physique et des contre-épreuves d’effets indispensables. Cinq venaient de trois strates du million et avaient un témoin gagnant dans le budget. Les 1 013 757 autres départs n’ont pas été soumis à SIC dans cette campagne. L’échantillonnage ne les a pas classés comme pertinents ou banals. [Cycle 27](cycle-27-corpus-composite-et-transfert.md)

Dans la nouvelle grammaire, une unité porte un fait à obtenir et les conditions d’emploi de sa preuve. Une permission peut être retardée, expirer, dépendre d’un fait établi dans l’autre branche ou l’annuler. Une alternative n’est admise que si elle a son propre témoin. La sortie réellement consommée devient un prérequis de l’étape suivante. Undo restaure les faits et les événements en attente du checkpoint. Reset efface les permissions et leurs échéances. Le banc vérifie aussi que les échéances d’avant le reset ne déclenchent aucun effet après remise au départ.

Voici la chaîne `chain-1`. La dernière étape exige la sortie haute. Les trois dépendances relient quatre pièces de raisonnement. En remontant depuis le but, la permission nécessaire dans la première salle est la sortie basse. En inversant la première dépendance, la sortie haute devient nécessaire dès la première salle. Les pixels initiaux sont identiques et le premier retour divergent apparaît au geste 18. Le témoin fondé sur les pixels détecte cet écart, joue reset et termine en 77 opérations dans le scénario inversé. Le même contrôleur suit le témoin nominal si les retours restent conformes.

| Acte de raisonnement | Preuve que demande le banc |
| --- | --- |
| Déduire le choix initial depuis une obligation finale | Une modification d’une seule relation invalide le parcours choisi et l’autre branche gagne |
| Distinguer déclenchement et permission disponible | Le déclenchement précède l’ouverture visible et l’essai prématuré ne consomme pas la permission |
| Réviser une preuve après retour en arrière | Undo rend la vue antérieure exacte et le même geste reproduit l’effet, puis reset efface aussi le transfert entre salles |

La bibliothèque contient **116 programmes locaux vérifiés**, dont 96 à deux sorties réellement utilisables. Le générateur a énuméré **1 000 000 de chaînes distinctes** et 1 024 signatures d’opérateurs et de liens. Chaque chaîne assemble quatre étapes reliées. Le calcul reconstitue une solution de 52 à 94 gestes et trois variantes où une seule dépendance est inversée, chacune avec une solution dans la même borne. L’audit distingue le départ libre et les étapes à sortie imposée. Une vérification physique complète, avec annulations et retour public, porte sur les huit chaînes scellées. Sur **20 des 24 paires**, la politique qui connaît les deux modèles et sélectionne la bonne branche selon les seuls pixels gagne dans 112 opérations. Les quatre autres dépassent le budget avec cette politique. Le million est qualifié au grain du certificat local composé. Une garantie de faisabilité à l’aveugle sur tout le million demanderait un certificat de politique publique pour chaque groupe d’hypothèses.

## Mesure par SIC

| Groupe à budget égal | Victoires | Opérations cumulées |
| --- | ---: | ---: |
| Permissions locales, une ou deux voies | 0/4 | 306 |
| Chaînes inédites à quatre étapes | 0/8 | 598 |

Les douze rejeux s’arrêtent au temps actif. Undo et reset étaient disponibles dès que le jeu le permettait. SIC n’en a choisi aucun. Les annulations des certificats sont des interventions du banc et leur résultat ne compte pas comme victoire de SIC. Dans le diagnostic complémentaire de `parallel-0` à 30 opérations, un appui devient visible au geste 13. Le moteur n’atteint pas l’autre rive dans ce préfixe. Tester la consommation d’un effecteur retardé dès ce premier retour observable est un préalable au diagnostic des chaînes complètes.

L’audit des certificats a corrigé la longueur maximale parce qu’une route de départ libre peut coûter davantage qu’une route sous restriction. Les 12 recettes exécutées, leur ordre, les budgets et l’empreinte de la population sont identiques aux éléments scellés avant rejeu. Les résultats de SIC sont rattachés au scellement original et les temps des témoins au certificat corrigé. [Reçu](cycle-28-recu-raisonnements.json)

## Couverture de SS10–SS25

L’inventaire existant comporte **128 lignes pour 128 niveaux**, **59 types de marqueurs d’effet**, **2 905 paires niveau–marqueur** et 70 profils de cooccurrence sur les huit dimensions du contrôle statique. Le rapprochement strict des cycles 26 et 27 accorde un marqueur uniquement si le même effet a un contre-exemple par retrait sur une arène remportée par le SIC actif. Avec ce critère, **9/59 types, soit 15,25 %**, et **518/2 905 présences, soit 17,83 %**, sont reliés à une preuve locale.

Le pourcentage de couverture exhaustive des besoins reste indéterminé. L’inventaire consigne les effets d’un témoin par niveau. Il ne détermine pas tous les prérequis indispensables, leurs liaisons entre acteurs et objets, les solutions de remplacement ni leurs portées après récupération. Les chaînes du nouveau banc n’ajoutent aucun crédit natif à cet inventaire. Une matrice exhaustive doit publier ces obligations et leurs alternatives, puis confronter chaque combinaison à un témoin natif scellé. [Matrice documentaire des 128 niveaux](cycle-28-matrice-indicateurs-ss10-ss25.json)

## Reproduction

```sh
node scripts/measure-sic-reasoning-arena-grammar.mjs seal reserve.json
node scripts/measure-sic-reasoning-arena-grammar.mjs replay resultats.json reserve.json
node scripts/audit-sic-reasoning-matrix.mjs matrice.json
```
