# AC11a · Une même personne ne peut tenir deux appuis à la fois

**Le lecteur isolé termine les huit niveaux de DIM6 en 286 gestes.** À la première image, il déduit qu’un participant doit porter un autre participant sur un passage et qu’une autre présence doit en même temps ouvrir une porte. Il trouve comment laisser une charge sur la commande de la porte. À la fin, il apprend que deux marques de destination recouvrent un sol sur lequel les destinataires ne peuvent pas aller seuls.

[Code gelé](https://github.com/yannick-fontan-1981/sra-playground/tree/d692c266a2605a8d42bab643fa6005dcd5e54456) · [Protocole](AC11a-protocole.md) · [Plan](AC9-plan.md) · [Hiérarchie](hierarchie.md) · [Contrat pour HID](preuves-de-projet.md) · [Examen hors moteur](../../../scripts/knowledge/atlas/verify-partnership.mjs)

Sur les dix départs de développement déjà admis, le résultat évolue de **32 à 40 niveaux sur 80**. Les neuf autres trajectoires restent inchangées. Le calcul direct muni des mêmes déductions retrouve les 1 821 gestes et les prévisions du lecteur. Deux recherches directes sur l’état conjoint, dotées des mêmes lois de mouvement et des mêmes objectifs, ne trouvent aucun départ sur DIM6. L’expérience établit l’utilité de construire les obligations intermédiaires dans cette scène. La nécessité d’un atlas pour les calculer reste ouverte.

## Ce qui existe avant l’image, ce qui se forme après

| Famille | Modèles | Principes | Expériences | Métacognitions |
|---|---|---|---|---|
| Monde | Grille de lieux, automate du contrôle, porteurs, charges, surfaces, marques, couples commande et porte | Changement de palette cohérent, ordre relatif de deux signes, appui sur un occupant, poussée ou traction, superposition, but par rôle ou par classe | Prévoir la position des participants et des objets après le geste, y compris l’hypothèse de non-franchissement | Une prise de contrôle peut révéler une charge masquée. Une marque identifie un destinataire sans prouver qu’il peut marcher sur le support. |
| Raisonnement | Chemins avec et sans emprunt, obligations simultanées, domaines d’affectation, ordres possibles, hypothèses de sol | Retirer un lieu, mesurer un déficit d’affectation, rechercher un substitut, réexaminer l’accès et ordonner les tâches | Comparer deux modes de contact. Mettre en concurrence un sol utilisable directement et un support étranger suggéré par les voisins. | Une décomposition rigide peut échouer malgré un trajet conjoint possible. Une position occultée reste incertaine. Une observation contredit une prédiction dans une portée précise. |
| Mobilisation | Projet actif, porteurs réservés, ressources restantes, coût d’une reprise, signes et conséquences attendues | Préparer les appuis avant la traversée, les maintenir pendant leur utilisation, libérer le porteur quand la condition cesse de servir | Observer au passage, suspendre une loi contredite, replanifier depuis la situation mesurée | Une prévision plus précise peut ne rien changer au geste. Un crédit final ne permet pas de vérifier les positions devenues invisibles. |

Les principes physiques possibles, les règles de lecture des signes, l’ordre d’essai des recherches et la préférence pour un projet financé sont inscrits dans le programme. La détection des motifs superposés a été développée en examinant les retours publics de ce jeu. En revanche, les positions, les palettes, les rôles liés, les buts proposés, les coupures, le nombre de porteurs requis, la mobilisation d’une charge et les deux reprises sont calculés pendant le parcours. Le nom du jeu, le niveau, une décision d’un autre lecteur et le futur restent hors entrée. Aucun parcours appris n’est enregistré dans les 900 formes.

## Première décision

Les indices de cellules sont locaux et les numéros de gestes du rapport commencent à un. La [trace ciblée](AC11a-transfer.json.gz) contient les 286 engagements et retours dans la ligne DIM6, champ `samples`.

1. Le modèle repère deux rôles. Pour le premier, la cellule de départ est 11 et la destination supposée 26. Même en rendant disponibles les couches voisines, tout chemin doit emprunter les lieux 22 et 23. Le lieu 23 dépend de l’autre porteur.
2. Il réserve ce porteur au lieu 23 et retire les autres appuis qu’on ne peut lui demander de fournir simultanément. Un nouveau passage indispensable apparaît en 24. Il dépend de la commande 49.
3. Les deux besoins ne peuvent être satisfaits par une seule personne. Le déficit calculé vaut un. L’affectation distingue le porteur requis en 23 et une de ses charges, admissible en 49. Une recherche physique vérifie que cette affectation abstraite est réalisable.
4. Le modèle sélectionne d’abord le second porteur. Il consacre dix gestes aux appuis, vingt-quatre au premier objectif, puis douze au second. Le premier crédit arrive au geste 46. Les trois recherches utilisent respectivement 259, 1 210 et 148 développements, soit **1 617 développements et 6 465 transitions**.

| Intervention sur DIM6 | Niveaux | Gestes | Premier geste différent ou manquant |
|---|---:|---:|---:|
| Modèle AC11a ou calcul direct possédant toutes les déductions | 8 | 286 | Aucun |
| Recherche conjointe avec cinq classements | 0 | 0 | 1 |
| Recherche conjointe conservant sa frontière et les meilleurs coûts | 0 | 0 | 1 |
| Retirer la réservation ou le droit à la substitution, séparément | 0 | 0 | 1 |
| Retirer le calcul des passages indispensables, du déficit ou de l’ordre, séparément | 0 | 0 | 1 |
| Viser uniquement les positions individuelles | 0 | 26 | 13 |
| Viser uniquement les charges | 0 | 0 | 1 |
| Conserver uniquement une séquence rigide de tâches | 2 | 66 | 67 |
| Imposer la poussée ou retirer la lecture de l’axe illustré | 1 | 46 | 47 |
| Supprimer la lecture des appuis illustrés | 6 | 201 | 202 |
| Figer les lois, retirer l’induction locale ou la réfutation, séparément | 7 | 259 | 260 |
| Conserver la loi de contact opposée après une confirmation | 8 | 286 | Aucun |
| Retirer la grille, l’automate fini ou leur combinaison conditionnelle, séparément | 0 | 0 | 1 |
| Retirer la géométrie libre | 8 | 286 | Aucun |

Les deux recherches conjointes consomment chacune 60 000 développements et 300 000 transitions à l’ouverture. Le contrôle avec une frontière continue évite de confondre le résultat avec un coût de redémarrage. D’autres ordres ou d’autres heuristiques pourraient changer ce résultat. Le contrôle centré uniquement sur les porteurs atteint ses positions sans crédit, ce qui dément leur suffisance. Le contrôle centré sur les charges n’atteint pas son but et ne permet aucune conclusion comparable. Chacune des huit réussites dépend de l’accès donné par les précédentes.

## Deux mouvements refusés, deux changements locaux

Le dernier niveau commence après 238 gestes. Cinq participants sont visibles et seuls deux ont une marque individuelle. Le premier trajet pressenti comporte 35 gestes. Il ne sera pas suivi jusqu’au bout.

| Geste | Prévision antérieure, constat et décision suivante | Développements et transitions de la reprise |
|---|---|---:|
| 259 | Le porteur 0 devrait passer de 31 à 30. Un autre modèle prévoit le maintien en 31 si le porteur 3 manque. Le retour garde 31. La destination 30 reste en place, son appui change. Au geste 260, la préparation du projet révisé commence par une sélection. | 362 et 2 887 |
| 273 | Le porteur 2 devrait passer de 53 à 62. Le maintien en 53 est également prévu. Le retour garde 53. Une couleur jusque-là lue comme sol devient aussi un support possible porté par le participant 4. Au geste 274, un nouveau trajet de 13 gestes commence. | 2 732 et 21 847 |

Au geste 286, le modèle prévoit deux paires superposées aux lieux 30 et 62. Le crédit est observé. La dernière image n’est pas communiquée au lecteur. La réussite soutient le projet combiné, elle ne prouve pas séparément chaque hypothèse de sol. Un retour immobile pourrait avoir d’autres causes que les deux lectures proposées.

Les 278 retours non terminaux figurent dans les possibilités prévues. La lecture privilégiée est démentie deux fois. Une occultation conserve provisoirement un objet sans le compter comme mesure indépendante. Vingt-trois retours réduisent les hypothèses de contact. Supprimer cette réduction laisse le parcours intact et fait passer de six à trois les crédits prévus unanimement. Dans le fichier, `unexpectedCredit` compte aussi les cas où certaines prédictions seulement annonçaient le crédit. La lecture privilégiée avait bien annoncé les huit.

## Mesures de développement

| Départ | U614c | U614c sans héritage | AC10a | AC11a | Gestes AC11a |
|---|---:|---:|---:|---:|---:|
| SS04 | 8 | 5 | 8 | 8 | 401 |
| SS05 | 8 | 1 | 8 | 8 | 379 |
| DIM6 | 0 | 0 | 0 | 8 | 286 |
| SS03 | 7 | 7 | 7 | 7 | 350 |
| SS06 | 1 | 1 | 1 | 1 | 35 |
| SS07 | 0 | 0 | 2 | 2 | 101 |
| SS08 | 4 | 1 | 4 | 4 | 159 |
| SS09 | 0 | 0 | 1 | 1 | 60 |
| SS10 | 0 | 0 | 0 | 0 | 8 |
| SS18 | 1 | 1 | 1 | 1 | 42 |
| **Total** | **29** | **16** | **32** | **40** | **1 821** |

Les mêmes décisions survivent à la réinstanciation après chaque crédit. U614c sous observation garde ses 1 352 gestes. Le lecteur qui expose ses preuves fournit 1 821 prévisions de premier geste. Dans 1 771 cas, une suite des états du trajet est déjà disponible. Les 43 275 états exposés incluent des suffixes répétés. Cinquante occasions n’ont pas de tableau complet. Une fois les deux sorties facultatives retirées, les décisions et retours restent identiques.

**27 formes distinctes sur 900** ont fourni une réponse présente dans les preuves des gestes et retours, dont dix du monde, treize du raisonnement et quatre de la mobilisation. Les réussites ne sont pas imputables en bloc aux 27. Le choix de réserver, le décodage de la scène et l’enchaînement des méthodes relèvent aussi de l’assemblage programmé autour de l’atlas. Le calcul direct qui reprend ces choix est un contrôle indispensable.

## Coûts, contrôles et limites

Le dossier contient les [deux premiers départs](AC11a-pilot.json.gz), les [huit autres et les 26 interventions ciblées](AC11a-transfer.json.gz) et la [mesure alternée](AC11a-temps.json). Les 12 227 commandes des comparaisons communes, les 1 734 commandes des interventions et les 7 284 commandes chronométrées donnent **21 245 commandes rejouées**. Ce sont des répétitions contrôlées sur les mêmes ouvertures.

| Temps au 95e percentile sur 3 656 occasions par méthode | Atlas | Calcul direct équivalent |
|---|---:|---:|
| Consultation seule | 0,323 ms | 0,143 ms |
| Hors capteurs et recherche physique | 1,441 ms | 1,204 ms |
| Hors capteurs, recherche physique comprise | 1,727 ms | 1,502 ms |
| Total du lecteur | 10,372 ms | 9,017 ms |

Les plafonds de recherche et de consultation sont respectés. Maximum de 22 branches sur 32. Au premier appel de la série du modèle, le coût hors capteurs est de 87,8 ms, dont 74,5 ms de recherche. Le résultat groupé tient la cible de 2 ms au 95e percentile. Hors capteurs, 164 occasions dépassent 2 ms. La recherche physique atteint **1 307 ms sur SS18**, aussi coûteuse chez le témoin. Hors capteurs et recherche, le p95 atteint 2,63 ms dans une des deux sessions SS09. Ces coûts mesurés localement ne garantissent aucun délai par geste.

Le consommateur reste expérimental. Les seules sorties envoyées au moteur proviennent de l’hôte isolé. L’intégration, les exclusions, U447z et les essais masqués restent sous la responsabilité de HID.

### Vérification

```text
node --test --test-concurrency=1 tests/knowledge/atlas/*.test.mjs
node scripts/knowledge/atlas/verify-partnership.mjs
```

La seconde commande relit les preuves sans ouvrir de jeu. Pour le rejeu des dix ouvertures autorisées dans l’environnement de développement, utiliser `scripts/knowledge/atlas/partnership.mjs` avec `pilot` ou `transfer` et un nouveau chemin de sortie se terminant par `.json.gz`. Le script `overhead.mjs` reçoit un nouveau chemin JSON et `AC11a`, sous Node avec `--expose-gc`.
