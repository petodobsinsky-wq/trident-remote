"""Builds index.html: inserts trident-data.json into src/page.html."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
page = (root / "src" / "page.html").read_text(encoding="utf-8")
data = json.loads((root / "src" / "trident-data.json").read_text(encoding="utf-8"))
out = page.replace("/*DATA*/null", json.dumps(data, separators=(",", ":")))
assert out != page, "data placeholder not found"
(root / "index.html").write_text(out, encoding="utf-8")
print("index.html", len(out), "B")
