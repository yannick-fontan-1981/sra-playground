# Démo autonome HDL2

Le générateur embarque les quatre modules natifs sans modifier leur logique. La démo fonctionne en ouvrant le fichier HTML directement. Aucune ressource distante n’est requise.

```sh
node scripts/hdl2-demo/build-demo.mjs --modules src/games/hdl2 --witnesses docs/games/hdl2-witnesses.json --out public/demos/HDL2-demo.html
```

La feuille HTML `demo-shell.html` doit rester dans le même dossier que le générateur. Les chemins sont interprétés depuis le répertoire courant. `--witnesses` est facultatif : sans témoin complet, le panneau de vérification est désactivé, mais les huit salles restent jouables.

Format du fichier de témoins :

```json
{"levels":[{"level":1,"actions":[1,{"action":6,"x":14,"y":18},5]}]}
```

Le générateur accepte aussi un dossier contenant un JSON par salle et les propriétés `solution` ou `commands`. Les actions sont les commandes publiques 1–7 ; les clics sont des coordonnées dans l’image native de 64×64 pixels.

Le bouton « Rejouer les 8 solutions » démarre une seule campagne au niveau 1 puis applique chaque commande à `game.step`. Le moteur assure tous les changements de salle. La démo exige l’acquisition des huit crédits et `WIN` final ; aucune position ni aucun crédit ne sont injectés. Le panneau ne s’ouvre pas automatiquement.

« Exporter ma partie » produit un JSON local avec la version exacte des quatre modules, la géométrie des salles, les commandes réellement soumises, l’observation finale et les éventuels résultats de rejeu. Le bouton n’envoie aucune donnée.
