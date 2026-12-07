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

# Vorwärmen zählt in /api/stats nicht als Frage: eigenes Feld "vorbereiten", aktiv bleibt 0
async def vorbereiten_zaehlt_nicht():
    q = Warteschlange(parallel=2, max_wartend=2)
    async with q.platz("v", vorbereiten=True):
        im_lauf = (q.fragen_aktiv, q.vorbereiten, q.aktiv, q.stand("v")["aktiv"], q.stand("v")["vorbereiten"])
        async with q.platz("f"):
            mit_frage = (q.fragen_aktiv, q.vorbereiten, q.aktiv)
    return im_lauf, mit_frage, (q.fragen_aktiv, q.vorbereiten, q.aktiv)


im_lauf, mit_frage, danach = asyncio.run(vorbereiten_zaehlt_nicht())
ok(im_lauf == (0, True, 1, 0, True), "beim Vorwärmen: aktiv 0, vorbereiten true, Platz belegt: %s" % (im_lauf,))
ok(mit_frage == (1, True, 2), "Vorwärmen und Frage: aktiv 1 (nur die Frage), 2 Plätze belegt: %s" % (mit_frage,))
ok(danach == (0, False, 0), "danach alles frei: %s" % (danach,))
m._llm = Warteschlange(parallel=2, max_wartend=2)
m._llm._aktiv = 1
m._llm._vorbereiten = 1
w = c.get("/api/stats").json()["warteschlange"]
ok(w["aktiv"] == 0 and w["vorbereiten"] is True and w["parallel"] == 2, "/api/stats: aktiv 0, vorbereiten true: %s" % w)
m._llm._aktiv = 0
m._llm._vorbereiten = 0
ok(c.get("/api/stats").json()["warteschlange"]["vorbereiten"] is False, "/api/stats: ohne Vorwärmen vorbereiten false")

# Zeit bis zum ersten Wort: Median der letzten fünf je Zustand, in /api/stats
for sek in (9, 11, 12, 30, 10, 14):
    m.erstes_wort_merken(sek, True)
for sek in (4, 6, 5):
    m.erstes_wort_merken(sek, False)
e = c.get("/api/stats").json()["erstes_wort"]
ok(e["kalt_n"] == 5 and e["kalt_s"] == 12 and e["warm_n"] == 3 and e["warm_s"] == 5, "erstes_wort: Median der letzten fünf je Zustand: %s" % e)

# Zu viele Aufrufe: 429 (nur öffentlich begrenzt)
if m._OEFFENTLICH:
    m._llm = Warteschlange(parallel=2, max_wartend=2)
    codes = [c.post(URL, headers=kopf).status_code for _ in range(6)]
    ok(429 in codes, "mehr als 4 Aufrufe je Minute: 429")
else:
    ok(True, "Begrenzung gilt nur öffentlich (hier nicht aktiv)")

print("\n%d Fehler." % len(fehler))
sys.exit(1 if fehler else 0)
