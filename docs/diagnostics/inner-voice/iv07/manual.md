# SS11 · Le parcours de 82 gestes dans l'interface ordinaire

**Le niveau 1 est validé au 82ᵉ geste.** L'interface passe directement au niveau 2 et affiche « Les deux destinations sont occupées. Salle terminée ! ». Aucun geste n'est effectué au deuxième niveau.

[Commandes et tickets du banc](commands.json) · [Vérification Playwright](manual.py) · [Reçu Chromium](manual.json)

Le banc a d'abord produit le parcours. Ensuite, une session locale neuve de SRA Playground, dans l'onglet Manual, a rejoué les commandes par les boutons directionnels, le bouton Space et sept clics sur le plateau. Le script n'utilise ni sélection de niveau, ni annulation, ni reset. Il n'invoque aucun moteur de jeu et ne communique aucune information au solveur. Le laboratoire reste extérieur à l'interface. Ce test de reproduction ne signifie pas que l'agent ordinaire sait trouver ce parcours.

## Contrôle des retours

Chromium 141.0.7390.0 avec mouvement réduit. Le lecteur relève les pixels du canvas après chaque dessin, y compris les images d'animation avant l'image stabilisée. Il vérifie les **82 transitions** en recalculant chaque SHA-256 à partir de l'image initiale hachée, de la commande, de l'image stabilisée, de la séquence animée et de l'état déduit de l'interface. Les **228 images** de la séquence animée cumulée sont ainsi couvertes. Les 82 empreintes concordent avec les tickets du banc. Le sélecteur de niveau et le texte de fin confirment séparément le passage au L2.

La première exécution du test attendait une fenêtre de victoire. Elle a échoué sur cette assertion après le dernier geste. La salle avance automatiquement. Le contrôle a été corrigé pour relever l'avancement du sélecteur, puis rejoué depuis le début sans changer les commandes.

Les repères suivants partent de zéro. Ils servent uniquement à relire les images.

- A53 déplace le second acteur de (6, 14) à (6, 12). Le dessin auparavant en (6, 12) reste entier au départ à A53 puis A54. Right à A54 place l'acteur en (7, 12).
- A59 dépose le motif en (9, 14). Il reste dans cette colonne, toujours à cette place à A77.
- À A62, l'acteur initial tient le contrôle en (9, 6). À A70, le second acteur occupe cette position et le premier apparaît en (9, 13). Ces positions établissent une transposition. Elles ne prouvent pas une entrée pas à pas dans le passage.
- A78 laisse le cœur du motif sur le contrôle, où il est encore visible à A81. Le passage conserve le dessin observé à A13. La troisième des quatre images d'A82 montre les acteurs en (5, 14) et (13, 14) et le motif toujours sur le contrôle (9, 6). La quatrième est déjà celle du L2.

## Reproduction

Depuis la racine, avec les dépendances npm installées, Python 3, Playwright et Chromium disponible via Playwright ou `CHROMIUM_PATH`. Le script démarre un serveur Vite local temporaire et le ferme en fin de test.

```bash
python3 -B docs/diagnostics/inner-voice/iv07/manual.py
```
