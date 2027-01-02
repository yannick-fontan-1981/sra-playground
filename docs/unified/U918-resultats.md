# U918b · Que reste-t-il aux autres obligations après un engagement ?

[Point zéro et références](U918-pico.md) · [Dossier SKBN](distillation/SKBN.md) · [Faits revérifiés](evidence/U918b-lineage.json.gz) · [Matrice d'enquête distincte](evidence/U918b-matrix.json.gz) · [Données HT](transport/README.md)

**Résultat central.** Le même défaut d'affectation est vérifiable dans quatre dossiers. La transmission de code est établie dans la lignée historique HT de THER, ZIPP et HANO. Dans le lecteur K de SKBN, la nécessité mathématique est commune, le calcul est différent et l'origine Pico demeure indéterminée. La pénurie détectée sur SKBN ne prouve pas que le lecteur a utilisé cette information pour protéger son trajet.

## P1 et P3-A · Quatre formes du même résidu

| Source de développement | Donnée avant ou après le choix | Certificat reconstruit | Effet mesuré |
|---|---|---|---|
| Pico, niveau 2, gestes 144 et 216 | Alternative prévue et vérifiée par annulation | Les charges 98 et 99 n'auraient que la cible 99. Le nombre de cibles atteintes aurait pourtant augmenté de un | Deux occurrences sur deux observations distinctes, une seule obstruction locale sur 1 608 pénuries |
| THER sous HT, première commande | L'inactivité proposée d'un événement prive une marge d'une unité | Sept demandes, six offres. Cinq obligations forcées laissent deux demandes pour une offre | 106 à 88 nœuds de contrôle avec six couplages. Le choix du premier clic dépend en plus de la priorité |
| ZIPP sous HT, cinquième niveau | Une continuation ne peut pas réutiliser une arrivée | Après une affectation forcée, deux étapes exigent la même arrivée | 116 à 111 développements sur six niveaux, treize contrôles de plus. Autre configuration à 117 |
| SKBN sous K, retrait du droit de proposer | Après le geste 27, avant le choix 28 | Deux destinations, une seule charge encore capable de les atteindre dans le modèle. La seconde est bloquée | Refus de lancer le calcul de trajet sur cette piste désormais compromise. Aucun repli conditionnel promis |

**Pourquoi les relier.** Les demandes ne doivent pas avoir des noms semblables. Elles doivent utiliser au même moment des capacités qui ne se partagent pas. Dans Pico, les charges cherchent une cible. Dans SKBN, la question part des cibles. Le domaine projeté contient même les affectations qui échoueraient à cause d'un autre occupant. Un manque persistant dans cette surestimation est probant. Les contrôles reconstruisent l'ensemble des voisins du témoin, retirent uniquement les paires forcées publiées et vérifient leur cas résiduel.

**Jumeau.** Conserver deux demandes et deux ressources. Si la première demande n'accepte que la première ressource et la seconde les accepte toutes deux, le manque disparaît. Réserver à la seconde la première ressource recrée l'impasse. La publier comme option possible et la choisir sans vérifier ce qui reste sont deux conclusions différentes. Si la ressource revient à temps entre les deux demandes, l'exclusion simultanée rejetterait à tort la succession. L'essai de deux objets bloqués dans un passage étroit de [U917](U917-protocole.md) montre aussi qu'un graphe compatible laisse ouverte la faisabilité physique.

## Chaîne d'origine et conditions de retrait

1. Les services historiques [de réservation](../../src/gsa/exclusive-resources.ts) et [de continuation](../../src/gsa/verified-continuation.ts) sont issus de HT02 `6f6b1d565` et HT07 `4c58ab4f9`. Les dossiers de transfert comprennent le témoin et les retraits. Sur THER, la réservation garde l'économie de recherche en l'absence de la priorité, mais la priorité modifie le premier clic de (21,49) à (35,35). Le retour aux sites 4 et 7 contredit les trois rivales annoncées. Sur ZIPP, le cinquième niveau explique les cinq développements économisés. Le classement défavorable coûte une expansion au deuxième niveau. Il n'y a aucun gain de crédit sur ces contrôles.
2. K conserve le calcul d'[affectation de coût](../../src/gsa/factors/diverse-search.mjs) de la lignée U146–156. Sa [forme de pénurie](../../src/gsa/knowledge/atlas/reasoning/constraints.mjs) de la lignée AC7 examine des sous-ensembles de taille bornée. [U916](U916-resultats.md) lui fournit le service de disponibilité et les fenêtres. U917 réemploie la [projection de contact](../../src/gsa/knowledge/common/transfer-search.mjs) de U842a, déduit les positions d'appui et fait résoudre les correspondances à chaque recherche. Les signatures du manifeste isolé n'incluent aucun des fichiers d'implémentation HT contrôlés. Aucune conclusion sur une inspiration humaine indirecte ne peut être tirée de cette absence.
3. Les premières commandes de K et de HT actif sont identiques sur THER et ZIPP. Les suites divergent respectivement aux commandes 7 et 40, à observation initiale identique. K ne cite la forme de pénurie de l'atlas dans aucune des décisions de ces deux trajectoires. La conclusion concerne ce calcul nommé et ce registre de requêtes, sans exclure toute autre façon de résoudre les obligations.
4. Sur SKBN, retirer le calcul de capacité de K épargne 2 311 arêtes et conserve les 113 gestes. Omettre la position d'appui dans la borne coûte 3 555 développements supplémentaires. Estimer les distances sans imposer une affectation conjointe coûte 3 671 développements supplémentaires et change le geste 25. Le contrôle qui recalcule la suite en entier à chaque fois s'arrête au deuxième niveau, privé de recherche. Ces interventions ne sont pas additives. Voir [U917b](U917-resultats.md) pour les dénominateurs.

## P3-B · Rétablir quelle condition ?

Le contrôle hors décision recalcule, pour chacune des 473 baisses, les deux premières dates depuis les retours archivés de FA2. Au premier niveau, la place 32 libérée au 5 est réoccupée au 20, le nombre d'occupations ne revient qu'au 336. L'ordre s'inverse pour la place 49 libérée au 24. Le compte revient au 120 et la place au 125. Sur le corpus, utiliser le compte seul comme autorisation de reprendre la place donnerait 262 reprises prématurées. Prendre la réoccupation seule pour une restauration du total en donnerait 117. Il s'agit d'erreurs de critère sur les retours, sans supposer une défaite du professeur.

Le témoin HT de HANO engage au troisième niveau, dès la troisième commande, une suite dont le compte baisse à la sixième et se rétablit à la huitième par un autre disque. Le contrôle refait le calcul sur les six transferts attestés. Avec 12 commandes, la suite vérifiée est conservée. Avec 11, la même suite doit être refusée. Le coût historique des propositions de distribution retenues passe de 929 à 32 développements, avec 278 vérifications supplémentaires. Le retrait porte sur la continuité entière. L'apport propre du remplacement reste ouvert.

## P4 et audit inverse · Ce que pourrait changer la même règle

| Premier arrêt autorisé | Rupture établie | Service à tester et voisin dangereux |
|---|---|---|
| DICO L3 | Plus de sonde ni d'enquête. Huit recherches encore possibles | Préserver un témoin avant une observation fugitive. Aucune preuve d'un problème d'affectation spatiale |
| SS06 L2 | Plus d'arête, deux recherches encore disponibles | Contrôler le prix de la jonction avant calcul complet, avec cas où une voie monolithique coûte moins |
| SS08 L4 | Plus de recherche, 111 964 arêtes disponibles | Requalifier les prémisses du projet en cours avant de lancer une autre méthode. Une hypothèse périmée doit empêcher la reprise |
| SS09 L6 | Le dernier essai développe 50 851 états et épuise les arêtes | Préserver une autre possibilité en cas de stagnation. Une conclusion tardive peut justifier de continuer |
| SS10 L4 | Même changement de contrôle contredit sept fois, du geste 205 au 211, sans modification de l'image. Six nouvelles recherches consomment 1 704 développements | Garder un refus sous condition, puis réexaminer après modification d'une prémisse pertinente. Tester aussi une action répétée dont le résultat est différé |

**Matrice vivante.** Cinq lignes sur 32 comportent une première pièce N2, y compris l'absence de gain et le surcoût. Les 27 autres restent sans verdict de cette vague. Les cinq questions N3 sont des propositions de l'examinateur. Aucun gain réflexif nouveau ne résulte de ces relectures. Le prochain test met en jeu une source probante dont dépendent deux conclusions indépendantes, puis un cas où le partage est légitime. Une expérience séparée doit financer la lecture et vérifier la survie des prémisses de la suite avant engagement. Une proposition de contrôle, une transformation appliquée et un effet causal restent trois états distincts.

~~~sh
node scripts/unified/relational/pico-link.mjs
node scripts/unified/relational/pico-matrix.mjs
node --test tests/unified/pico-lineage.test.mjs tests/unified/pico-origin.test.mjs
~~~

Le premier programme s'appuie sur [les archives de transfert](transport/README.md) et les relevés de K. Les vérificateurs des petites affectations sont exécutés uniquement chez l'examinateur. Relectures natives limitées aux parcours déjà accessibles de A+B. Aucun changement du pilote ni du score à l'aveugle.
