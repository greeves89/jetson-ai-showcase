"""Regeltest: Die Beschriftung eines Erkennungsrahmens liegt immer ganz im Bild (app/kamera_modi.py, beschriften).
Aufruf (aus dem Repo-Wurzelordner, braucht numpy und opencv): python3 tests/beschriften_test.py"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app import kamera_modi  # noqa: E402

B, H = 320, 240
fehler = 0


def pruefe(name, x, y, text="Gesicht 12 99%"):
    global fehler
    bild = np.zeros((H, B, 3), np.uint8)
    kamera_modi.beschriften(bild, text, x, y, (255, 255, 255))
    ys, xs = np.nonzero(bild.sum(axis=2))
    # Schrift muss vorhanden sein und darf den Rand nicht beruehren (sonst wird sie abgeschnitten)
    ok = len(xs) > 0 and xs.min() >= 1 and xs.max() <= B - 2 and ys.min() >= 1 and ys.max() <= H - 2
    print(("OK     " if ok else "FEHLER ") + name)
    fehler += 0 if ok else 1


pruefe("Rahmen in der Mitte", 100, 100)
pruefe("Rahmen am rechten Rand", B - 10, 100)
pruefe("Rahmen am linken Rand", 0, 100)
pruefe("Rahmen am oberen Rand", 100, 0)
pruefe("Rahmen in der oberen rechten Ecke", B - 5, 3)
pruefe("Rahmen am unteren Rand", 100, H - 1)
pruefe("negative Koordinaten", -20, -20)
sys.exit(1 if fehler else 0)
