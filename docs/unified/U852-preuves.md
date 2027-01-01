# U852a — Ce que H avait prévu avant de choisir

[HK1–HK3](U850-distillation.md) · [Témoin K](U851-resultats.md) · [Retraits historiques](U769-attribution.md) · [Questions du professeur](evidence/U852a-instructor.json.gz) · [Extraction](evidence/U852a-conversion.json.gz) · [Seules propositions transmissibles](instruction/initial.json)

Les questions de H sont celles de U722b, source `5ed49b8d5eed6533df53c833e6c0c0db76cdc551`. Les empreintes des questions, décisions et états publics sont vérifiées contre les pièces historiques. Les six trajectoires des trois départs retenus sont rejouées, soit 780 gestes H et 103 gestes K. H et K ne partagent aucune décision. Le dossier est réservé à l’examinateur.

## Deux provenances

| Départ | H | H privé de la nomination | K contemporain | Première divergence de H |
|---|---:|---:|---:|---|
| LS20 | 7 en 411 | 1 en 72 | 1 en 64 | Rôle 17, geste 21 |
| LS19 | 8 en 336 | 1 | 1 en 37 | Rôle 6 |
| CATR | 6 en 33 | 0 en 80 | 0 en 2 | Rôle et geste 1 |

Chaque ligne concerne le jeu depuis son début. Le retrait U769 supprime bien la nomination étudiée. D’autres propositions sont encore possibles. La dépendance de H à ce calcul laisse ouverte la possibilité d’une autre méthode dans K. LS19 sert de contraste apparenté. Ses constats ne sélectionnent aucune proposition.

### Un attribut éloigné de la cause du changement

Au début du deuxième niveau de LS20, H compare un attribut affiché et un autre figuré dans le monde. La prévision de son maintien au geste 21 est confirmée alors qu’une hypothèse auxiliaire de rétraction est démentie. L’échec d’une hypothèse secondaire n’élimine donc pas le projet. Au premier contact, geste 36, H envisage une modification sans en préciser la valeur. Il poursuit son trajet, puis revient aux gestes 42 et 44. Les deux fois il prévoit précisément une nouvelle forme. Le dernier changement satisfait la comparaison. Il lui reste à atteindre la destination. Les calculs de [comparaison et d’intervention](../../src/gsa/factors/accord.mjs) et de [substitution](../../src/gsa/factors/substitution.mjs) corroborent ce diagnostic.

Sur les 361 nominations, 337 comparaisons de l’attribut projeté avec la lecture suivante concordent. Cinq divergent aux gestes 210, 211, 212, 217 et 221. Les 19 autres ne fournissent pas ce contraste précis. 39 contacts sont documentés. 15 reprennent le même service dans le niveau après une modification qui laissait la référence insatisfaite. La lecture de LS19 donne 53 contacts et 33 reprises.

Sur LS20, K produit bien le premier changement au geste 36. Son retour confirme le déplacement, avec la mention d’un contact sans crédit. Aucune attente sur l’attribut distant ne figure dans cette mesure. Au geste 37 le plan va vers un autre élément. Au dernier appel il ne trouve plus de différence accessible. Tester d’abord la comparaison de deux représentations à des échelles différentes. Ajouter la transformation supposée, puis le droit de réessayer après réévaluation. Une différence de couleur ou un effet conjoint peut invalider une explication par la seule symétrie.

### Plusieurs occurrences d’une relation

Dans CATR, la lecture de H est documentée **avant** chaque geste dans le champ de projection de la question. Les [compartiments](../../src/gsa/factors/linked-indicators.mjs) motivent une correspondance par les deux extrémités de chaque relation. Le [calcul des contributions](../../src/gsa/factors/superposition.mjs) compare plusieurs lois d’effet. Les 33 projections sont comptabilisées en recalculant le changement de signe d’une seule variable. Les trois premières sont compatibles avec la somme comme avec son signe. Les 30 suivantes exigent de prendre la direction pour rendre compte des prévisions de H. Les 27 mesures intermédiaires disponibles corroborent les états locaux et distants. Les six dernières actions de niveau ne donnent aucune mesure comparable. Les 67 démentis de prévisions accessoires restent visibles.

K s’arrête après deux essais sans conséquence identifiée. Tester séparément la correspondance, le transport d’une orientation locale, l’effet d’une intervention et la composition des contributions. Une couleur isolée n’établit pas un appariement. Une convention reconnue doit encore résister à un retour public.

## Part fournie et réfutation

Les relations perceptives et fonctionnelles, les conventions rivales, la possibilité de renverser un contraste et la réouverture d’une condition sont **explicitées par le développeur**. Le programme d’extraction vérifie les dépendances, les structures de somme, les inversions et les réentrées dans les questions scellées. Les données n’ajustent aucune constante dans les leçons. Le répertoire d’opérations, leurs prémisses et le langage sont fournis. À ce stade, ni la reconnaissance sur l’image de K, ni la décision, ni l’apprentissage ne sont établis.

Le validateur reconstruit chaque entrée par liste positive, vérifie champs et valeurs, rejette les répétitions, les ordres non canoniques et les informations supplémentaires. Il reconstruit des objets neufs. Chaque proposition contient besoin, rôles, indices favorables et défavorables, sens possible, validité temporelle, prédiction rivale, risque, réserve, exception, parent et statut. Les filiations vers les sources n’existent que dans l’audit. Aucun accès au dossier dans K.

Sur ce poste, l’extraction initiale avec validation des archives prend 712 ms et 875 ms CPU. Le lot de questions compact représente 12 925 024 octets. Les huit déclarations font 5 138 octets et le validateur 4 694 octets au gel. Les seuls premiers éléments des suites prospectives de ces trois départs tiennent en 1 841 octets. Le volume ne constitue donc pas une preuve de généralité. Le contrôle décisif reste la reconstruction avec les positions et variables de la scène, la suppression de chaque cause, une convention inverse et un cas de renoncement. Les lectures partagées et l’enseignement restent distincts. La suite testera le noyau antérieur, les mêmes primitives sans leçon, la consultation sans droit de choix, le lien retiré, des conventions concurrentes, le calcul direct, l’ordre permuté et un redémarrage. Aucun jeu extérieur aux quarante.

```powershell
node scripts/unified/transmission/faculty.mjs --replay
node scripts/unified/transmission/extract.mjs
node --test tests/unified/lesson-contract.test.mjs tests/unified/detached-student.test.mjs
```

Empreinte du dossier `5e31b44046e6f334066dca340828d735c0bf483ac008e93440274e1ba8321f83`. Empreinte de la leçon `fd0248cc881ef6f8d368a6a372e9f01148fc377f50276c7501549f7baecae7eb`. Les archives existantes ne sont jamais remplacées.
