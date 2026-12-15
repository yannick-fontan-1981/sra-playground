# RS-09P · Rétablir les conditions de quel essai ?

[Protocole](PROTOCOLE.md) · [Observations anciennes](avant.json) · [Deux parcours natifs](parcours.json) · [Contrôle des verdicts](verifier.mjs)

Le moteur `6029aaf5fc2c5a04aafca391d6236880b860f7cd` conserve les commandes, effets publics et empreintes de 06M sur douze niveaux SIC actifs depuis L1. REGN garde ses 132 gestes et SKBN ses 109. Aucun geste économisé ou crédit nouveau.

| Mesure | REGN | SKBN |
| --- | ---: | ---: |
| Transitions ouvrant C17 | 108 | 103 |
| Commandes opposées jouées | 52 | 3 |
| Retours comparables | 48 | 3 |
| Configuration compatible | 6 | 0 |
| Commande témoin répétée et effet retrouvé | 3 | 0 |

Les quatre autres commandes opposées de REGN coïncident avec un crédit de niveau. La nouvelle scène ne réfute pas le retour envisagé. Les nombres de cette table sont locaux aux deux passages. Les deux lectures d’un même geste de SKBN ne comptent qu’une fois.

**C17** s’ouvre à partir d’une transition observée et d’une commande opposée disponible. Le [retrait local](verifier.mjs) suspend les questions de retour. Il ne mesure pas un changement de commande. **P04** déclare les conditions pertinentes, la commande témoin et le résultat qu’il faudra revoir. [Le contrôle commun](../../../../src/sic/inner-voice-restoration.ts) vérifie ensuite la disponibilité, la filiation et le retour. L’absence de preuve demeure distincte d’une contradiction.

**REGN**. Les gestes 4, 5, 6, 82, 85 et 86 retrouvent l’image et les commandes. Les répétitions aux gestes 5, 6 et 86 reproduisent l’effet attendu. Les trois autres occasions restent sans témoin. La mémoire [des transitions](../../../../src/sic/observed-restoration.ts) conserve séparément deux essais qui se chevauchent. Le geste qui vérifie la première transition peut aussi essayer l’inverse de la deuxième.

**Deux questions au geste 68**. Le geste 31 retrouve l’immobilité de la commande seule. Après la préparation 67, le geste 68 reproduit l’effet mesuré en 22 puis 23. Il ne ramène pas la configuration antérieure au geste 67. La réversibilité de ce dernier est donc démentie tandis que la préparation expérimentale est vérifiée. [La sélection du second geste](../../../../src/sic/preparation-experiments.ts) vérifie désormais la configuration, la commande et la référence avant de reprendre un essai préparé. Une autre scène avec le même bouton, une référence périmée ou un lecteur inactif bloquent sa reprise. La simple égalité de l’image après inversion est désormais qualifiée de compatible.

**SKBN**. Les gestes 24, 73 et 89 remettent l’acteur en place. Les charges restent déplacées. La [lecture du transport](../../../../src/sic/transport-contact.ts) précise la propriété qui manque. Au geste 89 la transition vient d’une autre stratégie. Ces mesures restent locales. Aucune restauration générale du temps, de la mémoire ou du coût n’en découle.

## Vérification

Depuis le dossier, exécuter `node avant.mjs` puis `node verifier.mjs`. L’[observateur](observer.mjs) capture les conditions et les retours pendant le passage natif. [L’archivage](archive.mjs) compare aux traces historiques. Les tests du [calcul](../../../../tests/sic-inner-voice-restoration.test.ts) et des [essais préparés](../../../../tests/sic-prepared-effects.test.ts) varient les orientations, les preuves, la disponibilité et le témoin opérant. Typage et 642 tests ciblés conformes. Les tickets conservés des 194 niveaux protégés passent le contrôle de continuité. Cette étape ne qualifie pas de nouvelle série de mouvements.
