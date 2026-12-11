# Prismes

Un jeu de mémoire et de déduction pour une personne. Les deux signes sont cachés. Un clic permet de regarder ce que lit un fil. Après chaque lecture, le dessin du circuit peut changer. Pour retrouver les deux signes dans le bon ordre, garde en tête ce que le fil reliait **au moment du clic**.

## Jouer hors ligne

Depuis la racine de la branche expérimentale, avec Node 24, créer le fichier autonome puis l’ouvrir dans un navigateur. Aucune installation de dépendances. Le fichier embarque le plateau et les six tableaux humains. Aucun témoin automatique ou évaluateur n’y est inclus.

```sh
node experiments/sic-g03-r04/offline.mjs > Prismes.html
```

Utiliser la grille, les boutons ou le clavier. Espace actionne le centre. Les touches 1 et 2 correspondent aux deux poussoirs de gauche à droite. Q, S, D et F désignent les tuiles dans le même ordre. Les essais sont courts. Un clic hors cible termine la tentative. Le bouton Rejouer réinitialise le tableau entier. Seuls la progression et le numéro du tableau sont conservés localement si le navigateur le permet.

- **Première lumière** apprend à suivre un fil puis à reconstituer la paire. Un seul poussoir est présent au départ.
- **Reflets** réduit les instructions et modifie un branchement décisif.
- **Traversée** déplace la fourche et croise les fils. Au croisement, chaque fil continue tout droit.
- **Contre-jour** change les formes, les couleurs et l’ordre des tuiles.
- **Lueur fragile** introduit une empreinte illisible.
- **Dernier éclat** demande de reconnaître deux copies incompatibles.

Le jeu donne des indices sur demande. Un cadre bleu montre deux copies d’une seule lecture. Deux cadres bleus séparés présentent les deux signes de gauche à droite.

## Reproduire le contrôle de développement

```sh
node experiments/sic-g03-r04/verify.mjs --trees --traces > certificat.json 2> details.jsonl
node experiments/sic-g03-r04/parcours.mjs > tableaux.json
```

La première commande reproduit le contrôle scientifique depuis L1 et la seconde vérifie les six parcours humains par le témoin. Les sorties dévoilent les solutions. Ne pas les donner au joueur. Les numéros visibles dans la navigation, les indices et la progression locale sont hors de l’interface mesurée. Voir le [protocole](PROTOCOLE.md) et le [dossier documentaire](https://github.com/yannick-fontan-1981/sra-playground/tree/docs/sic-generalisation-composition-20261209/docs/diagnostics/sic-generalisation/G03).

Le corpus est public et spécialisé. Aucun appel au SRA. Aucun des tableaux ne peut devenir une épreuve réservée.

Pour examiner séparément les rivaux sur les 64 configurations claires, lancer `node experiments/sic-g03-r04/rivals.mjs`. Cette analyse postérieure au premier certificat rend la mémoire au moment de répondre et distingue abstention et devinette. `lost` enlève une association du témoin après perception. Seule l’ablation visuelle de verify.mjs établit une impossibilité pour toute politique.
