"""Contrôles locaux du périmètre. Aucune partie n'est exécutée."""

import tempfile
import unittest
from collections import Counter
from pathlib import Path

import catalogue as c


class CatalogueTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tables = c.build()
        cls.corpus = cls.tables["corpus-109.csv"]
        cls.pilot = cls.tables["pilote.csv"]

    def test_committed_indexes(self):
        c.check_or_write(self.tables)

    def test_roster(self):
        games = {r["jeu"] for r in self.corpus}
        self.assertEqual(len(games), 109)
        self.assertNotIn("PRSM", games)
        self.assertEqual(sum(r["sans_critere_F"] for r in self.corpus), 636)
        coverage = Counter((bool(r["demarches_G01"]), bool(r["tests_R11"])) for r in self.corpus)
        self.assertEqual(coverage, {(True, True): 12, (True, False): 58,
                                    (False, True): 4, (False, False): 35})

    def test_sessions(self):
        self.assertEqual(Counter(r["session"] for r in self.pilot),
                         {"F": 19, "V8": 2, "Solve All site 385": 2})
        self.assertEqual([r["avant_action"] for r in self.pilot if r["jeu"] == "PRSM"], [59, 124])
        self.assertEqual(len({r["jeu"] for r in self.pilot if r["jeu"] != "PRSM"}), 18)
        keys = {key for r in self.corpus for key in r["situations_pilote"].split()}
        self.assertEqual(keys, {r["id"] for r in self.pilot if r["jeu"] != "PRSM"})

    def test_modified_source(self):
        with tempfile.TemporaryDirectory() as d:
            file = Path(d) / "indices.csv"
            file.write_text("faux", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Source G01"):
                c.read_source(file, "0" * 40)

    def test_corrupt_index(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            c.check_or_write(self.tables, True, root)
            (root / "pilote.csv").write_text("incomplet", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "pilote.csv"):
                c.check_or_write(self.tables, root=root)

    def test_family_without_rival(self):
        fam = c.rows((c.ROOT / "familles.csv").read_bytes())
        fam[0]["rivale"] = ""
        rules = {row["regle"] for row in c.rows((c.G01 / "regles.csv").read_bytes())}
        with self.assertRaisesRegex(ValueError, "Famille incomplète"):
            c.check_families(fam, rules)


if __name__ == "__main__":
    unittest.main()
