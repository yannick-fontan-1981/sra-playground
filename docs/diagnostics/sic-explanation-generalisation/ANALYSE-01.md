# Analyse 01 — ce que les explications permettent déjà de préparer pour la généralisation

**Date : 9 décembre 2026, UTC−03.**  
**Dépôt :** yannick-fontan-1981/sra-playground.  
**Source examinée :** 6f7c4cda8648ab2e91ac9b6a4273764de80da0fc, branche codex/sic-choice-rationale-109.  
**Branche documentaire :** docs/sic-generalisation-composition-20261209.  
**Statut :** analyse de code, de preuves conservées et contrôles ciblés terminés ; aucune capacité nouvelle de transfert qualifiée.

## 1. Avis et décision

**La réserve de Yannick est justifiée : le chantier des phrases dynamiques n’est pas assez avancé pour alimenter aujourd’hui une boucle automatique fiable de généralisation.** Une phrase peut être correcte en anglais et omettre une condition causale, l’incertitude d’une hypothèse ou la raison réelle d’une sélection. Factoriser ces textes trop tôt ferait disparaître précisément la frontière que l’on veut découvrir.

Les premières analyses poussées restent utiles. Elles sont parties des observations, mémoires, critères, propositions et retours, puis ont comparé ces éléments aux explications. Elles ont déjà identifié des frontières concrètes : une stratégie d’expérimentation utile dans un jeu et mal appliquée dans un autre ; une composition exacte qui ne se transfère pas à des effets dépendant du contexte ; une confirmation locale qui ne confirme pas toutes les conditions du plan.

**Décision recommandée : garder ce chantier comme une analyse ciblée au service des explications, et différer son automatisation.** L’objectif immédiat est de rendre quelques épisodes complets et vérifiables, avec des données réutilisables. Il n’est pas nécessaire d’attendre la perfection sur les 109 jeux ; il est nécessaire de qualifier les épisodes dont on veut extraire un principe.

FT09–KA59 est retirée. Le rapprochement initial, fondé sur l’absence de progrès local immédiat, était trop large pour fournir la parenté de raisonnement demandée. Le [document de chantier](CHANTIER.md) a été corrigé dans ce sens.

## 2. Quelle maturité a réellement été vérifiée ?

Le [point de reprise G][progress] distingue des états qui ne doivent pas être additionnés ou attribués au même moteur.

| État conservé | Périmètre | Ce qu’il établit |
| --- | --- | --- |
| Campagne complète F, source 4f9d263… | 109 jeux, 708 niveaux, 19 768 actions, cinq récupérations | Parcours complets et continuité vérifiés ; explications encore largement à qualifier. |
| Projection corrigée F | 657 champs blancs, 58 662 orange, sur 59 319 champs | Admission éditoriale champ par champ dans cette projection, soit environ 1,1 % de blancs. |
| Trois parcours locaux G, source 81e97572… | FT09, SPOR, ESCT : 314 actions, 942 champs relus | 759 champs admis en blanc et 183 orange dans les trois projections conservées. |
| Autres jeux | 106 jeux | Notes F provisoires issues d’échantillons ; pas de revue G intégrale établie par ce point de reprise. |

Le taux de 759/942, environ 80,6 %, décrit trois jeux sélectionnés. Il ne donne pas la couverture générale de G. À l’inverse, 657/59 319 ne signifie pas que le moteur ne possède que 1,1 % des faits nécessaires : le blanc mesure une admission éditoriale, pas la quantité de connaissances internes.

La priorité reste la clarté humaine : que savait SIC avant le choix, quel fait rend ce geste pertinent ici et maintenant, que faut-il regarder, quel retour autorise la suite ? Le présent rapport ajoute une exigence utile à cette priorité : conserver la portée et la durée de chaque condition.

### Trois états de travail distincts

| Travail | Faisable maintenant ? | Condition |
| --- | --- | --- |
| Reconstruire un épisode et ses dépendances | Oui ; effectué sur les cas ci-dessous | Revenir aux traces et au code, identifier les inconnues et la source native. |
| Rendre l’épisode lisible puis comparer ses relations à un autre | Oui, sur un petit corpus | Une revue doit vérifier la fidélité, l’enchaînement et la portée des conclusions. |
| Extraire automatiquement une stratégie générale, créer ses jeux et apprendre de leur résultat | Prématuré | Les conditions, preuves et relations doivent d’abord être représentées et fiables. |

Une bonne prose n’est donc pas un préalable absolu à l’analyse humaine. Une explication fidèle et suffisamment complète est un préalable à l’exploitation automatique de cette explication.

## 3. Premier résultat : DICO–LP85 est un contraste, pas une preuve positive

L’analyse a utilisé la fixture publique de **C**, source **71ad8b32e1f0f18529e4221438ab02c45392f625**, run **48314867800**. Elle contient **141 pré-décisions : 71 DICO et 70 LP85**. Les fonctions historiques isolées reproduisent les **141 commandes, 141 objets de choix natifs et 141 références d’observation**. Ce contrôle reproduit les propositions sur des états conservés ; il ne rejoue pas les jeux ni l’arbitre.

### DICO : les expériences modifient réellement ce qui reste possible

Au niveau 1, les mémoires successives donnent :

| Avant l’action | Candidats compatibles | Rôle du geste |
| --- | ---: | --- |
| 1 | 8 | Essai d’un contrôle ; son rôle n’est pas encore établi. |
| 2 | 8 | Autre essai ; le premier a fourni un effet de navigation. |
| 3 | 6 | Utiliser un test acquis pour distinguer un groupe. |
| 4 | 2 | Essayer un candidat individuel. |
| 5 | 1 | Agir sur le candidat restant. |

La chaîne utile est **acquérir un effet → accéder au groupe pertinent → tester → réduire les possibilités → confirmer**. Au niveau 2, les effets acquis sont réutilisés : un changement d’accès peut être nécessaire avant un nouveau test. Cette structure se prête à une explication de composition, car les actions ont des rôles différents et les retours changent les choix suivants.

La progression 8 → 6 → 2 → 1 est celle du modèle de candidats conservé dans les pré-décisions. La fixture ne contient pas tous les retours transitoires ; l’analyse ne transforme pas un nombre de candidats en preuve universelle sur les règles du jeu.

### LP85 : deux séries correspondantes sans réduction

Au niveau 8 :

- actions **108–142** : 35 essais de sic_subset_experiment, soit 23 sondes de marques puis 12 sondes de cellules ;
- actions **143–177** : 35 essais de sic_learn_scope_effects ;
- pour chacune des **35 paires k / k+35**, les commandes et les images préalables sont identiques ; l’univers, le focus, les candidats, le groupe, la forme, le critère, les effets connus et l’ordre relatif des essais coïncident ;
- les 70 pré-décisions conservent **12 candidats**, aucun effet de test ou de navigation acquis, et la même image publique ;
- le [reçu natif F LP85][lp85-receipt] conserve **70 retours avec zéro changement de pixels** pour ces actions ;
- les actions **178–189** relèvent ensuite de sic_verify_slot_permutation ; ce producteur termine le niveau.

Les deux séries manipulent des mémoires distinctes. Le partage d’un lecteur de scène, de critères ou d’une formulation ne démontre donc pas qu’une stratégie correcte a été transférée. La victoire finale de LP85 ne valide pas ces 70 essais comme mécanisme de résolution.

Il faut aussi éviter l’excès inverse : un essai sans effet visible peut apprendre qu’une interaction n’a pas l’effet supposé. Les 35 premiers essais ne sont pas déclarés dépourvus de toute information. Le constat plus précis est que **la seconde famille refait les 35 essais correspondants sans bénéficier de leur historique dans les dimensions comparées**. La possibilité de gagner 35 actions reste à vérifier dans un moteur modifié ; elle n’est pas un gain mesuré de ce rapport.

### Ce que cela prépare

La frontière à représenter n’est pas « les objets se ressemblent ». Elle est : le test proposé possède-t-il un effet interprétable dans le modèle courant, cet effet peut-il distinguer des hypothèses, et qu’est-ce qui autorise à répéter une expérience déjà menée ?

Un registre partagé devra distinguer une expérience jamais tentée, une expérience tentée sans effet, un retour ambigu, un effet réfuté et une expérience redevenue pertinente parce que son contexte a changé. Partager seulement la commande ou la position ne suffirait pas : l’identité du contexte, du rôle et de la question testée compte.

Un diagnostic synthétique séparé confirme aussi l’importance de la réfutation. Sur un état historique DICO L6 à 180 candidats, un retour LOCAL couvrant les 180 est contradictoire avec l’hypothèse de déclencheur unique examinée. Le producteur subset émet un événement modelRefuted:true mais ne mémorise pas de statut de réfutation ; il conserve les 180 candidats et propose encore. Le producteur learn_scope vide l’ensemble, mémorise hypothesisRefuted:true et ne propose plus. **C’est un contrôle de fonctions historiques avec un retour fabriqué, pas un échec natif observé dans DICO ni une mesure de G.**

Les détails, empreintes et limites sont dans [l’analyse de portée](analyses/portee/REPORT.md).

## 4. Deuxième résultat : FT09 L6 et LOGI L5 exposent une frontière utile

Cette comparaison est plus précise que FT09–KA59. Dans les deux sous-épisodes, plusieurs obligations dépendent de commandes partagées. Satisfaire une obligation peut en perturber une autre ; le choix doit considérer leur combinaison.

Elle révèle néanmoins **deux modes de décision différents**, qu’il serait prématuré de fusionner.

### FT09 : une réparation exacte après confirmation

Les fonctions courantes reconstruisent **22 commandes et 22 contraintes** au niveau 6. Sous le modèle d’empreintes binaires, la solution initiale est unique : **13 clics**, sans variable libre. Le premier clic, action 63, teste l’empreinte. Le retour confirme l’effet ; les 12 actions suivantes forment le préfixe de réparation.

Le nombre de contraintes non satisfaites reste **12 → 12** à l’action 63, **10 → 10** à 66 et **3 → 3** à 71 et 72. L’absence de progrès immédiat a une explication précise : une case est corrigée, une autre temporairement dégradée, et un effet ultérieur la restaure. Omettre un de ces clics de la combinaison examinée laisse deux obligations non satisfaites. Cette vérification concerne la combinaison et le modèle examinés ; elle ne suffit pas à caractériser toutes les solutions physiques possibles.

Les **13 retours publics de L6** ont été contrôlés avec le code courant, avec correspondance des hashes avant/après à la preuve G, vérification des empreintes et satisfaction des contraintes par les solutions recalculées. Il ne s’agit pas d’un nouveau parcours natif. Voir [l’analyse des contraintes](analyses/contraintes/ft09-logi-initial-analysis.md).

L’explication pertinente nomme la contrainte momentanément sacrifiée, sa restauration prévue et le retour qui autorise l’engagement. Elle est plus informative que « ce geste prépare la solution ».

### LOGI : le but provisoire change après une expérience

Le reçu **F** atteste cinq actions au niveau 5, numéros globaux **17–21**. L’analyse du moteur de développement révèle cinq interrupteurs et trois obligations :

- A : un nombre impair d’entrées actives parmi i0, i1 et i3 ;
- B : exactement une entrée active parmi i1, i2 et i3 ;
- C : i0 et i4 actifs ensemble.

L’énumération des 32 configurations par l’analyste donne la solution unique **(1,0,1,0,1)**. Cette vérité du jeu sert au diagnostic. Elle n’est pas attribuée au savoir de SIC.

| Action | Configuration, ordre i0…i4 | Sorties A B C | Ce que le parcours montre |
| --- | --- | --- | --- |
| Départ | 00000 | 000 | Aucun terminal satisfait. |
| 17 | 00100 | 010 | Une obligation satisfaite. |
| 18 | 00101 | 010 | Essai sans gain terminal immédiat. |
| 19 | 00111 | 100 | Une autre obligation satisfaite, la précédente perdue. |
| 20 | 10111 | 001 | Nouvelle redistribution des obligations. |
| 21 | 10101 | 111 | Satisfaction conjointe. |

Un contrôle ciblé reconstruit les images depuis le moteur du jeu, puis fournit seulement leurs pixels aux fonctions courantes d’observation et de choix. Il reproduit les cinq commandes du reçu F. La construction des images par l’analyste est privilégiée : ce contrôle ne constitue pas une nouvelle évaluation indépendante de performance.

Après l’action 19, la somme des modèles locaux compatibles des terminaux vaut **10**. Le choix vise provisoirement une configuration à quatre clics. Après le clic suivant et son retour, cette somme tombe à **5** ; la cible change vers une configuration à un clic, qui termine. Ces nombres additionnent des modèles locaux ; ils ne comptent pas des théories globales cohérentes et leurs scores ne sont pas des probabilités de réussite calibrées.

Le comportement effectivement retrouvé est donc **projeter sous hypothèses → effectuer un premier geste → filtrer les hypothèses → revoir la cible**. Lui attribuer après coup la connaissance exacte des trois portes produirait une belle explication infidèle.

### La frontière n’est pas seulement rédactionnelle

Dans LOGI, inverser i0 depuis 00000 change seulement A. Inverser i0 depuis 00001 change A et C. L’empreinte de la même commande dépend de l’état de i4.

Ainsi, le modèle de FT09 « empreinte binaire fixe, composition par parité » ne se transfère pas tel quel. Une représentation commune pourrait décrire variables, obligations, dépendances, effets, preuves et incertitudes, tout en conservant des méthodes de décision différentes :

| Condition | Mode adapté |
| --- | --- |
| Effets confirmés, loi de composition applicable, gardes valides | Réparation exacte et préfixe vérifié. |
| Plusieurs modèles encore compatibles, effets contextuels possibles | Expérimentation, projection conditionnelle et révision après retour. |

Le langage actuel de LOGI expose surtout des scores, distances et comptages. Il lui manque une partie des dépendances et de l’élimination des hypothèses nécessaires à cette explication. L’analyse est donc en avance sur la phrase disponible ; les données devraient d’abord être exposées fidèlement par le producteur.

Enfin, LOGI L1–L3 utilise aussi une voie de reprise d’espacement récompensé. Les six victoires du jeu ne sont pas six validations de la branche de composition étudiée. Cette observation justifie de mesurer les raccourcis sur chaque niveau d’un futur jeu.

## 5. Troisième résultat : ESCT montre le risque d’effacer une incertitude

Le paquet de revue **G**, source **81e97572…**, rattache la chaîne du niveau 5, actions **81–86**, aux faits antérieurs, aux retours natifs et à leurs emplacements dans les journaux. Ce paquet reconstruit les choix de route pour la revue ; il ne constitue pas un nouveau rejeu.

| Action | Fonction dans la composition | Ce qui est effectivement établi |
| --- | --- | --- |
| 81 | Tenter de retenir le porteur | Porteur immobile, mais mur sous lui masqué : maintien encore indécidable. |
| 82 | Aller préparer une issue | Déplacement du curseur confirmé ; maintien toujours supposé. |
| 83 | Ouvrir l’issue | Ouverture visible confirmée. |
| 84 | Revenir vers le porteur | La nouvelle marque du porteur vise l’issue ouverte. |
| 85 | Libérer | Marque compatible avec l’issue ; départ du porteur constaté. |
| 86 | Refermer derrière | Porteur déjà sorti ; fermeture de l’ancienne case et progression du porteur observées dans le même retour. |

Le piège précis est le passage du retour indécidable de 81 à un retour favorable de 82. Le booléen matched:true de 82 confirme le déplacement contrôlé. Il ne confirme pas visuellement le mur masqué. Le Why82 conserve cette réserve ; le Why83 ne la reprend plus alors que la préparation dépend encore du maintien.

C’est une limite de portée de la preuve et de continuité du discours. Une simple amélioration des articles ou des connecteurs anglais ne la corrige pas. Il faut associer chaque conclusion à sa proposition, à son témoin et à sa durée de validité.

Le sous-principe candidat se précise : **maintenir une condition pendant qu’une autre opération prépare sa consommation, puis libérer lorsque le retour rend cette libération admissible**. L’épisode ne donne pas encore une loi générale de maintien ; il montre les informations nécessaires pour la proposer correctement.

M0R0 fournit une comparaison partielle : une butée maintient une pièce sur une plaque pendant que l’autre traverse. Mais la pièce arrêtée est le **support** dans M0R0, alors qu’elle est le **bénéficiaire** dans ESCT. Cette différence est déterminante. Les captures intégrales de M0R0 L6 n’ont pas été réextraites ; son analyse combine reçu F, code et qualification historique. Aucune paire M0R0–ESCT n’est qualifiée en transfert.

Huit sondes de fonctions pures vérifient des gardes : conservation de l’appui pendant l’entrée, ordre ouverture/entrée, libération ESCT dépendante de la marque, fermeture dépendante du départ. Elles vérifient la sensibilité du code à ces conditions ; elles ne sont pas de nouveaux jeux ARC. Voir [l’analyse du maintien](analyses/maintien/workflow-pair-analysis.md) et ses faits ESCT.

## 6. Décisions sur les paires

| Paire | Décision | Motif |
| --- | --- | --- |
| FT09–KA59 | Retirée | Le recul local est une propriété trop générale ; la même stratégie n’est pas établie. |
| DICO–LP85 | Contraste expérimental utile | Réduction effective d’un côté, répétitions sans réduction de l’autre ; pas de réussite commune attribuable au même mécanisme. |
| FT09 L6–LOGI L5 | Comparaison analytique retenue | Obligations partagées ; frontière entre effets confirmés et modèle révisable. |
| FT09–CLRS | Écartée pour cette factorisation | Bascules par parité d’un côté ; superposition de couleurs et placement de l’autre. |
| SPOR–UPST | Écartée comme même stratégie causale | Priorités de compartiments et gestion de lots versus croissance sous contraintes d’accès, de taille et de temps. |
| M0R0–ESCT | Hypothèse limitée de maintien sélectif | Correspondance d’un opérateur local ; rôles et dépendances complètes différents. |

**Aucune nouvelle paire ne remplace automatiquement FT09–KA59 comme preuve de transfert.** Les différences graphiques des nouvelles paires n’ont pas encore fait l’objet d’une qualification visuelle comparative. Le critère demandé par Yannick reste ouvert : même organisation pertinente du raisonnement, autre présentation, puis changement de composition à tester séparément.

## 7. Le travail commun aux deux chantiers

La priorité peut tenir dans une fiche d’épisode, sans nouveau moteur universel. Elle doit pouvoir alimenter l’explication et l’analyse.

| Information à conserver | Question humaine correspondante | Exemple trouvé |
| --- | --- | --- |
| Observation et connaissance antérieures | Que sait SIC avant d’agir ? | Test de groupe acquis dans DICO ; mur encore masqué dans ESCT. |
| But et obligation locale | Comment ce geste sert-il l’objectif ? | Préserver l’appui ; restaurer une case temporairement dégradée. |
| Dépendance et consommateur | Quelle opération a besoin de cette condition ? | Le porteur utilisera l’issue préparée. |
| Modèle et statut de validité | Est-ce établi ou encore supposé ? | Empreinte confirmée FT09 ; plusieurs modèles LOGI compatibles. |
| Expérience et résultats distinguables | Pourquoi cet essai peut-il apprendre quelque chose ? | Réduction d’un groupe DICO ; question absente d’un retest LP85. |
| Prédiction propre au geste | Que faut-il regarder immédiatement ? | Position du curseur versus état du mur. |
| Retour et portée de sa conclusion | Qu’est-ce qui a réellement été confirmé ? | Ouverture constatée à ESCT 83, pas loi globale de maintien. |
| Garde de suite ou révision | Pourquoi agir maintenant, attendre ou changer de plan ? | Nouvelle marque à 84 autorisant la libération à 85. |
| Références et inconnues | Sur quelle preuve repose cette phrase ? | SHA natif, observation antérieure, retour et limites explicites. |

Les données doivent rester rattachées à leur temps d’acquisition. Un fait découvert après une action peut expliquer le bilan de cette action, mais ne peut pas devenir sa raison antérieure.

Une formulation anglaise proposée par l’analyste peut aider à définir le contenu attendu. Elle devra être marquée comme proposition tant que le moteur ne la produit pas depuis ses propres données. On ne doit pas combler silencieusement les lacunes du SRA avec la connaissance des règles du jeu acquise pour l’audit.

### Premier lot recommandé

**Commencer par ESCT 81–86.** Le lot est court, ses preuves G sont conservées et sa lacune relie directement clarté du raisonnement et généralisation : distinguer l’événement confirmé de la condition qui reste incertaine.

Sa condition de sortie est concrète : en relisant les six décisions dans l’ordre, une personne doit comprendre le geste immédiat, la préparation en cours, ce qui reste supposé, le retour qui change la décision et la garde qui autorise la suite. Les données doivent permettre de retirer ou contredire la prémisse du maintien sans conserver une affirmation injustifiée.

Le contraste DICO–LP85 vient ensuite pour traiter la mémoire des expériences et leurs conditions de répétition. FT09–LOGI prépare le passage entre composition confirmée et exploration révisable. Ce sont trois besoins délimités, pas trois refontes à lancer simultanément.

## 8. Quand commencer les nouveaux jeux ?

La conception peut être préparée à partir des frontières trouvées. La production étendue et l’apprentissage automatique doivent attendre un premier principe qualifié sur ses épisodes sources.

Pour les effets partagés, un futur jeu devra présenter le même graphe avec un autre rendu, puis un contre-exemple où l’empreinte dépend d’une autre commande. Pour le maintien, il faudra distinguer blocage sélectif et blocage de tous les acteurs, effet permanent et effet expirant, libération après une traversée et libération après deux dépendances. Pour l’expérimentation, il faudra rendre observable la différence entre contrôle inactif, contrôle mal accessible, effet retardé et effet réfuté.

Chaque jeu devra être jouable et avoir un verdict indépendant. Les contrôles de raccourcis devront examiner les solutions alternatives, les répétitions aveugles et les particularités graphiques. Sur de petites instances, une recherche exhaustive peut établir des propriétés dans un budget et un modèle donnés. Faire échouer quelques heuristiques ne prouve pas l’absence de tout contournement.

Ces jeux restent à construire. Le présent rapport livre leurs questions discriminantes, pas des victoires ou une mesure de transfert.

## 9. Travaux effectués, portée et reprise

| Vérification effectuée | Résultat | Limite |
| --- | --- | --- |
| Propositions isolées sur 141 pré-décisions C | 141 commandes, choix et références reproduits | Pas de replay du jeu ou de l’arbitrage. |
| Comparaison LP85 | 35 paires correspondantes ; reçu F : 70 retours sans changement | Pas de correction ni gain de coût mesuré. |
| FT09 L6 | 13 retours et empreintes vérifiés contre preuves conservées | Pas de nouveau parcours natif. |
| LOGI L5 | 32 configurations analysées ; cinq décisions reproduites sur pixels reconstruits | Vérité du jeu accessible à l’analyste ; aucune performance nouvelle revendiquée. |
| Tests ciblés de terminaux et effets binaires | Cinq réussites, zéro échec | Vérification locale limitée à ces contrats. |
| Gardes de maintien | Huit sondes pures réussies | États synthétiques ou faits archivés, pas de nouveaux jeux. |
| Audit des phrases et de leurs faits | Lacunes de dépendance, portée de confirmation et répétition identifiées | Aucune admission éditoriale changée. |

Les sources historiques C, F et G sont conservées séparément dans les annexes. La lecture du code actuel ne transforme pas une trace C ou F en résultat G. Les réserves SS10–SS25 n’ont pas servi au développement de cette analyse.

Aucun moteur, aucune grammaire ni aucun registre d’admission n’a été modifié. Aucun site n’a été publié. La livraison est documentaire, avec les résultats structurés des contrôles et les scripts de séance. Les sources de moteur restent référencées dans le dépôt ; elles ne sont pas recopiées dans ces annexes.

### Reprise conseillée

Lire ce rapport, puis l’épisode ESCT dans l’annexe maintien. Reprendre le chantier des phrases sur les faits de 81–86 et vérifier la persistance de l’incertitude. N’engager l’extraction automatique d’un principe qu’après avoir montré, sur le petit corpus, qu’elle conserve les conditions qui changent les décisions.

**Le premier bénéfice de la démarche est déjà tangible : elle révèle ce qu’une explication doit contenir pour permettre une généralisation correcte. Le mécanisme qui généralise automatiquement reste à construire et à éprouver.**

[progress]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/candidate-g-progress.md
[lp85-receipt]: https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/LP85.json

