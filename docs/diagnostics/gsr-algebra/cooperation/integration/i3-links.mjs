// Static allowlist for the historical constructions. Rebuild with i3-build.mjs --links.
import * as m0 from '../exhaustivite/base/suite/actes-ga04.mjs';
import * as m1 from '../exhaustivite/base/suite/agenda-ga06.mjs';
import * as m2 from '../exhaustivite/base/suite/alternatives-ga04.mjs';
import * as m3 from '../exhaustivite/base/suite/analogies-gi01.mjs';
import * as m4 from '../exhaustivite/base/suite/analyse-ga02.mjs';
import * as m5 from '../exhaustivite/base/suite/applications-ga03.mjs';
import * as m6 from '../exhaustivite/base/suite/apprentissage-traces.mjs';
import * as m7 from '../exhaustivite/base/suite/arbitrage-ga10.mjs';
import * as m8 from '../exhaustivite/base/suite/arret-ga03.mjs';
import * as m9 from '../exhaustivite/base/suite/audit-ga01.mjs';
import * as m10 from '../exhaustivite/base/suite/audit-gi03.mjs';
import * as m11 from '../exhaustivite/base/suite/bornage-ga02.mjs';
import * as m12 from '../exhaustivite/base/suite/bornes-ga02.mjs';
import * as m13 from '../exhaustivite/base/suite/canaux-ga09.mjs';
import * as m14 from '../exhaustivite/base/suite/capteurs-ga05.mjs';
import * as m15 from '../exhaustivite/base/suite/cardinalites-ga03.mjs';
import * as m16 from '../exhaustivite/base/suite/cellules-ga03.mjs';
import * as m17 from '../exhaustivite/base/suite/chemins-gi02.mjs';
import * as m18 from '../exhaustivite/base/suite/citation-gi07.mjs';
import * as m19 from '../exhaustivite/base/suite/citations.mjs';
import * as m20 from '../exhaustivite/base/suite/clauses-ga03.mjs';
import * as m21 from '../exhaustivite/base/suite/clotures.mjs';
import * as m22 from '../exhaustivite/base/suite/collectif-ga01.mjs';
import * as m23 from '../exhaustivite/base/suite/combinaison-ga02.mjs';
import * as m24 from '../exhaustivite/base/suite/completion-ga02.mjs';
import * as m25 from '../exhaustivite/base/suite/compression-ga01.mjs';
import * as m26 from '../exhaustivite/base/suite/comptes-ga01.mjs';
import * as m27 from '../exhaustivite/base/suite/conservation-ga02.mjs';
import * as m28 from '../exhaustivite/base/suite/contraintes-ga01.mjs';
import * as m29 from '../exhaustivite/base/suite/contraintes-gi04.mjs';
import * as m30 from '../exhaustivite/base/suite/contrastes-ga08.mjs';
import * as m31 from '../exhaustivite/base/suite/contrats-ga03.mjs';
import * as m32 from '../exhaustivite/base/suite/contributions-ga01.mjs';
import * as m33 from '../exhaustivite/base/suite/corps-ga02.mjs';
import * as m34 from '../exhaustivite/base/suite/correspondances-gi01.mjs';
import * as m35 from '../exhaustivite/base/suite/courbure-ga02.mjs';
import * as m36 from '../exhaustivite/base/suite/decisions-ga06.mjs';
import * as m37 from '../exhaustivite/base/suite/definitions-ga01.mjs';
import * as m38 from '../exhaustivite/base/suite/deformations-ga02.mjs';
import * as m39 from '../exhaustivite/base/suite/demonstrations.mjs';
import * as m40 from '../exhaustivite/base/suite/dependances-ga07.mjs';
import * as m41 from '../exhaustivite/base/suite/dialogue-ga04.mjs';
import * as m42 from '../exhaustivite/base/suite/domaines-gi02.mjs';
import * as m43 from '../exhaustivite/base/suite/dualite-ga02.mjs';
import * as m44 from '../exhaustivite/base/suite/dynamique-ga02.mjs';
import * as m45 from '../exhaustivite/base/suite/echange-ga03.mjs';
import * as m46 from '../exhaustivite/base/suite/enquetes-ga08.mjs';
import * as m47 from '../exhaustivite/base/suite/epreuves-gi01.mjs';
import * as m48 from '../exhaustivite/base/suite/equations-ga01.mjs';
import * as m49 from '../exhaustivite/base/suite/essais-gi06.mjs';
import * as m50 from '../exhaustivite/base/suite/evenements-ga01.mjs';
import * as m51 from '../exhaustivite/base/suite/experiences-ga11.mjs';
import * as m52 from '../exhaustivite/base/suite/expressivite-gi08.mjs';
import * as m53 from '../exhaustivite/base/suite/extinction-ga02.mjs';
import * as m54 from '../exhaustivite/base/suite/fenetres-archive.mjs';
import * as m55 from '../exhaustivite/base/suite/fixes-gi02.mjs';
import * as m56 from '../exhaustivite/base/suite/flux-ga05.mjs';
import * as m57 from '../exhaustivite/base/suite/fractions-ga03.mjs';
import * as m58 from '../exhaustivite/base/suite/gardes-gi04.mjs';
import * as m59 from '../exhaustivite/base/suite/generalise.mjs';
import * as m60 from '../exhaustivite/base/suite/horloges-ga01.mjs';
import * as m61 from '../exhaustivite/base/suite/incertitude-ga02.mjs';
import * as m62 from '../exhaustivite/base/suite/indices-ga05.mjs';
import * as m63 from '../exhaustivite/base/suite/induction-ga03.mjs';
import * as m64 from '../exhaustivite/base/suite/induction-gi08.mjs';
import * as m65 from '../exhaustivite/base/suite/information-ga01.mjs';
import * as m66 from '../exhaustivite/base/suite/integrales-ga02.mjs';
import * as m67 from '../exhaustivite/base/suite/interfaces-gi01.mjs';
import * as m68 from '../exhaustivite/base/suite/langages-gi04.mjs';
import * as m69 from '../exhaustivite/base/suite/lectures-ga04.mjs';
import * as m70 from '../exhaustivite/base/suite/liaisons-ga04.mjs';
import * as m71 from '../exhaustivite/base/suite/limites-ga02.mjs';
import * as m72 from '../exhaustivite/base/suite/limites-ga03.mjs';
import * as m73 from '../exhaustivite/base/suite/logique-gi01.mjs';
import * as m74 from '../exhaustivite/base/suite/lois-ga01.mjs';
import * as m75 from '../exhaustivite/base/suite/lois-ga03.mjs';
import * as m76 from '../exhaustivite/base/suite/lois-ga07.mjs';
import * as m77 from '../exhaustivite/base/suite/machines-gi02.mjs';
import * as m78 from '../exhaustivite/base/suite/marginales-ga01.mjs';
import * as m79 from '../exhaustivite/base/suite/markov-ga02.mjs';
import * as m80 from '../exhaustivite/base/suite/mecanismes-ga07.mjs';
import * as m81 from '../exhaustivite/base/suite/memoire-ga01.mjs';
import * as m82 from '../exhaustivite/base/suite/memoire-gi03.mjs';
import * as m83 from '../exhaustivite/base/suite/methodes-ga03.mjs';
import * as m84 from '../exhaustivite/base/suite/modalites-ga04.mjs';
import * as m85 from '../exhaustivite/base/suite/modeles-gi03.mjs';
import * as m86 from '../exhaustivite/base/suite/mondes-gi01.mjs';
import * as m87 from '../exhaustivite/base/suite/motifs-gi06.mjs';
import * as m88 from '../exhaustivite/base/suite/mots-ga03.mjs';
import * as m89 from '../exhaustivite/base/suite/noyau-ga03.mjs';
import * as m90 from '../exhaustivite/base/suite/objectifs-ga01.mjs';
import * as m91 from '../exhaustivite/base/suite/opinions-ga02.mjs';
import * as m92 from '../exhaustivite/base/suite/oral-ga03.mjs';
import * as m93 from '../exhaustivite/base/suite/ordres-gi01.mjs';
import * as m94 from '../exhaustivite/base/suite/paires-archive.mjs';
import * as m95 from '../exhaustivite/base/suite/permanence-gi01.mjs';
import * as m96 from '../exhaustivite/base/suite/perspective-gi06.mjs';
import * as m97 from '../exhaustivite/base/suite/phases-ga02.mjs';
import * as m98 from '../exhaustivite/base/suite/plan-gi06.mjs';
import * as m99 from '../exhaustivite/base/suite/plans-ga03.mjs';
import * as m100 from '../exhaustivite/base/suite/politiques-gi01.mjs';
import * as m101 from '../exhaustivite/base/suite/portee-gi07.mjs';
import * as m102 from '../exhaustivite/base/suite/preuves-gi05.mjs';
import * as m103 from '../exhaustivite/base/suite/procedures-ga08.mjs';
import * as m104 from '../exhaustivite/base/suite/processus-ga01.mjs';
import * as m105 from '../exhaustivite/base/suite/quantification-ga04.mjs';
import * as m106 from '../exhaustivite/base/suite/quotients-gi01.mjs';
import * as m107 from '../exhaustivite/base/suite/rationnels-ga02.mjs';
import * as m108 from '../exhaustivite/base/suite/recherche-ga06.mjs';
import * as m109 from '../exhaustivite/base/suite/recollement-ga03.mjs';
import * as m110 from '../exhaustivite/base/suite/regions-ga02.mjs';
import * as m111 from '../exhaustivite/base/suite/regles-gi02.mjs';
import * as m112 from '../exhaustivite/base/suite/relevements-ga01.mjs';
import * as m113 from '../exhaustivite/base/suite/reperes-ga01.mjs';
import * as m114 from '../exhaustivite/base/suite/repliques-ga03.mjs';
import * as m115 from '../exhaustivite/base/suite/reseau-temps-ga03.mjs';
import * as m116 from '../exhaustivite/base/suite/reseaux-ga03.mjs';
import * as m117 from '../exhaustivite/base/suite/residus-ga01.mjs';
import * as m118 from '../exhaustivite/base/suite/retraits-plans.mjs';
import * as m119 from '../exhaustivite/base/suite/revision-ga01.mjs';
import * as m120 from '../exhaustivite/base/suite/revision-gi05.mjs';
import * as m121 from '../exhaustivite/base/suite/risque-ga01.mjs';
import * as m122 from '../exhaustivite/base/suite/roles-ga07.mjs';
import * as m123 from '../exhaustivite/base/suite/rosser-ga03.mjs';
import * as m124 from '../exhaustivite/base/suite/routage-ga06.mjs';
import * as m125 from '../exhaustivite/base/suite/scrutins-ga01.mjs';
import * as m126 from '../exhaustivite/base/suite/segments-ga01.mjs';
import * as m127 from '../exhaustivite/base/suite/sources-gi05.mjs';
import * as m128 from '../exhaustivite/base/suite/strategies-ga01.mjs';
import * as m129 from '../exhaustivite/base/suite/structures-ga02.mjs';
import * as m130 from '../exhaustivite/base/suite/sturm-ga02.mjs';
import * as m131 from '../exhaustivite/base/suite/synthese-gi04.mjs';
import * as m132 from '../exhaustivite/base/suite/tables-ga01.mjs';
import * as m133 from '../exhaustivite/base/suite/tables-gi01.mjs';
import * as m134 from '../exhaustivite/base/suite/temps-gi02.mjs';
import * as m135 from '../exhaustivite/base/suite/termes-versions.mjs';
import * as m136 from '../exhaustivite/base/suite/trajectoires-ga02.mjs';
import * as m137 from '../exhaustivite/base/suite/trajectoires-gi01.mjs';
import * as m138 from '../exhaustivite/base/suite/types-ga03.mjs';
import * as m139 from '../exhaustivite/base/suite/unification-gi07.mjs';
import * as m140 from '../exhaustivite/base/suite/unites-ga01.mjs';
import * as m141 from '../exhaustivite/base/suite/variations-ga01.mjs';
import * as m142 from '../exhaustivite/base/suite/vision-ga05.mjs';
export const modules={
  'actes-ga04':m0,
  'agenda-ga06':m1,
  'alternatives-ga04':m2,
  'analogies-gi01':m3,
  'analyse-ga02':m4,
  'applications-ga03':m5,
  'apprentissage-traces':m6,
  'arbitrage-ga10':m7,
  'arret-ga03':m8,
  'audit-ga01':m9,
  'audit-gi03':m10,
  'bornage-ga02':m11,
  'bornes-ga02':m12,
  'canaux-ga09':m13,
  'capteurs-ga05':m14,
  'cardinalites-ga03':m15,
  'cellules-ga03':m16,
  'chemins-gi02':m17,
  'citation-gi07':m18,
  'citations':m19,
  'clauses-ga03':m20,
  'clotures':m21,
  'collectif-ga01':m22,
  'combinaison-ga02':m23,
  'completion-ga02':m24,
  'compression-ga01':m25,
  'comptes-ga01':m26,
  'conservation-ga02':m27,
  'contraintes-ga01':m28,
  'contraintes-gi04':m29,
  'contrastes-ga08':m30,
  'contrats-ga03':m31,
  'contributions-ga01':m32,
  'corps-ga02':m33,
  'correspondances-gi01':m34,
  'courbure-ga02':m35,
  'decisions-ga06':m36,
  'definitions-ga01':m37,
  'deformations-ga02':m38,
  'demonstrations':m39,
  'dependances-ga07':m40,
  'dialogue-ga04':m41,
  'domaines-gi02':m42,
  'dualite-ga02':m43,
  'dynamique-ga02':m44,
  'echange-ga03':m45,
  'enquetes-ga08':m46,
  'epreuves-gi01':m47,
  'equations-ga01':m48,
  'essais-gi06':m49,
  'evenements-ga01':m50,
  'experiences-ga11':m51,
  'expressivite-gi08':m52,
  'extinction-ga02':m53,
  'fenetres-archive':m54,
  'fixes-gi02':m55,
  'flux-ga05':m56,
  'fractions-ga03':m57,
  'gardes-gi04':m58,
  'generalise':m59,
  'horloges-ga01':m60,
  'incertitude-ga02':m61,
  'indices-ga05':m62,
  'induction-ga03':m63,
  'induction-gi08':m64,
  'information-ga01':m65,
  'integrales-ga02':m66,
  'interfaces-gi01':m67,
  'langages-gi04':m68,
  'lectures-ga04':m69,
  'liaisons-ga04':m70,
  'limites-ga02':m71,
  'limites-ga03':m72,
  'logique-gi01':m73,
  'lois-ga01':m74,
  'lois-ga03':m75,
  'lois-ga07':m76,
  'machines-gi02':m77,
  'marginales-ga01':m78,
  'markov-ga02':m79,
  'mecanismes-ga07':m80,
  'memoire-ga01':m81,
  'memoire-gi03':m82,
  'methodes-ga03':m83,
  'modalites-ga04':m84,
  'modeles-gi03':m85,
  'mondes-gi01':m86,
  'motifs-gi06':m87,
  'mots-ga03':m88,
  'noyau-ga03':m89,
  'objectifs-ga01':m90,
  'opinions-ga02':m91,
  'oral-ga03':m92,
  'ordres-gi01':m93,
  'paires-archive':m94,
  'permanence-gi01':m95,
  'perspective-gi06':m96,
  'phases-ga02':m97,
  'plan-gi06':m98,
  'plans-ga03':m99,
  'politiques-gi01':m100,
  'portee-gi07':m101,
  'preuves-gi05':m102,
  'procedures-ga08':m103,
  'processus-ga01':m104,
  'quantification-ga04':m105,
  'quotients-gi01':m106,
  'rationnels-ga02':m107,
  'recherche-ga06':m108,
  'recollement-ga03':m109,
  'regions-ga02':m110,
  'regles-gi02':m111,
  'relevements-ga01':m112,
  'reperes-ga01':m113,
  'repliques-ga03':m114,
  'reseau-temps-ga03':m115,
  'reseaux-ga03':m116,
  'residus-ga01':m117,
  'retraits-plans':m118,
  'revision-ga01':m119,
  'revision-gi05':m120,
  'risque-ga01':m121,
  'roles-ga07':m122,
  'rosser-ga03':m123,
  'routage-ga06':m124,
  'scrutins-ga01':m125,
  'segments-ga01':m126,
  'sources-gi05':m127,
  'strategies-ga01':m128,
  'structures-ga02':m129,
  'sturm-ga02':m130,
  'synthese-gi04':m131,
  'tables-ga01':m132,
  'tables-gi01':m133,
  'temps-gi02':m134,
  'termes-versions':m135,
  'trajectoires-ga02':m136,
  'trajectoires-gi01':m137,
  'types-ga03':m138,
  'unification-gi07':m139,
  'unites-ga01':m140,
  'variations-ga01':m141,
  'vision-ga05':m142,
};
