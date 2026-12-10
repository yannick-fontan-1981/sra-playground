# CWSE — préparation du producteur propre

Source lue : main `966661d1a2537918c5bb9be20f980efafdabd2ef`, directional-reception.ts blob `99ed090f03c72dd0b133f19f4fd3d092842c739e`. Reçu F relu : 6 niveaux, 195 actions, répartition 4,5,40,31,36,79 ; note historique 1,7/5 sur trois échantillons, inchangée.

Cas suivis : A1 essai initial non mesuré ; A4 dial et couleurs réelles ; A195 (L6, action79) sept récepteurs déjà corrects, un seul recoloré sur place, faisceau vers la droite. Le compteur total de huit récepteurs ne désigne pas huit discordances.

Le nouveau producteur `choice-reception-clarity.ts` garde le résultat booléen du contre-factuel d'omission. Il capture les pièces avant/après, leur couleur et celle du récepteur depuis la projection native retenue, sans lancer une nouvelle recherche. Check situe le curseur, le faisceau, les pièces déplacées ou recolorées et le compteur attendu. Le choix et la projection sont inchangés.

Contre-exemples locaux : un récepteur restant ne devient pas huit discordances ; suffixe gagnant sans le geste ne devient pas une nécessité ; aucune mutation de la projection ; essai inconnu non présenté comme acquis ; vrai changement de couleur ; preuve future refusée. Six tests passent avec la grammaire publiée. Le test bleu→rouge de la dernière action est un exemple construit : sa couleur doit être vérifiée dans le prochain reçu natif avant d'être créditée à A195.

Statut : préparation seulement, aucune nouvelle note, admission ou preuve native. Prochaine action : intégrer avec DNOI/LOGI/M0R0, rejouer les quatre depuis L1, comparer toutes les traces et relire CWSE dans l'ordre. Les Observed communs et les noms de directions diagonales restent des cas pour l'intégration commune si le nouveau texte perd un détail utile.


## Complément avant le premier rejeu du lot

Les195actions F ont maintenant été relues dans l'ordre, chaque Why/Check/Observed hérité séparément. Les principaux retours temporaires sont A40 (L3a31),A64/A68 (L4a15/a19),A93/A110/A113 (L5a13/a30/a33),A135/A145/A157/A170/A183/A184/A188 (L6). Le récepteur quitté doit rester identifié et son rétablissement doit rester une prédiction du plan.

Le producteur composé situe désormais chaque perte et chaque prochain raccord, avec le délai extrait du suffixe réellement choisi. À A40, il indique la perte du raccord row7,column6 et sa restauration projetée après deux commandes supplémentaires. Le cadrage prévu compare curseur, pièces, récepteurs et contrôles du faisceau ; les retours utilisent une animation mesurée ou les deux plateaux publics stabilisés.

Les comparaisons du premier geste capturent aussi les autres départs testés et leur échec en conservant les mêmes commandes ultérieures. Il ne s'agit pas d'une preuve que toutes les autres routes échouent. Exemple F A11 :12autres départs manquent le raccord visé lorsqu'on conserve le suffixe ; le récepteur et le délai restent indiqués.

Neuf contre-exemples locaux passent : omission complète/incomplète, déplacement/couleur, essai non mesuré, orientation, source future refusée, perte temporaire localisée, comparaison à suffixe constant et preuve couvrant une cible éloignée. Typecheck ciblé des trois fichiers propre au producteur :0erreur. Les couleurs du test final restent synthétiques jusqu'au contrôle natif. Aucun nouveau score ni champ admis avant le rejeu puis la comparaison intégrale.

### Frontière commune conservée

- Les Observed génériques en pixels ou simple victoire perdent les lieux, couleurs et bornes de preuve des observations héritées ; ils restent orange.
- Les directions diagonales sont composées vers la cellule voisine plutôt que «up and right». Conserver orange si cette formulation impose un effort supplémentaire ; proposer un terme directionnel diagonal à l'intégration de la grammaire.
- Les deux démarches communes A9 etA10 conservent leurs producteurs. Leur explication et leur retour doivent être relus dans le nouveau journal, sans créditer la correction du producteur CWSE à ces familles.
