# U833b · G2 — Une entrée qui peut devenir accessible

[Gel et retraits](U833-protocole.md) · [Révision de calcul](https://github.com/yannick-fontan-1981/sra-playground/commit/6d5369c44264ab9331be5d83a52ced86f7e9cf2a) · [Archive](evidence/U833b-native.json.gz) · [Registre des réussites](distillation/registre.md) · [Suivi G0–G8](U834-generation.md)

**15 jeux terminés, 112 niveaux, 3 878 gestes sur les 40 ouvertures A+B.** Aucun recul de niveau ou de jeu face à U832 ni à K10. Les 15 parcours gagnants de K10 sont identiques. 20 ouvertures reçoivent une commande, 19 un premier crédit contre 18. A passe de 45 à 48 niveaux, B reste à 64. Les vingt silences de B persistent. K garde 15 des 18 niveaux de déficit cumulé face à R sur les cinq diagnostics de A. Aucune nouvelle victoire complète ou indépendante. Les 270 niveaux du pilote historique H et de la relève F12 restent des résultats distincts.

## Ce que GSA a trouvé sur SS10

SS10 est un diagnostic ouvert de développement. K10 est à 0/8 en cinq gestes et U832 à 0/8 en six. Le nouveau candidat passe à **3/8 en 211 gestes**, soit 71, 66 et 61 pour les trois premiers crédits, puis 13 gestes. Le premier passage permet de rencontrer les deux niveaux suivants. Il y a une seule intervention décisive établie ici.

| Décision ou retour | Trace |
|---|---|
| 1–2 | Le contrôle reste en place au premier essai puis passe à l’autre signe. Un acteur supposé est remplacé. |
| 3–4 | Le contact et l’éloignement réduisent cinq lois à trois puis une pour ce porteur. L’autre conserve des explications concurrentes. |
| 6 | Apparition d’un appui et révision de l’état. Le coût de la marche vers les deux marques atteint quatre appuis. Stock disponible de deux. |
| 7 | Le modèle calcule le placement du réflecteur du site 148 au site 150. Il trouve une entrée en 290 et une arrivée en 157, à distance sept. Les deux supports 288 et 289 suffisent pour accéder à l’entrée. Les deux premières opérations abstraites possibles sont établir le lien et orienter le moyen. Il simule une suite de 65 gestes et monte. U832 s’arrête. |
| 14–15 | Le déplacement du dispositif réduit les lois du premier acteur puis confirme le placement. |
| 36 et 60 | Les deux supports manquants sont établis. Le stock consommé sert aux deux passages. |
| 62–63 | Un acteur gagne l’entrée puis arrive sur le côté visé. |
| 68–69 | Le second gagne l’entrée et les acteurs échangent leurs positions. Le premier revient à l’entrée. |
| 70–71 | La position de réception se libère. La dernière commande reçoit le crédit. L’image suivante ne permet pas de certifier les deux positions finales du niveau terminé. |

Les numéros de sites sont des indices locaux reconstruits dans la projection, sans signification pour une autre scène. Les 65 commandes calculées à la décision 7 sont exécutées. Les 64 états intermédiaires et les 64 reprises de suffixe concordent. La première décision paie 3 933 développements, 35 393 unités d’arêtes, deux recherches, dix vérifications et treize branches, sur un solde de 154 gestes. Le graphe de 24 états abstraits comporte 16 états avec dette positive à développer et 24 liaisons utiles à rebours. Le relevé agrège encore une partie des opérations de génération et de vérification. Il ne permet pas une mesure indépendante du temps de génération.

À partir du geste 206, au niveau 4, la même sélection contredite est essayée six fois. Il faut encore relier l’invalidation de l’effet au renouvellement de l’intention et tester le cas contraire d’un silence temporaire. Ce résultat reste une impasse observée, sans conclusion sur l’impossibilité physique.

## Interaction entre enquête et préparation

| Groupe de contrôle déjà corrigé | Enquête de contact | Entrée préparée | Niveaux sur SS10 | Gestes | Niveaux A+B |
|---|---|---|---:|---:|---:|
| population | non | non | 0 | 4 | 109 |
| prior | oui | non | 0 | 6 | 109 |
| withoutcontact | non | oui | 0 | 79 | 109 |
| model | oui | oui | 3 | 211 | 112 |

Interaction en niveaux, **3 − 0 − 0 + 0 = +3**. À l’échelle du premier crédit, l’interaction est +1. Sans la lecture de population, le modèle ne construit pas cette entrée. Sans l’enquête, le projet de 94 gestes est démenti au geste 23. Oublier la suite conditionnelle après son calcul conserve aussi un projet de 94 gestes, démenti au geste 24.

Supprimer la seule dépendance entre la préparation et l’approche de l’entrée ramène la profondeur abstraite estimée de six à cinq. Le classement engage alors une recherche qui épuise ses 235 270 arêtes, 37 286 développements et aucun trajet retenu. Le classement spatial antérieur et l’addition des distances échouent également. Le candidat n’avait pas besoin d’attendre que toutes les lois soient connues. Il vérifie ses hypothèses pendant la réalisation.

**Contrôles négatifs.** Une profondeur de cinq subsiste aussi si l’on omet la consommation de la présence, avec cette fois les mêmes trois niveaux et le même trajet. Le recalcul depuis chaque état rétablit la situation locale. L’utilité propre de la prévision du renouvellement n’est pas démontrée. Un ordre abstrait unique et l’ensemble des lois sans restriction préalable donnent aussi les mêmes commandes. La restriction économise 128 transitions à la première décision du trajet. Le calcul direct équipé des mêmes opérations et la permutation retrouvent les 40 parcours. Les 18 formes de l’atlas visibles dans les preuves ne suffisent pas à attribuer le gain à l’index.

## Contrôle d’une interférence sur SS07

Le retrait `fixed` bloque le placement dans le calcul ancien comme dans le nouveau. Il perd le dernier crédit de SS07, première commande différente au geste 111, niveau 3. Le [témoin supplémentaire](evidence/U833b-locked.json.gz) impose la même restriction à U832 seul. Les deux variantes bloquées accomplissent les mêmes 455 gestes, avec les mêmes retours et 7/8. Seule l’ultime consultation sans geste diffère, avec 24 832 développements dans le témoin et 24 673 après ajout de la génération. Aucun de ces retraits ne remplace le calcul conservé.

## Tous les bras

Même enveloppe de calcul. Aucun reset ni undo dans le candidat. Le maximum du candidat est 29 branches sur 32 et 395 consultations ont plusieurs premières commandes exécutables. Les coupures enregistrées par le compteur commun diffèrent des arrêts de recherche. Le temps CPU est un relevé de campagne concurrente. Les variations de durée seules ne démontrent aucun gain de vitesse.

| Bras | Jeux | Niveaux | Gestes | Développements | Arêtes | Coupures | CPU pilote en ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| model | 15 | 112 | 3878 | 455574 | 10529066 | 3 | 70890 |
| prior | 15 | 109 | 3673 | 433139 | 10110375 | 4 | 70079 |
| population | 15 | 109 | 3671 | 433429 | 10106366 | 4 | 72862 |
| withoutcontact | 15 | 109 | 3746 | 415944 | 10116529 | 4 | 75641 |
| withoutpopulation | 15 | 109 | 3670 | 415448 | 10047631 | 3 | 71579 |
| myopic | 15 | 109 | 3745 | 415907 | 10120569 | 4 | 70639 |
| unlinked | 15 | 112 | 3878 | 455574 | 10529073 | 3 | 74421 |
| certain | 15 | 109 | 3673 | 431668 | 10120569 | 4 | 68263 |
| immediate | 15 | 109 | 3673 | 431668 | 10120569 | 4 | 69548 |
| fixed | 14 | 108 | 3567 | 458204 | 10125420 | 5 | 70799 |
| flatrank | 15 | 109 | 3673 | 431558 | 10120569 | 4 | 72551 |
| sum | 15 | 109 | 3673 | 431744 | 10120569 | 4 | 73813 |
| sever | 15 | 109 | 3673 | 431744 | 10120569 | 4 | 72455 |
| retain | 15 | 112 | 3878 | 455574 | 10529066 | 3 | 76781 |
| free | 15 | 112 | 3878 | 455574 | 10529194 | 3 | 75217 |
| serial | 15 | 112 | 3878 | 455574 | 10529066 | 3 | 75158 |
| direct | 15 | 112 | 3878 | 455574 | 10529066 | 3 | 75660 |
| permuted | 15 | 112 | 3878 | 455574 | 10529066 | 3 | 74173 |

## Distillation et limites

**Du cas au parent.** Les résultats de coexistence, dont l’accès indirect antérieur, ont orienté l’implémentation. Le développeur a fourni les opérations physiques, les familles de conditions, le calcul de dette et l’ordre d’appel après les réalisations antérieures. La restriction confirmée ici est qu’une entrée temporairement inaccessible peut être un sous-but. Évaluer son coût de préparation avant de la rejeter. Une entrée déjà desservie ou dont la préparation consommerait la dernière ressource nécessaire doit écarter cette nouvelle recherche.

**Du parent au cas.** Le modèle choisit les positions, le service à fournir, son coût en unités, les rôles compatibles et le trajet, sans commande de coexistence. Les tests d’une autre configuration construite confirment la faisabilité d’un accès à un appui et l’abstention sans stock. Sur A+B, une seule situation déclenche le nouveau projet du candidat. La réutilisation indépendante d’une manière de raisonner acquise n’est pas établie. Les quinze jeux terminés renvoient à leurs fiches antérieures. Les gestes et résultats de ces jeux sont identiques à K10, à coût de lecture potentiellement différent.

**Prochains contrôles.** Retirer le droit d’émettre à calcul payé. Quantifier ce qui précède la simulation et confronter la réouverture au cas où la trajectoire courante permet déjà la mesure. En parallèle, éprouver sur les vingt silences B la recherche d’une intervention locale avant reconnaissance d’un but. Aucune acquisition entre jeux natifs, aucune extension des droits, aucun changement de H ou de U447z.

## Reproduction

82 tests avant gel, dont sept sur la composition et les budgets. Trois tests du vérificateur ajoutés. La [campagne](U833-protocole.md) contient 720 parcours complets depuis le premier écran et 67 583 gestes, plus le contrôle de 455 gestes. Le premier archivage ajoute `../u-lab/U833-matrix` à la première commande et `--write` à la seconde sur moteur gelé en l’absence des fichiers de sortie. Le vérificateur recalcule les profondeurs par exploration en avant et rapproche les prévisions des observations. Empreinte du rapport `48b19d1e5c35af7a76f17dc4aa5aac1b51f544f014e20be4b7d9bb0edc950088`.

```sh
node --max-old-space-size=8480 scripts/unified/prepared-results.mjs
node --max-old-space-size=5632 scripts/unified/prepared-lock.mjs
node --test --test-concurrency=2 tests/unified/prepared-results.test.mjs tests/unified/common-prepared-input.test.mjs
node --max-old-space-size=5120 scripts/unified/distillation-register.mjs
```