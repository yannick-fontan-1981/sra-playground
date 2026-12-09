# Candidate F — corrections causales et qualification humaine

Branche : `codex/sic-choice-rationale-109`. Préparation du 9 décembre 2026, après E figée sur `d634ed055be4d381f9fcf57d31f436cc0c84a3a8`.

## Résultat de référence conservé

Les reçus du run E `48378843208` attestent 109 jeux et 708 niveaux terminés, 19 768 actions et cinq récupérations. KA59 termine sept niveaux en 311 actions ; ESCT six niveaux en 118 actions. Le rapport `candidate-e-campaign-audit.md` fixe les contrôles d'intégrité, les comparaisons et l'état de la continuité. Ces résultats appartiennent à E, pas au code F en développement.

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

Les captures antérieures de développement sur SS08/SS09 ont aidé à préparer les faits typés. Elles ont une source modifiée et ne sont ni des reçus E propres ni une qualification F. Le nouveau gel devra encore rejouer ces parcours et comparer les commandes, les retours publics et les cinq récupérations.

## Portes restantes avant publication

1. Réunir et figer les producteurs et leurs tests sur un SHA F.
2. Rejouer les jeux ciblés sur ce SHA propre, puis relire chaque canal exact avec sa preuve et l'ancien texte de la même action.
3. Exécuter la campagne GitHub de 26 lots et la continuité, avec les budgets d'origine ; conserver SS10 L1–L5 comme témoin supplémentaire.
4. Compiler uniquement les admissions exactes. Une modification de source invalide les anciennes admissions concernées ; les textes hérités orange restent disponibles.
5. Publier les cinq sous-notes par jeu avec SHA et opérations relues, séparément du rejeu et des compteurs de couleur.
6. Intégrer sur `main`, publier le site existant avec les mêmes accès, puis vérifier l'interface et les preuves. Le port 4562 n'est pas encore accessible depuis le navigateur de test ; la prévisualisation gérée fonctionne sur 4173.

ETA à la reprise : première livraison ciblée vérifiée estimée à 1–2 heures ; revue éditoriale complète des 109 jeux estimée à 12–24 heures effectives. Ces estimations restent subordonnées aux défauts trouvés et au contrôle de continuité, sans hausse des budgets de jeu.
