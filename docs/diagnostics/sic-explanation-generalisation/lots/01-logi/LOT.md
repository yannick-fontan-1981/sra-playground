# Lot 01 · Pourquoi SIC garde-t-il la cible 22 et abandonne-t-il la cible 19 ?

**Une conversation, deux séquences de LOGI, cinq décisions.** La préparation expérimentale est terminée. La tâche ouverte est d’écrire et de mettre à l’épreuve une première condition de poursuite du plan qu’un lecteur puisse comprendre. Aucun changement dans le moteur, la grammaire ou le registre des phrases.

## Commencer ici

Lire le tableau des trajectoires et l’expérience de [PREUVES.md](PREUVES.md). Dans [donnees.json](donnees.json), sélectionner uniquement `selection`, soit L4 A14–16 et L5 A20–21. Les cinq textes anglais se lisent avec la commande fournie dans les preuves. Consulter les autres sources seulement en cas de doute. Le contrôle des huit combinaisons est déjà archivé. Inutile de rejouer un jeu pour commencer.

**Question discriminante.** Un geste obtient exactement l’effet intermédiaire attendu et réduit l’incertitude. Qu’est-ce qui justifie que SIC maintienne son plan dans un cas et le révise dans l’autre ? Vérifier si les phrases actuelles permettent à un lecteur de le comprendre avant d’apprendre le résultat final.

## Travail demandé

1. **Relire en deux temps.** À chaque action, masquer d’abord son retour. Relever le but du niveau, la cible provisoire, le geste, sa justification, la prédiction observable et ce qui reste incertain. Révéler ensuite le retour. Noter ce qui change pour le choix suivant. Séparer la fin de L4 du début de L5.
2. **Comparer les transitions.** Confronter A14→15 et A15→16 à A20→21. Vérifier les scores et la place de l’option suivante avec `choice.ranking`. Pour A21, utiliser aussi les scores des cibles 19 et 21 dans [reference.json](reference.json). Le second au classement n’est pas nécessairement l’ancienne cible. Distinguer coût, gain d’une option et dégradation d’une autre. Pour L4, signaler toute contribution qui ne peut être isolée.
3. **Tester deux explications trop larges.** Chercher dans ces cinq décisions de quoi contester « le geste a réussi, donc le plan doit continuer » et « le nombre d’hypothèses baisse, donc il faut changer de plan ». Proposer une condition fondée sur l’objectif, les suites encore accessibles et les effets attendus. Préciser ce qui l’infirmerait et ce qu’il faudrait observer si les choix restaient indécidables. Identifier les faits propres à LOGI.
4. **Relire en anglais.** Pour A15 et A21, garder les formulations déjà justes et proposer la précision manquante, si nécessaire. Traiter séparément Why, Check et Observed. Une proposition humaine reste étiquetée comme telle. Les scores issus du contrôle expérimental peuvent éclairer l’analyse sans devenir une raison attribuée au moteur. Conserver un anglais naturel.

## Rendre un résultat court

Créer `lots/01-logi/BILAN.md` dans le dossier du chantier. Viser une page, avec les éléments suivants.

- Un tableau de cinq lignes distinguant faits antérieurs, attente, retour, effet sur la suite et source. Donner les actions et les références nécessaires sans copier les traces.
- La relation candidate, ses limites et les deux contre-exemples. Séparer résultat natif, intervention locale et interprétation.
- Les deux lectures anglaises et, s’il reste un manque, le fait précis à demander au chantier d’explicabilité.
- Un verdict parmi **comparable**, **à restreindre** ou **preuve manquante**. Donner une prédiction vérifiable sur un autre épisode et une observation qui imposerait de rejeter le rapprochement.

**Critère de fin.** Un lecteur peut expliquer avant le résultat final pourquoi le premier geste réussi n’oblige pas SIC à conserver sa cible. Les lacunes irréductibles sont localisées. Une conclusion négative documentée clôt aussi le lot. La comparaison interjeux appartient à la suite.

Mettre à jour [REPRISE.md](../../REPRISE.md) et pousser avec le bilan. Si le travail est interrompu, sauvegarder la dernière ligne terminée et la question restante sous 01b. Si le lot est clos, préparer le prompt suivant. Le lot 02 examinera LP85 A181–185 comme contraste avec une réfutation. S’arrêter après cette remise.
