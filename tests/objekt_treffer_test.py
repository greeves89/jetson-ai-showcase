"""Regeltest Objekterkennung: deutsche Klassennamen mit echten Umlauten, Trefferliste statt eingezeichneter Rahmen (app/app.py).
Der Browser zeichnet die Rahmen (app/static/demo-erkennung.js); der Server liefert das unbeschriftete Bild und die Liste.
Aufruf (aus dem Repo-Wurzelordner, braucht numpy und opencv): python3 tests/objekt_treffer_test.py"""
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app import app as A  # noqa: E402

fehler = 0


def ok(bedingung, text):
    global fehler
    print(("OK     " if bedingung else "FEHLER ") + text)
    fehler += 0 if bedingung else 1


ok(len(A.COCO_DE) == 80, "80 Klassennamen")
ersatz = [n for n in A.COCO_DE if any(w in n for w in ("ae", "oe", "ue")) and n not in ("Person", "Boot", "Bus")]
ok(not ersatz, "keine Ersatzschreibweise ae/oe/ue in Klassennamen: %s" % ersatz)
ok("Kühlschrank" in A.COCO_DE and "Spüle" in A.COCO_DE and "Föhn" in A.COCO_DE and "Zahnbürste" in A.COCO_DE and "Teddybär" in A.COCO_DE,
   "Kühlschrank, Spüle, Föhn, Zahnbürste, Teddybär mit Umlaut")


class FalschesNetz:
    """Liefert genau einen sicheren Treffer der Klasse 72 (Kühlschrank) bei (60, 60) mit 40 mal 40 Bildpunkten."""
    def setInput(self, blob):
        pass

    def forward(self):
        out = np.zeros((1, 8400, 85), np.float32)
        out[0, 0, 0:2] = 10
        out[0, 0, 2:4] = np.log(5)
        out[0, 0, 4] = 0.95
        out[0, 0, 5 + 72] = 0.95
        return out


alt = A._yolox
A._yolox = FalschesNetz()
try:
    bild = np.full((480, 640, 3), 90, np.uint8)
    vorher = bild.copy()
    anzahl, treffer = A._erkenne_objekte(bild, 0.5)
    ok(anzahl == 1 and len(treffer) == 1, "ein Treffer")
    t = treffer[0]
    ok(t["name"] == "Kühlschrank" and t["nr"] == 1 and 0.89 < t["p"] < 0.91, "Name, Nummer, Sicherheit: %s" % t)
    ok((t["x"], t["y"], t["b"], t["h"]) == (60, 60, 40, 40), "Rahmen in Bildpunkten des gesendeten Bildes")
    ok(np.array_equal(bild, vorher), "der Server zeichnet nichts ins Bild (der Browser zeichnet die Rahmen)")
    ok(A._erkenne_objekte(np.zeros((8, 8, 3), np.uint8), 0.5)[0] in (0, 1), "winziges Bild bricht nicht ab")
    ok(all(0 <= v for v in (t["x"], t["y"])) and t["x"] + t["b"] <= 640 and t["y"] + t["h"] <= 480, "Rahmen liegt im Bild")

    import cv2
    ok_, jpg = cv2.imencode(".jpg", bild)
    antwort = json.loads(A._verarbeite_frame(jpg.tobytes(), "objekt", 0.5))
    ok(antwort["anzahl"] == 1 and antwort["treffer"][0]["name"] == "Kühlschrank" and antwort["breite"] == 640 and antwort["hoehe"] == 480,
       "Antwort des Frame-Weges enthält Treffer, Breite und Höhe")
finally:
    A._yolox = alt

A._yolox = None
ok(A._erkenne_objekte(np.zeros((48, 64, 3), np.uint8), 0.5) == (0, []), "ohne Modell: nichts gefunden, kein Absturz")
A._yolox = alt
sys.exit(1 if fehler else 0)
