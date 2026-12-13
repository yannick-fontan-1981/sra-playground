# RS-04A · Une priorité causale sur SS10, une relève redondante sur SS11

12 décembre 2026 · [Protocole initial](../RS-04.md#premiere-experience) · [Reçu SS10](SS10.json) · [Reçu SS11](SS11.json) · [Retraits individuels](minima.json)

**Décision.** Garder la version 398 pour les joueurs. Dans le pilote, une supposition sur le passage change la recherche et permet à SIC de retrouver le crédit de SS10 L7. Le raccourci observé face à la version publiée intervient après l’ouverture. La continuité régresse sur les deux jeux. Aucun niveau supplémentaire n’a été tenté.

## Expérience depuis L1

Un processus indépendant par essai, un worker, une mémoire continue par jeu, un plafond de 65 000 extractions de file pour la recherche d’accès. Les plafonds d’action restent de 150 et 240 gestes par niveau. Les références de session sont normalisées pour comparer les commandes, leurs paramètres, les reprises, les empreintes des vues et les retours. Les cinq préfixes de chaque jeu sont identiques. Les 462 et 180 gestes de A coïncident avec les reçus archivés de la version 398, vues et verdicts inclus. Le contrôle de continuité existant et le rejeu des effets physiques sont exécutés séparément pour que le premier échec ne masque pas le second.

| Variante | SS10 L7 · crédit, gestes, continus | Extractions | SS11 L5 · crédit, gestes, continus | Extractions |
| --- | --- | ---: | --- | ---: |
| A · classement publié | oui · 82 · 59 | 45 926 | oui · 40 · 27 | 433 |
| B · classement ordinaire | non · 150 · 0 | 65 000 | oui · 40 · 24 | 174 |
| C · hypothèses observées | non · 150 · 0 | 65 000 | oui · 40 · 24 | 174 |
| D · priorité appliquée | oui · 76 · 54 | 24 543 | oui · 40 · 24 | 174 |
| E · retrait ciblé | non · 150 · 0 | 65 000 | oui · 40 · 24 | 174 |

- **SS10** obtient 73, 114, 62, 40, 18 et 73 gestes avant le L7 avec une reprise au L4. A totalise 462 gestes et D 456. B, C et E s’arrêtent à six crédits en 530 gestes.
- **SS11** obtient 63, 29, 17, 31 et 40 gestes dans chaque essai, soit 180 sans reprise. Le L1 reste sous le plafond historique de 82.
- A passe les deux contrôles. Aucune autre variante ne satisfait les deux contrats. Les seuils de 59 et 27 gestes continus restent en vigueur. PRSM et les 109 jeux sont hors de cette expérience. Les chiffres de la version 398 ne leur sont pas réattribués.

## SS10 · Que cause réellement la priorité ?

1. La vue `d48c20eb8f7c23be` et les rôles appris fournissent un acteur isolé, des marques communes et une interruption du sol. Le modèle estime qu’un groupe de quatre plateformes suffirait à reconnecter cet acteur aux objectifs. La porte sous le deuxième acteur et son effet de poussée restent supposés.
2. C08 et C26 suggèrent l’activation et le passage. C22 lie le mécanisme supposé au corps qui le recouvre. Les cases vides sur l’axe deviennent des emplacements à préparer. C28 relie l’alimentation du contact à la traversée. Le moteur conserve les prédictions opposées. Aucune relève immédiate par reflet n’est disponible.
3. La priorité tient compte de la longueur à préparer, de la longueur à traverser et des obligations restantes. Une seconde contribution réserve une charge pour la porte séparant les objectifs. E garde cette contribution et toutes les transitions physiques. C observe les deux sans modifier le classement usuel. Ces choix heuristiques ont été développés sur les deux plateaux connus.
4. Les 770 premières extractions de D et E coïncident. À la **771ᵉ**, le coût cumulé et la distance ordinaire favorisent la charge encore en (10,6). Avec la priorité, la charge en (9,6) l’emporte malgré un geste supplémentaire. Les scores à minimiser passent respectivement de 72,2 et 73,2 à 132,2 et 121,2. Le [contraste local](contraste.mjs) contrôle les deux offres et le premier écart réel dans les files.
5. Le plan retenu commence par sélectionner l’acteur de traction. E ne trouve aucun plan et son premier geste de repli, ACTION5, laisse la vue inchangée. Dans D, les impulsions des gestes 4, 12 et 17 atteignent successivement (9,6), (8,6) et (7,6). Au geste 17, quatre plateformes deviennent actives. Les traversées sont constatées aux gestes 34 à 37. L’ouverture seule ne prouve pas la traversée.

**Pourquoi six gestes de moins ?** A et D ont exactement les mêmes vingt premiers gestes, ouverture comprise. Au geste 21, D récupère la charge déjà avancée en (9,6). A va chercher celle restée en (10,3). Pour occuper (14,8), D termine avec une poussée isolée au geste 60. A enchaîne plusieurs poussées jusqu’au geste 68. Le raccourci explique la disparition des trois enchaînements de poussées protégés et contribue à la baisse de continuité. Ce parcours ne démontre plus la capacité à enchaîner les poussées. La capacité elle-même reste à tester sur une situation qui l’impose. Le retrait démontre l’utilité de la priorité face à E. Il ne permet pas d’attribuer les six gestes gagnés face à A à une théorie générale de la propagation.

## SS11 · Quand la supposition ne change rien

Sur la vue `01033a7389b14c59`, trois charges pourraient prendre la place de l’acteur en (4,6). Une seule, celle en (9,11), est compatible avec le reflet immédiatement projeté. Les deux autres restent possibles par un autre moyen. La permutation et le maintien de la fonction sont vérifiés au premier geste. Le classement ordinaire préférait déjà ce mouvement. Les 174 extractions et les 40 gestes de B, C, D et E coïncident. Le premier écart avec A arrive au geste 11. Le gain de recherche face à A appartient au changement de classement commun, sans effet marginal démontré de C19.

## Quels indices sont nécessaires ?

Le [test](minima.mjs) retire chaque fait, réunit les faits dont l’absence modifie le choix, vérifie ce sous-ensemble seul puis chacun de ses retraits. Le décodeur, la géométrie et les projections physiques sont fixés. Les comptes incluent les faits dérivés. Ils ne donnent ni un nombre minimal de pixels ni des minima universels.

| Cible sur ces entrées | Résultat |
| --- | --- |
| C08 | 4 prémisses par cellule, dont les deux marques liées |
| C26 | 3 par cellule, dont le blocage et le lien à la commande |
| C22 | 2, impulsion plausible et contact orienté |
| C28 | 3 prémisses directes. En remontant aux liens supposés des quatre cellules, 21 faits interviennent dans cette instance. |
| Choisir le passage | 23 faits sur 47. Avec cette seule sélection et sans la seconde priorité, la recherche locale trouve 57 mouvements physiques en 30 144 extractions. Ce diagnostic ne mesure aucun crédit ni le nombre de commandes avec sélections. |
| Choisir la relève C19 | 3 faits sur 40, contact, occupant et compatibilité. La projection départage ensuite les candidats. |

La projection du reflet est analysée par le contrat de revue d’Inner Voice. La décision de classement appartient au pilote. Il produit 58 prédictions sur SS10 et 41 sur SS11 en comptant les explications rivales. Ces effectifs ne correspondent pas à autant de décisions indépendantes. Le [lecteur de retour](retour.mjs) soumet séparément mouvement, contact, activation et franchissement à la revue. Cinq prédictions fonctionnelles sont vérifiées sur les deux parcours D, quatre cellules d’un même pont et une relève. Les autres suppositions ne sont pas toutes testées individuellement.

Dans les deux essais de contradiction injectée, le mouvement et le contact sont conservés, seule la prédiction fonctionnelle visée est contestée. À vue et contexte identiques, les deux répétitions de l’erreur sont évitées. Les changements de vue et de contexte et les observations illisibles ne déclenchent aucun rejet dans ces tests. La révision est éprouvée au banc. Elle ne constitue pas encore une mémoire persistante du site.

Deux transformations du banc natif changent symétrie, couleurs et commandes. Elles conservent 76 et 40 gestes en entrée directe. Le banc teste aussi une ambiguïté et un retour immobile injecté sur SS11. La reprise avec un autre acteur obtient le crédit en 41 gestes. Ces transformations ne sont pas de nouveaux niveaux. Aucun changement du Resolution Summary ni crédit de phrase composée dans ce lot.

## Suite proposée · Conserver la préparation quand deux ressources conviennent

Figer le préfixe jusqu’à l’activation pour un diagnostic local. Au premier désaccord sur la charge à réutiliser, comparer les deux suites avec leurs effets prévus, les changements d’acteur, les poussées liées et les conditions qui doivent rester vraies. Retirer seulement cette préférence, puis refaire le parcours libre depuis L1. Sur SS11, tester l’abstention lorsque la projection confirme le choix commun. Comparer au classement publié chaque fois que la priorité n’apporte aucun départage. Conserver les contrats existants. Pour distinguer la perte d’une capacité d’un raccourci, ajouter au banc une situation où seule la ressource éloignée est accessible. Si les deux parcours les respectent, figer les règles avant SS10 L8 et SS11 L6.

## Reproduire

Depuis la racine avec Node 24. Les hooks sont limités au processus Node. Le site et les sources de production restent inchangés. Employer un préfixe de sortie neuf.

```powershell
$lot = 'docs/diagnostics/sic-raisonnement-symbolique/rs04'
$prefixe = Join-Path ([IO.Path]::GetTempPath()) ('rs04-' + [guid]::NewGuid() + '-')
node "$lot/verifier.mjs"
node "$lot/contraste.mjs"
node "$lot/banc.mjs" D transfert "${prefixe}transfert"
foreach ($jeu in '10','11') {
  foreach ($mode in 'A','B','C','D','E') {
    node "$lot/banc.mjs" $mode "SS$jeu" "${prefixe}$mode$jeu.jsonl"
    if ($LASTEXITCODE) { throw "Échec du banc $mode SS$jeu" }
  }
  node "$lot/comparer.mjs" $prefixe $jeu
}
node "$lot/contraste.mjs" $prefixe
```

Le dernier contrôle compare les projections, les propositions, les offres initiales, les extractions, l’inversion et le nombre de mouvements du banc ciblé aux reçus des parcours continus. La revue de projection a été explicitée et la révision en cas de contradiction corrigée pendant la campagne. Ce contrôle vérifie la correspondance des deux versions sur les entrées mesurées. Les injections de faute et les variantes ont été rejouées avec la révision finale.
