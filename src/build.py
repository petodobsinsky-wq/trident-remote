"""Builds index.html: inserts trident-data.json into src/page.html."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
page = (root / "src" / "page.html").read_text(encoding="utf-8")
data = json.loads((root / "src" / "trident-data.json").read_text(encoding="utf-8"))
art = (root / "src" / "art.js").read_text(encoding="utf-8")
assert "/*ART*/" in page, "art placeholder not found"
newlight = (root / "src" / "newlight.js").read_text(encoding="utf-8")
assert "/*NEWLIGHT*/" in page, "newlight placeholder not found"
levels = (root / "src" / "levels.js").read_text(encoding="utf-8")
assert "/*LEVELS*/" in page, "levels placeholder not found"
out = page.replace("/*LEVELS*/", levels).replace("/*ART*/", art).replace("/*NEWLIGHT*/", newlight).replace("/*DATA*/null", json.dumps(data, separators=(",", ":")))
assert out != page, "data placeholder not found"
(root / "index.html").write_text(out, encoding="utf-8")
print("index.html", len(out), "B")
