# RS-10X · Distinguer les acteurs entraînés du groupe nécessaire

Le premier écart de HDLE L5 se produit au geste 278, sixième geste du niveau. Après quatre déplacements communs et un changement d’acteur, GSR projette à nouveau le déplacement de deux acteurs et de la caisse. **Seul l’acteur commandé se déplace.** Les deux autres positions n’ont pas changé. La commande répond bien.

Dans [le suivi des prises](../../../../src/sic/handle-study.ts), la variante indépendante conserve les positions prévues pour tous les acteurs. Elle remet seulement les caisses à leur place initiale. Elle prédit donc encore le déplacement du partenaire. Le lecteur mesure correctement la séparation, inscrit un effet négatif sur la prise et suspend le modèle entier. Cette généralisation efface la distinction entre les configurations où la même prise avait fonctionné et celle qui vient d’échouer.

## Comparaison sur les retours réels

[Calcul reproductible](compare.mjs) et [mesures détaillées](comparison.json) avec Node 24 depuis la racine du dépôt, par `node docs/diagnostics/sic-raisonnement-symbolique/rs10x/compare.mjs`. Le calcul relit les images publiques et les actions de [RS-10W](../rs10w/README.md). Aucune partie supplémentaire. La comparaison est exploratoire. Les variantes ont été conçues après observation des erreurs du L5. Il faudra un autre parcours pour valider le transfert.

Chaque niveau utilise uniquement les témoignages positifs des niveaux précédents, figés à son entrée. Le lecteur sans mémoire de superposition omet le L4. Les L1 à L3 fournissent 60 témoignages au L5. Sont retenues les commandes directionnelles dont le contact actif est unique et dont les deux images permettent une mesure. Les 16 observations du L5 comprennent quatre déplacements communs consécutifs sur la même caisse, onze séparations et une immobilité. Elles ne représentent donc pas seize expériences indépendantes.

| Conditions pour envisager l’entraînement au L5 | Déplacements communs retenus | Séparations prédites à tort comme entraînement | Abstentions |
|---|---:|---:|---:|
| Prise commandée et sens relatif | 4 | 3 | 9 |
| Avec nombre de partenaires | 4 | 3 | 9 |
| Avec configuration exacte des partenaires occupés | 0 | 1 | 15 |
| Avec configuration complète, places libres comprises | 0 | 0 | 16 |
| Un précédent par rôle occupé | 4 | 1 | 11 |
| Un précédent par rôle et mêmes rôles laissés libres que dans un essai réussi | 4 | 0 | 12 |

Une abstention laisse l’effet indéterminé. Elle ne prédit pas une séparation. Le critère le plus sélectif qui conserve les quatre déplacements du L5 retient seulement 14 des 21 bons déplacements reconnus par la prise seule au L2 et 19 sur 20 au L3. Au L3 il évite aussi une anticipation suivie d’une immobilité. Le transformer en interdiction générale ferait perdre de bons essais.

## Ce que les calculs communs apportent

- **P08, C01 et C24** réattribuent le rôle à partir des marques et des relations avec la direction demandée, en conservant les sources. Aux gestes 273 à 276, les gestes 165 et 191 fournissent chacun un appui. Au geste 278, la deuxième prise est sollicitée en sens contraire. Le geste 165 reste un appui pour la première, aucun précédent positif ne couvre la seconde. Au geste 310 une prise est libre et cette absence n’a pas été observée dans la même relation pendant un succès antérieur.
- **P18** énumère les sous-ensembles qui peuvent se déplacer d’un pas sans sortir de la grille ni se superposer. Les murs et les autres règles mécaniques restent à éprouver. Au geste 278 six affectations sont compatibles avec ces deux contraintes.
- **P26** compare les prévisions aux positions publiques de tous les acteurs et caisses. Une seule affectation explique le retour du geste 278. Dans le vecteur `100`, l’acteur commandé a bougé, la caisse et l’autre acteur sont restés sur place. Cela réfute le mouvement collectif pour cet essai. Cela ne prouve ni la nécessité d’un partenaire particulier ni la perte de la loi de mouvement antérieure.

## Suite active

Conserver la preuve antérieure avec son contexte. En cas d’appui incomplet, limiter l’engagement à un geste observable et opposer le déplacement collectif, le départ isolé et l’immobilité. Si une seule affectation explique tout le plateau, reprendre sur celle-ci. Une ambiguïté ou une lecture manquante ne doit pas réécrire la connaissance. Mesurer en continu depuis le L1 le maintien des quatre crédits, la reprise au geste 278 ou la première divergence préalable, et le premier progrès effectif du L5. Vérifier indépendamment le transfert sur une seconde famille avant de retirer le calcul spécialisé.

Le diagnostic ne modifie pas GSR en production. Il ne donne aucun crédit supplémentaire et ne qualifie aucune phrase du Resolution Summary.
