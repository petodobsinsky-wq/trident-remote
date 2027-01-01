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
import base64
uri = lambda f: "data:image/svg+xml;base64," + base64.b64encode((root / "src" / "logos" / f).read_bytes()).decode()
nam = (root / "src" / "nam.js").read_text(encoding="utf-8").replace("/*T3KLOGO*/", uri("tone3000.svg")).replace("/*T3KMARK*/", uri("t3k.svg"))
assert "/*NAM*/" in page, "nam placeholder not found"
tempo = (root / "src" / "tempo.js").read_text(encoding="utf-8") + (root / "src" / "open.js").read_text(encoding="utf-8") + (root / "src" / "namblk.js").read_text(encoding="utf-8") + (root / "src" / "alt.js").read_text(encoding="utf-8") + (root / "src" / "loop45.js").read_text(encoding="utf-8") + (root / "src" / "chords.js").read_text(encoding="utf-8") + (root / "src" / "pitch50.js").read_text(encoding="utf-8") + (root / "src" / "trim.js").read_text(encoding="utf-8") + (root / "src" / "comp47.js").read_text(encoding="utf-8") + (root / "src" / "quick.js").read_text(encoding="utf-8") + (root / "src" / "tools.js").read_text(encoding="utf-8") + (root / "src" / "drag.js").read_text(encoding="utf-8") + (root / "src" / "pics.js").read_text(encoding="utf-8")
assert "/*TEMPO*/" in page, "tempo placeholder not found"
out = page.replace("/*TEMPO*/", tempo).replace("/*LEVELS*/", levels).replace("/*NAM*/", nam).replace("/*ART*/", art).replace("/*NEWLIGHT*/", newlight).replace("/*DATA*/null", json.dumps(data, separators=(",", ":")))
assert out != page, "data placeholder not found"
(root / "index.html").write_text(out, encoding="utf-8")
print("index.html", len(out), "B")
