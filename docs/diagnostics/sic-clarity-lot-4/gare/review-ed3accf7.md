# GARE — revue finale du delta ed3accf7

## Résultat

**ed3accf70678e8e32a7cafe601a9e7b56dbef820**, run **48471529024**,
job **148896677629** : typecheck, **17 tests ciblés** et **GARE depuis L1,
6/6 niveaux en 56 actions**, un worker, réussis. Traces, préfixes de niveaux,
budgets et effets physiques restent ceux de F. Les tableaux d'effets sont
intégralement identiques à822 ; le `sameEffects=false` contre F désigne les
25 différences déjà expliquées de longueur de preuves à l'index9.

L'artefact **16366890415**, `gare-ed3accf7.zip`, a le SHA256
`d7b2047a8c75d578dda3ca7dc5a9c402e21c4e4bde987a13fc0a0a6a1318468c`.
Les journaux restent dans cet artefact. La trace finale est
`ed547a8b2551602137ca68a2415a851f6c5866d8a0c26626e94729d71ab00d7d`.

## Périmètre réellement relu

Les **56 commandes**, les **56 objets publics avant et après**, incluant
toutes les frames d'animation, les textes hérités, les **56 Check** et les
**56 Observed** sont strictement identiques à822. Seuls les Why **A39, A44,
A46, A48 et A52** changent. Ils ont été relus dans cet ordre et replacés
dans les chaînes déjà relues entièrement sur822. La revue822 couvrait
les56actions dans l'ordre et les3champs séparément.

`identity-822-to-ed3.json` permet de reprendre ces jugements et les42triptyques,
ainsi que les frames gagnantes A18/3, A34/7, A50/3 et A56/5. Ce contrôle ne
prétend pas à une ouverture de l'interface Playground. Le JSON de revue
finale conserve les56textes/faits/preuves et les verdicts séparés.

## Pourquoi le déplacement préparatoire intervient maintenant

Dans l'hérité de **L5A39**, il fallait deviner le rôle du train :

> After this shift, the prepared route needs 4 moves to bring a matching shape to a slot. No available shift is projected to fill or uncover a slot in one move.

Sur822, le texte ajoutait le prochain ramassage à **(55,24)** et le logement
final **(40,44)**, mais ne nommait toujours pas la réception que préparait
le train déplacé maintenant. Sur ed3, il dit :

> The current shift aligns the receiving position at pixel (35, 34) with the projected transfer at pixel (35, 29).

La même explication annonce le transfert **(35,24)→(35,34)** après **2** gestes
restants, puis le remplissage **(40,34)→(40,44)** après **4**. Le lecteur peut
suivre le ramassage de A40 puis le dépôt de A41 sur le train positionné àA39.

| Geste préparatoire | Réception qu'il prépare | Horizon exact après ce geste | Retour réel qui la confirme |
| --- | --- | --- | --- |
| L5 A39 | (35,24) → (35,34), par (35,29) | 2 ; terminal à4 | A41 |
| L5 A44 | (20,14) → (20,24), par (20,19) | 3 ; terminal à6 | A47 |
| L5 A46 | (35,24) → (35,34), par (35,29) | 3 ; terminal à4 | A49 |
| L5 A48 | logement assorti (40,44), par (40,39) | 2 | A50, frame gagnante3 |
| L6 A52 | logement assorti (40,44), par (40,39) | 2 | A54 |

Pour chacun, le logement ou la position est vide après le geste préparatoire ;
le train concerné reste au même endroit jusqu'à la réception. Le retour réel
contient ensuite la forme prévue au bon endroit. Cette vérification indépendante
est enregistrée dans `first-reception-verification.json`, avec les références
et offsets exacts des décisions et retours.

Le producteur ne connaît pas ces retours futurs au moment où il compose Why.
Il retient `firstRetainedReception` depuis les mêmes `project()` successifs
que la route conservée. Il ne retient une réception que si la charge est encore
présente à la fin de cette projection et si le train actuellement positionné
n'a pas été déplacé de nouveau. Les références des retours futurs sont absentes
de la preuve de la décision.

Les tests réels sur frames publiques couvrent A39/A44/A46 avec leurs délais,
A48/A52 sans répéter deux fois le transfert terminal, A40 pour refuser une
réception après un nouveau déplacement du même train et A32 pour refuser
de présenter une réception transitoire de cascade comme une charge conservée.
Les tests antérieurs conservent A22→23, A25→27, A51, A53, la référence du
vrai `record()` et la séparation entre projection et retour contradictoire.

## Verdicts par champ et note

**Why** : les cinq liens spécifiques manquants sont résolus. Dans la lecture
continue, A45 et A47 retrouvent aussi leur réception intermédiaire annoncée
par A44/A46. Les35raisons spécifiques où le rapport entre geste, plan et
preuve est désormais plus clair restent distinctes d'une admission de rendu.
Les paragraphes de cascades A17/A19/A32–33/A51 restent denses. Le vocabulaire
commun `carrier/cell/transfer` est moins immédiatement reconnaissable que
`train/rail cell/arm`, et les locateurs doivent être rapprochés du plateau.
Conserver l'hérité orange en attendant cette revue commune.

**Check** : inchangé, les40checks spécifiques sont complets sur le mouvement
et les effets immédiats retenus. Ils ne prétendent pas que la réception future
est déjà arrivée. Le repérage visuel et le vocabulaire commun restent à qualifier
séparément. Les16checks L1–L2 du producteur commun restent absents.

**Observed** : les56 restent orange. Les comptes de pixels ou la complétion
perdent le fait physique utile. Le futur adaptateur commun doit consommer
les faits réellement observés de `sic.rail-transfer-return.v1`, jamais recycler
la projection comme observation ; les frames gagnantes sont disponibles.

**Note : 3,6/5 sur ces56actions, source ed3accf7**. Clarté2,5 ; fidélité3,5 ;
continuité3,5 ; preuve4 ; présence décisive4,5. Le dernier axe est le détecteur
36/40 et ne mesure pas la qualité éditoriale. La hausse locale de continuité
vient des cinq réceptions préparées effectivement vérifiées, pas du détecteur.
Les notes historiques822(3,5),6148(2,8) et F surA1/A56(0,9) sont conservées.
Aucune admission automatique ni modification de registre commun.

## Prochaine action exacte

GARE est prêt pour le rapprochement commun sur ce périmètre spécifique.
Ouvrir dans Playground **GARE L4A21–27**, **L5A39–50**, puis **L6A51–56**
avec les trois champs et les images avant/après. Examiner séparément le lexique,
le repérage du train/bras, la hiérarchie des cascades et le retour observé.
Compléments de classement : **L3A17–18, L5A35–36**.

Les numéros A sont les séquences globales. Aucun nouveau rejeu GARE avant
une modification de source ; aucune intégration sur main ni publication ici.
