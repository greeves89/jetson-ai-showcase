# python3 tests/stats_test.py: Messwerte aus einer tegrastats-Zeile, je Prozessorkern ein Wert (Live-Chip der Seitenleiste).
import ast, pathlib, re
quelle = (pathlib.Path(__file__).parent.parent / "app" / "app.py").read_text(encoding="utf-8")
knoten = next(k for k in ast.parse(quelle).body if isinstance(k, ast.FunctionDef) and k.name == "_parse_tegrastats")
raum = {"re": re}
exec(compile(ast.Module([knoten], []), "app.py", "exec"), raum)      # nur diese Funktion, ohne Modelle und Kamera zu laden
lies = raum["_parse_tegrastats"]
d = lies("12-23-2026 13:35:44 RAM 6068/7620MB (lfb 2x4MB) SWAP 490/3810MB (cached 0MB) CPU [4%@729,1%@729,1%@729,off,1%@729,14%@729] GR3D_FREQ 37% cpu@50.4C gpu@50.9C tj@52.25C VDD_IN 4501mW/4501mW")
assert d["cpu_kerne"] == [4, 1, 1, 1, 14] and d["cpu_pct"] == 4, d
assert (d["gpu_pct"], d["ram_mb"], d["ram_max_mb"], d["power_w"], d["temp_c"]) == (37, 6068, 7620, 4.5, 52.2), d
assert lies("") == {}
print("stats ok")
