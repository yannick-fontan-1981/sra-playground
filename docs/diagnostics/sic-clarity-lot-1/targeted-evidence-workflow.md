# Lot 1 — reçus ciblés et lecture chronologique

## Périmètre

La demande figée dans `replay-request.json` nomme la petite série à rejouer sur la branche du lot. La première série portait sur KLOT, GORI et REGN ; les séries suivantes conservent leurs propres reçus. Le SHA natif est celui du commit effectivement exécuté par GitHub Actions, conservé dans le manifeste et chaque reçu. La référence reste F (`4f9d2632957dfafcb9752a870435ca91d6ac4bc4`).

Cette vérification n'est ni une campagne des 109 jeux, ni le contrôle de continuité requis avant intégration, ni une admission éditoriale. Aucun score n'est mis à jour par le script.

## Exécution

Le workflow `.github/workflows/sic-clarity-lot-1.yml` se déclenche sur une modification du fichier de demande sur la branche du lot. Il utilise Node 24, les dépendances épinglées, puis les actifs Python vérifiés par le manifeste existant. Il lance les tests nommés dans la demande et le typecheck avant les rejeux.

Le script `scripts/sic-clarity-lot-1-evidence.mjs` vérifie, avant tout jeu :

- un checkout propre et le SHA exact de l'exécution ;
- l'empreinte des références supplémentaires de F ;
- les budgets complets de chaque niveau, comparés aux reçus F déjà conservés ;
- un effectif d'un worker et une liste limitée aux jeux de ce lot.

Les jeux partent du niveau 1 et s'exécutent en série. Les résultats sont écrits hors du checkout. Le script exige la même trace publique, les mêmes préfixes, les mêmes nombres d'actions et les mêmes plafonds que F. Un écart ou un arrêt reste un résultat diagnostique explicite et fait échouer le contrôle ; les journaux restent dans l'artefact.

Commandes équivalentes depuis un checkout propre (remplacer les chemins de sortie par un dossier extérieur au dépôt) :

```bash
node scripts/sic-clarity-lot-1-evidence.mjs prepare /tmp/lot1-evidence/manifest.json
node scripts/sic-clarity-lot-1-evidence.mjs verify-code /tmp/lot1-evidence/manifest.json /tmp/lot1-evidence/validation
node scripts/sic-clarity-lot-1-evidence.mjs replay /tmp/lot1-evidence/manifest.json /tmp/lot1-evidence/native
```

## Ce qui est conservé

L'artefact `sic-clarity-lot-1-<SHA>-attempt-<n>` contient les journaux des dépendances, du runtime, des tests et du typecheck ; le manifeste ; les journaux natifs complets ; les reçus par jeu ; les comparaisons de parcours ; et les preuves éditoriales chronologiques.

Pour chaque action, la preuve conserve la commande, les trois phrases composées, les trois textes hérités, les faits et références capturés avant l'action, le retour acquis, les observations avant/après et les offsets, longueurs et empreintes des lignes natives. Les images du viewer viennent directement de ces observations.

L'extraction ne confond pas le rendu exact d'une clause capturée avec une reconstruction indépendante de chaque producteur. Elle recompose les choix de KLOT/GORI ainsi que `surfaceCopyChoice`, `surfaceChoiceRationale`, `cavityAccessChoice`, `lightRouteChoice` et `survivalChoiceRationale` à partir des faits conservés avant commande, puis compare le choix capturé complet, y compris son éventuelle continuation. Le nom de la fonction recomposée est conservé dans `sourceRecompositionProducer`. Les autres familles portent explicitement sourceFactsComposeText=false. Une preuve mécanique ne vaut jamais validation de clarté.

Chaque fiche `*-comparisons.pending.json` a une entrée indépendante pour Why, Check et Observed. Toutes commencent avec le verdict `pending`. Il faut lire le parcours dans l'ordre, nommer le fait décisif et comparer la phrase à l'héritage sur cette même action. Aucune représentante de famille ne valide automatiquement ses voisines.

Les sessions comportant undo/reset conservent maintenant ces opérations séparément : leur position vient du journal brut, tandis que les numéros des commandes restent inchangés. Le manifeste et la comparaison incluent les comptes et la trace complète des événements de F. Chaque récupération a ses propres faits, tableaux avant/après, cible, trois champs et identifiants éditoriaux. Voir `ss04-reset-proof.md` pour la preuve native F du reset après A130 et les tests de capture/compte/comparaison. Aucun champ de récupération ne reçoit le texte ni le verdict de la commande précédente.

## Viewer du lot

Le nouveau fichier `sic-lot-1-review.html` est utilisable en développement Vite, sans modifier le renderer commun. Après extraction, copier le dossier `native` de l'artefact sous `public/sic-lot-1-review` ; conserver les preuves nommées à côté du sous-dossier `viewer`.

Accès exact :

- `/sic-lot-1-review.html?game=KLOT&action=1`
- `/sic-lot-1-review.html?game=GORI&action=1`
- `/sic-lot-1-review.html?game=REGN&action=1`

Le paramètre `action` est le numéro cumulatif depuis le départ au niveau 1. Les boutons précédent/suivant conservent l'ordre natif et le niveau est affiché à chaque action. Les preuves et comparaisons portent sur le SHA du reçu, jamais sur le SHA d'une simple révision documentaire.

Le texte hérité reste orange et le candidat est marqué pending/rejected/approved dans la comparaison. Le bouton Resolution Summary réemploie le renderer existant ; s'il tente de blanchir un champ qui n'a pas sa propre approbation dans le payload du lot, ce mode est refusé et la comparaison reste visible. Les données ne créent aucune admission.

L'ajout du nouveau point d'entrée à la configuration du build, le raccordement d'éventuels catalogues admis et la publication hébergée sont laissés à l'intégration commune. Les URLs ci-dessus ne prétendent pas qu'une version hébergée a déjà été publiée.

## Prochaine action après un reçu valide

1. Télécharger et sauvegarder l'artefact avec son SHA source.
2. Lire les niveaux complets de chaque jeu dans l'ordre et annoter les champs séparément.
3. Rattacher chaque correction au fait réellement utilisé, au retour observé et à la prochaine décision.
4. Actualiser uniquement les notes du périmètre effectivement relu ; conserver les notes historiques ailleurs.
5. Inscrire dans le fichier de reprise le SHA, les actions exactes à ouvrir, le résultat, les limites et la prochaine action.
