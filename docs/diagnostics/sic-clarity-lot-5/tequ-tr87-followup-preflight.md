# TEQU / TR87 — revue chronologique puis corrections propres

Source relue : `5816893f05203f89f96ed6cbf6d56ae3f9e5a780`, run48475743095. TEQU106 actions/318 champs ; TR87199 actions/597 champs, relus dans l’ordre. Parcours F :6 niveaux/106 et6/199. Les corrections ci-dessous ne sont pas encore créditées à un reçu natif futur. Les journaux restent dans l’artefact16367258372, SHA256`077873a2b883d6cfcda57e4554bc8917e9cd9a435901bcd9740ecde62b8d5bce`.

## TEQU

- A1/A3 : le contour couvre la source horizontalement ; la source est au-dessus de la zone de dépôt. L’ancienne attente du nouveau candidat prédisait la couleur grise de la marque source, alors que les dépôts effectivement observés sont colorés. Why nomme l’alignement horizontal ; Check attend une marque visible sans en inventer la couleur ; Observed donne seulement la couleur mesurée.
- A4 : couvrir la référence prépare le test de combinaison, pas un transfert de cette référence.
- Les30 alignements de portée conservent la largeur numérique dans le retour ; les40 placements conservent la largeur choisie et les contacts ; les24 redimensionnements expliquent pourquoi la largeur doit être réglée avant l’alignement.
- A8 : la fin officielle ne fournit pas de frame exploitable de l’ancien plateau. Le retour conserve le fait antérieur (deux marques combinées et couverture horizontale de la référence) et garde l’effet exact non confirmé.
- A27/A28/A50/A51 : producteur commun prepared, distinct des102 retours propres.

Fixture `sic-staged-marks-5816893f-records.json.gz` :102 vrais appels record, rasters/frames/proposition et offsets/hashes source. Chaque mesure antérieure reste identique ; seuls stage/préparation antérieure s’ajoutent. Passage des102 retours par le graphe natif JSON.

## TR87

- A10/A35/A70/A95 : le symbole sélectionné correspond déjà à la cible. Le test continue pour apprendre la prochaine transition du cycle utilisable sur les autres emplacements. Le nouveau Why explicite cette nécessité.
- Les24 probes de cycle attendent le changement du symbole et le maintien du curseur ; leur Check ne redevient pas une liste de trois effets indifférenciés.
- Why conserve la règle réellement utilisée et les emplacements source/résultat. Les traductions à deux étapes nomment les règles intermédiaires ; les tables éditables rattachent le symbole choisi à l’exemple fixe ou à l’autre côté de règle qui le fournit. Ces faits viennent de `scene.derivation`, `scene.source` et `ruleEditor.layout`, déjà employés par le moteur.
- A151/A153/A156/A159/A162 : l’édition connue prépare un test encore inconnu. Le nouveau Why nomme ce test et sa route au coût minimal, au lieu de parler d’un progrès vers une table déjà correcte. A170 distingue la destination immédiate du curseur de la destination finale du test.
- A132 : vérification du premier effet d’une route proposée avant de s’appuyer sur cette route, et non choix arbitraire du premier contrôle non mesuré.
- Les33 retours où le symbole changé atteint sa cible le disent explicitement, en plus du total de différences restant.
- A197 : la cible de la prochaine édition reste le résultat de règle au pixel(52,21), issu du premier symbole cible au pixel(15,57). Coût de route et déplacement immédiat restent séparés.
- Huit framed-contact et quatre coupled-route appartiennent aux producteurs communs et gardent leur texte hérité. Le vocabulaire ordinal «rule4/slot1» et la présentation des preuves différées sont remis à l’intégration commune.

Fixture `sic-glyph-editing-5816893f-records.json.gz` :187 faits de choix et retours propres avec locateurs bruts vérifiés. Les origines géométriques viennent de la proposition antérieure. Le marqueur routeVerification d’A132 reproduit la branche explicitement consignée par l’ancien producteur ; il n’est pas obtenu en lisant un résultat futur. Les187 choix et retours passent le contrôle grammatical et le graphe natif.

## Validation à venir

Rejouer TEQU/TR87/TRCP depuisL1 sur le SHA du présent gel ; comparer commandes, retours publics, préfixes et budgets à F. Relire les nouveaux textes dans l’ordre, vérifier les images décisives, puis seulement mettre à jour les notes et les verdicts par champ. Les candidats Observed restent distincts du renderer commun et ne déclenchent aucune admission automatique.
