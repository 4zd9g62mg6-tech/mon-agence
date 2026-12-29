#!/usr/bin/env python3
"""Met à jour la rubrique « Biens en vente » du site à partir de la page
safti.fr de Patrice Gras. Lancé chaque jour par GitHub Actions.

Usage : python3 maj_biens.py DOSSIER_DU_SITE [page.html ...]
 - lit https://www.safti.fr/votre-conseiller-safti/patrice-gras
 - écrit DOSSIER/biens.json et DOSSIER/img/biens/<ref>.jpg
 - remplace le bloc <!--BIENS-->...<!--/BIENS--> des pages données
Sans changement, rien n'est réécrit. En cas d'échec de lecture, le site
garde la liste précédente et le script s'arrête en erreur (visible dans GitHub).
"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

PAGE = "https://www.safti.fr/votre-conseiller-safti/patrice-gras"
UA = {"User-Agent": "Mozilla/5.0 (site de Patrice Gras, mise a jour de ses annonces)"}
VILLES = {"SAINT-M'HERVE": "Saint-M'Hervé", "FOUGERES": "Fougères", "VITRE": "Vitré",
          "LECOUSSE": "Lécousse", "JAVENE": "Javené", "ROMAGNE": "Romagné", "BEAUCE": "Beaucé",
          "LAIGNELET": "Laignelet", "ERBREE": "Erbrée", "BALAZE": "Balazé",
          "CHATILLON-EN-VENDELAIS": "Châtillon-en-Vendelais", "LANDEAN": "Landéan",
          "PARIGNE": "Parigné", "FLEURIGNE": "Fleurigné", "BILLE": "Billé",
          "COMBOURTILLE": "Combourtillé", "POCE-LES-BOIS": "Pocé-les-Bois"}
TYPES = {"maison": "Maison", "appartement": "Appartement", "terrain": "Terrain",
         "immeuble": "Immeuble", "local": "Local", "parking": "Parking"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
        return r.read()


def extraire(page_html):
    """Renvoie la liste des annonces trouvées dans les données Next.js de la page."""
    flux = ""
    for m in re.finditer(r'self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)', page_html):
        flux += json.loads(m.group(1))
    i = flux.find('"annonces":[')
    if i < 0:
        if "MandataireAnnonces" in flux or "Mes biens" in page_html:
            return []
        raise RuntimeError("liste d'annonces introuvable sur la page safti.fr")
    j = i + len('"annonces":')
    prof, k, dans_chaine, echap = 0, j, False, False
    while k < len(flux):
        c = flux[k]
        if dans_chaine:
            if echap: echap = False
            elif c == "\\": echap = True
            elif c == '"': dans_chaine = False
        elif c == '"': dans_chaine = True
        elif c == "[": prof += 1
        elif c == "]":
            prof -= 1
            if prof == 0: break
        k += 1
    return json.loads(flux[j:k + 1])


def ville(a):
    v = a.get("city") or ""
    return VILLES.get(v, v.title().replace("'H", "'h"))


def fiche(a):
    ref = a["propertyReference"]
    t = a.get("propertyType", "bien")
    photos = a.get("photos") or []
    return {
        "ref": ref,
        "type": TYPES.get(t, t.capitalize()),
        "ville": ville(a),
        "prix": a.get("price"),
        "surface": a.get("propertySurface"),
        "terrain": a.get("areaSurface"),
        "pieces": a.get("roomNumber"),
        "chambres": a.get("bedroomNumber"),
        "accroche": (a.get("catchphrase") or "").strip("«» \u00a0"),
        "statut": "Vendu" if a.get("sold") else ("Sous compromis" if a.get("underCompromise") else ""),
        "photo_src": photos[0]["urlPhotoLarge"] if photos else "",
        "url": "https://www.safti.fr/annonces/achat/%s/%s/%s" % (t, a.get("cityPath", ""), ref),
    }


def nb(n):
    return "{:,}".format(int(n)).replace(",", "\u202f")


def bloc_html(biens, site="."):
    if not biens:
        return ('<p class="vide">Aucun bien en vente en ce moment. Les prochains seront visibles ici dès leur mise en ligne.'
                ' <a class="more" href="#estimer">Être prévenu</a></p>')
    out = ['<div class="biens">']
    for b in biens:
        details = []
        if b["surface"]: details.append("%s m²" % nb(b["surface"]))
        if b["pieces"]: details.append("%s pièces" % b["pieces"])
        if b["chambres"]: details.append("%s chambres" % b["chambres"])
        if b["terrain"]: details.append("terrain de %s m²" % nb(b["terrain"]))
        titre = "%s · %s" % (b["type"], b["ville"])
        e = html.escape
        statut = '<span class="statut">%s</span>' % e(b["statut"]) if b["statut"] else ""
        img = ('<img src="img/biens/%s.jpg" alt="%s à vendre à %s, %s" loading="lazy" width="800" height="600">'
               % (b["ref"], e(b["type"]), e(b["ville"]), e(", ".join(details))))
        sujet = urllib.parse.quote("Visite : %s, %s € (réf. %s)" % (titre, nb(b["prix"]) if b["prix"] else "", b["ref"]))
        # vidéo déposée à la main dans media/biens/<ref>.mp4 : lien ajouté tant que le bien est en vente
        video = ""
        if os.path.exists(os.path.join(site, "media", "biens", "%s.mp4" % b["ref"])):
            video = ('<a class="vid" href="media/biens/%s.mp4" data-titre="%s">Voir la vidéo</a>'
                     % (b["ref"], e(titre)))
        out.append(
            '<article class="bien">'
            '<a class="ph" href="%s" target="_blank" rel="noopener">%s%s</a>'
            '<div class="meta"><h3>%s</h3><span class="prix">%s €</span></div>'
            '<p class="det">%s</p>%s'
            '<p class="act">%s<a href="%s" target="_blank" rel="noopener">Voir l\'annonce</a>'
            '<a href="mailto:patrice.gras@safti.fr?subject=%s">Demander une visite</a></p></article>'
            % (e(b["url"]), img, statut, e(titre), nb(b["prix"]) if b["prix"] else "",
               e(" · ".join(details)),
               '<p class="acc">%s</p>' % e(b["accroche"]) if b["accroche"] else "",
               video, e(b["url"]), sujet))
    out.append("</div>")
    return "".join(out)


def main():
    site = sys.argv[1]
    pages = sys.argv[2:]
    biens = [fiche(a) for a in extraire(get(PAGE + "?t=%d" % time.time()).decode("utf-8")) if a.get("adType", "vente") == "vente"]
    os.makedirs(os.path.join(site, "img", "biens"), exist_ok=True)
    for b in biens:
        chemin = os.path.join(site, "img", "biens", "%s.jpg" % b["ref"])
        if b["photo_src"] and not os.path.exists(chemin):
            with open(chemin, "wb") as f:
                f.write(get(b["photo_src"]))
    # photos des biens retirés
    gardes = {"%s.jpg" % b["ref"] for b in biens}
    for nom in os.listdir(os.path.join(site, "img", "biens")):
        if nom.endswith(".jpg") and nom not in gardes:
            os.remove(os.path.join(site, "img", "biens", nom))
    with open(os.path.join(site, "biens.json"), "w", encoding="utf-8") as f:
        json.dump(biens, f, ensure_ascii=False, indent=1)
    bloc = "<!--BIENS-->" + bloc_html(biens, site) + "<!--/BIENS-->"
    for p in pages:
        s = open(p, encoding="utf-8").read()
        n = re.sub(r"<!--BIENS-->.*?<!--/BIENS-->", lambda m: bloc, s, flags=re.S)
        if n != s:
            open(p, "w", encoding="utf-8").write(n)
    print("%d bien(s) en vente" % len(biens))


if __name__ == "__main__":
    main()
