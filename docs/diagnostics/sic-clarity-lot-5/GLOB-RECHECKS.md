# GLOB — le même total de pixels cache deux effets opposés

**C13, producteur commun `sic_recheck_directional_controls`.** Relecture de l’[archive 16368867565](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48476838310) sur `7f8293b2ffd15077414e98a827f1f7c50bc97ba4`. Conserver les six champs hérités en orange. Cette vérification hors ligne ne modifie aucun producteur, aucune admission et aucune note.

## À ouvrir dans Playground

Démarrer SIC au niveau 1. Au niveau 6, ouvrir les gestes 41 à 45, soit A72 à A76. Les coordonnées ci-dessous sont données en colonne et ligne, à partir de 1.

- **A72 et A73.** Les clics en (32,51) puis (32,38) laissent inchangées l’image et les trois commandes disponibles. SIC passe ensuite à une comparaison des entrées. Les deux dernières réponses ne suffisent pas à expliquer le classement de Space.
- **A74.** Le résultat composé « 312 pixels changed. » perd la zone de 55 pixels et les 12 autres régions du texte hérité. Sur les 78 images du retour, regarder le bord gauche de la forme en bas à gauche, en (3,45). D’abord blanc, il devient gris foncé à l’image 9. Il clignote en orange aux images 62–65 puis 70–73. Il redevient gris foncé à l’image 74 et le reste jusqu’à la fin. Les trois commandes disponibles avant et après sont identiques.
- **A75.** Le clic en (3,45) teste exactement ce bord. Le point est lié à la même boîte que la plus grande région modifiée en A74. La seule image retournée ne montre de changement ni sur la forme ni ailleurs. Le composé « The board did not change after Click at pixel (3, 45). » laisse en suspens la question des commandes. Les trois sont toujours disponibles.
- **A76.** Encore 312 pixels changés, dans le sens inverse. L’image finale est celle d’avant A74. Le premier site suivi en (35,18) redevient magenta, celui en (32,13) reste noir. Les essais d’A39 et A61 justifient cette étape vers la combinaison où tous deux seraient magenta. Le clic sans réponse d’A75 n’établit aucune loi sur ces deux sites.

## Contrat pour l’intégration commune

Les phrases anglaises suivantes sont des objectifs de relecture. Le [reçu compact](glob-rechecks-7f8293b2.json) contient séparément le texte hérité, le composé réel et les références brutes. Aucun des deux Why ni des deux Check n’a été composé dans ce rejeu.

| Action | Champ | Message à rendre possible |
| --- | --- | --- |
| A74 | Why | SIC is comparing keys and clickable shapes. In this comparison, Space and a click at (3, 45) have zero recorded tests each. The test order puts Space first. There are 30 other inputs to consider. |
| A74 | Check | Watch for a response to Space, even if it disappears before the board settles. Compare the available commands before and after. |
| A74 | Observed | The left edge at (3, 45) flashed orange twice and settled on dark gray. The largest change covered 55 connected pixels from (3, 41) to (11, 49). Twelve other regions changed. The same three commands remained available. |
| A75 | Why | SIC is testing whether the shape responds to a click. In this comparison, clicks at (3, 45) and (13, 45) have zero recorded tests each. The test order puts (3, 45) first. There are 30 other inputs to consider. |
| A75 | Check | Watch the left edge at (3, 45), then the rest of the board. Does either change? Are the same commands still available? |
| A75 | Observed | Clicking (3, 45) left the shape and the rest of the board unchanged in the one frame returned. The same three commands remained available. |

**Avant de qualifier un Why**, capturer le comparateur réellement utilisé, son périmètre, les deux compteurs, le nombre d’autres entrées et le départage effectif dans le producteur commun, avant exécution. À A75, Space est encore la première entrée du catalogue brut, alors que le clic choisi en est la deuxième. Le catalogue ordonné ne fournit donc pas le comparateur actif. Le 0/0 provient ici du seul texte hérité. Space a déjà été essayé sur cette même image à A69, les deux clics sur celle d’A75 à A35 et A36, sous une autre famille. Interdire « never tried ». La coïncidence entre la zone modifiée et le clic ne prouve pas que ce changement a déterminé le rang de la cible.

**Pour les Check et Observed**, conserver les réponses temporaires, l’état stabilisé et les commandes séparément. L’animation montre les deux éclats, mais le reçu ne démontre pas que SIC a utilisé ces éclats pour choisir le clic. Le site précis n’est connu comme cible du clic qu’à A75. Ne pas le suggérer dans le Check d’A74.

## Vérification reproductible

Avec Python 3 et le ZIP du run ci-dessus, exécuter dans le dossier de ce fichier

```sh
python3 verify-glob-rechecks.py /chemin/artifact-16368867565.zip
```

Le [contrôle](verify-glob-rechecks.py) vérifie l’empreinte du ZIP et dix lignes natives. Il relit les propositions à `/availableDecision/proposal`, les pixels à `/publicAfter/frames`, les commandes à `/publicBefore/availableActionIds` et `/publicAfter/availableActionIds`, le point à `/availableDecision/proposal/steps/0/point_binding`, puis les deux témoins d’A76 à `/rawChoice/facts/trial/evidence`. Il teste une commande retirée sans changement d’image, un changement temporaire seul, les deux choix sans aucun texte explicatif et un point rattaché à l’ancienne image. Les coordonnées du JSON sont brutes et commencent à zéro.
