# Ce que SIC conserve après un retour à la grille de départ

[Voir les cinq décisions dans les grilles réelles](lecture.html) · [Première étude des 111 jeux](https://github.com/yannick-fontan-1981/sra-playground/tree/c9afb673b/docs/diagnostics/sic-causal-111) · [Refaire les expériences](REPRODUIRE.md)

**Une exploration peut être physiquement effaçable et rester déterminante pour le choix de la suite.** Le résultat le plus instructif vient d’UPST. La réussite est possible en quatre gestes à partir de la grille initiale. SIC a appris à choisir le premier de ces gestes pendant une excursion de six actions qui le ramène à cette grille. Retirer l’information acquise juste avant qu’il l’utilise suffit à le détourner de cette solution.

L’étude part de `main` au commit `55c112618`, qui contient la fusion RS-05I `5bbf04f17`. Les sources du moteur sont identiques sur ces deux révisions. Le mécanisme expérimental est dans `src/sic` sur la branche `experiment/sic-preparation`, révision moteur `b9304c569`. Aucune donnée des campagnes historiques ne lui est fournie.

## 1. Quel principe manquait au moteur ?

La [mémoire fonctionnelle](../../../../src/sic/functional-memory.ts) savait déjà transmettre un fait entre familles et le [graphe de commandes](../../../../src/sic/observed-command-frontier.ts) conservait les retours constatés. Le [raisonnement sur les compartiments](../../../../src/sic/compartment-growth.ts) exploitait déjà certaines ouvertures une fois observées. Ce qui manquait ici était une raison de tester la séparation elle-même, puis une preuve réutilisable indépendamment du choix du programme suivant.

Le [nouveau code](../../../../src/sic/boundary-test.ts) s’applique à une interface de clics, éventuellement accompagnée d’une annulation. Il intervient seulement entre essais directs encore inédits et à égalité après les critères existants.

1. **Former l’hypothèse.** Deux clics distincts, dans deux zones de même teinte, ont chacun laissé la grille et les commandes inchangées. Les zones sont disjointes en connexité à quatre voisins. Elles sont alignées, occupent plus de la moitié de deux rectangles de mêmes dimensions et se font face de part et d’autre d’une marque fine. Chaque pixel de la marque touche effectivement les deux zones. Avant toute preuve d’ouverture, une seconde marque disjointe de même couleur et longueur sur cette même séparation est exigée pour changer la priorité.
2. **Éprouver.** SIC teste un point public de la marque. Son hypothèse est que la couleur commune remplira le segment et que les deux bords resteront en place. Un changement ailleurs ou un crédit de niveau ne valident jamais cette prédiction locale.
3. **Réutiliser.** Un clic exécuté par n’importe quelle famille et observé par la mémoire commune peut établir la jonction. Le moteur garde les références des observations avant et après. À une décision ultérieure, y compris après un changement de niveau compatible, il recherche à nouveau la relation géométrique. Une seule marque peut alors suffire. La position, la teinte absolue, l’orientation et la longueur d’origine ne décident pas de l’application.
4. **Réviser.** Si les deux bords subsistent et que la jonction attendue manque, le réemploi de ce rôle est suspendu. Une ouverture observée indépendamment peut le rétablir. Si les bords disparaissent, la mesure devient illisible. Une rupture de la chaîne d’observations ou une autre interface interrompt la transmission.

Cette règle ne prouve ni la traversabilité physique, ni la cause interne de l’ouverture, ni la direction de l’objectif. Face à plusieurs marques admissibles, le premier candidat de l’ordre de lecture des composantes reste déterminant. Le mécanisme est expérimental.

## 2. Isoler l’effet de la connaissance

Sur UPST, les deux premiers essais visent les intérieurs. Le troisième, en (42, 11), ouvre entre eux une jonction. Au sixième, la grille et les commandes retrouvent leur valeur initiale. Au septième, le ticket qui vise (21, 14) cite les observations du troisième geste. La suite se termine au dixième. La session complète, depuis le niveau 1, obtient les six crédits en 63 commandes, sans réinitialisation ni annulation de récupération.

Trois interventions distinguent les causes possibles.

- **Mémoire.** Le [banc](receipt.mjs) rend indisponible la seule preuve de jonction pendant la septième décision. Les deux essais visent le niveau 1 avec les mêmes budgets et ont les mêmes six premiers tickets et retours publics. Les essais intérieurs restent accessibles. SIC choisit (42, 14), revient à la vue du troisième geste puis épuise les 36 actions sans crédit. Dans l’autre session, le niveau 1 conserve exactement l’empreinte du premier niveau du parcours complet.
- **État préparé.** Le [rejeu physique](causal.mjs) fixe les trois derniers clics et éprouve les 28 points distincts des deux essais ainsi qu’une omission, depuis le départ puis après le préfixe de six gestes. Dans les deux séries, seuls (21, 11) et (21, 14) donnent le crédit. La suite n’a donc pas besoin des six premiers gestes quand le choix utile est déjà connu. Les deux sites gagnants appartiennent à la même séparation. D’autres suites restent possibles.
- **Zone de réponse.** Le [balayage local](surface.json) teste chacun des pixels des trois marques étudiées et ses deux voisins perpendiculaires, soit 27 exécutions avec leur préfixe. Dans chaque situation les trois bandes donnent une même vue finale. La marque sert de repère. Les limites exactes de la commande restent inconnues.

Cette expérience établit la contribution de la preuve à cette décision. Elle ne démontre pas que l’ordre de lecture choisi parmi trois candidats est optimal. Les jeux ont été observés pendant la conception.

## 3. Chercher le cas qui contredit l’explication

Le [rejeu du corpus](corpus.mjs) a restitué, depuis le niveau 1, les 19 650 commandes et les 720 crédits de 111 jeux. Toutes les empreintes chronologiques de la campagne RS-05I concordent. Le banc utilise les commandes déjà enregistrées. Il peut détecter la géométrie d’une occasion, sans prétendre qu’elle figurerait dans la sélection du moteur. Il ne mesure pas les victoires d’une nouvelle campagne autonome sur les 111 jeux.

Dans [la première hypothèse](origine.jsonl), une seule marque suffisait. Le détecteur signale UPST au niveau 1 et CATR aux niveaux 1 et 5. Les actions historiques examinables donnent deux jonctions sur UPST. Sur CATR, 53 clics placés sur de telles séparations ont un autre effet. Ces clics dépendent les uns des autres.

**CATR a réfuté la première généralisation.** Au dixième geste du niveau 1, le clic en (31, 47) modifie 59 pixels, dont 38 hors de la marque et des deux rectangles. La connexion attendue manque. Le moteur n’enregistre aucune ouverture. Ce choix prématuré suffit néanmoins à engager un autre parcours. Les quatre premiers niveaux passent, puis le niveau 5 épuise les 80 actions. Les 22 premiers gestes et images finales de ce niveau sont identiques au parcours rétabli. Au 23e geste, la stratégie `localCapacity` essaie (10, 47) au lieu de (10, 55). La variable interne qui a transmis cette différence reste à isoler.

Le [critère corrigé](corpus.jsonl) demande plusieurs marques homologues avant d’accorder une priorité sans preuve. Il garde l’occasion sur UPST et s’abstient sur CATR. Le rejeu natif de CATR obtient à nouveau ses six crédits et son empreinte historique complète en 119 actions. Ce garde-fou a été choisi après observation de CATR. Il mérite un test sur une nouvelle interface à plusieurs commandes de bascule.

## 4. Vérifier le transfert avant le crédit

[Six scénarios natifs](native.mjs) utilisent le transport, les tickets et les retours de SIC. Dans deux scènes construites pour l’expérience, la jonction s’apprend au troisième geste du niveau 1. L’ouverture ne donne pas le crédit. Il faut ensuite toucher la région réunie. Au niveau 2, la couleur, les dimensions, la position, l’orientation, la longueur et le point de commande changent. Une seule marque subsiste par séparation. Dans les deux scènes, le premier geste du niveau 2 réemploie les deux références acquises au niveau 1. Un second geste conclut.

- Dans les deux variantes ambiguës, deux paires sont admissibles. SIC éprouve la première, puis la seconde en s’appuyant sur la preuve fraîche. Les deux niveaux sont obtenus. La deuxième ouverture ferme la première. La sélection ignore encore qu’une occasion déjà ouverte pourrait suffire.
- Dans les deux variantes contradictoires, le clic recolore la marque sans établir la jonction. Aucun ticket ultérieur ne réutilise la preuve démentie. L’exploration ordinaire peut réessayer le point. Le niveau 2 de ces témoins ne permet aucune ouverture et reste sans crédit.

## 5. Une commande nouvelle peut répéter un effet déjà vu

Après masquage sur UPST, les gestes 7 à 10 retrouvent la même suite d’images stabilisées que les gestes 3 à 6 avec d’autres points de clic. Le [détecteur de transitions](transitions.mjs) recherche plus largement une même origine et une même destination publique distincte de l’origine, atteinte par une autre commande dans la même séquence de jeu. Son observation reste extérieure au moteur.

Sur les 111 parcours, [15 occurrences](equivalences.jsonl) se répartissent entre GLOB (2), GORI (2) et REGN (11). Le [banc](equivalences.mjs) substitue à la commande tardive la commande antérieure, puis poursuit exactement jusqu’au dernier niveau. Les 15 essais conservent toutes les vues stabilisées et les crédits. Dans 13 essais, le paquet d’images diffère dès la substitution. Sur REGN, une direction produit même la même suite stabilisée qu’une annulation dans le contexte testé. Plusieurs essais dépendent d’une même observation antérieure.

**Principe à retenir.** Il faut distinguer la possibilité de poursuivre un plan et ce que le geste permet d’observer en cours d’exécution. Le détecteur ne supprime aucune commande. Le prochain test utile est de demander au moteur de repérer une occasion déjà créée, puis de prévoir si l’ouverture concurrente la ferait disparaître. Une règle de choix devra encore distinguer les observations nouvelles des répétitions visibles et des attentes utiles.

## Contrôles sur la révision moteur b9304c569

Les [32 tâches GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49182370359) ont réussi. Les [reçus et les horaires des 29 lots](continuite.zip) couvrent 30 jeux et 198 niveaux. Le contrôle des séries exécutées couvre 182 niveaux dans 27 lots. Les deux lots d’acteurs SS08 et SS09 couvrent 16 niveaux de plus. Les 27 empreintes de manifestes ont été vérifiées après téléchargement. La commande npm de continuité a également été réexécutée localement sur ces fichiers. Les 32 tests ciblés locaux sur les frontières, les justifications et l’exploration passent.

Du lancement du workflow à la clôture du dernier contrôle, il s’est écoulé 18 min 35 s. Les 29 lots ont atteint un pic de 10 lots simultanés. Leurs seules étapes de rejeu totalisent 55 min 54 s, avec au plus 9 rejeux simultanés. Avec installation et collecte, la durée cumulée des lots atteint 1 h 33 min 56 s. Ces mesures proviennent des intervalles GitHub de jobs.json. Les essais locaux et le workflow interrompu sur la révision intermédiaire 5ee69c6f4 sont exclus.
