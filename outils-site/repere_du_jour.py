#!/usr/bin/env python3
"""Repère de prix du jour, sur la page d'accueil.
Usage : python3 repere_du_jour.py index.html reperes.json [AAAA-MM-JJ]
Écrit le repère du jour entre <!--REPERE--> et <!--/REPERE-->. Le même jour donne toujours le même
repère ; toute la liste défile avant qu'un repère ne revienne. Rien ne s'affiche avant le 4 janvier 2027."""
import datetime, json, sys
from zoneinfo import ZoneInfo

DEBUT = datetime.date(2027, 1, 4)
JOURS = "lundi mardi mercredi jeudi vendredi samedi dimanche".split()
MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()

page, liste = sys.argv[1:3]
jour = datetime.date.fromisoformat(sys.argv[3]) if len(sys.argv) > 3 else datetime.datetime.now(ZoneInfo("Europe/Paris")).date()
if jour < DEBUT:
    sys.exit(print("Le repère du jour commence le 4 janvier 2027"))

reperes = json.load(open(liste, encoding="utf-8"))["reperes"]
r = reperes[(jour - DEBUT).days % len(reperes)]
date = f"{JOURS[jour.weekday()]} {'1er' if jour.day == 1 else jour.day} {MOIS[jour.month - 1]}"
bloc = (f'<div class="wrap repere"><p class="rj">Le repère du {date}</p><p class="rt">{r["texte"]}</p>'
        f'<p class="rs">{r["source"]} <a href="estimation-immobiliere/{r["page"]}/">{r["lien"]}</a></p></div>')

html = open(page, encoding="utf-8").read()
avant, reste = html.split("<!--REPERE-->")
_, apres = reste.split("<!--/REPERE-->")
open(page, "w", encoding="utf-8").write(f"{avant}<!--REPERE-->{bloc}<!--/REPERE-->{apres}")
print(date, ":", r["texte"])
