# LS20 — dossier pour l'intégration commune

Source de référence : F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Branche de travail : `codex/sic-clarity-lot-5`. **Aucune modification active de `framed-contact.ts`, `fog-glyph-route.ts`, du composeur ou du rendu commun n'est incluse.**

## Périmètre et propriété

Le reçu complet compte **393 actions, 7 niveaux, 15/45/41/43/48/94/107 actions**, sans reset. Il a été relu dans l'ordre pour situer les changements de question. Les comparaisons éditoriales complètes portent sur **A1/A346/A393, neuf champs**. Les faits détaillés de A2 et A287 complètent le contexte ; leurs héritages ne sont pas dans l'échantillon et ils ne sont donc pas déclarés comparés intégralement.

L'inventaire des 109 reçus F attribue 392 actions LS20 à `sic_framed_contact`, également employé par **WA30, LS19 et TR87**. WA30/LS19 sont hors lot 5. Une autre action de LS20 appartient au producteur commun `sic_public_input_exploration`. La correction doit donc être rapprochée des autres lots avant application. La note historique **2,2/5** reste inchangée ; cette préparation ne donne aucune note à une candidate non exécutée.

## Défaut décisif : l'approche est racontée comme le contact

À **L7 A346, geste local 60**, le Why composé parle de “the selected contact may change the orientation”. Pourtant `contact=false`, `step.effect=null`, `model.at=[9,40]` et le prochain point est `[9,35]`. La destination du trajet de vingt mouvements est `[54,35]`. Le geste actuel quitte la station de couleur après A345 ; il prépare le trajet vers un futur contact de rotation.

La distinction compte aussi pour la connaissance : `known.rotation=false` est ici construit à partir de l'effet immédiat absent. Il ne signifie pas que SIC n'a jamais vu une rotation. `model.carry.rotation` contient une rotation acquise au retour de L1 A8 (`revision:9`), utilisée par `fogGlyphAlignmentContacts` pour calculer les **deux contacts conditionnels** nécessaires. L'héritage disait correctement : “If the station repeats the observed turn”. Une correction qui écrirait « rotation jamais testée » inventerait une lacune de connaissance.

Enfin, la station est **mobile**. À A346, `model.atlas['54,35']='floor'`, tandis que les observations de station sont `[54,15]` au tick 17, `[54,25]` au tick 23 et `[54,30]` au tick 24. `modeledRotation` et `rotationAt` évaluent sa présence future ; `chooseFogGlyphStep` choisit un contact projeté à cette destination après vingt mouvements. Ne pas présenter `[54,35]` comme une station fixe actuellement visible. Le composeur doit conserver le statut de prévision et, s'il exprime sa confiance, enregistrer la proportion de modèles réellement utilisée par la recherche.

## Pourquoi le retour doit contenir le motif et la réserve

Le composé F de A346 se limite au déplacement (10,41)→(10,36), puis à un support générique de la prédiction. L'héritage donne aussi **motif inchangé et quatorze mouvements disponibles**. Ces faits répondent à l'attente de ce pas d'approche : la pièce a atteint le prochain carré, le motif préparé a été préservé, un mouvement a été consommé. Le trajet reste tributaire de la recharge prévue à `[54,50]`, soit pixel (55,51) en base 1 ; vingt mouvements dépassent les quinze disponibles avant ce pas.

Exemple de rédaction à composer et vérifier lors de l'intégration, **pas un nouveau reçu** :

> The piece reached pixel (10, 36). The displayed motif stayed the same. The reserve fell from 15 to 14 moves. SIC can continue the approach to the projected rotation contact; the planned route still includes the refill at pixel (55, 51).

Le mot « continue » exige le résultat `matched` de `observeFogGlyphStep`. Si la position ou la réserve contredit la projection, le résultat doit nommer la divergence et garder la suite incertaine. Le trajet restant doit venir d'une nouvelle projection ou d'un suffixe conservé ; ne pas affirmer arbitrairement « dix-neuf mouvements restent » après un changement de carte ou de station.

## Comparaison indépendante des neuf champs

| Action | Why | Check | Observed |
| --- | --- | --- | --- |
| L1 A1 | Candidat lisible : Up est l'essai encore non effectué pour identifier une translation. Ne pas désigner d'avance une pièce comme contrôlée. | Orange : aucun composé ; rétablir la comparaison des formes pour identifier le déplacement régulier. | Orange : la translation est utile mais la seconde modification de deux pixels reste omise. À ce stade la jauge n'est pas encore calibrée ; ne pas convertir ces pixels en coût de mouvement. |
| L7 A346 | Orange : approche et contact sont confondus ; destination mobile, recharge et condition de réutilisation sont insuffisamment situées. | Orange : aucun composé ; comparer le prochain point, le motif et la réserve séparément. | Orange : motif conservé et réserve 14 manquent, donc la question posée et la suite ne se ferment pas. |
| L7 A393 | Orange : motif compatible et réserve suffisante sont justes, mais la cible et l'arrivée maintenant prévue ne sont pas localisées. | Orange : aucun composé ; séparer arrivée physique, motif encore compatible et réserve. | Orange : le seul niveau 7 terminé perd l'image d'arrivée physique avec motif compatible. |

Le bilan éditorial est **Why 1/3 satisfaisant, Check 0/3, Observed 0/3**, sans changement de qualification ou de couleur à l'écran. Les textes et leurs empreintes sont conservés dans le fichier de cas associé.

## Faits à capturer aux bons endroits

| Point source | Données à capturer | Usage et limite |
| --- | --- | --- |
| `chooseFogGlyphStep`, branche `exact` | Premier déplacement, destination du futur contact, profondeur, réserve d'arrivée, recharges retenues, rang et confiance de rotation effectivement calculés. | Distinguer le geste actuel du contact projeté ; aucune nouvelle recherche explicative différente de la recherche qui a choisi. |
| `offerFogGlyph` | `local.at`, `glyph`, `units`, `step.to`, `step.target`, `step.effect`, `projection`, `target.evidence`, preuve de rotation retenue. | Why et Check utilisent uniquement l'état avant le geste. Le champ `known` actuel ne suffit pas à expliquer un acquis antérieur. |
| `record` / `reviewFogStep` | `observed.state.at/glyph/units`, `observed.matched`, `observed.evidence`, refs avant/après et changements de carte déjà calculés. | Observed répond à position, motif, réserve, découverte ou contradiction. Ne pas appeler « carte inchangée » une carte qui vient de révéler des cellules. |
| `fogExitEvidence` / `observedGlyphArrival` | Référence de la sortie, image témoin, présence du même acteur à l'arrivée, départ quitté, motif compatible dans cette même image. | Arrivée physique distincte du compteur officiel. Sans témoin : progrès officiel et arrivée non vérifiée. |
| Initial `record`, avant calibration | Translation mesurée et régions de pixels réellement modifiées. | A1 peut montrer le changement de bande ; il ne peut pas encore nommer un nombre de mouvements consommés. |

Les références anciennes utiles au sens de la phrase doivent être reliées explicitement à la preuve : le snapshot de choix garde `target.evidence` et `carry.rotation.evidence`, mais la liste courante `choice.evidence` de A346 ne cite que les révisions 339–346. Le raccord commun devra résoudre les preuves antérieures acquises (sortie à révision 296, rotation à révision 9) et conserver leur portée. Aucune référence ne doit être ajoutée si elle n'est pas disponible dans le registre public.

## Tests proposés pour le rapprochement

1. **Approche contre contact.** Le cas A346 garde `effect=null` et `to!=target` : Why décrit un pas vers le contact futur ; Check ne demande pas une rotation immédiate. Un cas muté atteignant le contact avec `effect='rotation'` change les questions.
2. **Connaissance antérieure contre effet immédiat.** Avec `known.rotation=false` mais rotation acquise dans `carry`, conserver le conditionnel de réutilisation. En supprimant la preuve acquise, retirer ce conditionnel et les deux contacts justifiés par elle.
3. **Station mobile.** Avec `atlas[target]='floor'`, trois observations de station et une prévision retenue, la phrase dit « projected contact », pas « visible station ». Déplacer les observations doit déplacer ou supprimer cette destination.
4. **Réserve et recharge.** Cas A346 : 20 nécessaires, 15 disponibles, recharge retenue (54,50), arrivée projetée avec 16. Changer la jauge ou retirer la recharge doit changer le motif du détour ; jamais promettre une route complète sans réserve suffisante.
5. **Retour d'approche.** Position prévue, motif identique et 14 disponibles ferment trois vérifications distinctes. Une position contradictoire ou une réserve illisible doit retirer la continuation affirmée.
6. **Découverte.** A287 prévoit jusqu'à 21 cellules depuis la destination de route ; le retour doit compter celles réellement révélées par ce geste. Une prévision de 21 ne devient pas « 21 cellules découvertes ».
7. **Complétion physique.** A393 exige acteur à (29,50), départ (29,45) quitté et motif égal à la sortie sur la même image. Le compteur seul, une forme différente ou une image de niveau suivant interdisent la phrase d'arrivée.
8. **Calibration initiale.** A1 conserve translation et modification de deux pixels séparément. Aucun « un mouvement dépensé » tant que coût et jauge ne sont pas effectivement calibrés.
9. **Cible distincte de surface d'approche.** A2 possède un motif comparé dans `target`, mais la surface visée par ce trajet est `route.target=[19,30]`. Le texte doit localiser le but réellement retenu, pas substituer le motif à l'autre endroit.

Ces tests sont des propositions d'intégration, non une suite annoncée verte. Le JSON fournit les cinq snapshots F et les ancrages pour créer des fixtures publiques exactes. Les trois anciens textes appariés suffisent au constat éditorial, mais la réserve mesurée et l'image finale devront être réextraites des lignes brutes avant admission du futur composeur.

## Ancres et prochaine action

Archive `choice-rationale-lot-17-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `c89d573fe930e5dbed48bdd6d438fdebf96e31523f8cc6eaaf9ad757626a4107`. Membre `candidate.jsonl.audit.jsonl`.

| Action | Offset | Octets | SHA-256 de la ligne |
| --- | ---: | ---: | --- |
| A1 | 0 | 69560 | `4a63b64bdff4ef536a46b0da7a4edb8f44895ca9f014451e328d383733e88629` |
| A2 | 69560 | 101084 | `281e1ec82138b3f042de2773a58649c2fb8a9c6b574ad0bcd1c45229267b375b` |
| A287 | 95953365 | 291534 | `7a146b8062ab78b5f4865a64a44134359d062dea9090e160f4e410ef78a6c744` |
| A346 | 116644525 | 348802 | `8dc84d0d02966a3e26aaf67c5daaee8a5770cedcd70bd9c2ed3b995f5b4dd45d` |
| A393 | 133675160 | 341637 | `a73d7a2d126ea27c08489fade577cd7ac0bdcc41a2df904f1e134bf932c21eea` |

Prochaine action commune exacte : rapprocher ces cas avec les producteurs WA30/LS19/TR87, extraire A345–347 et A392–393, préparer le patch commun et les tests de variation ci-dessus, puis rejouer depuis L1 les consommateurs concernés avec comparaison des parcours. Dans Playground : **LS20 L1 gestes 1/2 ; L7 geste 1, gestes 59/60/61 et gestes 106/107** (A1/A2, A287, A345/A346/A347, A392/A393).
