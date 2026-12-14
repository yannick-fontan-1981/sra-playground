# Relier les principes à BCA et à Inner Voice

[Carte des 26 principes](README.md) · [Reçus des sondes](recus.json) · [Expérience exécutable](liaison.mjs)

## Ce qui existe et ce qui est proposé

La référence de l’audit est RS‑05I à `5bbf04f17`. La remise part de `main` à `084843f4e`. Le [chantier BCA](../../sic-bca-experiment/CHANTIER.md) et [Inner Voice](../../inner-voice/README.md) renvoient déjà au [travail commun RS‑04](../../sic-raisonnement-symbolique/RS-04.md). Conserver le catalogue de 28 cohérences, les codes P dans l’audit et les responsabilités suivantes.

| Moment | Ancrage réel | Proposition de raccordement |
|---|---|---|
| Avant la recherche | [Catalogue RS‑04](../../sic-raisonnement-symbolique/rs04/catalogue.json), [supposer](../../sic-raisonnement-symbolique/rs04/supposer.mjs) | Les lecteurs livrent des faits publics datés avec leur source. Les minima ouvrent des hypothèses concurrentes. Une condition du catalogue est une piste à tester |
| Avant le choix | [RelationEngine.prepare de K](https://github.com/yannick-fontan-1981/sra-playground/blob/d58d99b25/src/sic/relation-engine.ts), [deliberate](https://github.com/yannick-fontan-1981/sra-playground/blob/d58d99b25/src/sic/relation-hypotheses.ts) | Faire produire par les P les variables, alternatives, risques et prévisions réutilisables. Chaque type d’expérience indique son propre sous-ensemble de C. K utilise sept conditions pour une intervention sélective |
| Arbitrage | [valueInformation](../../../../src/sic/inner-voice-information.ts), [weighUndo](../../../../src/sic/inner-voice-undo.ts), [arbitrateReturn](../../../../src/sic/inner-voice-return.ts) | Comparer les suites à horizon et budget communs. Séparer les gestes exploratoires réversibles des engagements terminaux. Le moteur garde l’autorité sur la commande |
| Après sélection, avant envoi | [InnerVoice.prepare](../../../../src/sic/inner-voice.ts) et [selectionReference](../../../../src/sic/inner-voice-common.ts) | Lire le ticket retenu. Séparer proposition, sélection et commande réelle. Les règles et applications portées par une étape peuvent déjà être copiées. Un plan sans preuve de choix autorise seulement le contrôle de l’effet |
| Au retour | [InnerVoice.acquire et ses lecteurs](../../../../src/sic/inner-voice.ts), [review](../../../../src/sic/inner-voice-common.ts), [RelationEngine.observe de K](https://github.com/yannick-fontan-1981/sra-playground/blob/d58d99b25/src/sic/relation-engine.ts) | Vérifier une seule fois la paire envoi–retour. Donner à chaque prédiction son verdict. Séparer l’admissibilité d’un essai, son effet, l’obligation satisfaite et le crédit |
| Choix suivant | [Objections et plans](../../../../src/sic/coherence-library.ts), [mémoire fonctionnelle](../../../../src/sic/functional-memory.ts), [transferts](../../../../src/sic/coherence-transfer.ts), [consumes et voiceLinks](../../../../src/sic/inner-voice-common.ts) | Le moteur propage les résultats dans la portée juste. Une lecture citée peut relier deux actions dans la voix. Un retrait à état identique teste son influence. Les liens affichés ne commandent rien |

**Deux emplois d’Inner Voice à distinguer.** Les fonctions pures de jugement sont déjà utilisables avant la sélection. Dans K, `review` évalue l’admissibilité du test proposé. Ensuite `assessPersistence` examine le retour. La classe `InnerVoice` observe le ticket déjà autorisé. Sa méthode `prepare` s’arrête au premier adaptateur qui accepte l’entrée. Ajouter un lecteur en tête pourrait masquer une lecture existante. Préférer une projection des faits du ticket après la sélection, en préservant les adaptateurs et le comportement sans dialogue. Une prévisualisation répétée ne doit jamais écrire une seconde observation.

### Données minimales à ajouter ou à partager

| Enregistrement | Champs à conserver | Refus nécessaire |
|---|---|---|
| Fait | Session, épisode, révision, sujet, propriété, valeur, portée, période de validité, références, parents, mesure racine | Refuser de compter une source copiée comme une seconde expérience. Garder l’indépendance inconnue si l’ascendance manque |
| Hypothèse | Règle C, variables liées, prémisses utilisées, rivale, prédictions par commande, obligation, délai, témoin lisible | Aucune confirmation à partir de la seule présence du code C |
| Choix | Identifiant d’expérience, alternatives, décision retenue, référence d’observation, index, commande complète, justification antérieure, coût et horizon | Un geste non choisi reste une proposition, même si un autre programme émet le même point |
| Retour | Référence suivante, événement réellement exécuté, comparabilité, témoins, écart, verdict par proposition, crédit séparé | Rejeter les doublons, retours périmés et références étrangères. Un effet tardif a sa propre attente ouverte et ne remplace pas le retour suivant |
| Réemploi | Lecture précise, versions, preuve citée, objections actives, premier choix affecté si retrait mesuré | Une raison reconstruite après le succès reste une hypothèse rétrospective |

Ces données sont une spécification proposée. Les types actuels `CoherenceClaim` et `VoiceFact` ne portent pas à eux seuls toute cette filiation. Garder les références riches à côté du ticket et ne dupliquer ni les grilles ni la mémoire de décision dans la voix. Un `review` avec prémisse manquante donne `suspended`. Sans essai, il donne `not-tested` si les prémisses sont satisfaites. Une mesure illisible après essai donne `unknown` lorsque la lisibilité n’est pas elle-même une prémisse requise. Seul un témoin exploitable peut produire une confirmation ou une contradiction. Une nouvelle règle ne devient jamais une condition obligatoire de toutes les expériences antérieures.

## Ce qui a été exécuté

### Deux lecteurs BCA‑02d en parallèle hors ligne

Les branches [accès](https://github.com/yannick-fontan-1981/sra-playground/tree/9866a440b/docs/diagnostics/sic-bca-experiment/BCA-02d) et [réversibilité](https://github.com/yannick-fontan-1981/sra-playground/tree/b2a842022/docs/diagnostics/sic-bca-experiment/BCA-02d) partagent l’ancêtre 02c `c9db72b10`. Le dossier réversibilité figure déjà à l’identique dans I et dans la base de remise. La branche accès garde des fichiers homonymes distincts. Le banc exporte séparément le lecteur `watch` de la branche accès et `veille` tel qu’il figure dans I, chacun avec ses dépendances. Les lecteurs ne reçoivent que les images publiques stabilisées et les points envoyés. L’évaluateur utilise le catalogue et les fonctions d’Inner Voice de I.

Chaque lecteur relit quatre archives de 55 envois qui représentent **deux histoires distinctes**. Les observations proviennent des mêmes archives et les lecteurs partagent du code. Toute addition de leurs témoignages doublerait artificiellement la preuve. Les empreintes contrôlent la non-réécriture des prévisions et l’alignement avant–après dans ce flux ordonné.

| Contrôle par lecteur | Résultat | Portée |
|---|---:|---|
| Envois lus | 220 | Aucun nouvel envoi au jeu |
| Liaison au sujet confirmée / non testée via P30 | 40 / 180 | Le témoin de liaison provient du lecteur BCA. La valeur observée reste provisoire |
| Situations avec une origine antérieure unique et un usage de copie possible | 12 | Trois instants A53 à A55 dans chacune des quatre archives, avec origine A1 |
| Suppression de la source demandée dans la projection de copie | 12 disparitions | Le candidat dépend de cette lecture dans le calcul conditionnel |
| Suppression des autres sources dans la même projection | 12 conservations | Contrôle de spécificité du retrait |
| Point proposé exactement égal au point envoyé | 0 sur 12 | Ni autorité du lecteur ni influence sur le pilote attestée. Des points distincts peuvent viser la même région |

**Exemple.** Aux gestes 51 et 52, le même point (31,61) sert successivement au retour et à l’ouverture. Aux gestes 53 à 55, le calcul de copie propose (16,39) dans A et (47,39) dans B. Le dernier envoi est (16,29) dans les deux histoires. L’effet observé ne permet pas de déduire la règle qui aurait autorisé le dépôt. La sonde laisse délibérément la convention suspendue, car elle ne lui fournit aucune preuve de cette règle. Elle ne résout pas [la question ouverte de BCA‑02e](../../sic-bca-experiment/BCA-02d/PROMPT-BCA-02e.md).

Le banc construit, à partir de la lecture et de l’usage potentiel, les deux faits requis par C24 dans RS‑04. Retirer l’origine, la dater dans le futur, l’expirer, changer de contexte ou enlever sa référence empêche cette supposition. Ce test vérifie le comportement de la règle lorsque les faits lui sont fournis. Il ne démontre pas leur découverte autonome. Les variantes de `consumes`, les objections et les cinq verdicts de contrôle sont construits. Elles n’ajoutent aucune citation, raison ou preuve native au dossier d’une partie.

### Réutilisation directe des calculs de K

Le [rapport K](https://github.com/yannick-fontan-1981/sra-playground/tree/d58d99b25/docs/diagnostics/sic-raisonnement-symbolique/rs05k) distingue le moteur usuel, l’observation et la décision active. K est une branche expérimentale distincte de la référence I. Les contrôles suivants appellent les fonctions de K sur des données adaptées de [ses tests](https://github.com/yannick-fontan-1981/sra-playground/blob/d58d99b25/tests/sic-relation-engine.test.ts).

1. **P05 et P26.** Les sept règles C01, C02, C08, C11, C13, C24 et C25 autorisent ensemble l’essai. En modifiant uniquement la commande de l’événement source, C11, C24 et C25 manquent et la proposition disparaît. Un seul défaut de filiation affecte trois prémisses. Cela motive une ascendance explicite entre stratégies.
2. **P30 et P26.** Une coordonnée protégée qui reste stable confirme le modèle sélectif et contredit son rival. Si elle change, les verdicts s’inversent. Une mesure absente suspend les deux dans ce contrat. Le crédit du jeu n’intervient pas.
3. **P11 et P31.** Sur la même configuration, `coverageEdits` attribue les coûts [1, 0] avec 1 400 développements autorisés par option et [1, 1] avec zéro. Le coût 1 ne permet pas, à lui seul, de distinguer un échec démontré d’une recherche inachevée. Conserver le classement existant durant le premier essai et ajouter un état de preuve séparé avant toute utilisation comme interdiction.

## Ordre d’intégration recommandé

1. **Figer les échanges en observation seule.** À partir de la révision retenue de K, faire correspondre la proposition de `RelationEngine.prepare`, le ticket retenu, son retour et la lecture par la voix. Cas minimaux à couvrir sur un même préfixe, proposition écartée, même geste choisi indépendamment, retour erroné, doublon, changement de niveau, annulation, échéance et réinitialisation. Vérifier commandes, tickets, retours, temps et mémoire avec et sans projection. Garder séparés les deux dossiers historiques BCA‑02d.
2. **Éprouver la filiation avant tout vote.** P05, P26, P30 et P31 sur COMB, TEQU, LP85 et les archives BCA. Retirer une racine puis un témoin étranger à état identique. Rapporter le premier effet sur l’hypothèse, la proposition, le choix et enfin la trajectoire. Une expérience commune compte une fois, même avec sept règles actives. Si la proposition seule change, conserver ce verdict limité.
3. **Généraliser les suites viables.** P11 avec P17, P18 et P04. Chercher un témoin géométrique, un témoin de stock et un témoin temporel dans des domaines différents. Distinguer le succès, l’impossibilité établie dans la borne et l’interruption. Vérifier ensuite les dérivations P06, P12, P13, P14 et P16. Isoler le rôle physique d’une préparation et la consommation ultérieure d’une preuve.
4. **Qualifier l’engagement.** P09, P19, P20, P25, P27 et P29 avec la question BCA‑02e. Opposer des conventions indiscernables avant le geste, changer la convention après un premier succès et mesurer ce qui invalide le réemploi. Une suspension doit documenter l’occasion perdue. Aucune règle acquise sur les archives ne vaut transfert indépendant.
5. **Conditionner l’activation.** Pour chaque opération, prédiction formulée avant le geste, retrait ciblé et témoin négatif, préfixe comparable, transfert indépendant sous une autre représentation et mesure des coûts. Passer les contrôles natifs et la campagne de continuité du dépôt avant une intégration du moteur. Ne raccorder à la restitution que les faits effectivement produits par le moteur. Le présent audit ne modifie pas le Resolution Summary.

## Reproduire

Utiliser les objets Git des références I, cartographie, accès et K. Dans un clone partiel, récupérer les branches correspondantes. Les scripts utilisent Python 3.10 et Node 24. La vérification de la carte est facultative et requiert Edge et `playwright-core` accessible à Node.

~~~powershell
$d='docs/diagnostics/sic-causal-111/architecture'
python -B "$d/rejouer.py"
python -B "$d/construire.py"
node "$d/interface.cjs"
~~~

Le premier script vérifie les reçus conservés. Le second reconstruit les tableaux, les fiches et la carte, vérifie les identifiants et l’absence de cycle des entrées. Les relations proposées sont des jugements d’architecture consignés dans [operations.psv](operations.psv). Leur validité causale dans les jeux reste à éprouver. Les sorties techniques ne constituent ni une exécution conjointe de K et du lecteur de dialogue en partie ni une démonstration de non-interférence en temps réel.
