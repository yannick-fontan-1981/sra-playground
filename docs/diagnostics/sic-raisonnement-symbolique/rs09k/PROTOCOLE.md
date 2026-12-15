# RS-09K · Le premier geste commun

## Point de départ

Révision de référence `514a2ee370884d862fa42dc4248ca681a57cdea1`. [06S](../rs06s/README.md) exige une recommandation par modèle. Les 18 accords sur MIND ne prouvent aucun changement de choix. Dans les journaux des 111 jeux de 06M, GMAP contient une commande de carte à deux positions encore possibles (geste 5 du L1). Sur RLAI et RSRV les deux hypothèses prévoient parfois des retours différents. Les traces et les budgets de cette archive servent de témoins.

Défaut reproduit avant modification sur [trois cartes construites](cartes.mjs) avec deux positions plausibles. Chacune possède des chemins aussi courts vers une même destination. Le lecteur n’examine que le premier trajet renvoyé pour chaque position. Inverser la liste des liens suffit à passer d’une abstention à une proposition. Un chemin passant par la position de l’autre hypothèse crée un départ concurrent.

| Transformation | Deux premiers gestes retournés par les recherches | Proposition normale | Liens en ordre inverse | Branche utile coupée |
| --- | --- | --- | --- | --- |
| Originale | droite, haut | aucune | droite | aucune |
| Quart de tour, taille et pigments modifiés | bas, droite | aucune | bas | aucune |
| Demi-tour, taille et pigments modifiés | gauche, bas | aucune | gauche | aucune |

## Ce que le moteur doit apprendre à faire

- **P02**. Comparer les commandes qui laissent une suite admissible dans chaque modèle, pour une même observation, un même objectif et le même ensemble de commandes. Conserver les modèles soutenant et interdisant chaque geste. Une branche sans preuve ou un modèle manquant interdit d’affirmer l’accord. Les deux explications restent possibles après le choix.
- **C15**. Deux recommandations indépendamment dérivées portant sur la même commande ouvrent une question. Un simple accord de prédiction ne suffit pas. Le fait de dériver deux chemins à partir du même plan ne constitue pas deux observations indépendantes de ce plan. Une copie ne renforce pas un avis. Un troisième modèle peut interdire l’action malgré l’accord d’une paire.
- **P11 et C13**. Une suite peut être possible sous chaque hypothèse séparément et impossible tant qu’elles restent indiscernables. Vérifier, quand cette information existe, qu’une politique peut effectivement continuer sans connaître la réponse. Si la condition manque, conserver le désaccord et examiner la possibilité de départager les modèles.
- Comparer à frais et capacités égales. Le lecteur de carte est limité aux premiers liens de trajets les plus courts vers un marqueur. Il ne prouve pas l’existence d’une politique complète sous incertitude. Contrôler les commandes disponibles, l’inversion des liens, le retrait d’une liaison, une preuve dupliquée, une observation périmée, l’ambiguïté et la contradiction physique.
- Rechercher un second calcul applicable aux interventions conditionnelles ou aux réparations. Conserver les coûts, les décisions de retour arrière et les contrôles de continuité. Pour les jeux modifiés, exécuter une fois depuis L1 dans le moteur actif et comparer à l’archive. Distinguer effet sur un jeu, banc construit et information enregistrée. Un changement sur cartes construites ne vaut pas un crédit du catalogue.

La direction réelle et la réaction du jeu sont des résultats de test. Aucune identité de jeu, couleur fixe, disposition ou identifiant de niveau ne pilote le nouveau calcul. Les rôles utiles sont les positions possibles, les liaisons, l’effet visible attendu et la validité de la suite. Une commande absente, une liaison supprimée ou un retour incompatible obligent à réexaminer l’hypothèse concernée.
