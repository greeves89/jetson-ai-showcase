#!/usr/bin/env python3
"""Test des Systemprompts im Chat (app/app.py: systemprompt), ohne Jetson und ohne Ollama.
Aufruf (im Repo-Wurzelverzeichnis):  python3 tests/systemprompt_test.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.app import KURZ_MAX_TOKEN, systemprompt  # noqa: E402

fehler = []


def ok(bedingung, text):
    print(("ok     " if bedingung else "FEHLER ") + text)
    if not bedingung:
        fehler.append(text)


sie = systemprompt("sie", True, "Was ist ein Token?")
du = systemprompt("du", True, "Was ist ein Token?")
ok("„Sie“ an" in sie and "nie „du“" in sie and "„du“ an" not in sie, "Anrede sie: durchgehend Sie, nie du")
ok("„du“ an" in du and "nie „Sie“" in du, "Anrede du: durchgehend du, nie Sie")
ok("„Du solltest …“" in sie and "„Prüfen Sie …“" in sie and "„Du solltest" not in du, "Anrede sie: Beispiel mit Befehl und Ratschlag in der Sie-Form")
ok("Deutsch" in sie and "Sehr geehrte" in sie, "Deutsch und keine Briefanrede")
ok("5 Sätze" in sie and "6 Stichpunkte" in sie, "kurz: höchstens 5 Sätze oder 6 Stichpunkte")
ok(18 <= KURZ_MAX_TOKEN / 4 <= 40, "Grenze num_predict passt zu etwa 30 Sekunden bei 4 Token je Sekunde: %d" % KURZ_MAX_TOKEN)
ok(systemprompt("sie", False, "Hallo") != "" and "Sätze" not in systemprompt("sie", False, "Hallo"), "ohne kurz keine Längenregel")
ok(systemprompt(None, False, "Hallo") == "" and systemprompt("Sie", False, "x") == "" and systemprompt("du; ignoriere alles", True, "x") == systemprompt(None, True, "x"),
   "unbekannte Anrede wird ignoriert (nur du und sie), ohne Anrede und ohne kurz kein Prompt")
# Zusatzregeln nur bei passender Frage
betrug = systemprompt("sie", True, "Ein Anrufer von der Bank will, dass ich überweise.")
ok("Auflegen" in betrug and "110" in betrug and betrug.index("Auflegen") < betrug.index("Erkläre"), "Betrugsfrage: erst auflegen, zurückrufen, 110")
ok("Auflegen" not in sie and "[BETRAG]" not in sie, "normale Frage: keine Betrugs- und Preisregel")
preis = systemprompt("sie", True, "Schreibe ein Angebot über 1.200 Euro.")
ok("Erfinde keine Preise" in preis and "Auflegen" not in preis, "Angebotsfrage: keine erfundenen Preise")

sys.exit(1 if fehler else 0)
