# Reprendre le chantier de généralisation à partir des explications

**Lot 04b clos · contraste · aucun lot actif.** 10 décembre 2026. [Bilan LP85 et SS05](lots/04b-lp85-ss05/BILAN.md) sur la base `4a29a619`. Les deux comparaisons prévues en [phase B](README.md) ont été examinées. La recherche s’arrête ici sans fiche 05 ni troisième paire.

## Point d’arrêt · quand la mesure rend-elle la route utilisable ?

- **LP85 L8 A184 → A185.** À image finale identique, le minimum passe de 35 clics sans le modèle d’A184 à 5 avec lui. Le plafond local ne dépasse jamais 32. Le premier clic de la nouvelle route réutilise la permutation mesurée.
- **SS05 L3 A139 → A140.** À l’image 8, les deux cases du passage sont libres. La mémoire antérieure suffit à retrouver les 13 pas sur 24 disponibles. Le premier *Up* approche du passage. Les deux pas suivants doivent le traverser.
- **Limite.** Dans les deux jeux, SIC répète la commande en ouvrant un nouveau ticket. Une transformation à réappliquer et un passage dont il faut constater la libération n’ont pas le même rôle dans le plan. Le [lot 04](lots/04-logi-lp85/BILAN.md) avait déjà distingué reclassement et rupture de route. Aucun mécanisme commun de composition établi sur cette piste.

Les références, les contrôles à image fixe et les réserves sur l’anglais sont dans le [bilan 04b](lots/04b-lp85-ss05/BILAN.md). Aucune exécution en attente pour ce lot. Pour envisager une réouverture, il faudrait identifier dans les preuves existantes une même dépendance observable qui explique les deux reprises et résiste aux contrôles à image fixe. La simple disponibilité d’un trajet dans le budget ne dit pas quelle information l’essai doit fournir.

## Prompt de poursuite en lecture seule

```text
Reprends le chantier Explanation-Based Generalization du SRA dans
yannick-fontan-1981/sra-playground, branche docs/sic-generalisation-composition-20261209.
Vérifie la tête distante, puis lis AGENTS.md et
docs/diagnostics/sic-explanation-generalisation/REPRISE.md.
Aucun lot actif. Fais une synthèse critique de la phase B en lecture seule.
Lis la phase B du README.md et les conclusions des bilans 04 et 04b.
À partir des contrôles existants, distingue ce qui relève de la révision
du plan, de l’apprentissage d’un effet et de la relecture de la scène.
Dis quelle preuve manquerait pour relier ces décisions par un même
mécanisme. Signale toute erreur précise qui changerait le verdict.
Ne lance aucun rejeu ni nouvelle variation. N’ouvre ni troisième paire
ni lot 05. Ne modifie aucun fichier. Termine par une recommandation
motivée et arrête-toi.
```

## Si un nouveau lot est décidé

1. **Une seule unité.** Relever le SHA distant et les sources du lot. Lire la fiche active et les extraits utiles. Ne réouvrir un ancien run que pour une preuve manquante. Les sources figées restent la référence du test si main avance.
2. **Sauvegarder dès le premier résultat utile.** Pousser le travail cohérent sur la branche concernée. Les dossiers documentaires restent sur `docs/sic-generalisation-composition-20261209`. Pour un futur changement de moteur ou de jeu, partir du main vérifié dans une branche dédiée et en inscrire la référence ici.
3. **Si l’étape grandit**, garder le même numéro avec un suffixe a, b ou c. Avant de changer de jeu, d’hypothèse ou de campagne, enregistrer ce qui est établi, le dernier point vérifié et la première question restante. Un résultat négatif documenté peut clore l’étape.
4. **À la remise**, actualiser le point d’arrêt et le statut en tête de ce fichier par une seule fiche de reprise courte. Conserver dans le dossier du lot le bilan, les versions et les liens vers les preuves. Si une campagne continue, inscrire le run, le SHA et le contrôle restant. Préciser la prochaine action, les fichiers à lire et le critère d’arrêt. Adapter le prompt au travail autorisé.
5. **Relire sur GitHub** la tête distante, le bilan et la reprise après le push. En cas de nouvelle tête, préserver les contributions existantes. Rapporter le SHA vérifié et les limites. Ne pas lancer le lot suivant dans la même conversation.
