# SNAR — état JSON explicite après l’échec du correctif

## Échec figé

Source **4e97bc543e526eea447716fbadc873dc494ae831**, [run 48496073860](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48496073860), job 148978574266. Le typage et les tests du dépôt ont réussi, puis le rejeu natif s’est arrêté après **1 action et 0 niveau**. Aucun succès de parcours, admission ou nouvelle note ne lui est attribué.

L’artefact **16377023277**, digest **sha256:8d3369a39d6cf468d3923f5e785ffa42fdad0ceebc940928e7376e83289256d9**, conserve le reçu exact. `SNAR/native.jsonl` rapporte `status:error`, `authority:0`, `acquiredRecords:0` et « Native retained state requires explicit JSON values Start a new reasoning session to continue. ». Space a produit le retour public, mais l’état retenu a été rejeté avant l’acquisition native ; les champs composés nuls du reçu incomplet ne constituent pas une régression du rendu.

## Cause et correctif propre

L’acquisition ajoutait deux propriétés d’état avec une valeur `undefined` lorsqu’aucun témoin n’existait : `entryRejection` et `previousObstacleRef`. Les tests directs de famille n’exerçaient pas la validation JSON appliquée par le protocole.

Les acquisitions native et rappelée utilisent maintenant **null explicite** pour une absence de témoin. Un nouveau retour efface réellement le refus antérieur, sans conserver une preuve périmée. Les références présentes restent inchangées. Les champs de mouvement facultatifs sont déjà ajoutés uniquement lorsque leurs deux références existent.

Le test du premier retour de pulse et celui du refus puis du déplacement réussi passent désormais l’état complet à **`canonical`**, le validateur JSON de production. Ce garde porte sur la conservation effective de l’état, pas seulement sur la présence du texte. Aucun choix, route, garde de mouvement, producteur commun ou registre n’est modifié.

## Validation et reprise

Les deux fichiers corrigés ont passé l’analyse syntaxique TypeScript. La famille et ses quatre tests doivent être revérifiés par la CI avec le typage complet. Le producteur de texte et ses quinze contre-exemples ne changent pas.

**Prochaine action :** publier ces deux fichiers propres et relancer SNAR dans une nouvelle session depuis L1, jusqu’à ses **163 actions / 6 niveaux**. Vérifier ensuite trace et préfixes F, absence d’erreur d’état, et la lecture des nouveaux Why/Check/provenances. La note **3,3/5 reste celle de la revue a738**, jusqu’à réception et relecture du nouveau parcours.
