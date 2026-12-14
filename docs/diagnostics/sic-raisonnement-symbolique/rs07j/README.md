# RS-07J · Effet des présuppositions sur les choix de correction

[Retraits du premier lecteur](native.mjs) · [Second lecteur](initial.mjs) · [Retrait commun](axes.mjs) · [Résultats](resultat.json) · [Contrôle](verify.mjs)

Les comparaisons locales de [RS-06T](../rs06t/README.md) avaient identifié où les propositions changeaient. Les essais de J laissent l’arbitre choisir la suite et partent tous de L1. La référence est le préfixe de T vérifié sur M. Aucun changement de production dans ce lot.

| Question ou fonction retirée | Portée | Gestes avant / après | Reprises avant / après | Observation |
|---|---|---|---|---|
| C03, explications par réflexion dans la correction | SYME L1 | 9 / 9 | 1 / 1 | Le lecteur des correspondances reprend les neuf commandes. |
| C03, même retrait | DNOI L1 | 3 / 3 | 1 / 1 | Les deux derniers clics s’inversent. |
| C10, possibilité d’engager une suite sous contrôle des acquis | SYME L1 | 9 / 9 | 1 / 8 | Identité des commandes et des effets. |
| C10, même retrait | DNOI L1 à L2 | 9 / 9 | 4 / 8 | Identité des commandes et des effets. |
| C27, préférence de correction | DNOI L1 à L2 | 9 / 9 | 4 / 5 | Le lecteur des correspondances reprend le huitième geste. |

Les reprises sont les appels à `resume` du moteur au cours des niveaux. Pour C10, le contrôle impose de rendre la main après la première commande. Il conserve les contrôles de chaque correction et ne teste pas le scénario d’une exécution aveugle du reste du plan. Le regroupement sous preuve économise onze reprises sur ces trois niveaux. Cette différence n’établit pas un gain de temps mesuré.

## La réflexion est-elle encore présente dans le repli ?

Au premier geste de SYME, le second lecteur propose le clic (7,35) pour le site (5,33) à partir de l’exemple (53,33). L’hypothèse de réflexion horizontale est la seule dans cette proposition. Le contrôle initial vérifie l’identité de l’image et du clic sans rejouer la partie. Ce lecteur utilise son propre calcul de réflexion. Il peut donc remplacer le premier malgré le retrait local.

**Quand on retire les réflexions des deux chemins, SYME L1 passe de 9 gestes avec crédit à 80 gestes sans crédit.** Le premier geste change. La limite atteinte est celle des commandes. Le demi-tour, la périodicité et les autres stratégies restent disponibles. Le second retrait vise la liste des transformations de la fabrique de correspondances, y compris son instance de lecture des cellules répétées. Cette expérience établit l’utilité des réflexions sur cette scène. Elle ne permet pas d’attribuer la victoire au seul appel à C03 du premier lecteur.

Le témoin TRIA de T est limité à la première proposition, identique avec les trois contrôles locaux. Aucun crédit additionnel ne s’en déduit. Le contrôle croisé de J ne relance pas TRIA.

## Reproduction

Avec les journaux de T sous `.sic-iv08/06T`, lancer depuis la racine sous Node 24.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07j'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
node "$lot/initial.mjs" SYME > .sic-iv08/07J/initial.json
foreach ($case in 'SYME C03 1','DNOI C03 1','SYME C10 1','DNOI C10 2','DNOI C27 2','SYME both 1') {
  $game,$rule,$target=$case.Split(' ')
  $env:RS_WITHOUT=if($rule -eq 'both'){'C03'}else{$rule}
  $loader=if($rule -eq 'both'){'axes'}else{'native'}
  $file=".sic-iv08/07J/$game-$rule.jsonl"
  if (!(Test-Path $file)) {
    node --max-semi-space-size=64 --import "./$lot/$loader.mjs" scripts/check-sic-chronological.mjs $game $target $file 1 sic active
  }
}
node "$lot/verify.mjs" .sic-iv08
```
