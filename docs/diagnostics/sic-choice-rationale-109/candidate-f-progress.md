# Candidate F — corrections causales et qualification humaine

Branche : `codex/sic-choice-rationale-109`. Préparation du 9 décembre 2026, après E figée sur `d634ed055be4d381f9fcf57d31f436cc0c84a3a8`.

## Résultat de référence conservé

Les reçus du run E `48378843208` attestent 109 jeux et 708 niveaux terminés, 19 768 actions et cinq récupérations. KA59 termine sept niveaux en 311 actions ; ESCT six niveaux en 118 actions. La continuité SIC est réussie au même SHA E, dont SS10 L1–L5 en 307 actions. Le rapport officiel final confirme zéro problème d'intégrité, zéro parcours changé et zéro parcours incomparable. Le run reste rouge uniquement pour les trois portes de qualification éditoriale ouvertes. Le rapport `candidate-e-campaign-audit.md` fixe les contrôles et les comparaisons. Ces résultats appartiennent à E, pas au code F en développement.

Les notes natives locales E restent FT09 4,0/5 et SPOR 2,9/5. Les 107 autres jeux conservent leur note historique C et sa portée de revue. La présence de faits composés, le taux de victoire, la qualité et l'admission en blanc sont quatre mesures distinctes.

## Corrections en préparation

| Lot | Défaut concret | Travail et limite actuelle |
| --- | --- | --- |
| FT09 | Départage insuffisamment borné ; contraintes utiles omises ; résultat physique perdu aux fins de niveau ; répétition du motif du plan | Lot isolé en cours d'intégration. Les actions 63/64 doivent relier le motif central, la case/couleur, le retour acquis et le prochain geste. Un lien ouvrira le premier motif du même plan. |
| SPOR | 18 attentes absentes ; résultats génériques ; transfert ou destination parfois indécidable | Lot isolé en cours d'intégration. Le résultat devra décrire le contenu, la marque et le compartiment effectivement observés, sans confondre verdict du moteur et livraison physique. |
| Récupérations | Déplacement des réflecteurs et lois conservées trop vagues ; recherche bornée insuffisamment distinguée d'une impossibilité | Capture typée des observations, positions/orientations et lois de passage. Capture diagnostique du résultat de chaque recherche, sans modification de ses paramètres ni des commandes. |
| ESCT | 101 raisons composées absentes dans E | Producteur causal en développement séparé à partir des faits de sélection. Rejeu propre requis. |
| Interface | Liens de preuve FT09 accolés et table de correspondance trop petite | Groupe de liens espacé et repliable ; police de correspondance agrandie. Contrôle de contenu F encore à effectuer. |

## Récupérations : ce qui est attesté à ce point

La nouvelle capture conserve l'observation antérieure des réflecteurs au moment où elle est acquise. Elle ne la rebaptise pas « état initial ». Elle conserve ensuite les positions observées, les recherches effectivement tentées, leurs limites et les lois de passage avec leurs références. Un retour de reset ultérieur n'entre pas dans le motif du reset.

Le composeur décrit séparément deux passages qui réagissent en sens contraire à la même marque. Une loi provisoire conserve explicitement l'ouverture non vérifiée après libération. Une limite de recherche reste une limite et non une preuve d'impossibilité. Des réflecteurs identiques déplacés sont présentés comme deux ensembles de positions ; aucune identité individuelle n'est inventée.

Les cinq nouvelles contre-épreuves couvrent translation du plateau, lois contraires, loi provisoire, interruption/limite/recherche réussie, rotation, identité ambiguë, immutabilité et référence future. Avec les onze contrôles de causalité et de sélection existants, **16 tests ciblés passent**. Ils ont révélé et corrigé le pluriel anglais `searchs` en `searches` dans la grammaire commune.

Le point source intermédiaire `e698be9df329435eee00116017a0433f95f7694c` est sauvegardé sur la branche. Les tests réunis FT09, SPOR, préparations et récupérations passent : **117/117**, puis TypeScript passe. Les conflits d'intégration ont conservé les trois producteurs de résultats et leurs observations physiques séparées. Les admissions E affectées ont été recompilées en attente, sans attribution automatique à F.

Les captures antérieures de développement sur SS08/SS09 ont aidé à préparer les faits typés. Elles ont une source modifiée et ne sont ni des reçus E propres ni une qualification F. Le nouveau gel devra encore rejouer ces parcours et comparer les commandes, les retours publics et les cinq récupérations.

## Portes restantes avant publication

1. Réunir et figer les producteurs et leurs tests sur un SHA F.
2. Rejouer les jeux ciblés sur ce SHA propre, puis relire chaque canal exact avec sa preuve et l'ancien texte de la même action.
3. Exécuter la campagne GitHub de 26 lots et la continuité, avec les budgets d'origine ; conserver SS10 L1–L5 comme témoin supplémentaire.
4. Compiler uniquement les admissions exactes. Une modification de source invalide les anciennes admissions concernées ; les textes hérités orange restent disponibles.
5. Publier les cinq sous-notes par jeu avec SHA et opérations relues, séparément du rejeu et des compteurs de couleur.
6. Intégrer sur `main`, publier le site existant avec les mêmes accès, puis vérifier l'interface et les preuves. Le port 4562 n'est pas encore accessible depuis le navigateur de test ; la prévisualisation gérée fonctionne sur 4173.

ETA à la reprise : première livraison ciblée vérifiée estimée à 1–2 heures ; revue éditoriale complète des 109 jeux estimée à 12–24 heures effectives. Ces estimations restent subordonnées aux défauts trouvés et au contrôle de continuité, sans hausse des budgets de jeu.

## Gel F et lancement après lecture du rapport final E

Les producteurs sont réunis. Le commit portant la demande `candidate: F` dans `campaign-request.json` est la nouvelle source figée. La demande conserve la référence `0fd59fb4`, les deux runs de référence reconstruite, le périmètre, les 26 lots, un worker et les mêmes fichiers de budgets. Le SHA et le run seront ajoutés après confirmation distante, sans réattribuer les résultats E à F.

Les **155 contrôles ciblés réunis passent**, ainsi que TypeScript. Le dernier ajustement de résultats SPOR a ensuite été contrôlé sur les tests de compartiments et d'entrées : une sortie qui se vide n'ouvre plus une fausse question de transfert vers un autre compartiment. La comparaison d'une entrée sans changement nomme le plateau avant ce geste, sans le confondre avec l'état initial du niveau.

L'historique qualité E est conservé octet pour octet dans `candidate-e-explainability-progress.json`. Le rapport F publie les cinq composantes de la dernière revue réelle de chacun des 109 jeux, son SHA et son périmètre ; la colonne F est vide tant que ses nouveaux textes natifs n'ont pas été relus. Les deux notes E restent natives historiques et les 107 autres restent C. Le registre F avant revue a zéro admission : c'est une mise en attente contrôlée des formulations modifiées.

Les essais de développement locaux ne sont pas confondus avec la campagne. Une première écriture de trace SS08 a été interrompue par manque de place. Un deuxième essai propre sur `d06b3fb34ea858a10307d63e9093b2805e095479` a omis la référence additionnelle et a pris le secours 80 actions/90 secondes : SS08 s'arrête à la cinquième étape de niveau et SS09 au premier niveau. Ces limites diffèrent du manifeste, donc ces essais n'établissent ni régression ni validation des parcours. Leurs reçus et leur qualification exclue sont consignés dans `candidate-f-development-replay-limits.json`. La documentation du rejeu local exige désormais explicitement la référence de campagne et la vérification des budgets obtenus.

Prochaine lecture : FT09 75 opérations/225 champs, SPOR 121 opérations/363 champs et ESCT 118 opérations/354 champs, chacun sur le nouveau gel propre. Les fins ESCT et ses champs encore sans attente restent des lacunes si les preuves F ne permettent pas une explication claire. Les cinq récupérations attendent aussi les nouveaux reçus. Une campagne fonctionnelle réussie ne les admettra pas automatiquement.
