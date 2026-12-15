# RS-10K · La source, sa mesure et sa réponse

## Ce qui manque avant modification

[09G](../rs09g/README.md) observe PRSM depuis L1 sur le SHA `a00b6012a`, six niveaux en 4, 4, 4, 4, 7 et 5 gestes. Les [28 choix](decisions.json.gz) se reconstituent au SHA `3ff56c1f0` avec le [comparateur historique](../../../../src/sic/expected-coherence.ts) et les images publiques seules. Les [huit premiers gestes instrumentés en 10G](../rs10g/README.md) ne sollicitent aucune des 28 questions communes. Dès la décision 2 le gain est choisi par une affectation binaire locale. Au geste 3, l’égalité avec un symbole redevient un test direct. Enlever une preuve d’origine dans cette comparaison ne lui interdit pas de répondre.

Sur le parcours entier, les mesures des gestes 17, 18, 20 et 24 sont contredites. Au geste 17 la forme qui savait séparer deux connexions le fait encore. La présence d’un symbole sur l’afficheur ne confirme pas sa valeur pour le compartiment demandé. Le geste 18 répète le même lecteur malgré la séparation. Le geste 20 distingue le rôle initial d’un rôle supposé permanent. Le geste 24 est la première utilisation de cette distinction au niveau suivant.

## Hypothèses de travail

1. Une commande qui vise une source non mesurée peut apporter une preuve nouvelle, ou ne modifier que les connexions. **P20** doit distinguer l’effet sur les accès et l’acquisition d’une nouvelle mesure, avant le choix et lors du retour. **C13** oppose les prévisions qui diffèrent sous une même commande. Une égalité laisse la préférence transférée ou, faute de preuve, l’ordre des candidats.
2. Une mesure acquise et une source encore inconnue du même ensemble autorisent **C10** et **C27**. Éprouver la différence entre viser une source manquante et changer la connexion à partir d’une source déjà lue. Une question de progression n’est pas une preuve du maintien. Accepter le changement seulement après un retour comparable.
3. Une demande unique et une marque de réponse concordant avec un symbole mesuré autorisent **C01**. **C24 et P05** doivent justifier l’origine et le retour de chaque mesure réutilisée. Une source retirée emporte ses copies. Préserver les preuves indépendantes et suspendre en cas d’ambiguïté, de valeur contradictoire ou de retour absent. Une valeur ne traverse pas la frontière du niveau.
4. Conserver une seule décision de production. Les rôles d’observation peuvent rester propres à la représentation publique. Le test de la traduction de cette représentation et la règle directe à connaissances égales restent indépendants du moteur de production.

## Mesure

Comparer sur les mêmes 28 états, puis en continu depuis le niveau 1. Viser d’abord la parité des six crédits et du trajet à connaissances égales. Contrôler les commandes exécutées, les effets et les preuves. Changer les marques, l’orientation, les associations et les commandes. Essayer des sources sans preuve, une mesure contradictoire et des réponses indiscernables. Isoler les retraits qui changent le choix à cet instant et ceux qui affectent réellement un crédit. Séparer une future amélioration de la sélection au niveau 5 du raccordement du comparateur.
