# Cycle 16 · Aura ancrée et conservation du rôle

Ce cycle part de deux observations publiques. Le Barde seul épuisait le budget d’un couloir coudé parce que ses points d’aura faisaient apparaître le sol comme une collection de motifs. Dans CGWL, le berger est entouré d’une zone continue et la distance au berger conditionne un effet de protection. Les deux jeux utilisent une étendue centrée sur un corps, avec des conséquences différentes. Les cartes et les niveaux SS10–SS25 sont restés en réserve.

## Contrat DRM et moteur

Le contrat natif distingue le **corps observé**, le **contour lié au corps** et le **substrat visible**. Pour un contour ponctué, SIC cherche un motif unique compatible avec la position du corps. Les points, leurs intervalles et le contraste perpendiculaire au contour sont mesurés séparément. Cela écarte en particulier le complément de l’aura qui peut prendre l’apparence d’un contour de couleur mur lorsque l’acteur se déplace. Si deux lectures restent possibles, la vue brute reste disponible. Le corps, les dispositifs et les destinations déjà liés sont protégés. Une projection de terrain utilise uniquement la couleur concordante des pixels non couverts du même support. Les tickets et les mesures de retour restent ancrés à l’observation brute.

Le contour continu de CGWL utilise la même géométrie carrée et exige une largeur unique et des côtés continus. Le passage de la géométrie à une règle fonctionnelle continue de relever des retours publics de CGWL. Une aura ponctuée reconnue par SIC établit sa portée visuelle. L’effet d’un chant et l’effet protecteur d’un champ demandent chacun leur propre preuve. [Contrat DRM](../../../src/sic/anchored-aura.drm.json) · [Mesure commune](../../../src/sic/anchored-aura.ts) · [Consommateur Barde](../../../src/sic/observed-actor-composition.ts) · [Consommateur CGWL](../../../src/sic/guarded-ferry.ts)

Dans le monde à deux acteurs, le vrai changement de sélection fait apparaître l’aura et SIC conserve les deux corps dans sa lecture. Le vrai déplacement rattache le contour à la nouvelle pose. Resélectionner le partenaire retire le champ. Les tests modifient aussi la palette, le rayon, l’espacement et la coupure du contour. Ils incluent une cible décalée, un support structuré et un champ continu interrompu. [Tests et témoins publics](../../../tests/sic-anchored-aura.test.mjs)

## Comparaison à budget égal

| Banc natif | Référence précédente | Moteur avec aura |
| --- | ---: | ---: |
| Huit couloirs du Barde | 2/8, 471 gestes | 8/8, 94 gestes |
| Douze départs usuels, de un à cinq acteurs | 12/12, 220 gestes | 12/12, 220 gestes |
| CGWL depuis N1 | 1 niveau en 15 gestes | 1 niveau en 15 gestes |
| Relève par chant avec destination verrouillée | 0/1, 64 gestes | 0/1, 64 gestes |
| Relève par poids, trois à cinq acteurs | 0/3, 192 gestes | 0/3, 192 gestes |

Les traces des douze départs usuels, dont les commandes et empreintes des vrais retours, sont identiques. Le rejeu CGWL N1 conserve les quinze commandes, les familles de décision, les déplacements et les empreintes de trajectoire. Les huit couloirs du Barde déplacent le champ à travers plusieurs orientations et deux symétries. Ils mesurent le transfert de la lecture du terrain à partir d’une topologie connue. Le changement de propriétaire et les effets du champ sont éprouvés séparément, par les retours physiques décrits dans les tests. [Moteur `4e794dc6`](https://github.com/yannick-fontan-1981/sra-playground/commit/4e794dc6a8ef9683aef4ac229ddd42d829e2d49f) · [Campagne de régression des 100 jeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46435398108)

Dans la relève par chant, sélectionner le Barde puis avancer déplace passivement le Guerrier sur sa destination, qui est aussi la commande de la porte. Le Barde peut ensuite gagner sa destination en continuant à avancer. Le vrai témoin gagne en sept gestes. Le premier écart entre les deux moteurs survient au geste 18, où le même fournisseur d’interactions essaie l’est au lieu de l’ouest. La nouvelle lecture change donc l’exploration. La chaîne portée → déplacement du partenaire → ouverture → traversée reste hors des deux plans gagnants.

## Obligations des seize ouvertures

Les besoins proviennent du diagnostic existant. Chaque ligne indique le plus haut niveau de preuve actuellement atteint. La couverture complète demande des cas où retirer l’élément ou changer l’ordre rend la suite réellement impossible, puis une décision autonome qui utilise cette différence. [Diagnostic SS10–SS25 N1](ss10-ss25-n1-blocages-et-oracles.md)

| Besoin | Correspondance dans les ouvertures | Preuve actuelle et point suivant |
| --- | --- | --- |
| Réidentifier un sujet sous un nouveau marqueur ou après un déplacement imposé | SS10, SS18, SS20, SS23–SS25 | Le Barde garde sa pose logique sous un changement d’aura et SIC conserve un pair. Il reste à faire réapparaître des sujets partiellement occultés après un transport ou une pression, et à vérifier le prochain geste utile. |
| Séparer la destination de sa forme et de l’état du verrou | SS19, SS23–SS25 | Le monde construit produit fermé → ouvert → fermé à coordonnées constantes. Le centre change et les quatre coins gardent la même identité. Le témoin qualifie le jeu. Il reste à faire enregistrer la destination sous verrou et à vérifier sa consommation après déverrouillage dans SIC. |
| Attribuer les pouvoirs et les mouvements imposés | SS10, SS12, SS13, SS17, SS20–SS23, SS25 | Poussée unitaire ou en file, chant sélectif, première cible et mouvement passif ont des contrastes physiques. Il reste à maintenir en mémoire qui commande, qui se déplace et quel pouvoir s’est réellement déclenché quand les événements arrivent ensemble. |
| Produire puis conserver ou déplacer un appui | SS10, SS12, SS15–SS17, SS20, SS22, SS25 | Avec la même commande du Barde, l’appui libre avance et l’appui occupé reste. La preuve dans SIC doit inclure la traversée suivante et la réutilisation de l’appui après départ. |
| Passer le maintien à un autre acteur ou à un poids puis le terminer | SS11, SS16, SS17, SS20, SS22, SS23, SS25 | Les trois circuits de relève ont des solutions physiques et SIC ouvre les voies. Le cycle 15 a montré le premier pas de libération suivi d’une reprise de l’exploration. Le prochain test retire un remplaçant ou inverse le départ pour vérifier la dépendance du dernier trajet. |
| Composer plusieurs effets successifs, avec plusieurs contrôleurs | SS10, SS13, SS16, SS17, SS21, SS22, SS25 | **384 configurations physiques** croisent la portée, les groupes de deux à cinq acteurs, le rôle déplacé, trois exigences de pression et deux polarités. Selon ces conditions, le chant déplace le partenaire sur une commande et la porte s’ouvre, se ferme ou reste en place. Il reste à faire consommer cette permission dans la traversée suivante. |
| Choisir l’affectation et abandonner un essai réfuté | SS14, SS15, SS18, SS19, SS21, SS24 | SS14 est le contrôle positif historique. Les deux générations du noyau optique sont confrontées à deux reflets interdépendants. La plus ancienne signale la première obstruction et la récente peut signaler les deux. Il reste à faire poursuivre l’enquête quand un retour n’expose qu’une cause parmi plusieurs. |

Les nouveaux tests d’obligation commencent dans des mondes indépendants des niveaux réservés. Ils reproduisent la physique déjà existante. Le prochain lot doit combiner une destination verrouillée, un champ qui change de propriétaire et un appui dont le transport dépend de l’occupation. Le contrôle par retrait isole chaque condition avant de les recombiner. [Tests d’obligation](../../../tests/sic-world-obligations.test.mjs) · [Mondes et limites du cycle 15](cycle-15-un-a-cinq-acteurs.md)

## Reproduction

    node --test tests/sic-anchored-aura.test.mjs tests/sic-world-obligations.test.mjs tests/sic-solo-destination.test.mjs
    node scripts/sic-roster-world-cycle.mjs native aura avant.json af481850
    node scripts/sic-roster-world-cycle.mjs native aura apres.json
    node scripts/sic-roster-world-cycle.mjs native aura-relay relais-avant.json af481850
    node scripts/sic-roster-world-cycle.mjs native aura-relay relais-apres.json
    node scripts/compare-source100.mjs . . cgwl.jsonl source:CGWL 1 1 160

Les huit salles d’aura varient l’orientation et le sens du couloir avec la même topologie. Leur budget est de 64 gestes et 180 secondes actives, depuis une instance neuve qui expose uniquement l’interface publique. Le témoin physique sert sur une instance séparée.

## Régressions historiques

TypeScript et les 11 tests ciblés passent. Les **100 jeux historiques conservent 636 niveaux et 15 254 gestes**. Les 100 lignes de synthèse sont identiques à la campagne précédente de `e782ba13`, y compris les deux écarts physiques DC22 et ELAS vis-à-vis de l’ancienne référence commune. Les 20 lots ont pris 11 min 17 s jusqu’à la fin du run, avec un pic de 20 rejeux simultanés et 98 min 25 s cumulées dans les étapes de rejeu. [Campagne aura](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46435398108) · [Campagne précédente](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46429989060)
