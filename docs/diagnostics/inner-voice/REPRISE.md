# Reprendre Inner Voice · IV-03

**Dépôt** [yannick-fontan-1981/sra-playground](https://github.com/yannick-fontan-1981/sra-playground/tree/docs/inner-voice-20261211/docs/diagnostics/inner-voice) · Branche `docs/inner-voice-20261211`. Lire la tête distante et celle de `main` avant de reprendre. Base examinée `e2b163365c6dbd3c8e41c51d9d56ef4502ce8864`. Banc qualifié au commit [7974b615](https://github.com/yannick-fontan-1981/sra-playground/commit/7974b61541c799ef366fe32600038f6a3b04de35), relecture interactive au commit [9d9303fe](https://github.com/yannick-fontan-1981/sra-playground/commit/9d9303fe4e9a1c9297a969d24b64514b58468d79). Les témoins SS10 et SS11 ont été ajoutés le 12 décembre 2026 aux commits `1c762bae` et `97d7d115`. Dernier `main` relevé `0831c47de2efed3467355569a24bf52a3ac141e9` après le lot 4. Les mesures restent attachées à leurs sources respectives.

## Ce qui est acquis

- [IV-01 et IV-02](BILAN.md) ont tourné sur le backend de Prismes avec une famille isolée. Les dix conditions donnent six crédits chacune. La révision ponctuelle seule reste à 29 gestes. La révision dans la portée initiale prend 28 gestes. A24 est le premier choix différent. Sans la preuve de séparation ou sans le lien du choix à sa preuve, retour à 29.
- Le mécanisme lit les données de l’explication. Les phrases anglaises ajoutées peuvent être coupées sans perte du gain. L’influence d’une reformulation en langage naturel reste une question indépendante.
- L’état du projet est un laboratoire dans le répertoire de diagnostic. Aucun fichier du moteur, du pack ou du panneau de production n’a changé. Aucune fusion ni publication liée à Inner Voice. Le témoin BCA provient de la [v388](https://github.com/yannick-fontan-1981/sra-playground/blob/e25949f24133052bc1c7e2c659191b28da39748e/docs/diagnostics/sic-bca-experiment/LIVRAISON.md). Il ne renseigne pas sur les déploiements ultérieurs.
- [Contrôles reproductibles](BILAN.md#reproduire-depuis-la-racine-avec-node-24). Conserver le reçu d’IV-02, le fichier autonome et les expériences BCA, G et EBG. Ni la cible indépendante de BCA ni ses variantes ne doivent entrer dans les exemples de développement d’Inner Voice.

## IV-03 · Quatre jeux, deux contrastes

Lire [SS10 et SS11](SS10-SS11.md) et lancer les trois contrôles depuis la racine avec Node 24.

```bash
node docs/diagnostics/inner-voice/test.mjs
node docs/diagnostics/inner-voice/lecture.mjs
node docs/diagnostics/inner-voice/temoins.mjs
```

1. **Délimiter une conclusion** sur Prismes et LIFE, puis sur SS10 et les appuis du L2 historique de SS11. Conserver les réussites partielles. Ne confondre ni la fermeture d’une séquence avec la fin d’une expérience, ni celle-ci avec le crédit du niveau.
2. **Évaluer une répétition** sur Prismes A2/A6 et SS11 L1. Examiner le plan disponible avant A36 et A54. Les sept mêmes pas se terminent par trois commandes différentes à A25, A43 et A61. Chercher le premier moment où leur différence était prévisible. Si elle devient visible seulement au terme du trajet, ne pas l’attribuer au choix initial.

Les deux témoins s’ajoutent à IV-03 sans changer le corpus historique. Relire SS10 T198/T200 et T295/T301/T307. Pour SS11, distinguer le relevé de 80 gestes de la référence, les 160 gestes historiques et l’entrée directe au L2. Recueillir une trace native des plans et retours sur la base à tester et vérifier les écarts avant de réutiliser des numéros de gestes. Les rapports d’archives ne suffisent pas à attribuer une intention.

## Méthode de travail

Tester cette proposition sur les quatre jeux en distinguant leurs mécanismes. Lorsqu’un essai concerne plusieurs engagements, réviser chaque conclusion seulement si ses prémisses et son témoin ont été mis à l’épreuve. Si une prémisse commune est invalidée, vérifier toutes les conclusions qui en dépendent. Une réussite intermédiaire ne ferme pas le but parent.

1. Lire [AGENTS.md](../../../AGENTS.md), le [plan](README.md), [CR01 à CR07 et CR09 à CR11](COHERENCES.md), puis le [contrat du résumé](RESOLUTION-SUMMARY.md). Rejouer les contrôles d’IV-02 sur la branche figée. Retrouver le premier point d’application dans [Prismes](../../../src/sic/measure-and-match.ts) et le cas d’[orientation de LIFE](../../migration/lot1-retained-material-parent.md). Vérifier la voie réellement active sur le moteur de la reprise. Un mécanisme historique hors du chemin exécuté donne une preuve de composant uniquement.
2. Construire des adaptateurs en lecture seule par type de preuve et réutiliser les mêmes opérations sur plusieurs jeux. Faire produire par chacun le but, les effets attendus, les prémisses communes et spécifiques, les témoins prévus, la portée et les preuves du retour. Le contrôleur commun ne reçoit ni pixels, ni vocabulaire du domaine, ni numéros de jeu, de niveau ou de geste. Il renvoie par proposition un verdict, l’objection, la preuve manquante ou la révision proposée et la conséquence à vérifier. Distinguer les faits constatés des hypothèses sur le rôle d’une commande.
3. Pour Prismes, retrouver A17, la non-épreuve d’A18 et le contre-exemple à la règle large d’A20. Pour LIFE, vérifier une orientation obtenue avec demande encore valide, puis une demande déplacée ou devenue ambiguë. Identifier qui a conservé ou suspendu le but avant d’attribuer un mérite au contrôleur. Ajouter un cas de silence légitime et un cas de perte de prémisse commune dans chaque domaine.
4. Faire circuler l’objection et sa réponse par les preuves du choix. Verbaliser en anglais en restant fidèle au temps de la décision. Distinguer proposition et application. Comparer les choix, reçus, coûts et effets physiques avec et sans observation. L’observation seule ne doit changer aucun geste. Les contrôles natifs restent décisionnaires. Une différence doit être examinée avant de poursuivre.
5. Pour chaque jeu, montrer un épisode en trois temps, avant, après et premier réemploi éventuel. Mesurer questions justifiées, questions inutiles, abstentions, substitutions de preuve détectées, faux liens de réemploi et temps supplémentaire. Déposer les reçus, les échecs, le bilan et la nouvelle reprise. Une règle commune exige les mêmes opérations vérifiables dans les deux domaines. Deux textes semblables sont insuffisants.

## Prompt prêt pour une nouvelle fenêtre

Voir [PROMPT-IV-03.md](PROMPT-IV-03.md).
