# PORT · Lecture intégrale avant la série 12

[Source b525faab](https://github.com/yannick-fontan-1981/sra-playground/tree/b525faabad37ac45a63c6fc51a8fb4ca7983f799) · [Reçu natif du départ au niveau 1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479717980/artifacts/16370232344) · [Matrice de 348 champs](PORT-review-b525faab.json.gz)

La relecture porte sur le parcours enregistré de 116 actions, six niveaux gagnés et quatre comparaisons au témoin F positives (trace, effets, préfixes et budgets). Aucune nouvelle exécution pour établir cette référence. L’archive SHA-256 `d0d6c31518310c6c00a5bb83743de938a3f5e7fa7f66a61d9510082eb0c82aa8` contient le journal indexé dans la matrice.

## Décisions

| Champ | Blanc proposé | Orange conservé | Ce qui reste à résoudre |
|---|---:|---:|---|
| Why | 101 | 15 | Neuf raisons privées A27, A64–66, A101–104, A111 et six essais préparés communs A61–62, A80–81, A99–100 |
| Check | 116 | 0 | La position attendue est distincte du retour. Les six essais préparés n’imposent aucune stabilité à d’autres pièces puisque `preview.peers=[]`. |
| Observed | 0 | 116 | Les retours perdent l’origine ou le passage précis, le témoin d’animation ou la nouvelle paire. |

Aucune admission dans le registre. Les données couvrent 77 nouvelles actions et les 39 de la [revue partielle](../PORT-review-b525faab.md). Les 39 lignes communes ont les mêmes textes, choix, ancrages et empreintes publiques. La lecture en continu révise six Why auparavant jugés éligibles, A64, A101–104 et A111. A27, A65 et A66 étaient hors de l’échantillon.

**Note sur ces 116 actions, 3,6/5.** Clarté 3,5, fidélité 3, enchaînement 3, preuves 3,5 et présence décisive 5. Les indications visuelles et le plan sont utilisables, avec une rupture au retour et des preuves étendues au-delà de leur portée. Les 21 moments sur 21 ont les trois phrases, les faits et une preuve liée. Le recalcul tient compte des six `experimentVerdict=refuted`, y compris A62, A81 et A100 omis du décompte mécanique antérieur de 18. Un retour réfuté subsiste même si `matched=null`. Neuf formes de clause. [Barème](../../sic-choice-rationale-109/explainability-rubric.md)

## Lecture dans l’ordre

A désigne l’action globale. Le numéro après le niveau repart à 1. Les pixels anglais de Why et Check privés sont numérotés depuis 1. Les points du plateau sont numérotés depuis 0. Les 116 vues avant et les deuxièmes images des six essais préparés et des six validations ont été inspectées. Les 110 déplacements privés ont été contrôlés sur les images du plateau ou de l’arrivée. Chaque ligne de la matrice renvoie à son segment natif avec empreinte, à son choix avant le geste, au retour et aux deux textes par champ. Les 115 raccords entre publics concordent.

| Niveau et plage globale | Actions à ouvrir | Ce qu’il faut suivre |
|---|---|---|
| L1 A1–16 | A5, A8, A9 puis A16, locales 5, 8, 9, 16 | Les bordures et les marques suggèrent deux connexions. Après confirmation, la sortie blanche est accessible en huit gestes. |
| L2 A17–34 | A26–29, locales 10–13 | A26 teste la première connexion. Le passage inverse A27 ramène vers l’ouverture (24, 16) essayée en A29. |
| L3 A35–60 | A44, 48, 54, 58, locales 10, 14, 20, 24 | Quatre passages puis deux gestes jusqu’à la sortie. A49 et A55 serviront de témoins aux essais préparés. |
| L4 A61–79 | A61–68 puis A71, locales 1–8 puis 11 | Deux retours réfutés. A63 compare 5 et 9 gestes. Le préfixe avance, A67 compare de nouveau 1 et 5. L’interrupteur change les paires. |
| L5 A80–98 | A80–81, A85, A87, A91, locales 1–2, 6, 8, 12 | Deux essais réfutés, trois paires traversées, puis sept gestes jusqu’à la sortie. |
| L6 A99–116 | A99–107, A110–113, A116, locales 1–9, 12–15, 18 | Quatre ouvertures sans partenaire, contact avec la tuile, retour par la paire vérifiée en A110, dernière paire puis sortie en trois gestes. |

## Défauts du producteur privé

- **A27 et A111.** Hérité « An earlier crossing verified this pair. Reusing it gives access to the remaining route. » Le composé A27 ajoute les deux ouvertures puis « The route uses the verified transfer to reach the remaining route. » La traversée précédente confirme la connexion dans l’autre sens. Les deux références de `availableDecision.proposal.memory.pairEvidence[key]` sont dans `choice.evidence`. A26 et A110 prouvent la paire. Le lieu projeté en retour et l’ouverture suivante viennent de `choice.facts.route`. À A27 il s’agit de (20, 20) puis (24, 16), à A111 de (28, 36) puis (32, 40).
- **A64–66.** Le lecteur ignore que le minimum entre les deux sites a été mesuré depuis (12, 8). `switchDistances=[5,9]` appartient à A63. Il reste successivement quatre, trois puis deux gestes sur le préfixe. En A67 le choix repart de (20, 16).
- **A101–104.** « The search did not find the complete route through the current pairing. » Le garde de `paired-passage.ts` évite justement la recherche complète quand `scene.unpaired` contient les quatre ouvertures en (32, 36), (44, 36), (32, 40), (44, 40). Le comparatif des sites passe de 4 contre 12 à 1 contre 9 en A104. La recherche complète a réellement échoué au niveau 4.
- **Approches ordinaires.** « The visible floor gives the access » reste maladroit. Le repérage des deux ouvertures, les marques et le délai de la traversée permettent déjà de suivre le plan.

## Tests à l’intégration commune

1. **A61–62, A80–81, A99–100.** Pour `prepared.recheck_witnessed_preview`, retrouver le témoin par ses deux références. Monter a produit l’arrivée en A49 pour A61 et en A70 pour A80 et A99. Aller à gauche l’a produite en A55 pour A62, A81 et A100. Le texte « Up can test the observed rule at the current arrangement. » perd ce lien. Exiger la commande du témoin, garder la réfutation à la position initiale (13, 9) et distinguer l’animation rouge temporaire de l’image 2. Contre-épreuve avec un témoin d’une autre commande ou des pièces homologues à surveiller.
2. **A1, A5, A26–27 et A110–111.** Raccorder le lecteur commun aux faits `sic.paired-passage-return.v1` après contrôle de `beforeRef` et `afterRef`. En A1, « The moving square reached (11, 11) from (11, 7) along the visible floor. » devient « The sprite reached pixel (11, 11). » Le Check attend (12, 12). Unifier l’origine une seule fois. Conserver le départ et la sortie au-delà de l’ouverture. Distinguer `indicatorsConfirmed=true` avec changement A26/A110 et sans changement A27/A111. Un retour étranger, manquant ou incertain ne prouve aucune de ces propriétés. Seules 45 des 110 décisions privées ont ce schéma. Les 65 autres nécessitent une mesure liée ou le maintien de l’héritage.
3. **A67→68→71 et A104→105→107.** La nouvelle paire brute `23,15/39,31` est utilisée en A71, `19,15/31,19` en A107. A68 et A105 empruntent la paire complémentaire. Le lecteur doit conserver les deux extrémités de `newPair` dès le retour, sans anticiper son utilisation. Le formateur en attente `pairedPassageReturnClause` ne restitue à lui seul ni les deux extrémités, ni le départ, ni la confirmation sans changement.
4. **A16, A34, A60, A79, A98 et A116.** Le composé « SIC completed level 6. » perd la sortie occupée et l’ancien emplacement libéré. En A116, `animationArrivalFrame=1` atteste l’image 2, `stableBoard=false` et `landed=null`. Supprimer l’image d’arrivée dans un test doit laisser le constat officiel seul, sans inventer de position finale stable.

**Reprise exacte.** Corriger le producteur privé des raisons, tester les sens inverses et l’absence de preuve, puis rejouer PORT depuis le niveau 1 et comparer A1–116 au même héritage. Le lecteur de retours et les essais préparés restent à traiter en commun.
