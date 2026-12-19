#!/usr/bin/env python3
"""Importa da Yugipedia il contenuto di tutte le buste di GX Tag Force 3 (gioco originale).

Uso:  pip install requests beautifulsoup4
      python scripts/fetch_packs.py     # crea card_ids.txt, sources_packs.json, packs.json, unresolved.txt
      python scripts/fetch_data.py      # crea cards.json e scarica le immagini

Note:
- I dati sono dell'originale: nel sito compaiono come "dall'originale, da verificare".
- Le pagine delle buste indicano le carte e la rarità, NON le percentuali di drop.
- I testi di Yugipedia sono CC BY-SA: il sito deve citare la fonte (già nel footer).
- I nomi vengono confrontati ignorando accenti, trattini, cancelletti e punteggiatura; se non basta si prova col passcode letto da Yugipedia.
- Le carte ancora non trovate finiscono in data/unresolved.txt: si possono correggere a mano in data/aliases.json.
"""
import hashlib, json, pathlib, re, time, unicodedata, requests
from urllib.parse import quote
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parent.parent
WIKI = "https://yugipedia.com/api.php"
YGO = "https://db.ygoprodeck.com/api/v7/cardinfo.php"
H = {"User-Agent": "tfgx-fan-db/1.0 (sito non ufficiale)"}


def wiki(**p):
    """Chiamata a Yugipedia con copia su disco, pause e nuovi tentativi se il sito non risponde."""
    params = {"format": "json", "formatversion": 2, **p}
    key = hashlib.sha1(json.dumps(params, sort_keys=True).encode()).hexdigest()
    f = ROOT / "scripts/.cache/wiki" / (key + ".json")
    if f.exists():
        return json.loads(f.read_text(encoding="utf-8"))
    r = None
    for attempt in range(6):
        r = requests.get(WIKI, params=params, headers=H, timeout=30)
        try:
            data = r.json()
        except ValueError:
            try:
                wait = int(r.headers.get("Retry-After", ""))
            except ValueError:
                wait = 10 * (attempt + 1)
            print(f"  Yugipedia ha risposto {r.status_code} senza dati: riprovo tra {wait}s...")
            time.sleep(wait)
            continue
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        time.sleep(1)
        return data
    raise RuntimeError(f"Yugipedia non risponde (ultimo codice {r.status_code}): riprova tra qualche minuto")


CACHE = ROOT / "scripts/.cache"
CACHE.mkdir(parents=True, exist_ok=True)


def norm(text):
    """Nome 'normalizzato': senza accenti, trattini, cancelletti, punteggiatura e maiuscole."""
    text = unicodedata.normalize("NFKD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return re.sub(r"[^0-9a-z\u0370-\u03ff]", "", text.lower())


def load_all_cards():
    """Scarica UNA volta sola tutte le carte da YGOPRODeck (poi usa la copia in scripts/.cache)."""
    f = CACHE / "allcards.json"
    if f.exists():
        return json.loads(f.read_text(encoding="utf-8"))
    print("Scarico l'elenco completo delle carte (puo' richiedere un minuto)...")
    r = requests.get(YGO, timeout=300)
    r.raise_for_status()
    data = r.json()["data"]
    f.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    return data


index = {}
for c in load_all_cards():
    index.setdefault(norm(c["name"]), str(c["id"]))
valid_ids = set(index.values())

alias_file = ROOT / "data/aliases.json"  # correzioni manuali: {"Nome come scritto su Yugipedia": "ID carta"}
aliases = json.loads(alias_file.read_text(encoding="utf-8")) if alias_file.exists() else {}
cache = {}
wiki_ok = [True]


def yugipedia_id(name):
    """Ultima spiaggia: legge il passcode dalla pagina della carta su Yugipedia (segue i redirect).
    Prova anche "Nome (card)", il titolo usato quando il nome e' ambiguo (es. "Crystal Counter")."""
    for title in (name, f"{name} (card)"):
        r = wiki(action="query", titles=title, redirects=1, prop="revisions", rvprop="content", rvslots="main")
        for p in r.get("query", {}).get("pages", []):
            rev = (p.get("revisions") or [{}])[0]
            txt = rev.get("slots", {}).get("main", {}).get("content", "")
            m = re.search(r"\|\s*(?:password|passcode)\s*=\s*(\d{6,9})", txt)
            if m:
                return str(int(m.group(1)))
    return None


def card_id(name):
    if name in cache:
        return cache[name]
    alias = aliases.get(name)  # puo' essere un ID oppure il nome corretto della carta
    cid = (alias if alias and alias.isdigit() else index.get(norm(alias)) if alias else None) or index.get(norm(name))
    if not cid:
        y = None
        if wiki_ok[0]:
            try:
                y = yugipedia_id(name)
            except RuntimeError as err:
                print(err, "- salto il controllo del passcode da Yugipedia")
                wiki_ok[0] = False
        if y in valid_ids:
            cid = y
    cache[name] = cid
    return cid


cat = wiki(action="query", list="categorymembers", cmlimit=500,
           cmtitle="Category:Yu-Gi-Oh! GX Tag Force 3 sets")["query"]["categorymembers"]
titles = [m["title"] for m in cat if not m["title"].startswith("Category:")]

def clean(el):
    """Testo di un elemento HTML senza spazi di troppo prima della punteggiatura e senza asterisco finale."""
    for t in el.find_all(["br", "p", "div", "li"]):
        t.insert_before(" ")
        t.insert_after(" ")
    txt = re.sub(r"\s+", " ", el.get_text()).strip()
    txt = re.sub(r"\s+([,.;:!?)])", r"\1", txt)
    txt = re.sub(r"\(\s+", "(", txt)
    return re.sub(r"\s*\*+$", "", txt)


def extra_card(name):
    """Carta che esiste solo nell'anime o nei videogiochi (non nel gioco di carte vero):
    i dati vengono dalla pagina '(Tag Force 3)' di Yugipedia. Ritorna (carta, pagina_trovata)."""
    info, lore, tb = {}, "", None
    for title in (f"{name} (Tag Force 3)", f"{name} (card) (Tag Force 3)"):
        try:
            html = wiki(action="parse", page=title, prop="text").get("parse", {}).get("text", "")
        except RuntimeError:
            html = ""
        soup = BeautifulSoup(html, "html.parser")
        tb = next((t for t in soup.find_all("table") if "internal number" in t.get_text(" ").lower()), None)
        if tb:
            break
    for tr in (tb.find_all("tr") if tb else []):
        th, td = tr.find("th"), tr.find("td")
        if th and td:
            info.setdefault(th.get_text(" ", strip=True).lower(), td.get_text(" ", strip=True))
        elif td and not lore and len(td.get_text(strip=True)) > 20 and not td.find("table"):
            lore = clean(td)
    parts = [p.strip() for p in info.get("type", "").split("/")]
    if info.get("card type") in ("Spell", "Trap"):
        ctype = info["card type"] + " Card"
    elif "attribute" in info:
        special = next((k for k in ("Fusion", "Synchro", "Ritual", "Xyz", "Link", "Pendulum") if k in parts), None)
        ctype = f"{special} Monster" if special else ("Effect Monster" if "Effect" in parts else "Normal Monster")
    else:
        ctype = "Unknown"
    atk = df = None
    m = re.match(r"(\d+|\?)\s*/\s*(\d+|\?)", info.get("atk / def", ""))
    if m:
        atk = int(m.group(1)) if m.group(1).isdigit() else None
        df = int(m.group(2)) if m.group(2).isdigit() else None
    num = re.sub(r"\D", "", info.get("internal number", ""))
    card = {"id": "tf3-" + (num or norm(name)), "name": {"en": name, "it": name}, "type": ctype,
            "atk": atk, "def": df, "effect": {"en": lore} if lore else {},
            "ref": "https://yugipedia.com/wiki/" + quote(title.replace(" ", "_"), safe="()!,'"), "extra": True}
    return card, bool(info)


sources, packs, unresolved, failed = {}, {}, set(), []
pending = {}  # fonti delle carte non trovate nel database: nome -> [fonti]
for t in titles:
    try:
        html = wiki(action="parse", page=t, prop="text").get("parse", {}).get("text", "")
    except RuntimeError as err:
        print(t, "-> NON SCARICATA:", err)
        failed.append(t)
        continue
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
        entry = {"kind": "pack", "name": label, "rate": None,
                 "samples": 0, "status": "original", "rarity": rarity}
        if cid:
            sources.setdefault(cid, []).append(entry)
        else:
            unresolved.add(name)
            pending.setdefault(name, []).append(entry)
    print(label, len(rows))

extras, no_page, seen = [], [], set()
for name in sorted(unresolved):
    card, ok = extra_card(name)
    if not ok:
        no_page.append(name)
    for e_ in pending.get(name, []):
        sources.setdefault(card["id"], []).append(e_)
    if card["id"] not in seen:
        seen.add(card["id"])
        extras.append(card)
    print("carta extra:", name, "->", card["id"], card["type"], "" if ok else "(pagina non trovata)")

d = ROOT / "data"
(d / "extra_cards.json").write_text(json.dumps(extras, ensure_ascii=False, indent=1), encoding="utf-8")
(d / "sources_packs.json").write_text(json.dumps(sources, ensure_ascii=False, indent=1), encoding="utf-8")
(d / "packs.json").write_text(json.dumps(packs, ensure_ascii=False, indent=1), encoding="utf-8")
(d / "card_ids.txt").write_text("\n".join(sorted((k for k in sources if k.isdigit()), key=int)) + "\n", encoding="utf-8")
(d / "unresolved.txt").write_text("\n".join(sorted(no_page)) + "\n", encoding="utf-8")
print(f"{len(sources)} carte con busta; {len(extras)} carte extra (solo anime/videogioco, in data/extra_cards.json); {len(no_page)} senza pagina su Yugipedia (vedi data/unresolved.txt)")
if failed:
    print("ATTENZIONE: pagine non scaricate (rilancia lo script tra qualche minuto, quelle gia' scaricate non vengono richieste di nuovo):")
    for t in failed:
        print("  -", t)
