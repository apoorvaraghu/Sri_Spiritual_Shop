"""Turn the price workbook into src/data/catalogue.json.

Reads the "Selling Price" and "Benefits" tabs. Wholesale prices are never read,
so they cannot end up in the site bundle.

Run after editing prices:  python scripts/import_prices.py
"""

import json
import zipfile
import xml.etree.ElementTree as ET

BOOK = "Crsytal Price Page.xlsx"
OUT = "src/data/catalogue.json"
M = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"

# Image filenames and existing product links predate the sheet's names.
SLUGS = {"Rainbow Moonstone": "Moonstone"}
COLUMNS = {"C": "tumbles", "D": "bracelets", "E": "mala", "F": "spheres", "G": "silver"}


def read_sheets(path):
    z = zipfile.ZipFile(path)
    strings = [
        "".join(t.text or "" for t in si.iter(M + "t"))
        for si in ET.fromstring(z.read("xl/sharedStrings.xml"))
    ]
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    sheets = {}
    for sheet in ET.fromstring(z.read("xl/workbook.xml")).iter(M + "sheet"):
        target = rels[sheet.get(R + "id")].lstrip("/")
        if not target.startswith("xl/"):
            target = "xl/" + target
        rows = []
        for row in ET.fromstring(z.read(target)).iter(M + "row"):
            cells = {}
            for c in row.findall(M + "c"):
                v = c.find(M + "v")
                if v is None:
                    continue
                column = c.get("r").rstrip("0123456789")
                cells[column] = strings[int(v.text)] if c.get("t") == "s" else v.text
            if cells:
                rows.append(cells)
        sheets[sheet.get("name")] = rows[1:]  # drop the header row
    return sheets


def main():
    sheets = read_sheets(BOOK)
    about = {row["B"].strip(): row for row in sheets["Benefits"] if row.get("B")}
    catalogue = []
    for row in sheets["Selling Price"]:
        name = row.get("B", "").strip()
        if not name:
            continue
        info = about[name]  # fail loudly if the two tabs disagree
        prices = {}
        for column, form in COLUMNS.items():
            value = float(row.get(column) or 0)
            if value > 0:
                prices[form] = int(value)
        catalogue.append({
            "slug": SLUGS.get(name, name),
            "name": name,
            "theme": info["C"].strip(),
            "benefits": [b.strip(" •\t") for b in info["D"].splitlines() if b.strip(" •\t")],
            "chakra": info["E"].strip(),
            "origin": info["F"].strip(),
            "prices": prices,
        })
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        json.dump(catalogue, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"{len(catalogue)} crystals -> {OUT}")


if __name__ == "__main__":
    main()
