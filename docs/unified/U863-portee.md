# U863a · Quand une ressemblance suffit-elle au calcul suivant ?

[Fiche de distillation CATL](distillation/CATL.md) · [Mandat N1 à N3](GSA-trois-niveaux-enrichissement-intellectuel.md) · [Diagnostic antérieur](U861-premiere-composition.md) · [Essai et contre-épreuves](evidence/U863a-support.json.gz)

## Renversement par le besoin du consommateur

Trois rôles ont fourni 011, 011 et 100 dans les mêmes conditions. Le [lecteur](../../src/gsa/knowledge/common/derive-affinities.mjs) ne reçoit que ces observations passées, le cadre, la demande de sens et le compte courant. Il fixe son contrat, le calcul, la conversion et sa dépense avant d’exécuter la comparaison. La preuve du choix est copiée avant l’appel de l’atlas. Un nouveau rôle, un mélange de contextes ou une opération ultérieure déjà jointe empêchent l’examen.

- **Conserver les répétitions.** Le producteur structurel doit retrouver les paires de même partition. Il retourne 0–1, 0–2 et 1–2. Deux branches, 178 transitions, dont 18 pour le calcul sélectionné. Si ce producteur est retiré, la comparaison littérale seule ne permet pas de conclure à la liste complète.
- **Conserver l’identité des signes.** La preuve de conversion est insuffisante. Le lecteur prévoit la conservation des identités par comparaison des valeurs initiales et des suites contrôlées. Il retourne 0–1. Deux branches, 243 transitions, dont 30 pour le calcul sélectionné. Sans ce producteur il s’abstient après 196 transitions. Sans le contrôle complémentaire, il retrouve la même paire en 198 transitions.
- **Portée inconnue.** Aucune des deux opérations n’est engagée. Le lecteur n’a pas encore de moyen de demander lui-même cette précision.

L’examinateur change la propriété demandée. Le système ne reçoit ni le nom de l’opération ni le résultat de la comparaison. Il remonte aux producteurs compatibles, via les six contrats de U861b. L’arbitrage et les conditions de compatibilité sont fournis. La prévision porte sur la propriété et la couverture des paires, pas sur une liste de couples devinée avant le calcul.

## Une preuve locale et sa limite

Une bijection conserve le nombre de valeurs distinctes et de groupes contigus. Une paire compatible figure donc nécessairement dans une même partie selon ces deux invariants. Dans chaque partie, les colonnes qui ont une valeur commune fixent cette valeur. Si elles couvrent tous les signes de cette partie, la bijection s’y réduit à l’identité. Un singleton n’ajoute aucune paire. La condition est suffisante. Son échec laisse la question ouverte. Le [calcul](../../src/gsa/knowledge/common/observation-support.mjs) vérifie chaque partie sur le support courant.

Par exemple, 101, 011 et 011 ne fixent pas tous les signes globalement. Le premier rôle forme une partie à lui seul. Les deux autres fixent localement 0 et 1. Le nouveau contrôle autorise la comparaison structurelle, qui trouve 1–2 en 235 transitions contre 198 par la comparaison littérale du témoin. Après retrait du producteur littéral, ce contrôle rend une voie absente à l’origine. Ce cas illustre à la fois le gain de possibilité et le surcoût.

| Exigence d’identité, 512 matrices | Voie compacte utilisée à bon droit | Refus sûr encore excessif | Risques écartés | Réponses exactes | Branches | Transitions |
|---|---:|---:|---:|---:|---:|---:|
| Garde globale | 44 | 300 | 168 | 512 | 1 068 | 101 332 |
| Garde globale puis locale | 284 | 60 | 168 | 512 | 1 308 | 117 952 |
| Comparaison littérale seule | 0 | 344 | 168 | 512 | 1 024 | 101 376 |
| Garde globale, sans voie littérale | 44 | 300 | 168 | 44 | 88 | 78 500 |
| Deux gardes, sans voie littérale | 284 | 60 | 168 | 284 | 568 | 101 840 |

Le contrôle complémentaire retrouve 240 des 300 possibilités écartées, avec zéro admission erronée. Avec les deux producteurs, le coût global en transitions augmente de 16,4 % malgré le prix inférieur de la comparaison sélectionnée. Les prix unitaires sont ceux du moteur. Une économie de temps n’en découle pas. Le contrôle par permutation des producteurs préserve le choix, les conversions et les débits. Le maximum est de trois branches et aucune coupure. Sur les 4 096 réponses binaires possibles, les 168 matrices risquées fournissent 1 344 suites, dont 720 changeraient la conclusion et 624 ne changeraient rien. Séparément, une distinction de choix rend 256 des 4 096 conclusions littérales différentes après prise en compte de leur utilité.

## Origine et suite

La projection selon le sens et la preuve par sous-groupes ont été **conçues par le développeur**. Ce premier témoin mesure la valeur d’une opération accessible à un futur apprentissage. Le classement de CATL n’est pas intervenu. Son N3 reste V0. Il devra apprendre à recommander une vérification, sans jamais la remplacer. La contrainte qui motive cet essai est l’absence de voie littérale ou le risque de payer la vérification en pure perte. Le domaine est la grille exposée de U861b, sans tirage de confirmation, sans effet sur le pilote et sans verdict de transfert. Pour LOGI, renoncer à une substitution générale si seul un sous-ensemble des effets demeure interchangeable.

Le [contrôle indépendant](../../scripts/unified/relational/relevance.mjs) compare les positions deux à deux. Il retrouve les dénominateurs de U861b. Dix-huit tests dont les 3 321 paires non ordonnées avec répétition de mots ternaires de longueur quatre. La commande historique retrouve l’empreinte 264a0a0d9c87d0ea378f7a05f7c9df77466c31e5ab0c0e26e38d705fc3fe71ac.

```sh
node --test --test-concurrency=1 tests/unified/composition-scope.test.mjs tests/unified/relation-properties.test.mjs tests/unified/label-induction.test.mjs tests/unified/order-withdrawals.test.mjs
node scripts/unified/relational/relevance.mjs
node scripts/unified/relational/contracts.mjs
```
