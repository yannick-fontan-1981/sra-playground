# Faut-il payer une deuxième lecture ?

[Plan factoriel et contrôles](ouverture.mjs) · [Reçu et exemples](ouverture.json) · [Montage](montage.mjs) · [Huit reprises et révisions](revisions.mjs)

Une visite comprend une lecture et un retour. Le banc fournit les retours et l’ouverture, chacun coûte un geste. Il existe deux verrous stipulés. Le premier admet l’ouverture dès la première visite. Le second exige la visite des deux sujets, même si l’emblème apparaît sans mesure. Le banc tente l’ouverture sur une copie et utilise l’autre pour compléter les visites. Les conditions du verrou et le sujet correct ne sont jamais donnés à l’observateur.

Les 768 configurations croisent quatre dispositions, deux moments de demande, deux verrous, les liaisons directes ou croisées, les deux sujets demandés et les deux ordres de réponses. Six configurations de valeurs couvrent deux égalités, deux paires distinctes avec tous les motifs représentés et les deux mêmes paires avec le seul motif tiers remplacé. Ce plan mesure les effets des choix de construction. Il ne fournit aucune fréquence probable sur d’autres jeux.

## La première expérience

La comparaison historique classe deux sujets inconnus à égalité. La variante conserve les gains et départage par l’emblème déjà répété hors des sources, s’il est unique. Une copie apparue avec le retour de lecture est isolée pour éviter d’y voir une demande. La demande effective est relue sur la banque. Une induction précoce erronée reste possible.

| Moment de la demande | Ouverture | Sujet pertinent lu en premier, ordre brut → variante | Réponses justifiées dès la première ouverture tentée | Conséquence d’avoir tenté tôt |
| --- | --- | ---: | ---: | --- |
| Dès le départ | Après une visite | 96 → 192 sur 192 | 192 | Deux gestes évités dans 192 cas |
| À l’ouverture | Après une visite | 96 → 96 sur 192 | 96 | Deux gestes évités dans 96 cas et 96 refus utiles |
| Dès le départ | Après les deux visites | 96 → 192 sur 192 | 0 | Un essai bloqué dans 192 cas |
| À l’ouverture | Après les deux visites | 96 → 96 sur 192 | 0 | Un essai bloqué dans 192 cas |

Dans les 96 paires à ouverture précoce où le départage change le clic, la branche concurrente lit effectivement un autre sujet et ne peut justifier de réponse. Dans les 96 paires correspondantes à ouverture tardive, les deux ordres aboutissent au même bon choix après les deux visites. L’effet sur le premier clic n’implique donc pas un gain final.

**Coût conditionnel.** Une lecture, un retour, l’ouverture et la réponse coûtent quatre gestes. Deux visites coûtent six gestes jusqu’à la réponse. Un essai d’ouverture bloqué avant la deuxième visite porte ce coût à sept. Les 96 refus utiles évitent un pari une fois la banque ouverte. Si celle-ci est irréversible, ouvrir avant d’avoir identifié le sujet a déjà coûté la possibilité de répondre avec preuve. Les 96 branches jumelles à deux visites disposent de cette preuve. Le banc ne suppose aucun retour possible depuis la banque.

## La décision à vue identique

| Préfixes soumis au comparateur | BCA-02b | Sujet seul | Sans le tiers, sujet seul | Sans le fait demandé ou sans comparaison |
| --- | ---: | ---: | ---: | ---: |
| 384 banques ouvertes après une visite | 0 | 288 | 288 | 0 |
| 768 banques ouvertes après deux visites | 512 | 768 | 768 | 0 |

Les nombres désignent les réponses justifiées et correctes sous la convention stipulée. À une visite, le contrôle strict a 288 abstentions coûteuses et 96 utiles. À deux visites, ses 256 abstentions coûteuses correspondent exactement aux banques où la valeur de l’autre sujet est absente. Aucun choix erroné dans ces cas réguliers. Chaque occurrence est contrôlée par le centre réellement proposé, son sujet, le retour de lecture qui le justifie et les retraits au comparateur. Les deux lignes réutilisent des configurations, sans additionner des victoires. Le reçu vérifie aussi 1 392 égalités de prévision avant ouverture sur des préfixes publics répétés.

[Reproduire](ouverture.mjs) avec `node ouverture.mjs | cmp - ouverture.json` dans BCA-02c sous Node 24. Les scores du montage n’ont pas valeur de crédit de jeu.
