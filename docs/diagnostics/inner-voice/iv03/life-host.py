"""CPython driver for the repository's original browser bridge. Public packets only."""
from pathlib import Path
import shutil
import sys
import tempfile
import zipfile

source = Path(__file__).resolve().parents[4] / "public" / "python"
with tempfile.TemporaryDirectory() as scratch:
    for script in source.glob("*.py"):
        shutil.copy(script, scratch)
    for name in ("custom-games.zip", "official-games.zip"):
        with zipfile.ZipFile(source / name) as bundle:
            bundle.extractall(scratch)
    sys.path.insert(0, scratch)
    from game_bridge import dispatch

    for request in sys.stdin:
        print(dispatch(request), flush=True)
