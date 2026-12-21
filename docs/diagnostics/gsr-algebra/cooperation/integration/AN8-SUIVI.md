# AN1 à AN8 · Analogie structurelle inter-jeux

**GSA autonome gagne 105 niveaux sur 923.** Le planificateur avec apprentissage local gagne 99 niveaux et le témoin A12 en gagne 96. Aucune victoire antérieure perdue. Le transfert a changé les commandes dans deux jeux et le nombre de victoires dans un seul. Les 818 niveaux restants comprennent 126 arrêts et 692 niveaux jamais atteints. Il reste 669 victoires historiques du mixte I16b à reproduire en autonomie. SS14 L1 reste la seule victoire autonome au-delà du mixte.

[Campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50724824476) · [Code testé](https://github.com/yannick-fontan-1981/sra-playground/commit/e0b12ba80ce65c9fead458ea66d470b5a44b98f2) · [137 jeux](AN8-games.csv) · [923 niveaux](AN8-levels.csv) · [Preuves](AN8.json) · [Durées](AN8-actions.json)

| Configuration | Gagnés | Atteints | Jeux terminés | Commandes | Autorisations SIC |
| --- | ---: | ---: | ---: | ---: | ---: |
| A12 rejoué | 96 | 223 | 10 | 7 802 | 0 |
| A12 et planificateur local | 99 | 226 | 10 | 7 863 | 0 |
| Même planificateur avec projections | 105 | 231 | 11 | 7 900 | 0 |

Les trois bras partent du L1 avec les mêmes observations initiales, graines et plafonds. Chacun garde l'exploration autonome préexistante. Les deux nouveaux bras utilisent les mêmes lecteurs géométriques, la même recherche et le même modèle local de contact ou de traversée. Si les autres spécialistes se taisent, le bras local cherche le premier essai accessible avant d'autoriser un plan utilisant cet effet. Le bras actif peut anticiper cet effet sur preuve structurelle. L'écart mesure la valeur de cette anticipation face à cette politique d'essai. Il ne borne pas les performances d'un meilleur explorateur local.

## Deux transferts, deux résultats

**Sinking Stars → SKBN.** La première poussée locale est bien confirmée. Elle envoie la caisse en (2,1) pour une cible en (5,1). Le contrôle rétrograde hors partie de Logos certifie que cette case est sans issue pour les poussées. Le témoin épuise ses 80 gestes. La projection, représentée par SS06 L1, ticket solo/9, autorise une simulation avant le premier contact. Le pilote va à droite, monte deux fois, revient à gauche et pousse vers le bas au geste 5. Les quatre approches et la poussée sont confirmées. Le L1 est gagné en 22 gestes. Les niveaux suivants prennent 10, 26, 18, 21 et 19 gestes. **Un gain directement comparable au L1, cinq victoires rendues accessibles ensuite**. Le témoin n'a pas atteint les cinq départs suivants. Les six premiers contacts projetés sont confirmés.

**HDL2 → PORT.** Deux transferts de charge et un d'acteur donnent une relation commune entre sites appariés. Le rôle transféré est celui du mobile. Le lecteur cible ajoute le décalage de sortie lu sur la grille. Les deux pilotes gagnent les trois premiers niveaux. Au L3, la première divergence arrive au geste 4 et le transfert coûte un geste supplémentaire, 27 contre 26. Les deux bras échouent au L4 en 22 gestes. Les trois passages projetés sont confirmés. **Aucun gain propre à l'analogie**. Les trois gains face à A12 sont déjà obtenus avec le planificateur local.

Sur 42 commandes appuyées par une projection, 33 sont des approches et neuf testent directement la prédiction. Les neuf observations concordent. Le retour contrôle la position et les caisses visibles. Le masque des passages traversés est interne et ne fournit aucune preuve indépendante d'activation des indicateurs.

## Ce que fait chaque lot

| Lot | Réalisation et limite |
| --- | --- |
| AN1 | [Extraction](an-train.mjs) de 27 transitions confirmées sur observations publiques A12. Les hachages avant et après sont rejoués. 14 poussées et 10 tractions sur les L1 de SS06, SS07, SS10, SS11, SS12 et SS14. Trois passages sur HDL2 L1 et L2. |
| AN2 | [Alignement](../../../../../src/gsa/structural.ts) avec les faits, les variables et les preuves de l'algèbre existante. Le groupe du jeu cible est écarté avant abstraction. 137 jeux et 80 groupes du catalogue I9. Le code du jeu ne sélectionne aucune règle. |
| AN3 | Conservation des incidences, de l'occupation et de la vacance. Une traction a une autre orientation relative. Les 14 exemples de poussée constituent une seule famille de soutien. |
| AN4 | Projection des positions liées aux rôles de la cible. Une contradiction, des sorties concurrentes ou une recherche incomplète bloquent la projection. |
| AN5 | Comparaison au retour réel après chaque geste. Un écart coupe la route. Un échec d'interaction désactive la projection pour ce pilote. Un crédit terminal reste distinct d'une confirmation. |
| AN6 | [Planification](../../../../../src/gsa/transfer.ts) sur les effets projetés avec bestFirst. Après une interaction vérifiée le plan est recalculé avec le modèle local. Au niveau suivant les apparences sont conservées et le premier contact est de nouveau testé. |
| AN7 | Abstraction limitée. Après alignement, un qualificatif variable peut être éliminé, horizontal ou vertical, charge ou acteur. Les deux schémas, leurs capteurs, la forme de l'essai et la recherche restent programmés. L'invention autonome de nouvelles procédures et l'analogie entre raisonnements restent ouvertes. |
| AN8 | [Rapprochement](an-review.mjs) des 411 parcours, des tickets, des effets et des familles sources. Les 135 autres jeux ne sélectionnent aucune nouvelle projection. Les deux jeux cibles ont servi à la mise au point. Cette mesure exclut les familles des donneurs et ne vaut pas évaluation sur des jeux inconnus du développeur. |

## Vérifications et reproduction

Le moteur autonome expérimental est activé par GSA_AN dans la campagne. Aucun changement de joueur publié, aucune fusion sur main. La lecture des passages réemploie uniquement les observations de SIC. Aucun solveur SIC ne décide. L'audit rétrograde supplémentaire est isolé dans le rejeu hors partie.

GitHub Actions a terminé les 72 lots de rejeu et la préparation en 4 min 22 s, avec un pic de 20 lots simultanés et 1 h 05 min 36 s cumulées sur les lots. Un worker chronologique par jeu. 35 tests réussis et compilation TypeScript sans erreur. Le contrôle de continuité SIC est passé sur les 35 journaux historiques A11b. Il ne constitue pas une nouvelle campagne mixte. Le rejeu ciblé a vérifié les 361 commandes des deux pilotes sur SKBN et PORT, les états publics et les crédits. La régénération des sources reproduit exactement le fichier de témoins.

Depuis la racine, Node 24, dépendances et ressources Python du dépôt disponibles, avec des répertoires de sortie vierges sous PowerShell.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/i1-evidence.mjs" unpack brut-a12 "$lab/A12-native.br"
node "$lab/an-train.mjs" brut-a12 temoins.json
git diff --no-index src/gsa/witnesses.json temoins.json
node "$lab/i1-evidence.mjs" unpack brut-an8 "$lab/AN8-native.br"
node "$lab/an-review.mjs" brut-an8 "$lab"
node "$lab/an-replay.mjs" brut-an8 SKBN
node "$lab/an-replay.mjs" brut-an8 PORT
node "$lab/an-view.mjs" AN8.html
node --test "$lab/an.test.mjs" "$lab/a12.test.mjs" "$lab/a11.test.mjs" "$lab/i16.test.mjs" "$lab/i9.test.mjs"
```

## Priorité suivante

Tracer, sur les 126 arrêts, la première condition qui bloque le transfert. Distinguer détection impossible, aucune source compatible, projections ambiguës, recherche épuisée et plan écarté. Étendre ensuite le vocabulaire aux effets les plus fréquents dans ces arrêts, en conservant le témoin local et des familles cibles réservées avant tout réglage.
