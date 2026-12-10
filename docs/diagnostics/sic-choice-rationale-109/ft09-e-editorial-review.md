# FT09 E — admission éditoriale des trois canaux

## Source et résultat

Le reçu natif propre est figé sur `d634ed055be4d381f9fcf57d31f436cc0c84a3a8` : six niveaux, 75 commandes, préfixes 4/7/14/16/21/13, toutes les commandes et observations publiques identiques au témoin retenu. Les 75 captures avant commande ont été recoupées avec leurs exécutions et leurs retours acquis. La preuve compressée est `ft09-e-editorial-source-proof.json.gz` ; elle conserve aussi le lecteur et ses empreintes. Ce contrôle local complète la campagne distante [48378843208](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48378843208), sans se présenter comme son rapport final.

Les deux lectures couvrent les **225 phrases exactes** : l'agent de qualification a lu 1–41, la revue principale 42–75. Chaque jugement conserve le texte hérité, le texte composé, son empreinte, les faits, les références et les questions pourquoi/comment/où/quand. La note indépendante a aussi relu les 75 triplets et confirme les défauts retenus.

| Canal | Composé et admis | Héritage orange conservé | Absence d'affichage |
| --- | ---: | ---: | ---: |
| Raison | 68 | 7 | 0 |
| Attente | 75 | 0 | 0 |
| Résultat | 69 | 6 | 0 |

Ces compteurs décrivent la **reclassification des reçus E par ce catalogue ultérieur**. Le registre vide de la campagne E au moment du gel n'est pas réécrit. Ce ne sont pas encore des compteurs constatés sur le site livré. Le test `sic-ft09-e-editorial-admission.test.ts` reproduit les 225 présentations avec leurs références antérieures, leur texte exact et leur couleur logique.

Les raisons 5/12/13/26/27/28/29 restent orange. Cinq départages omettent de filtrer d'abord les candidats par nombre de motifs ; 12/13 omettent une exigence blanche qui impose orange, et 26 cache deux exclusions orange déjà satisfaites. Les résultats 4/11/25/41/62/75 ne conservent que le niveau terminé : ils perdent une vérification physique utile de l'héritage. Le compilateur refuse ces phrases même si elles sont grammaticales et liées à un reçu.

## Actions 63 et 64 : le motif, le clic et la preuve

Le repère est **le centre coloré de chaque petit motif**, pas une couleur choisie arbitrairement après le clic. Avant l'action 1, SIC compare les correspondances possibles entre les petits motifs et le champ. L'alignement retenu explique 28 relations sur 32 vérifications, trois des quatre motifs entièrement ; la référence constante en explique 20. Le reçu conserve un seul meilleur ajustement. La même règle est ensuite réutilisée avec ses preuves : un carré blanc demande la couleur du centre, un carré gris demande une couleur différente, à la même position relative dans le grand champ.

À **63, niveau 6**, le carré blanc au-dessus du centre vert du motif `(48,50)` impose le vert à la cellule jaune `(48,42)`. La marque suggère que le clic change aussi sa voisine supérieure. Une autre exigence demande pourtant que cette voisine reste différente du vert. La raison explique donc le compromis : le test doit mesurer l'effet de deux cellules ; le clic déjà prévu `(48,34)` doit rétablir la voisine au jaune tout en préservant le nouveau vert de la cellule sélectionnée. L'attente annonce le test ; le résultat constate les deux changements et la conservation du reste. La restauration ultérieure n'est pas réécrite comme une preuve préalable.

À **64**, le motif `(24,34)` impose le vert à la cellule jaune `(24,42)`. La marque vise le voisin supérieur, qui est lui-même un motif et doit rester inchangé. Le retour de 63 confirme le type de contrôle ; l'attente vérifie donc une seule cellule et la préservation du reste. Le lien à 63 résout un véritable numéro de commande publique, pas un numéro de révision d'observation.

Dans l'interface : lancer FT09 depuis le niveau 1 jusqu'au niveau 6, ouvrir **Resolution Summary**, choisir **Level 6**, saisir **63** ou **64** dans **Action number**, puis **Go to action** et **View pattern proof**. Le panneau montre les motifs, les centres, les correspondances et les vues avant/après. Le lien à l'acquisition de l'alignement ouvre l'état public précédant l'action 1. La vérification sur la prochaine livraison est encore requise.

## Gardes et réutilisation

Le catalogue emploie 75 gardes conservateurs correspondant aux branches réellement lues. Ils retiennent les rôles des symboles, l'alignement, les nombres de contraintes et de témoins, la population des concurrents, l'effet connu ou inconnu et les réparations temporaires. Les couleurs, les coordonnées absolues, les identifiants de session et les numéros d'action ne servent pas de liste d'autorisation. Les clauses doivent en plus avoir la forme relue. Modifier le nombre de motifs d'une autre population, retirer une restauration, changer les rôles des symboles ou perdre une preuve refuse l'admission correspondante.

Les neuf producteurs et composeurs sont liés aux empreintes de E. Les deux modules d'admission présents dans l'instantané historique ne produisent pas la phrase ; leur évolution est vérifiée séparément par les tests d'admission indépendante. Aucune empreinte d'un producteur changé n'est rafraîchie pour lui transférer une ancienne revue. Les revues C/D restent archivées, et toute correction F demandera de nouveaux reçus natifs et une décision explicite sur ses textes.

Les contre-épreuves changent la couleur de référence, déplacent ou tournent le motif, retirent un témoin d'effet, modifient la réparation planifiée ou contredisent le retour. Elles vérifient que le fait déterminant change effectivement la phrase et que le résultat ultérieur ne réécrit pas l'attente capturée avant commande. Les 27 contrôles FT09 ciblés passent ; les tests de compatibilité des catalogues C/D et de séparation des canaux passent également.
