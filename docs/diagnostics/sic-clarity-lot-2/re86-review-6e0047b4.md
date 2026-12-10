# RE86 — pourquoi cette commande, et que préserve-t-elle ?

**4,3/5 sur `6e0047b498234cd48652034bb1122c15336d7121`.** Sur 561 actions : **551 Why, 561 Check et aucun Observed proposés au blanc**. Les 10 Why de détour et 561 Observed demeurent réservés. Le registre commun n’est pas modifié.

## Chaîne de preuve

- [Base 3c2eb27f](re86-delta-d693e563-3c2eb27f.md) : huit dossiers de niveaux, 4,1/5, 511 Why favorables. Le premier Espace de chaque acquisition concernée est une mesure, pas un sélecteur présumé connu.
- [Delta 65c45cd3](re86-delta-65c45cd3.json) : 42 Why relus, aucun Check ni Observed changé. Les trois filtres d’acquisition sont confirmés. Pour les 39 trajets le rapprochement est exprimé, mais la stabilité des autres pièces n’apparaît encore que dans Check. Cette étape n’emprunte pas la note finale.
- [Dernier rejeu L1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48505029560), job 149008637353, artefact 16384070853, empreinte contrôlée `sha256:a6c0366c0f2465e7bc41a7f0ef37befdb293337edfc01552c6bb69d8721c2009`. [Rapport](series13-6e0047b4-report.json). Typage et 292 tests réussis. Les huit coûts 26 / 47 / 61 / 52 / 76 / 46 / 98 / 155, les préfixes et la trace `84051177248408ec33e9ec8107c0a602f3edc80c418aeed0548ea4849b080963` correspondent à F.
- [Comparaison finale avec l’hérité et les deux versions précédentes](re86-delta-6e0047b4.json). La seule différence textuelle depuis 65c45cd3 est « The other pieces can stay in place. » dans 39 Why. Cette possibilité porte sur le geste projeté. Les 62 paires de positions antérieures/projetées sont égales, pour un autre sujet sur 16 gestes et deux sur 23. Une projection absente ou non identique ne permet pas cette conclusion. À A155, [21,24] reste [21,24]. La phrase conserve le collectif de l’hérité, sans donner un effectif.
- Contrôle des **561** décisions dans leur ordre : mêmes commandes, plateaux publics, animations, retours, preuves recadrées, critères, textes hérités et références antérieures normalisées par session. Chaque choix exécuté concorde avec celui du journal détaillé ; les faits et les cadres sont vérifiés par empreintes. Les 519 Why inchangés face à 3c2eb27f, les 561 Check et les 561 Observed reprennent les avis de cette base. Pour les 42 autres gestes, le JSON donne les faits, les textes, les trois avis et les positions dans les journaux. Les deux Why déjà favorables A79/A82 le restent ; A33 et les 39 placements gagnent leur justification. Observed générique ne restitue toujours pas le résultat physique avec la précision utile de l’hérité.

## Relire le trajet plutôt qu’une phrase isolée

**L2 A33 (7).** L’hérité explique comment Right devrait déplacer le marqueur blanc. Le composé 3c2eb27f dit « The selected test has the lowest score. » Cela laissait sans réponse l’absence de Left. Le premier filtre réellement appliqué a rejeté sa cible, enregistrée en coordonnées internes [36, 27]. La nouvelle raison ajoute **« The search excluded Left because a measured piece occupies pixel (37, 28). »** Right reste le seul test horizontal, de rang 0 contre 2 pour Up et Down. Le retour déplace le marqueur de (40, 28) à (43, 28). La preuve de décision est `epoch:2:revision:33:frame:0f77dc8d9e333c49`. L’absence de Left dans la liste n’aurait pas suffi à expliquer le rejet.

**L3 A79 et A82 (6 et 9).** Up est écarté par occupation à deux adresses différentes : (19, 46) puis (46, 46). Les trois commandes conservées ont le même rang. L’ordre des mesures départage Down, Left et Right. Ce détail figurait déjà dans le premier composé ; l’ajout explique l’absence de Up.

**L4 A155→163 (21→29).** Le texte hérité dit « This move reduces the gap » et précise que les autres pièces peuvent rester en place. Le premier composé « The projected move prepares the assigned placement » nommait la destination mais perdait le rapprochement. Le suivant explique **« Down reduces the distance of the selected orange piece at pixel (34, 22) to the assigned placement at pixel (16, 31). »** La pose projetée (34, 25) réduit l’écart horizontal + vertical de 27 à 24. C’est un calcul de contrôle sur les poses, pas une priorité de recherche attribuée au moteur. À A163 le mouvement de gauche atteint la pose ; le texte dit « should reach » et ne promet pas la victoire.

**L5 A201→214 (15→28).** Right déplace la pièce bleue de (19, 46) vers (22, 46). L’écart à (31, 16) passe de 42 à 39 ; le trajet retenu prend 14 commandes. À A214 il en reste une. Les trois trajets analogues à A180–186, A235–238 et A258–262 visent respectivement trois marques vertes, quatre rouges et quatre bleues. Les cinq suites comportent 34 rapprochements et cinq arrivées.

**L8 A411 (5).** Le cadre passe de 16×10 à 19×7, alors que la forme visée est 16×10. On connaît les dimensions, mais pas encore le sous-but qui explique le détour. A411/412/448/449/451/452/494/495/496/533 conservent le Why hérité. Une réussite ultérieure ne montre pas que le détour était indispensable. À A419→420, en revanche, le vert reçu à la place du cyan attendu explique la révision.

## Où regarder

Les quatre planches sont reconstruites directement à partir des grilles de 65c45cd3. B/R désignent le plateau public avant/après, P/Q les preuves retenues. À A186 et A262, R a déjà changé de niveau : regarder Q pour la dernière position du niveau achevé. La preuve d’un contact peut être plus étroite que le plateau ; elle ne suffit pas toujours à juger toutes les pièces.

- [A33, A79, A82, A155](re86-65c45cd3-visuals/RE86-A33-155.png)
- [A163, A180, A186, A201](re86-65c45cd3-visuals/RE86-A163-201.png)
- [A214, A235, A238, A258](re86-65c45cd3-visuals/RE86-A214-258.png)
- [A262, A411, A419, A420](re86-65c45cd3-visuals/RE86-A262-420.png)

## Note provisoire du seul périmètre relu

Clarté 4 : l’adresse exclue, le rapprochement et l’arrivée sont explicites, avec des répétitions. Fidélité 4,5 : les rejets et les positions proviennent du choix antérieur. Continuité 4 : les cinq suites de placements sont lisibles ; les détours de forme et les retours trop génériques restent ouverts. Preuves 4 : 16 paires inspectées ici et reprise par identité des contrôles précédents, sans prétendre avoir vu chaque animation ni testé le navigateur. Couverture mécanique 5 : 60 variantes, 72/72 moments avec textes et preuves, sans assimilation à l’admission sémantique. Moyenne : **4,3/5**.

**Suite exacte :** à L8 A411, confronter la transformation à un sous-but effectivement utilisé plus loin par le plan ou à une autre possibilité réellement comparée. Opposer A266 qui améliore la forme. Pour l’intégration du résultat, utiliser A419→420 : ne pas appeler « confirmation du cyan » le retour vert.
