#!/usr/bin/env python3
"""Importa da Yugipedia il contenuto di tutte le buste di GX Tag Force 3 (gioco originale).

Uso:  pip install requests beautifulsoup4
      python scripts/fetch_packs.py     # crea card_ids.txt, sources_packs.json, packs.json, unresolved.txt
      python scripts/fetch_data.py      # crea cards.json e scarica le immagini

Note:
- I dati sono dell'originale: nel sito compaiono come "dall'originale, da verificare".
- Le pagine delle buste indicano le carte e la rarità, NON le percentuali di drop.
- I testi di Yugipedia sono CC BY-SA: il sito deve citare la fonte (già nel footer).
- Le carte che non si trovano per nome (es. carte originali dell'anime) finiscono in data/unresolved.txt.
"""
import json, pathlib, time, requests
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parent.parent
WIKI = "https://yugipedia.com/api.php"
YGO = "https://db.ygoprodeck.com/api/v7/cardinfo.php"
H = {"User-Agent": "tfgx-fan-db/1.0 (sito non ufficiale)"}


def wiki(**p):
    r = requests.get(WIKI, params={"format": "json", "formatversion": 2, **p}, headers=H, timeout=30)
    return r.json()


cache = {}


def card_id(name):
    if name in cache:
        return cache[name]
    found = None
    for key in ("name", "fname"):
        r = requests.get(YGO, params={key: name}, timeout=30)
        time.sleep(0.06)
        if r.ok:
            for c in r.json().get("data", []):
                if c["name"].lower() == name.lower():
                    found = str(c["id"])
                    break
        if found:
            break
    cache[name] = found
    return found


cat = wiki(action="query", list="categorymembers", cmlimit=500,
           cmtitle="Category:Yu-Gi-Oh! GX Tag Force 3 sets")["query"]["categorymembers"]
titles = [m["title"] for m in cat if not m["title"].startswith("Category:")]

sources, packs, unresolved = {}, {}, set()
for t in titles:
    html = wiki(action="parse", page=t, prop="text").get("parse", {}).get("text", "")
    soup = BeautifulSoup(html, "html.parser")
    rows = []
    for tb in soup.find_all("table"):
        hd = [th.get_text(" ", strip=True).lower() for th in tb.find_all("th")]
        if "name" in hd and "rarity" in hd:
            ni = hd.index("name")
            for tr in tb.find_all("tr")[1:]:
                td = [c.get_text(" ", strip=True) for c in tr.find_all("td")]
                if len(td) > ni:
                    rows.append((td[ni], td[-1]))
            break
    if not rows:
        continue
    label = t.replace(" (Tag Force 3)", "")
    how = " ".join(p.get_text(" ", strip=True) for p in soup.find_all("p")[:3])
    packs[label] = {"how": how, "cards": len(rows)}
    for name, rarity in rows:
        cid = card_id(name)
        if cid:
            sources.setdefault(cid, []).append({"kind": "pack", "name": label, "rate": None,
                                                "samples": 0, "status": "original", "rarity": rarity})
        else:
            unresolved.add(name)
    print(label, len(rows))

d = ROOT / "data"
(d / "sources_packs.json").write_text(json.dumps(sources, ensure_ascii=False, indent=1), encoding="utf-8")
(d / "packs.json").write_text(json.dumps(packs, ensure_ascii=False, indent=1), encoding="utf-8")
(d / "card_ids.txt").write_text("\n".join(sorted(sources, key=int)) + "\n", encoding="utf-8")
(d / "unresolved.txt").write_text("\n".join(sorted(unresolved)) + "\n", encoding="utf-8")
print(f"{len(sources)} carte con busta, {len(unresolved)} nomi non risolti (vedi data/unresolved.txt)")