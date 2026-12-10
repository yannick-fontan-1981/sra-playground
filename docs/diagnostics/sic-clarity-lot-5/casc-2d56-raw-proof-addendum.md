# CASC — complément de vérification brute du reçu 2d56bdb4

Source de jeu : `2d56bdb4a55e144d15b8ce7b8aa3588c0d9d1343`.
Ce complément complète `casc-2d56-review.md` ; il ne remplace ni sa lecture chronologique, ni sa note, ni ses verdicts.

Le run [48486866050](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486866050), job `148947813644`, a récupéré les deux artefacts conservés et exécuté le comparateur brut.
Il compare les 95 actions CASC entre `7f8293b2ffd15077414e98a827f1f7c50bc97ba4` et `2d56bdb4a55e144d15b8ce7b8aa3588c0d9d1343`.
Résultat exact :

```json
{
  "game": "CASC",
  "oldSource": "7f8293b2ffd15077414e98a827f1f7c50bc97ba4",
  "newSource": "2d56bdb4a55e144d15b8ce7b8aa3588c0d9d1343",
  "actions": 95,
  "rawHashesVerified": 190,
  "changes": {
    "proofBeforeAfter": [],
    "publicFramesPalette": [],
    "command": [],
    "proofMetadata": []
  }
}
```

Les **190 empreintes de lignes brutes** sont valides ; commandes, frames publiques, palettes, pixels des deux crops et métadonnées de preuve sont identiques.
La réserve technique de la revue 2d (« nouveau hash non recalculé localement après la déconnexion ») est donc levée par cette vérification CI.
Cela ne constitue pas un nouveau rejeu natif CASC et n’invente pas une nouvelle lecture d’images : les images lues sur 7f sont transférées à 2d par identité exacte.

Les verdicts restent **Why93/95, Check93/95, Observed affiché0/95**, et **93 candidats propres** (92 immédiats, A2 différé publié à A3) ; A67–68 relèvent du producteur commun.
Note réelle **3,7/5**, hypothétique avec candidats **4,4/5**, portée 95 actions / 285 champs.
Prochaine action : qualification commune des candidats et maintien des deux cas communs en orange. Revoir dans Playground L1 A1→6, puis L6 A74→95 et leurs preuves.
