# BCA-02c · Quand une preuve suffit-elle pour agir ?

**La nécessité d’une preuve dépend de la décision qui doit l’utiliser.** Dans Les deux conduites, la seconde visite est indispensable pour ouvrir les choix. On peut ensuite retirer la valeur du soleil et répondre correctement pour la goutte. Sur les quatre préfixes testés, cette distinction transforme quatre abstentions en quatre clics gagnants sur copies. L’ouverture reste fournie.

**Une correspondance unique ne suffit pas à authentifier une mesure.** Dans les montages adverses, la même barre encadrée figure dans les réponses, qu’elle donne une valeur ou indique une progression. Même avec tous les sujets représentés, le calcul peut se tromper. Une relecture au bon moment élimine certaines réponses injustifiées. Il reste des histoires publiquement indiscernables.

[Protocole fixé avant le code](PROTOCOLE.md) · [Contrat proposé](CONTRAT.md) · [Prochaine étape](PROMPT-BCA-02d.md) · [Journal](../REPRISE.md)

## Du premier indice à la décision

| Question | Résultat de développement | Portée de la preuve |
| --- | --- | --- |
| [Est-ce une commande ?](panneaux.md) | À A6 et A20 de Prismes, (15,14) reste inerte. Chaque point suspendu donne la priorité au suivant. Les quatre sont inertes, soit jusqu’à quatre gestes ajoutés par préfixe. | Un panneau modifié par un autre clic est un affichage possible. Deux jumeaux où il sert de commande et le véritable lecteur du soleil à A6 réfutent une exclusion générale. |
| [Que confirme le retour ?](revisions.json) | Une nouvelle copie de l’emblème attendu soutient la liaison. Une marque sans cadre n’apporte aucune valeur. Avec un cadre elle passe quatre fois le test local. | Le statut local `confirmed` de 02b est rapporté comme `provisional`. Le fait reste une attribution visuelle. La nature de la marque reste indéterminée. |
| [Faut-il tout lire ?](conduites.md) | Après une visite, 0/4 ouvertures directes et 0/4 après répétition. En visitant l’autre sujet, 4/4 ouvertures, même sans rétention. | La lecture et le retour coûtent deux gestes. Le jeu exige les deux visites. Le comparateur ciblé peut oublier le soleil. Sans le fait de la goutte ou sans comparaison, 0/4 réponses. |
| [Faut-il tout retrouver parmi les choix ?](ouverture.md) | Après deux visites, 768 décisions correctes sous reproduction directe contre 512 strictes. L’écart vient des 256 banques qui omettent la valeur non demandée. | Chaque cas est construit. Les quatre refus initiaux sont récupérés. Sur les quatre barres du sujet tiers, on peut répondre pour l’autre sujet sans faire servir la barre de preuve. |
| [Quand relire ?](barres.md) | Après acquisition d’un autre sujet, deux prédictions auparavant identiques divergent. Relire puis revenir coûte deux gestes. Sur huit groupes de six conventions, 24 erreurs deviennent 16. Huit succès fortuits disparaissent aussi. | Le conflit est traité par BCA-02b. La nouveauté est le moment de la sonde. Une progression stable et la convention d’exclusion trompent encore le calcul. |
| [Quand compléter par prudence ?](demande.md) | Sur 128 paires, cibler le premier emblème suffit 128 fois s’il reste demandé et zéro fois si la demande bascule. Lire les deux permet de répondre dans les deux suites. | Si l’ouverture est irréversible, une couverture plus large protège le choix futur. Changer la preuve change le clic seulement 64 fois. |

## Les dix cas de départ

Les deux faux essais ont été conservés et testés sans filtre. Pour les huit autres cas, l’ancienne représentation produisait toujours le même profil de correspondances, zéro pour le premier motif et une pour le second. Le correcteur sait que quatre premiers motifs sont des marques de progression et quatre autres de vraies valeurs absentes de la banque. L’observateur ignore cette distinction. Dans les huit cas le second sujet est demandé. Son propre témoin conduit à (48,40). Retirer uniquement ce témoin fait disparaître la réponse. Un retour sans effet suspend ce point sur cette banque.

Le [contrôle de révision](revisions.mjs) permute ensuite la demande sur vingt paires à valeurs égales. Une liaison ambiguë ou démentie, un témoin manquant, une marque seule ou un échantillon non représenté empêchent de répondre pour la première source. Le témoin de la seconde permet toujours de répondre pour elle. Dans quatre autres montages, une liaison contredite **après** une première lecture conserve cette lecture antérieure. La réponse reste conditionnelle à la stabilité de l’identité. Dans quatre conflits de valeur du même sujet, le premier fait est retiré et le fait indépendant subsiste.

## Ce qu’a réellement changé l’expérience

- Le [calcul expérimental](observateur.mjs) réutilise [les propositions et attributions de 02b](../BCA-02b/observateur.mjs) et [le comparateur inchangé de SIC](../../../../src/sic/expected-coherence.ts). Il observe aussi un éventuel emblème de demande avant la banque. Il dissocie la liste de sujets à explorer de celle requise pour répondre, conserve la décision stricte et contrôle séparément les retraits au comparateur.
- Dans 384 ouvertures après une visite, le calcul ciblé répond correctement 288 fois et refuse 96 fois à bon escient. Le calcul strict s’abstient dans les 384 cas. D’après les [contrôles de la demande](demande.json), emprunter la valeur du voisin lors des 96 refus donnerait 32 succès accidentels, 32 erreurs et 32 refus. Ces résultats s’appliquent à des variantes connues, sous une convention fixée par le banc.
- Le [banc Prismes](panneaux.json) conserve les diagnostics indépendants. À A20, prévision large de séparation démentie, absence de rappel natif à ce geste, mesure démentie, losange d’A19 préservé. À A24, le gain historique local d’un geste jusqu’à la séparation ne constitue aucune mesure nouvelle.

Le bilan ne cumule ni les deux histoires répétées dans les quatre archives, ni les interventions qui partent du même préfixe, ni les résultats de constructions différentes. Aucune nouvelle session autonome sur les jeux. Aucun gain de parcours démontré, aucune nouvelle admission éditoriale, aucun changement pour les utilisateurs du site. Le [verdict négatif du transfert BCA-02](../BCA-02/README.md) tient toujours.

## Reproduction

Branche `experiment/sic-bca-02c-suffisance-20261212`. [Base fdc25ec6](https://github.com/yannick-fontan-1981/sra-playground/commit/fdc25ec6f96c3d9a4b3fbbe34c8172148b4c0081) · [Gel ba200ce5](https://github.com/yannick-fontan-1981/sra-playground/commit/ba200ce5375c2a9e9f2f67694102bbaa75e1858f) · [Dernière source vérifiée c2c4608b](https://github.com/yannick-fontan-1981/sra-playground/commit/c2c4608b7aa5fe089b06ebd1ffbe1525e602138e) · [Moteur e2b16336](https://github.com/yannick-fontan-1981/sra-playground/commit/e2b163365c6dbd3c8e41c51d9d56ef4502ce8864) · [main observé 0831c47d](https://github.com/yannick-fontan-1981/sra-playground/commit/0831c47de2efed3467355569a24bf52a3ac141e9).

Depuis la racine sous Node 24.24.0, suivre les [contrôles de reprise de BCA-02b](../BCA-02b/README.md#reproduire), y compris ceux de BCA-02. Dans un environnement contraint, exécuter les contrôles lourds en série avec `export NODE_OPTIONS="--max-old-space-size=384 --max-semi-space-size=4"`. Ensuite, dans un clone contenant l’historique, vérifier les chemins modifiés et les six reçus.

```bash
d=docs/diagnostics/sic-bca-experiment
git diff --exit-code fdc25ec6f96c3d9a4b3fbbe34c8172148b4c0081 HEAD -- . ":(exclude)$d/REPRISE.md" ":(exclude)$d/BCA-02c/**"
bash "$d/BCA-02c/verifier.sh"
```

Le [vérificateur](verifier.sh) régénère et compare les sorties octet par octet. Les grands plans conservent des totaux, des exemples et une empreinte du détail recalculé. Les déclarations de score, les coordonnées des constructions et les règles d’ouverture résident dans le banc. L’observateur utilise les observations et les gestes passés. Les décisions conditionnelles restent sans effet sur SIC.
