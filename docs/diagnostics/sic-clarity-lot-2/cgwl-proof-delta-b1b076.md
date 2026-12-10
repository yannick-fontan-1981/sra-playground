# CGWL — protection visible et preuve de la livraison

## Source et périmètre

Source native `b1b076c9b4acbc7933f5737bfeaee02f15d1b74f`, [run 48488819982](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48488819982), artefact16374421721 (SHA256c9b6b52cabf84ececadcdf585652173b9922631867e3f39a040352befe977fa0). **6 niveaux,167 actions**, préfixes15/16/15/18/61/42 et trace complète identiques àF.

La lecture complète des167triplets surc410 est conservée, avec le delta textuel98. Les501champs composés,501hérités,167faits et167commandes ont été comparés et sont strictement identiques sur98,a988,b1. Le présent delta porte sur les preuves, pas sur de nouvelles phrases. Les verdicts de champ sont dans `cgwl-proof-delta-b1b076.json`.

## Résultat de la revue

**3,6/5** : clarté3, fidélité3,5, continuité3, preuves4, couverture4,6. Note précédente98:3,3/5. La différence vient des preuves effectivement ouvertes. Les52moments mécaniques sont complétés par16moments manuels :62/68ont un triplet composé et des références retenues. Cette couverture de présence ne vaut pas qualification sémantique.

Propositions distinctes : **Why107 favorables /60orange ; Check149favorables /18orange ; Observed0favorable /167orange**. Aucun enregistrement du registre commun n'a été modifié. Les avis favorables ne sont pas des admissions blanches.

## Défaut et correction

En98, les objets stationnaires protégés pouvaient disparaître de l'image de comparaison. En a988, la zone ajoutée pouvait dépasser le plateau (bord−4 ou68) : le validateur refusait ce cadrage, puis un petit recadrage de la pièce contrôlée prenait sa place. La correction propre à la famille borne uniquement le rectangle de preuve aux pixels observables. Le rayon et le carré utilisés pour décider restent inchangés. Les fins A125/A167 conservent exactement la frame gagnante native avec un cadrage plus large.

Huit paires changent : A105(36×45),113(37×41),125(41×46),128(41×45),129(37×45),147(36×45),155(37×41),167(41×46). Les159autres paires sont identiques à98. Les12paires A31,58,64,105,106,113,125,128,129,147,155,167 ont été ouvertes, ainsi que les9frames A125 et8frames A167. Les planches conservent B/R=retours publics et P/Q=preuve acquise. Aucun contrôle navigateur n'est crédité.

## Même action, texte hérité et composé

### A105 — niveau5, action41

Hérité : "Setting down the dark gray passenger frees the controlled piece to pick up the light gray passenger next."

Composé : "The release of the dark gray object frees the carrier at pixel (49, 33) to prepare the pickup of the light gray object at pixel (53, 29). The selected route keeps the dark gray object at pixel (53, 13) and the light gray object at pixel (53, 29) within the square of the carrier at pixel (49, 33) to protect them. The projected arrangement preserves the separation of the green object and the light gray object. The retained route has 21 remaining commands."

Le lien manquant était la libération de la pièce contrôlée avant la prochaine prise, avec les deux passagers sous la protection du carré et le troisième séparé. Le cadre visible inclut maintenant les partenaires immobiles. Faits SHA256 `f6d718591edc345b6877f87dcc8966ef79605e7260f21b6dfc8f737e68b79ded` ; preuve `b8f4dd41add43ff9ccbae5ca976a949dbc50fe2cb2e18f7867cebf7e9eba8059`. Le reçu de retour confirme la dépose et la pièce libre ; le simple compte de pixels composé ne conserve pas cette conclusion, donc Observed reste orange.

### A128 — niveau6, action3

Hérité : "The current plan uses 2 moves to reach the light gray passenger. This step uses a movement SIC has already measured. The shortest route found in the model uses 40 commands to complete the deliveries."

Composé : "The approach of the light gray object at pixel (13, 29) requires 2 moves. The carrier should reach pixel (21, 25). The selected route keeps the dark gray object at pixel (13, 13) and the light gray object at pixel (13, 29) within the square of the carrier at pixel (21, 25) to protect them. The selected route keeps the light gray object at pixel (13, 29) and the green object at pixel (13, 45) within the square of the carrier at pixel (21, 25) to protect them. The retained route has 40 remaining commands. The selected route requires the fewest commands among the tested routes."

La position à atteindre et les deux mouvements d'approche sont liés aux deux paires qui doivent rester protégées. Faits `8af09413b4850f3a5094486d56e80631fb5c960b061318971a3f367c98ece007`. La nouvelle comparaison41×45 contient les trois passagers et le bord visible du carré. Les coordonnées du texte sont celles des faits capturés, converties pour l'affichage ; aucune position hors champ n'a été inventée.

### A125 — niveau5, action61

"The plan predicts that all 3 objects occupy the matching receivers after the release of the light gray object. The selected route keeps the dark gray object at pixel (53, 13) and the light gray object at pixel (53, 29) within the square of the carrier at pixel (41, 33) to protect them. The selected route keeps the green object at pixel (53, 45) and the light gray object at pixel (53, 29) within the square of the carrier at pixel (41, 33) to protect them."

La prédiction est distinguée du résultat : la frame gagnante montre la dernière dépose et les trois objets dans leurs emplacements. A125ne doit jamais être justifié par le tableau du niveau6 affiché après la transition. Les frames0à7montrent le résultat du niveau5 ; la frame8est l'entrée du suivant.

## Lacunes réservées à l'intégration commune

Les premiers15Check manquent ; les formulations d'exploration et les écarts de coordonnées du producteur partagé restentorange. AuxA76/A93, le rendu peut remplacer une relation entre objets par «Action» : garder l'identité et le lien du retour réfuté, puis vérifier A77/A94. Tous lesObservedperdent une information utile : emplacement mesuré, attachement, dépose, partenaires conservés, hypothèse réfutée ou résultat physique de la victoire.

## Actions exactes à ouvrir

A31=L2action16 ; A58=L4action12 ; A64=L4action18 ; A76→77=L5actions12→13 ; A93→94=L5actions29→30 ; A105→106=L5actions41→42 ; A113=L5action49 ; A125=L5action61 ; A128→129=L6actions3→4 ; A147=L6action22 ; A155=L6action30 ; A167=L6action42.

Export des images : run48489912881/job148957994446, artefact16374012554, digest0ee64ae0c6bfc4ca3fc81a4e5a449a7d3ee8fa09a01d0de3ae992a63124ffe97. Les chemins et les offsets des événements exécuté/acquis, hashes des lignes, faits, clauses et preuves sont enregistrés par action dans leJSON.
