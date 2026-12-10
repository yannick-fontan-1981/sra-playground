# Lot 4 — reprise des cas communs

Les corrections privées et leurs reçus restent attachés aux SHAs individuels de l’index. Les textes exacts, faits, images et jugements restent rattachés aux sources natives individuelles de [l’index](review-index.json). Ce dossier prépare le rapprochement des cinq lots ; il ne modifie ni grammaire commune, ni rendu, ni registre d’admission.

Une présence mécanique de phrase ne vaut pas qualification. Why, Check et Observed doivent être admis séparément, seulement si le nouveau texte est plus clair, fidèle et traçable que l’héritage de la même action. Les cas non résolus conservent l’orange.

## Priorités GRIL / GARE / PIPE

| Cas | Lacune qui subsiste | Preuve et contrôle proposé |
|---|---|---|
| GRIL L6 A40–42 → A43 | « piece moved » confond le contour blanc du sélecteur supérieur avec une forme du champ. Le lien avec la comparaison suivante reste implicite. | Tester le rôle visible du sujet préparé : le contour passe entre les contrôles et le catalogue du bas change. Garder le but réellement utilisé par la règle préparée ; ne pas le remplacer après coup par celui de A43. `preview.peers=[]` interdit d’affirmer que des pairs suivis restent fixes. Les trois champs de A40 restent orange. |
| GRIL A48–49 / A57 | Une carte manque de rang visible ; deux indices de couleur distincts sont nommés « cyan ». | Calculer le rang depuis les boîtes retenues et le comparer à l’image. Tester les indices de palette 9 et 10 simultanément. Ne pas étendre au Why l’admission séparée du Check de A57. |
| GRIL A57 / A60 / A63–64 | Le premier déplacement ne prouve pas encore la distinction projetée après plusieurs gestes. | Le producteur privé distingue déjà un déplacement immédiat et une vue nécessitant deux ou trois déplacements. Observed doit lire les faits `sic.catalogue-return.v1` : mouvement mesuré, arrangements encore compatibles et exclusion non encore obtenue. |
| GARE L5 A39 → A41 ; A44 → A47 ; L6 A52 → A54 | Les réceptions sont reliées au choix, mais « carrier / cell / transfer » perd train / rail / bras de transfert et les cascades sont denses. | Lier un nom visuel à l’objet suivi. Pour A39, les horizons de deux et quatre gestes partent tous deux **après A39** : première réception à A41, remplissage terminal prévu après quatre gestes. Ce n’est pas quatre gestes de plus après la réception. Les retours futurs vérifient le rejeu ; ils ne deviennent jamais une preuve disponible avant A39. |
| GARE A1–16 | Why et Check restent absents dans les familles communes initiales. | Reprendre leurs faits et textes hérités sans spécialisation par identifiant de jeu. Qualifier séparément question expérimentale, sujet visible et retour attendu. |
| GARE Observed | Nombre de pixels et confirmation générique perdent réceptions, charges, places et frame gagnante. | Lire le retour observé `sic.rail-transfer-return.v1`, pas la projection. GARE conserve tous ses champs orange jusqu’à qualification des repères et retours. |
| PIPE L3 A13 | Le contact animé final manque de Why et Check composés satisfaisants. | Reprendre le producteur commun sur ce geste ; ne pas inférer sa raison à partir de la victoire ultérieure. |
| PIPE L5 A49–51 / L6 A84 | « the earlier action » ne permet pas de retrouver la mesure de rotation. | Le témoin discriminant est conservé : A49 renvoie à A42 ; A84 à A61. Afficher le numéro public de ce témoin, même s’il n’est pas l’observation précédente. Tester ce cas séparément des continuations de lot. |
| PIPE retours de lot | 48 des 83 reçus radiaux n’exposent pas `observationFacts` par action. | Capturer chaque retour au bon geste. Ne pas attribuer aux actions précédentes les faits du dernier geste d’un lot. La cause de cette absence reste à établir. |
| PIPE A84 | « completed level 6 » perd la preuve du raccordement visible. | Le retour de complétion contient la frame gagnante, les orientations attendues et `everyOpeningPaired`. Raconter cette mesure et la progression officielle séparément. |

Les cas et tests détaillés sont dans `gril/review-2c1678a3.json.gz`, `gare/review-ed3accf7.json`, `gare/first-reception-verification.json` et `pipe/review-822f7bb7.json.gz`.

## Autres familles privées : preuves à rendre lisibles

| Jeu et actions | Distinction à préserver | Prochain contrôle utile |
|---|---|---|
| CN04 A7, A202→203 | Témoin de rotation antérieur ; repère courant du contrôle. | Remplacer « origin of footprint » par un repère visible fondé sur la boîte. La sélection ancienne ne prouve pas le déplacement actuel du contrôle. A7 doit ouvrir le témoin A5, sans simple « earlier action ». |
| CRAF A15 / A17 / A24 puis A91 / A94 / A99 | Une case est vide avant le chargement ; elle ne reste pas vide après. Le consommateur futur d’un intermédiaire n’est pas toujours retenu. | Le correctif privé dit « is empty » et conserve stock/symbole solide. Pour les liens encore manquants, retenir au moment du plan le chemin vers le consommateur et sa preuve. Ne pas déduire cette finalité en lisant la fin de la résolution. Ce complément de preuve propre reste à raccorder au récit commun. |
| FOGW A1, A48 / A54, A58, A70–72 | Position non vérifiée, retour au départ, maintien temporel et réception encore incertaine. | A70–72 nomme le porteur blanc courant et le support bleu. Le bleu ne prouve pas une réception. Observed doit conserver les retours au départ, l’effet de l’attente et le changement de demande pendant la victoire A72. |
| GABA A1–14 | Accroche, orientation et libération observées sont distinctes des cellules projetées. | Vérifier le pivot ligne 1 / colonne 9, les cellules finales ligne 1 / colonnes 2–4 et l’acteur en colonne 5 avant libération. Ne pas extrapoler la revue des 14 premiers gestes aux 447 actions. |
| HANO A43→44 puis A55–60 | Sélection d’une pièce et placement sont distincts. | A43→44 libère la pièce large de 19 pixels pour le transfert suivant. Le retour final doit montrer les quatre pièces du plus large au plus étroit. A47–54 reste hors portée relue. |
| HPDL A26→27, A32→33 | Palier immédiat et réglage final ne sont pas le même effet. | Capacité 1→2 puis 3 ; cyan→rouge puis rouge→gris clair. Observed doit raconter les valeurs mesurées, sans attribuer le réglage final au premier clic. |
| MIND A69→75→81 ; A70–76 | Témoin durable, essai comparé, saisie et soumission sont distincts. | A75 cite l’acceptation A69 ; son retour justifie A81. Les 52 essais de A70 sont comparés par le calcul. La borne 155 est conditionnelle au rejet de l’essai complet après soumission ; le retour de A75 laisse effectivement 104 réponses à A76. Garder « among the compared trials » pendant les saisies suivantes. |
| PORT A104→105→110→111→114–116 | Une arrivée d’animation n’est pas un plateau final stable. | A104 retient la nouvelle paire `19,15 / 31,19`. À A116 : `landed=null`, `stableBoard=false`, `animationArrivalFrame=1`, puis six niveaux terminés. Le lecteur commun doit conserver ces distinctions ; la capture et le formatage propres peuvent aussi devoir être complétés. |
| S5I5 A147 / A218 | Hypothèses avant rotation et sens réellement mesuré restent séparés. | Un Check à deux destinations, puis le retour du quart de tour. À A218, comparer la même barre bleue alors que le marqueur reste fixe. |
| SC25 A122–123 / A139–140 / A152–153 | Tir, ouverture, approche de recharge et contact terminal sont distincts. | Lire l’ouverture mesurée. Marcher vers la recharge n’augmente pas encore la jauge. À A153, la progression officielle ne prouve pas à l’avance une règle de contact encore incertaine. |
| SERI A18 / A29 / A54 | Repères des cartes, relations des sous-suites et sondage final. | A18 distingue carte grise de référence et carte colorée. A29 garde période de couleur, contour horaire et remplissage alterné. A54 reste un sondage réussi, sans règle connue rétrospectivement. Les douze Observed strictement inchangés sont qualifiés séparément. |
| TICT A6 / A16 / A34 / A40 / A46, A48→49, A58 | Dernier départage appliqué, nouvelle grille et ligne diagonale. | Vérifier le véritable critère des ex æquo. A49 ouvre une grille après A48 ; chaque grille n’est pas un niveau officiel. A58 doit nommer la diagonale avec ses cellules. |
| WA30 A612–613 | Les positions d’une réserve gardées dans le préfixe protégé sont anciennes. | Le texte privé les étiquette désormais comme anciennes. Rafraîchir les faits courants avec le témoin A610 / révision 611 ; ne pas inventer un témoin A611/A612. Les Why concernés restent orange tant que cette connaissance courante manque. |
| ZIPP A69 / A83 / A101 | Origine courante, nouveau lien, accès aux cellules restantes et fin prématurée. | Localiser le témoin de connectivité. À A83, atteindre la fin laisse 18 autres cellules, 19 en comptant la destination. Une route complète trouvée ne prouve pas que toutes les alternatives sont impossibles. |

Le dossier `series05-common-handoff-b525faab.json` distingue explicitement lecteur commun d’Observed et éventuels compléments propres de capture/formatage. Aucun de ces compléments n’est déclaré terminé par ce lot.

## Producteurs communs conservés sur F

| Jeu | Cas | Test à rapprocher des autres lots |
|---|---|---|
| AS66 | Pièces couplées, cavité, L9 A147–161. | Nommer chaque pièce concernée et l’effet attendu, puis raconter la place réellement libérée. Garder les inconnues au moment du choix. |
| LS19 | A315→317→320→322/324→325. | `framedChoiceRationale` sert aussi LS20, WA30 et TR87. Distinguer réserve courante 4, réserve restante 3 après A315 et réserve projetée 19 à l’arrivée à la station ; le trajet projeté compte six déplacements avec recharge. A317 mesure 2→22 sans prouver une orientation changée. Préserver l’accès à la sortie. |
| SKBN | A88–94 et dernière occupation. | `transport-contact` sert aussi SK48. Nommer caisse, direction, position de poussée et destination ; la marche préparatoire n’est pas une poussée immédiate. |
| SS02 | A227 puis A243–252 ; A525. | La route projetée compte 86 gestes, avec poussée au rang 25 au-delà du préfixe engagé de 16. Distinguer projection et commandes exécutées ; conserver la barrière réellement ouverte à A525. |

Ces quatre revues restent attribuées à `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Une extraction d’artefact F ne crée pas une nouvelle source d’exécution et ne vaut pas rejeu.

## Ordre de reprise

1. Rapprocher les fonctions et cas avec les quatre autres lots et désigner un responsable par modification commune.
2. Commencer par GRIL L6 A40–43, GARE L5 A39–41 et PIPE L5 A49 : identité visuelle, horizon causal, preuve antérieure.
3. Conserver les jugements par champ et par texte exact. Tout texte modifié par la grammaire doit être relu ; aucune admission ne se transmet automatiquement.
4. Tester les distinctions sémantiques ci-dessus, puis rejouer depuis L1 les familles touchées aux budgets F. Comparer parcours, retours, préfixes et chronologie des preuves. Pour GARE/PIPE, conserver les booléens bruts d’effets et le contrôle physique complémentaire : l’index 9 compte des preuves.
5. Vérifier dans Playground les images, liens et couleurs de chacun des trois champs. Les inspections natives du lot ne remplacent pas ce contrôle du rendu commun.
6. Mettre à jour les admissions qualifiées, effectuer le contrôle commun de continuité SIC et la campagne complète prévue, puis publier après le rapprochement des cinq lots.

**Prochaine action précise :** reprendre le rôle du sujet préparé de GRIL A40 et son lien avec A43 depuis les preuves du dossier `gril/`, en conservant l’orange sur toute ambiguïté restante.


## Dernier delta privé WA30 et frontières conservées

Le complément `source-identity-d34b1d49.json` rattache la formulation « in front of » aux positions et à l'orientation retenues par SIC, ainsi que les réfutations A558/A559 à leurs tuples [cellule, bord] et au retour antérieur exact. Ce correctif reste dans le producteur privé. Aucun ajout à la grammaire ou au rendu commun ne lui est attribué.

A570 conserve une limite distincte : les valeurs 4/4 sont des codes de bord issus de `rest_shell`, sans cellule conservée pour expliquer la divergence. Elles ne sont ni un comptage de pièces ni une preuve d'absence de changement. A612–613 ne fournissent pas les positions externes courantes ; ces lacunes restent orange dans la matrice. Les positions présentes dans une ancienne preuve doivent rester décrites comme anciennes.
