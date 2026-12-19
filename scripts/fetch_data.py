#!/usr/bin/env python3
"""Costruisce data/cards.json (nomi/effetti EN + IT) e scarica le immagini piccole in img/.

Uso:  pip install requests   poi   python scripts/fetch_data.py
Input:
  data/card_ids.txt   un ID carta (passcode) per riga, '#' per i commenti
  data/sources.json   (opzionale) fonti di drop compilate a mano:
      {"46986414": [{"kind":"pack","name":"Nome busta","rate":null,"samples":0,"status":"original"}]}
      kind: "pack" | "duelist"   status: "original" | "verified"
"""
import json, pathlib, time, requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
API = "https://db.ygoprodeck.com/api/v7/cardinfo.php"

ids = []
for line in (ROOT / "data/card_ids.txt").read_text(encoding="utf-8").splitlines():
    line = line.split("#")[0].strip()
    if line:
        ids.append(line)
sources = {}
for fn in ("sources_packs.json", "sources.json"):  # buste importate + fonti manuali
    p = ROOT / "data" / fn
    if p.exists():
        for k, v in json.loads(p.read_text(encoding="utf-8")).items():
            sources.setdefault(k, []).extend(v)
(ROOT / "img").mkdir(exist_ok=True)


def fetch(chunk, lang=None):
    params = {"id": ",".join(chunk)}
    if lang:
        params["language"] = lang
    r = requests.get(API, params=params, timeout=30)
    return {str(c["id"]): c for c in r.json().get("data", [])} if r.ok else {}


out = []
for i in range(0, len(ids), 50):
    chunk = ids[i:i + 50]
    en, it = fetch(chunk), fetch(chunk, "it")
    for cid, c in en.items():
        ci = it.get(cid, c)
        img = ROOT / f"img/{cid}.jpg"
        if not img.exists():
            r = requests.get(c["card_images"][0]["image_url_small"], timeout=30)
            if r.ok:
                img.write_bytes(r.content)
            time.sleep(0.1)
        out.append({
            "id": int(cid),
            "name": {"en": c["name"], "it": ci["name"]},
            "type": c["type"],
            "atk": c.get("atk"), "def": c.get("def"),
            "effect": {"en": c["desc"], "it": ci["desc"]},
            "sources": sources.get(cid, []),
        })
    time.sleep(0.3)

ep = ROOT / "data/extra_cards.json"  # carte solo anime/videogioco, create da fetch_packs.py
if ep.exists():
    for card in json.loads(ep.read_text(encoding="utf-8")):
        card["sources"] = sources.get(card["id"], [])
        out.append(card)

(ROOT / "data/cards.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{len(out)} carte scritte su {len(ids)} ID richiesti")
