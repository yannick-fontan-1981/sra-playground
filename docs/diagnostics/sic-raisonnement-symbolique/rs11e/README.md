# RS-11E · Distinguer les superpositions par intervention

Le 15 décembre 2026, GSR termine HDL2 du premier au sixième niveau en **247 gestes**. Le moteur [86841669f](https://github.com/yannick-fontan-1981/sra-playground/commit/86841669faf2d382e9d0ec44e8727ff200cda687) conserve l’empreinte des 202 premières commandes. Les six niveaux demandent 48, 41, 8, 50, 55 et 45 gestes. Le lecteur local affiche six crédits en une session depuis L1. [Partie native](HDL2.json) · [Images et commandes](HDL2.observations.gz).

## Ce qui change au premier choix

[Avant cette étape](../rs11d/next.json), le lecteur distinguait deux acteurs, trois charges et deux cibles. Il écartait la scène avant de chercher un trajet. Quatre coins du motif actif reprennent la teinte d’une cible. Ailleurs, une empreinte de poignée et des fragments de silhouette se retrouvent autour d’un motif intérieur. Ces indices justifient deux questions. Seul le retour de la commande peut confirmer leur interprétation.

| Geste du L6 | Ce que le moteur cherche à savoir | Observation et conséquence |
| --- | --- | --- |
| 1 | La couleur des coins appartient-elle à une cible sous l’acteur ? | La poussée dégage un contour complet. Le moteur ajoute la cible. |
| 2 | Un autre acteur occupe-t-il le bouton ? | Le marqueur de sélection change de site. Le troisième acteur rejoint la liste. |
| 3 | Le motif central appartient-il à cet acteur ? | Il reste sur place. Trois cases de porte s’ouvrent et trois autres se ferment. |
| 7 à 9 | Une interface accessible peut-elle changer les prises ? | Le déplacement collectif permet d’essayer la station. Les deux sens de quart de tour expliquent la même nouvelle disposition. |
| 10 et 11 | Le passage fermé peut-il servir au groupe entier ? | La disposition observée permet de prévoir le trajet si le passage rouvre. Un acteur revient sur le bouton. Les trois cases redeviennent du sol. |
| 19, 22 et 25 | L’ouverture et le transfert s’appliquent-ils aux deux porteurs et à leur charge ? | Les trois positions sont contrôlées à chaque passage. Le transfert réemploie les preuves du L1. |
| 27 à 45 | Quels appuis peuvent être abandonnés ? | La charge transportée est arrivée. Le dernier acteur peut terminer les deux placements restants sans traverser les portes. |

Le premier essai de planification vérifiait la connexité d’un acteur seul. Il laissait le passage fermé et libérait trop tôt les autres charges. Le calcul de déplacement teste désormais les emplacements du groupe à chaque translation. La recherche de marche, les transitions et l’échange sont partagés avec les autres lecteurs de poignées.

## Les preuves qui changent le choix

Le [contrôle de la trace](verify.mjs) vérifie les empreintes des images, les 45 commandes, les points de sélection et les retours. Il reconstruit les références à partir de la même session. Les [références](verification.json) sont les indices des observations, en commençant à zéro. Retirer une référence exigée par une commande empêche son admission. Cela établit une dépendance du contrôle, sans garantir que chaque référence soit logiquement minimale.

- **BCA et Inner Voice.** C01 relie les fragments observés et C24 exige la provenance de la proposition. C13 demande deux retours distincts pour le même geste. P24 autorise une conclusion commune à plusieurs histoires. Il ne permet pas d’affirmer dans quel sens les prises ont tourné. P26 retire une hypothèse contredite. Sur une image illisible, le moteur suspend le plan et conserve les acquis de déplacement.
- **Accès.** C26 et C28 font dépendre la remise en service du passage de son utilité pour le groupe. Le geste 19 dépend de l’ouverture observée au geste 3. Le geste 25 dépend de celle observée au geste 11. Rétablir le mur sur une seule des trois cases avant l’un des passages empêche la commande dans les six essais.
- **EBG.** La poussée était connue au L4 et a été observée à nouveau au L5. Le mouvement collectif acquis au L3 a également été observé au L5. Les références récentes sont celles utilisées ici. Le transfert de charge utilise les observations des gestes 23 et 41 du L1. La vérification EBG de nécessité des appuis mesurée en RS-11D n’intervient pas au L6. Conserver les appuis d’une configuration qui fonctionne ne prouve pas que chacun est indispensable.
- **Verbalisation.** Les hypothèses, les observations et les révisions sont disponibles sous forme structurée. Aucune nouvelle phrase dynamique du Resolution Summary n’a été mesurée.

### Retrait temporaire ou durable

[Tableau des 28 cohérences et 32 principes](TABLEAU.md) · [Détail local](impact.json) · [Première divergence](persistent.json) · [Méthode](impact.mjs).

Au L6, **12 cohérences** modifient au moins une phase en retrait local. **13** modifient le parcours quand le retrait est maintenu depuis l’entrée du niveau. C23 montre pourquoi il faut les deux mesures. La perte de l’association des appuis au geste 3 laisse le geste suivant intact. Au geste 10, le moteur ne peut plus justifier le trajet. Les retraits sont appliqués aux observations enregistrées et s’arrêtent à la première divergence. Ils ne mesurent aucune perte de niveau au-delà de cette divergence.

| Retrait maintenu | Première différence |
| --- | --- |
| C01, C13, C24 ou P24 | Le geste 1 n’est plus proposé. |
| P26 | Son retour ne peut plus être validé. |
| C28 | Le geste 4 n’est plus proposé. |
| C07 ou C14 | Le premier mouvement collectif disparaît au geste 7. |
| C09 | L’essai de transformation disparaît au geste 9. |
| C08, C11, C21, C23, C25 ou C26 | Le plan du geste 10 disparaît. |

Cinq des 32 principes sont instrumentés sur la série. P24 et P26 changent respectivement huit et cinq phases du L6. Les phases se recouvrent. Ces résultats ne mesurent ni une progression globale en pourcentage ni une supériorité sur une règle directe.

## Transfert et contre-exemples

Les [deux variantes exécutées](transfers.json) changent le contour, les couleurs et l’orientation. La seconde déplace aussi une cible. Le [banc d’essai](transfer.mjs) conserve les acquis des cinq premiers niveaux. Le quart de tour commence par ACTION4 et se termine en 45 gestes. Le demi-tour commence par ACTION2 et se termine en 44 gestes. Les deux cas gardent les deux explications de la rotation et réemploient les preuves de transfert au geste 22.

Les [quatre variantes de perception](negative.json) retirent l’acteur, dégagent la cible, séparent le bouton ou retirent la poignée. Le lecteur n’ajoute aucun acteur sur la seule présence du bouton. Quand la poignée manque, il ne retrouve pas l’acteur pourtant présent. Le [contrôle](negative.mjs) porte seulement sur la lecture et la première intervention.

Le [contrôle hors famille](outside.mjs) applique la même comparaison et la même révision aux [observations de SS10 et SS15](outside.json). Les deux explications restantes de SS10 L2 sont indiscernables lorsque les deux appuis sont actifs. Le contrôle refuse de trancher. Sur SS15, le mécanisme retrouve le verdict de l’échange du L4. Il distingue huit prévisions discriminantes et douze préparations sans contraste sur vingt observations de porte des L4 et L5. Cela établit une réutilisation du raisonnement sur les traces. La lecture des pixels de poignées et la planification de groupe restent spécialisées.

## Ce qui manque encore

**Geste 33.** La porte se referme. Deux pixels de poignée contaminent le motif du bouton et les trois dernières associations restent marquées ouvertes. Le [diagnostic](stale.mjs) retrouve la [signature sur sept pixels visibles](stale.json). La correction de mémoire reste à faire. Le trajet restant n’utilise plus cette porte et le garde relit le terrain avant une entrée.

**Niveau 7.** La [première image](next.json) ne déclenche aucune commande. [Éloigner seulement la charge voisine](ownership.json) rend attribuable une poignée sans changer un seul pixel de la case active. RS-11F devra départager les propriétaires possibles et distinguer l’état actuel de la porte de l’explication de son changement.

## Livraison

Les 20 lots de la [campagne de développement](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49617411510) ont duré 9 min 12 s du premier départ à la dernière fin, avec un pic de 20 lots simultanés et 89 min 41 s cumulées, installation comprise. Ces durées excluent l’inventaire initial et le contrôle final.

Les 34 jeux protégés et PRSM conservent leurs empreintes, leurs 244 crédits et leurs 11 162 gestes. SS10 et SS11 gardent huit niveaux en 562 et 325 gestes. PRSM conserve six niveaux en 26 gestes. Le contrôle de continuité réutilise 31 parties et n’en démarre aucune. Le périmètre de livraison ne représente pas tout le catalogue. La mesure native de HDL2 et les variantes sont comptées séparément.
