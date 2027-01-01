# U764 · Quand commence l'obligation de maintien ?

[Révision de calcul](https://github.com/yannick-fontan-1981/sra-playground/tree/b025675d153f6552034aa424b6f3bfc153be32b8) · [Fiche source](distillation/DIM6.md) · [440 parcours de développement](evidence/U764b-native.json.gz) · [Contrôle hors ligne](../../scripts/unified/service-verdict.mjs)

Le [parent](../../src/gsa/knowledge/common/service.mjs) compare trois hypothèses de durée à partir des ensembles de porteurs possibles. Un témoin peut exister au moment de l'usage, à chaque instant de la fenêtre, ou être le même individu tout au long de celle-ci. Une intersection non vide entre chaque paire successive de témoins ne suffit pas à établir la dernière propriété. Sur un instant non mesuré, le calcul conserve l'inconnu sauf démenti déjà décisif.

Le [descendant de mobilité](../../src/gsa/knowledge/common/occupation.mjs) distingue l'état observé au départ de la suite projetée. Au sein d'une simulation physique où une seule charge bouge à la fois, l'appariement entre le lieu quitté et le nouveau lieu préserve son identité pendant les tris. Hors de cette hypothèse, le contrôle nominatif s'abstient. Le lien conditionnel à un appui est examiné aussi quand la charge entre sur un passage.

## Premiers écarts sur la source

| Hypothèse sur le contact | DIM6 | Gestes | Premier refus après un préfixe identique |
|---|---:|---:|---|
| Identité exigée sans suivi individuel des charges | 0 | 0 | 1, porteur indéterminé |
| Identité exigée avec suivi | 4 | 135 | 136, changement d'occupant sur 25 |
| Présence continue depuis la première occupation | 7 | 246 | 247, interruption prévue sur 13 |
| Présence pendant l'occupation du récepteur, objet immobile inclus | 7 | 246 | Même interruption |
| Retrait de la contraposition | 7 | 246 | Même interruption |
| Restriction locale de la permanence | 8 | 294 | Aucun |
| Contrôle à l'entrée seule, ancien K, direct, ordre permuté | 8 | 294 | Aucun |

Au début du huitième niveau, le site 40 est déjà occupé par une charge alors que le site 13 est libre. Si *toute présence* sur 40 impliquait un contact sur 13, cette observation serait impossible. La [contraposition](../../src/gsa/knowledge/common/service-claims.mjs) écarte cette contrainte sous les hypothèses de lecture et de lien, avant la commande 247, direction 3. La condition à l'entrée reste une hypothèse. Le seul contre-exemple ne prouve pas sa suffisance. Le modèle ne reçoit ni le numéro de geste ni ces numéros de site comme indices.

Sur le trajet réussi, au geste 278 un acteur occupe 13. Il quitte ce lieu au 279 en déplaçant une charge de 12 à 11. Il revient au 280. Une autre charge reste en 40 jusqu'au geste 283 où un participant la pousse et entre à son tour sur 40. Le contrôle qui exigeait le maintien aurait rejeté la construction dès le départ du niveau. Au total, 20 usages liés conservent un contrôle continu et trois sont contrôlés au seul instant de l'entrée. L'ancien lecteur ne dénombrait que les 43 usages par des acteurs. Six usages de charges s'y ajoutent, aux gestes 28, 29, 65, 154, 218 et 233. Les cinq premiers sont vérifiés. Au 233 une occultation empêche la vérification complète. Au 294 le crédit masque la dernière arrivée d'un acteur. **47 usages observés sur 49 prévus**, sans inférer que ces contacts suffisent à causer le succès.

## Portée et coût

Les onze bras totalisent 7 780 commandes. K garde 7/40 et 46/270 en 777 gestes. A reste à 1/10 et 8/80. B conserve 6/30 et 38/190. Les trajectoires des 40 départs sont celles de U761b. Le premier projet valide obtient aussi huit crédits sur DIM6 mais seulement 35 sur l'ensemble. Le retrait isole le coût d'une prémisse trop forte. Il ne démontre aucun gain par rapport à la vérification ponctuelle, suffisante ici. La généralisation hors de la source reste à éprouver séparément.

1 729 401 arêtes communes, 1 854 de plus que K antérieur, 29 branches maximum, sans dépassement. Durées internes sur 810 consultations, médiane 4,23 ms, p95 8,44 ms, maximum 135,44 ms. CPU des parcours 13,36 s, CPU des processus de contrôle 41,97 s, pic 813 552 Kio. Même trajectoire et résultat pour le calcul direct, 36,64 s CPU des processus sur ce passage. Aucun avantage de temps attribué. Le pilote intact, les gels antérieurs et les droits restent en place.

## Reproduire

Sous Node 24.22.1, dans une copie propre du gel pour la première commande. Pour la deuxième, destination libre dans une copie avec le vérificateur. Les contrôles sans argument utilisent les archives publiées.

```sh
node scripts/unified/service-trials.mjs ../u-lab/U764-native model,prior,point,continuous,resting,personal,anonymous,without,direct,simple,permuted 4
node scripts/unified/service-verdict.mjs docs/unified/evidence/U764b-native.json.gz ../u-lab/U764-native
node scripts/unified/service-verdict.mjs
node scripts/unified/mobile-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-service.test.mjs tests/unified/common-service-verdict.test.mjs tests/unified/common-mobile-verdict.test.mjs
```

197 tests au gel et neuf ciblés dont 23 436 comparaisons de préfixes. Le calcul direct quantifie les témoins depuis la séquence entière. Une exposition entre deux activations n'est jamais interprétée comme un contact vu.
