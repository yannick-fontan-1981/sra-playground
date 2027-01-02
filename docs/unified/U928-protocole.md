# U928a · Distinguer une perte de mémoire d'une mauvaise ouverture

[Contexte de développement](U926-protocole.md) · [Contrôle historique sur SS18](U735-interruption.md) · [S1–S8](GSA-circonstances-deliberation.md) · [Script](../../scripts/unified/readiness/interruption.mjs)

**Épreuve de privation sur sept départs déjà exposés.** CAVA, FT09, LS19, LS20 et MEMO sont les cinq premières pertes observées en remplaçant K par H juste après un crédit. DICO et SS10 sont deux témoins positifs pour cette cession. Il s'agit d'une sélection de diagnostic au sein de A+B. Aucun cas de confirmation ou de jury. Aucun résultat ne sera compté comme un transfert indépendant.

## Intervention unique

Comparer les trois suites intégrales commencées au premier niveau. Les acquisitions de K ne passent jamais à H.

1. H de U926b reste en place pendant tout l'épisode.
2. Le même H joue, reçoit lui-même le crédit, termine son processus, puis un nouvel H est instancié immédiatement. Même partie, même image, même réponse réelle, même horloge, même enveloppe neuve du niveau suivant et même paquet de départ U722. Aucune donnée du premier processus n'accompagne le démarrage.
3. K+ joue jusqu'au crédit et la prise de relais froide de U926b commence sur l'image réellement obtenue. Il s'agit d'une autre explication possible. La comparaison avec les deux H permet d'identifier si l'absence d'un historique suffit à expliquer la perte.

La preuve primaire est la différence entre 1 et 2, à préfixe physiquement identique. Une différence de fin de partie sans différence initiale de l'environnement établit l'effet du remplacement de l'état du pilote complet, sans identifier encore le champ utile. Constater l'égalité des commandes et des retours de 2 et 3 à partir du deuxième niveau séparément de leur score. L'horloge de 3 dépend de la vraie longueur de son premier niveau. Un accord de score sans accord de parcours reste signalé. L'intervention ne propage aucune mémoire vers un autre départ.

Il est plausible que la relance perde les cinq premiers, y compris à image initiale du deuxième niveau identique, tout en laissant au moins un des deux témoins intact. En cas de divergence, conserver le premier désaccord, la fenêtre restante et la première différence d'acquisition disponible publiquement. Un désaccord au tout premier geste établit une influence précoce. Un désaccord ultérieur peut venir d'une révision ou d'une mobilisation retardée. Le travail et les démarrages des deux H sont comptés. Les règles d'arrêt et de rejeu restent celles d'U926.

~~~sh
node scripts/unified/readiness/interruption.mjs ../u-lab/U928-interruption cold 2
~~~

Un crédit ultérieur ne provoque aucune interruption supplémentaire. Les sept parties seront archivées même si cette explication est insuffisante.
