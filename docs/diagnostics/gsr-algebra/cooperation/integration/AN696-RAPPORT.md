# AN685–696 · Que faire quand HID échoue ?

**Aucune nouvelle victoire exclusivement attribuable à l'analogie hors développement.** Deux séries sur les 137 premiers niveaux conservent exactement les 22 passages d'AN684, dont 10 sur 35 hors développement. Le nouveau contrôleur coûte dix gestes de plus par série. Ne pas le promouvoir dans le joueur général.

[Protocole AN685](AN685-PLAN.md) · [Échecs HID](AN686.json) · [Politique initiale](AN690-PLAN.md) · [Résultats principaux](AN693.json) · [Contre-épreuves](AN696.json)

## AN685–687 · Isolation des échecs et des sources

La référence AN684 propose 78 ouvertures au pilote HID. Il s’abstient initialement sur 65, réussit huit essais et en engage cinq autres sans atteindre le but. Les 59 ouvertures restantes gardent leur procédure antérieure. Une abstention dans ce menu restreint ne signifie pas un échec du pilote sur le jeu complet.

Sur les 35 jeux de validation et de confirmation, 25 restent ouverts dans AN684 et 19 échouent aussi dans HID-intentions. CAVA, DAME, EVAS, HDL2, HOLE et THER ont déjà réussi dans cette campagne longue. Les témoins historiques comprennent aussi les variantes d’AN648, AN658, AN672, AN682 et les [essais HID-08](https://github.com/yannick-fontan-1981/sra-playground/blob/60447c66/docs/hid/HID-08/README.md). Les 35 jeux ont déjà été examinés lors du développement. Les deux semences ne constituent pas deux populations indépendantes.

[L’extraction](an686.mjs) retient 112 démonstrations manuelles gagnantes d’au plus huit gestes, réparties entre 35 groupes de développement. La bibliothèque n’embarque que le groupe d’exclusion, les modalités disponibles, les rôles d’action, des propriétés relatives des régions et les réponses observées. Elle ignore les propositions issues du modèle global HID-08. La famille cible est exclue avant le choix du modèle. Les commandes des jeux cibles sont tirées des parties natives de ce banc.

## AN688–694 · Transférer une procédure

Une première action payée et son effet permettent de [sélectionner une séquence étrangère](../../../../../src/gsa/response-chain.mjs). Chaque commande suivante est liée aux objets disponibles et son effet est enregistré. Un silence inattendu fait essayer une autre liaison. Le contrôleur requiert une ouverture mixte et le refus initial du pilote. Il ne consulte aucun résultat futur pour arbitrer.

Trois essais de huit gestes maximum, arrêt au premier passage. Les deux premiers sont rejoués et leurs états vérifiés. Le troisième conserve le décideur de référence quand le nouveau mécanisme ne se déclenche pas. Les résultats ci-dessous coïncident sur les deux semences.

| Politique | Passages | Réservés | Gestes | Prévisions correctes après amorce |
|---|---:|---:|---:|---:|
| AN684 | 22/137 | 10/35 | 3 094 | — |
| AN691–693, régions HID | 22/137 | 10/35 | 3 104 | 24/168 |
| [AN694, éléments Logos](AN694-PLAN.md) | 22/137 | 10/35 | 3 104 | 20/168 |

24 engagements sur 137, dont 11 sur les 35 jeux réservés et huit sur les 19 échecs communs. Les 113 autres trajectoires sont conservées dans la contre-épreuve AN694. Aucun des 24 engagements ne gagne, y compris en retirant les exemples, en maintenant l’amorce seule ou en perturbant les rôles. Sur les 168 gestes prédits après amorce, 88 puis 93 ne changent pas l’image. Une égalité d’image peut cacher un changement interne.

## AN695–696 · L’analogie dirige-t-elle mieux l’exploration ?

Expériences exploratoires séparées, limitées aux 19 échecs communs. Chaque méthode dispose des deux essais initiaux et de 80 gestes supplémentaires, avec huit gestes maximum par départ. Les redémarrages rejouent et paient tout le préfixe. Une continuation en cours de partie coûte un geste. Les trois méthodes ont le même accès aux observations et aux actions dans chaque expérience.

| Recherche | États nouveaux par transfert | Sans exemples | Rôles décalés | Jeux atteignant quatre gestes avec transfert |
|---|---:|---:|---:|---:|
| [Classement initial](AN695-PLAN.md) | 102 | 81 | 88 | 12/19 |
| [Approfondissement après un changement](AN696-PLAN.md) | 113 | 63 | 77 | 17/19 |
| [Transfert de la fin d’une procédure](AN696-END.md) | **136** | **62** | **74** | 17/19 |

Les états sont dédupliqués par jeu après chaque intervention étudiée. On retire toutes les empreintes publiques des deux essais payés, départ compris. Le total est calculé par série. Il ne compte ni les états invisibles ni le nombre d’objectifs approchés. La dernière variante consomme 1 820 gestes contre 1 822 sans exemples et 1 821 avec rôles décalés, essais initiaux compris. Elle a visité 268 états publics distincts avant retrait des observations initiales, contre 203 et 195. Les nombres de départs et de reprises peuvent varier à plafond égal.

**Zéro passage sur 19 pour les trois méthodes dans les trois expériences.** Le raccordement final produit 449 prévisions de passage, toutes démenties. Le même couple rôle–effet peut se rencontrer en cours de partie et juste avant une victoire. Copier la conclusion sans reconnaître les conditions du but engendre ces faux positifs. La recherche ne développe pas une action sans changement visible. Ce choix peut exclure des transitions invisibles nécessaires.

Le [contrôle positif](AN696-check.json) reprend séparément les cinq succès AN684 de développement au pointage. Seul DICO réussit avec cette nouvelle recherche, en onze gestes supplémentaires. La relecture native, le témoin local, les rôles décalés et les retraits individuels des deux groupes proposés réussissent également. Ce contrôle valide la détection du passage et ne fournit aucune attribution exclusive.

## Reproduction

Node 24 depuis la racine du dépôt, scripts lancés séparément. Sans option d’écriture, les scripts vérifient les reçus conservés. Les archives HID historiques sont lues par Git. [Tests](an696.test.mjs).

```powershell
$lab = "docs/diagnostics/gsr-algebra/cooperation/integration"
node "$lab/an686.mjs"
foreach ($name in 'an691','an694','an695','an696-focus','an696-end') {
  foreach ($i in 0..2) {
    node "$lab/$name.mjs" --part=$i
    node "$lab/$name.mjs" --part=$i --replicate
  }
}
node "$lab/an696-check.mjs"
node "$lab/an696-check.mjs" --replicate
node "$lab/an696.mjs"
node --test --test-concurrency=2 "$lab/*.test.mjs"
```

## Reprise

AN697–708 proposés. Apprendre des paires de situations qui ont le même rôle et le même effet immédiat mais des issues différentes. Chercher le fait manquant dans les relations entre acteurs, objets, indicateurs et actions antérieures. Distinguer un effet utile pour explorer d’une condition nécessaire au passage. Conserver les 449 prédictions réfutées comme diagnostic réservé, sans les réinjecter dans l’entraînement. Comparer aux mêmes témoins et mesurer les faux positifs à nombre de tentatives égal. Conserver le pilote général tant que la preuve de victoire supplémentaire manque.
