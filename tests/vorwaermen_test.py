#!/usr/bin/env python3
"""Test von POST /api/chat/vorwaermen (app/app.py) ohne Jetson und ohne Ollama: lädt nur, wenn das Modell fehlt und der Rechner frei ist.
Aufruf (im Repo-Wurzelverzeichnis):  python3 tests/vorwaermen_test.py"""
import asyncio
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from fastapi.testclient import TestClient  # noqa: E402
import app.app as m  # noqa: E402
from app.sicherheit import Warteschlange  # noqa: E402

fehler = []


def ok(bedingung, text):
    print(("ok     " if bedingung else "FEHLER ") + text)
    if not bedingung:
        fehler.append(text)


geladen = {"ja": False}
aufrufe = []


async def falsch_geladen(modell, optionen=None, client=None):
    aufrufe.append(modell)
    geladen["ja"] = True
    return True


m.chat_geladen = lambda: geladen["ja"]
m.speicher.modell_bereit = falsch_geladen
c = TestClient(m.app)
kopf = {"origin": "http://testserver"}
URL = "/api/chat/vorwaermen"

ok(c.post(URL).status_code == 403, "ohne Origin 403")

# Modell fehlt, Rechner frei: lädt im Hintergrund
m._llm = Warteschlange(parallel=2, max_wartend=2)
m._vorwaermen_aufgabe = None
r = c.post(URL, headers=kopf)
ok(r.status_code == 200 and r.json()["zustand"] == "laedt", "kalt und frei: zustand laedt")
ok(aufrufe == [m.CHAT_MODELL], "genau ein Ladeaufruf für das Chat-Modell: %s" % aufrufe)

# Modell ist schon da: nichts laden
geladen["ja"] = True
aufrufe.clear()
m._vorwaermen_aufgabe = None
r = c.post(URL, headers=kopf)
ok(r.json()["zustand"] == "warm" and not aufrufe, "warm: kein Laden")

# Modell fehlt, aber der Rechner rechnet: nicht anfassen
geladen["ja"] = False
m._llm = Warteschlange(parallel=2, max_wartend=2)
m._llm._aktiv = 1
m._vorwaermen_aufgabe = None
r = c.post(URL, headers=kopf)
ok(r.json()["zustand"] == "ausgelastet" and not aufrufe, "ausgelastet: kein Laden")
m._llm._aktiv = 0
m._llm._warteliste.append(("x", asyncio.new_event_loop().create_future()))
r = c.post(URL, headers=kopf)
ok(r.json()["zustand"] == "ausgelastet" and not aufrufe, "wartende Anfrage: kein Laden")
m._llm._warteliste.clear()

# Zu viele Aufrufe: 429 (nur öffentlich begrenzt)
if m._OEFFENTLICH:
    m._llm = Warteschlange(parallel=2, max_wartend=2)
    codes = [c.post(URL, headers=kopf).status_code for _ in range(6)]
    ok(429 in codes, "mehr als 4 Aufrufe je Minute: 429")
else:
    ok(True, "Begrenzung gilt nur öffentlich (hier nicht aktiv)")

print("\n%d Fehler." % len(fehler))
sys.exit(1 if fehler else 0)
