# U933a · Réouvrir une mesure si le contexte de réception vient de changer

[Distillation DICO](distillation/DICO.md) · [Diagnostic stable](evidence/U933a-scope.json.gz) · [Point de comparaison](U891-resultats.md) · [Situation de K](U924-resultats.md) · [PC6](U931-etat.md) · [Suivi](U932-suivi.md)

## Diagnostic antérieur au nouvel essai

L’examinateur rejoue 62 commandes de H, 21 de K instruit, huit de la variante à ordre inversé et 19 et 43 des désignations directes. Ces cinq suites font partie du développement déjà ouvert. Le premier contrôle porte sur la capacité d’une signature à distinguer les réponses opposées de H à ses 29 questions collectives hors crédit. Pour chaque signature identique, compter les mises à jour minoritaires. Un lecteur déterministe qui ne voit que cette signature commettrait au moins autant d’erreurs. Les réponses historiques de H servent à ce contrôle hors décision uniquement.

| Signature | Valeurs distinctes | Valeurs répétées | Minimum d’erreurs /29 |
|---|---:|---:|---:|
| Transition de couleurs seule | 1 | 1 | 9 |
| Différence complète entre les deux images stables | 9 | 6 | 6 |
| Différence relative au point visé | 9 | 6 | 6 |
| Clic et différence | 9 | 6 | 6 |
| Taille de l’ensemble et de la question, différence | 15 | 5 | 4 |
| Image entière avant question | 29 | 0 | 0 par construction, aucune répétition |

Les 27 changements de portée de H reproduisent le sous-ensemble annoncé. Aucune des 29 questions collectives ne modifie les centres observés ni la portée. Le calcul sur l’image entière ne permet pas de conclure à la prédictibilité d’une situation inédite. Les films, décisions et étiquettes du professeur restent hors de K.

**Observation nouvelle.** Au geste 16 de K, sixième essai individuel de ce niveau, 28 pixels changent, aucun dans le carré de rayon trois autour du point interrogé. Aucun nouveau contour complet parmi les carrés de rayon un à six, centrage déplacé d’au plus un pixel. Dans la série de désignation directe en ordre inversé, quatre absences analogues aux gestes 5, 14, 26 et 39. Chacune est suivie d’un contour visible à un autre point. Des marques auparavant accumulées à distance se défont au moment où la lecture manque. Il reste possible qu’il s’agisse d’une jauge décorative ou de l’épuisement de tentatives. Cela ne renseigne pas sur l’appartenance de la cible.

## Hypothèse fournie et réponse attendue

En présence d’un témoin local confirmé plusieurs fois, apprendre les changements de fond ayant accompagné des observations successives. Deux lots disjoints ou davantage doivent avoir la même taille et la même transition de couleur. Leurs marques doivent persister ensemble. Si le témoin local manque et que toutes ces marques reviennent à leur état antérieur, autoriser un nouvel essai avant de renoncer au mode de mesure. Une seule réouverture, sans effacer le passé, recharger le moindre compteur, confirmer une cible ou décréter une réinitialisation du monde. La règle est fournie, les marques et leur sens de variation doivent être retrouvés en jeu. Les coûts d’examen des images et du lien sont débités à réception.

**Prévision.** Après le démenti de 16, la politique peut choisir de mesurer de nouveau l’objet au geste 17. Le retrait du droit laisse la décision de restreindre le champ. Un contour confirmé validerait la possibilité d’obtenir le signal. Un crédit ou une réduction de la population demandent des preuves distinctes. L’inversion de l’ordre doit rester visible. Un essai systématique sans inférence peut donner le même effet. Les contrôles de réversion partielle et de fausse réouverture importent dans ce cas.

## Organisation

[Chambre séparée](../../scripts/unified/readiness/experiment-room.mjs) dérivée de K+ U924. La [greffe de développement](../../scripts/unified/readiness/window-acquisition.mjs) ajoute la [lecture révisable](../../src/gsa/knowledge/experiments/witness-window.mjs) et ses droits de contrôle. L’entrée du lecteur, H et les fichiers source de K+ restent identiques. Chambre à 392 modules, empreinte `f8278ac05edcee3123ef0b54343e228a99545f81f9bb5bcc480bcd9c9af56405`. 71 clauses conservées. Aucune lecture de cas réservé. Chaque commande conserve l’engagement préalable, la réception et le rejeu depuis l’ouverture. Douze sondes, quatre enquêtes et toutes les autres limites inchangées.

[Plan de dix-neuf départs](../../scripts/unified/readiness/window-trial.mjs). Sur DICO, témoin sans nouveau calcul, actif, calcul sans influence, réouverture systématique, trois conditions de réouverture en ordre inverse, raccordement direct de la demande, réinstanciation et cours vide. Puis les trois premières conditions sur AS66, HOLE et REWI, issus de la comparaison de U891. Contrôler l’identité des témoins avec U924 et des dépenses jusqu’à l’intervention. Vérifier que le calcul est mobilisé avant d’attribuer un effet hors source. Aucun essai de transformation ni extension de la liste des départs.

**N1** interroger la disponibilité du signal et son pouvoir de trancher. **N2** éprouver la restauration de la possibilité de mesure ailleurs et sous démenti. **N3** essayer une question intellectuelle dont une prémisse réapparaît, en comparant à une relance systématique et à un retour sans portée. La profondeur du transfert et l’apprentissage durable demeurent ouverts. [Volet U930](U930-resultats.md) indépendant.

~~~sh
node scripts/unified/readiness/scope-audit.mjs
node --test tests/unified/reversal-window.test.mjs
node scripts/unified/readiness/window-trial.mjs
~~~

La dernière commande exige une copie propre du gel et un espace frère de résultats neuf. Les deux premières examinent les archives de développement et les contrôles construits. Aucune décision R138.

## U933b · Isolation de l’examinateur

Le premier passage U933a est invalide. Deux appels concurrents dans le même processus peuvent partager le pont Python du [distributeur](../../scripts/hid/native.mjs). La vérification du premier retour de DICO a rejeté une empreinte commençant par `48bf7d84` alors que le rejeu donne `26ba9a71`. Seul le manifeste a été conservé dans l’espace de l’essai interrompu. Zéro reçu validé. La reprise sépare les deux examinateurs dans deux processus avec une partie à la fois dans chacun, comme dans les comparaisons de développement antérieures. Même empreinte de chambre, mêmes traitements, mêmes dix-neuf départs, barème et conditions de décision. Le nouveau répertoire de résultats s’appelle U933-sessions.
