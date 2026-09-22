#!/usr/bin/env python3
"""
Extract CAP fee tables from the original Excel workbook.

The workbook keeps the canonical canton table wiring in the Eingabemaske sheet:
each canton block references the source tariff sheets with VLOOKUP formulas.
This script follows those formulas and exports the G/H/I columns used by the
Excel model for 0%, 50% and 100% tariff exhaustion.
"""

from __future__ import annotations

import json
import re
from copy import deepcopy
from pathlib import Path

import openpyxl
from openpyxl.utils.cell import column_index_from_string


ROOT = Path(__file__).resolve().parents[1]
WORKBOOK = ROOT / "tool_cap" / "Schadentool_v032016_2.xlsm"
OUTPUT = ROOT / "scripts" / "cap-data.js"

MWST_CURRENT = 0.081
MWST_LEGACY_EXCEL = 0.077

CANTON_BLOCKS = {
    "BE": {"row": 75, "name": {"de": "Bern", "fr": "Berne"}, "basis": "CAP Excel 2016 / VBR"},
    "ZH": {"row": 101, "name": {"de": "Zürich", "fr": "Zurich"}, "basis": "CAP Excel 2016 / GebV OG"},
    "AG": {"row": 127, "name": {"de": "Aargau", "fr": "Argovie"}, "basis": "CAP Excel 2016"},
    "BS": {"row": 153, "name": {"de": "Basel-Stadt", "fr": "Bâle-Ville"}, "basis": "CAP Excel 2016"},
    "LU": {"row": 179, "name": {"de": "Luzern", "fr": "Lucerne"}, "basis": "CAP Excel 2016"},
    "GE": {"row": 205, "name": {"de": "Genf", "fr": "Genève"}, "basis": "CAP Excel 2016"},
    "SG": {"row": 231, "name": {"de": "St. Gallen", "fr": "Saint-Gall"}, "basis": "CAP Excel 2016"},
    "VS": {"row": 257, "name": {"de": "Wallis", "fr": "Valais"}, "basis": "CAP Excel 2016"},
    "TI": {"row": 283, "name": {"de": "Tessin", "fr": "Tessin"}, "basis": "CAP Excel 2016"},
    "VD": {"row": 309, "name": {"de": "Waadt", "fr": "Vaud"}, "basis": "CAP Excel 2016"},
}

# Cantons not contained in the 2016 CAP workbook. Their first- and second-
# instance values are transparent orientation models based on the Zurich CAP
# tables and the cantonal factors documented by gerichtskostenrechner.ch.
# They must not be presented as exact tariff decisions by a court.
SUPPLEMENTAL_CANTONS = {
    "AI": {"name": {"de": "Appenzell Innerrhoden", "fr": "Appenzell Rhodes-Intérieures"}, "factor": 0.90},
    "AR": {"name": {"de": "Appenzell Ausserrhoden", "fr": "Appenzell Rhodes-Extérieures"}, "factor": 0.85},
    "BL": {"name": {"de": "Basel-Landschaft", "fr": "Bâle-Campagne"}, "factor": 0.95},
    "FR": {"name": {"de": "Freiburg", "fr": "Fribourg"}, "factor": 1.20},
    "GL": {"name": {"de": "Glarus", "fr": "Glaris"}, "factor": 0.85},
    "GR": {"name": {"de": "Graubünden", "fr": "Grisons"}, "factor": 2.50},
    "JU": {"name": {"de": "Jura", "fr": "Jura"}, "factor": 1.20},
    "NE": {"name": {"de": "Neuenburg", "fr": "Neuchâtel"}, "factor": 1.00},
    "NW": {"name": {"de": "Nidwalden", "fr": "Nidwald"}, "factor": 0.80},
    "OW": {"name": {"de": "Obwalden", "fr": "Obwald"}, "factor": 0.80},
    "SH": {"name": {"de": "Schaffhausen", "fr": "Schaffhouse"}, "factor": 0.90},
    "SO": {"name": {"de": "Solothurn", "fr": "Soleure"}, "factor": 0.90},
    "SZ": {"name": {"de": "Schwyz", "fr": "Schwytz"}, "factor": 0.90},
    "TG": {"name": {"de": "Thurgau", "fr": "Thurgovie"}, "factor": 0.50},
    "UR": {"name": {"de": "Uri", "fr": "Uri"}, "factor": 1.50},
    "ZG": {"name": {"de": "Zug", "fr": "Zoug"}, "factor": 1.25},
}

CANTON_SOURCES = {
    "AG": ("Gebührendekret 662.110", "https://gesetzessammlungen.ag.ch/app/de/texts_of_law/662.110"),
    "AI": ("Verordnung über die Gebühren der Gerichte 173.810", "https://ai.clex.ch/app/de/texts_of_law/173.810"),
    "AR": ("Verordnung über die Rechtskosten und Entschädigungen in der Zivil- und Strafrechtspflege 233.3", "https://ar.clex.ch/app/de/texts_of_law/233.3"),
    "BE": ("Dekret betreffend die Verfahrenskosten und die Verwaltungsgebühren der Gerichtsbehörden und der Staatsanwaltschaft 161.12", "https://www.belex.sites.be.ch/app/de/texts_of_law/161.12"),
    "BL": ("Verordnung über die Gebühren der Gerichte 170.31", "https://bl.clex.ch/app/de/texts_of_law/170.31"),
    "BS": ("Reglement über die Gerichtsgebühren 154.810", "https://www.gesetzessammlung.bs.ch/app/de/texts_of_law/154.810"),
    "FR": ("Règlement sur la justice 130.11", "https://bdlf.fr.ch/app/fr/texts_of_law/130.11"),
    "GE": ("RTFMC E 1 05.10", "https://silgeneve.ch/legis/data/rsg_e1_05p10.htm"),
    "GL": ("Verordnung zu den Kosten im Zivil- und Strafprozess III A/5", "https://gesetze.gl.ch/app/de/texts_of_law/III-A.5"),
    "GR": ("Verordnung über die Gerichtsgebühren in Zivilverfahren 320.210", "https://www.gr-lex.gr.ch/app/de/texts_of_law/320.210"),
    "JU": ("Décret sur les émoluments judiciaires 176.511", "https://rsju.jura.ch/fr/viewdocument.html?idn=20021&id=34172"),
    "LU": ("Verordnung über die Kosten in Zivil-, Straf- und verwaltungsgerichtlichen Verfahren 265", "https://srl.lu.ch/app/de/texts_of_law/265"),
    "NE": ("Loi fixant le tarif des frais RSN 164.1", "https://rsn.ne.ch/DATA/program/books/rsne/pdf/1641.pdf"),
    "NW": ("Gesetz über die Kosten im Verfahren vor den Gerichten und den Justizbehörden 261.2", "https://gesetze.nw.ch/app/de/texts_of_law/261.2"),
    "OW": ("Gebührenordnung für die Rechtspflege 134.15", "https://gdb.ow.ch/app/de/texts_of_law/134.15"),
    "SG": ("Gerichtskostenverordnung 941.12", "https://www.gesetzessammlung.sg.ch/app/de/texts_of_law/941.12"),
    "SH": ("Justizgesetz 173.200", "https://rechtsbuch.sh.ch/app/de/texts_of_law/173.200"),
    "SO": ("Gebührentarif 615.11", "https://bgs.so.ch/app/de/texts_of_law/615.11"),
    "SZ": ("Gebührenordnung SRSZ 173.111", "https://www.sz.ch/public/upload/assets/32452/173_111.pdf?fp=12"),
    "TG": ("Verordnung des Grossen Rates über die Gebühren der Strafverfolgungs- und Gerichtsbehörden 638.1", "https://www.rechtsbuch.tg.ch/app/de/texts_of_law/638.1"),
    "TI": ("Legge sulla tariffa giudiziaria", "https://m3.ti.ch/CAN/RLeggi/public/index.php/raccolta-leggi/legge/num/137"),
    "UR": ("Reglement über die Gebühren und Entschädigungen vor Gerichtsbehörden 2.3232", "https://rechtsbuch.ur.ch/app/de/texts_of_law/2.3232"),
    "VD": ("Tarif des frais judiciaires civils", "https://prestations.vd.ch/pub/blv-publication/actes/consolide/270.11.5"),
    "VS": ("Gesetz betreffend den Tarif der Kosten und Entschädigungen vor Gerichts- oder Verwaltungsbehörden 173.8", "https://lex.vs.ch/app/de/texts_of_law/173.8"),
    "ZG": ("Verordnung über die Kosten in der Zivil- und Strafrechtspflege 161.7", "https://bgs.zg.ch/app/de/texts_of_law/161.7"),
    "ZH": ("Gebührenverordnung Obergericht LS 211.11", "https://www.zh.ch/de/politik-staat/gesetze-beschluesse/gesetzessammlung/zhlex-ls/erlass-211_11-2010_09_08-2011_01_01-087.html"),
}

CANTON_SOURCE_REVIEWS = {'AG': {'law_version': '01.07.2024',
        'provisions': '§§ 6–10',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'AI': {'law_version': '01.01.2024',
        'provisions': 'Art. 7, 9–15',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'AR': {'law_version': '01.12.2017',
        'provisions': 'Art. 13–20',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'BE': {'law_version': '01.05.2026',
        'provisions': 'Art. 35–41',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'BL': {'law_version': '01.01.2021',
        'provisions': '§§ 7–10',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'BS': {'law_version': '03.06.2021',
        'provisions': '§§ 3–8',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'FR': {'law_version': '01.12.2025',
        'provisions': 'Art. 16–23',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'GE': {'law_version': '01.07.2025',
        'provisions': 'Art. 15–17, 26',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'GL': {'law_version': '01.01.2026',
        'provisions': 'Art. 3',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'GR': {'law_version': '01.01.2025',
        'provisions': 'Art. 2–10',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'JU': {'law_version': None,
        'provisions': 'Art. 19–21',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'LU': {'law_version': '01.01.2026',
        'provisions': '§§ 4–10',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'NE': {'law_version': '01.04.2023',
        'provisions': 'Art. 11–13',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'NW': {'law_version': '01.01.2016',
        'provisions': 'Art. 7–9',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'OW': {'law_version': '01.03.2015',
        'provisions': 'Art. 9, 12–14',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'SG': {'law_version': '01.07.2026',
        'provisions': 'Art. 10–15',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'SH': {'law_version': '01.05.2026',
        'provisions': 'Art. 81–86',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'SO': {'law_version': '01.03.2026',
        'provisions': '§§ 144–145',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'SZ': {'law_version': 'Sammlung / recueil 01.02.2026',
        'provisions': '§§ 31–35',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'TG': {'law_version': '01.01.2022',
        'provisions': '§§ 8, 11, 13',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'TI': {'law_version': None,
        'provisions': 'Art. 7–9',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'UR': {'law_version': '01.10.2023',
        'provisions': 'Art. 4–7',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'VD': {'law_version': '01.01.2025',
        'provisions': 'Art. 18, 23',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'VS': {'law_version': '01.01.2025',
        'provisions': 'Art. 16, 18–19',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'ZG': {'law_version': '01.07.2026',
        'provisions': '§§ 10–12',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'},
 'ZH': {'law_version': 'PDF 01.01.2011; aktuelle Fassung nicht abschliessend bestätigt / version actuelle '
                       'non confirmée',
        'provisions': '§§ 3–4, 8, 12',
        'review_scope': 'court_fee_sample_only',
        'source_checked_at': '22.09.2026'}}

FEDERAL_SOURCES = [
    {"title": "Schweizerische Zivilprozessordnung (ZPO)", "url": "https://www.fedlex.admin.ch/eli/cc/2010/262/de"},
    {"title": "Bundesgerichtsgesetz (BGG)", "url": "https://www.fedlex.admin.ch/eli/cc/2006/218/de"},
    {"title": "Tarif für die Gerichtsgebühren vor Bundesgericht", "url": "https://www.fedlex.admin.ch/eli/cc/2006/837/de"},
    {"title": "Reglement über die Parteientschädigung vor Bundesgericht", "url": "https://www.fedlex.admin.ch/eli/cc/2006/839/de"},
    {"title": "Aktuelle MWST-Sätze (ESTV)", "url": "https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz"},
]

GROUPS = {
    "anwalt_ordentlich": ("anwaltshonorare", "ordentlich_1inst", 0),
    "gericht_ordentlich": ("gerichtskosten", "ordentlich_1inst", 3),
    "anwalt_summarisch": ("anwaltshonorare", "summarisch", 6),
    "gericht_summarisch": ("gerichtskosten", "summarisch", 9),
    "anwalt_berufung": ("anwaltshonorare", "berufung_2inst", 12),
    "gericht_berufung": ("gerichtskosten", "berufung_2inst", 15),
    "anwalt_bundesgericht": ("anwaltshonorare", "bundesgericht", 18),
    "gericht_bundesgericht": ("gerichtskosten", "bundesgericht", 21),
}

FIELDS = {"G": "min", "H": "mittel", "I": "max"}

VLOOKUP_RE = re.compile(
    r"VLOOKUP\([^,]+,(?P<range>(?:'[^']+'|[A-Za-z0-9_ äöüÄÖÜéèàç.-]+)!\$?[A-Z]+\$?\d+:\$?[A-Z]+\$?\d+),(?P<idx>\d+)",
    re.IGNORECASE,
)
RANGE_RE = re.compile(
    r"(?P<sheet>'[^']+'|[^!]+)!\$?(?P<start_col>[A-Z]+)\$?(?P<start_row>\d+):\$?(?P<end_col>[A-Z]+)\$?(?P<end_row>\d+)"
)


def clean_sheet_name(sheet_ref: str) -> str:
    sheet_ref = sheet_ref.strip()
    if sheet_ref.startswith("'") and sheet_ref.endswith("'"):
        return sheet_ref[1:-1]
    return sheet_ref


def number(value):
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return round(float(value), 6)
    return None


def formula_range_and_index(formula: str):
    if not formula:
        return None
    match = VLOOKUP_RE.search(str(formula))
    if not match:
        return None
    range_match = RANGE_RE.search(match.group("range"))
    if not range_match:
        return None
    return {
        "sheet": clean_sheet_name(range_match.group("sheet")),
        "start_col": column_index_from_string(range_match.group("start_col")),
        "start_row": int(range_match.group("start_row")),
        "end_row": int(range_match.group("end_row")),
        "index": int(match.group("idx")),
        "multiplier": 0.3 if "*0.3" in formula.replace(" ", "") else 1,
    }


def extract_table(wb, ws, output_row: int):
    specs = {}
    for col, field in FIELDS.items():
        spec = formula_range_and_index(ws[f"{col}{output_row + 1}"].value)
        if spec:
            specs[field] = spec

    if not {"min", "mittel", "max"}.issubset(specs):
        return []

    first = specs["min"]
    source = wb[first["sheet"]]
    key_col = first["start_col"]
    rows = []

    for row_idx in range(first["start_row"], first["end_row"] + 1):
        streitwert = number(source.cell(row_idx, key_col).value)
        if streitwert is None:
            continue
        item = {"streitwert": streitwert}
        has_value = False
        for field, spec in specs.items():
            col_idx = spec["start_col"] + spec["index"] - 1
            value = number(source.cell(row_idx, col_idx).value)
            if value is not None:
                value *= spec["multiplier"]
                item[field] = round(value, 6)
                has_value = True
            else:
                item[field] = 0
        if has_value:
            rows.append(item)

    return rows


def extract_schlichtung(wb, canton_code: str):
    # The Excel formulas for conciliation fees are piecewise constants. The UI
    # model uses the same shape, so keep explicit boundaries here.
    tables = {
        "BE": [{"bis": 15000, "gebuehr": 300}, {"bis": 30000, "gebuehr": 500}, {"bis": 100000, "gebuehr": 800}, {"bis": None, "gebuehr": 1000}],
        "ZH": [{"bis": 1000, "gebuehr": 250}, {"bis": 10000, "gebuehr": 420}, {"bis": 100000, "gebuehr": 615}, {"bis": None, "gebuehr": 1240}],
        "AG": [{"bis": 1000, "gebuehr": 100}, {"bis": 10000, "gebuehr": 300}, {"bis": None, "gebuehr": 500}],
        "LU": [{"bis": 1000, "gebuehr": 100}, {"bis": 10000, "gebuehr": 300}, {"bis": None, "gebuehr": 500}],
        "GE": [{"bis": 30000, "gebuehr": 100}, {"bis": None, "gebuehr": 200}],
        "SG": [{"bis": 50000, "gebuehr": 300}, {"bis": 100000, "gebuehr": 500}, {"bis": 500000, "gebuehr": 1000}, {"bis": None, "gebuehr": 2000}],
        "VS": [{"bis": None, "gebuehr": 200}],
        "TI": [{"bis": 2000, "gebuehr": 150}, {"bis": 5000, "gebuehr": 300}, {"bis": 10000, "gebuehr": 500}, {"bis": 20000, "gebuehr": 1000}, {"bis": 30000, "gebuehr": 1500}, {"bis": 50000, "gebuehr": 2000}, {"bis": 100000, "gebuehr": 3000}, {"bis": 500000, "gebuehr": 4000}, {"bis": 1000000, "gebuehr": 5000}, {"bis": None, "satz": 0.005}],
        "VD": [{"bis": 2000, "gebuehr": 150}, {"bis": 5000, "gebuehr": 210}, {"bis": 10000, "gebuehr": 300}, {"bis": 30000, "gebuehr": 360}, {"bis": 100000, "gebuehr": 900}, {"bis": 500000, "gebuehr": 1200}, {"bis": 1000000, "gebuehr": 2450}, {"bis": 2000000, "gebuehr": 4950}, {"bis": None, "gebuehr": 5000}],
    }

    if canton_code == "BS":
        source = wb["Kt BS"]
        rows = []
        for row_idx in range(6, 81):
            label = source.cell(row_idx, 9).value
            fee = number(source.cell(row_idx, 10).value)
            if label is None or fee is None:
                continue
            if isinstance(label, (int, float)):
                rows.append({"bis": float(label), "gebuehr": fee})
        if rows:
            rows[-1]["bis"] = None
        return rows

    return tables.get(canton_code, [])


def js_dump(data):
    text = json.dumps(data, ensure_ascii=False, indent=4)
    return (
        "/**\n"
        " * CAP Schadentool - Gebührendaten\n"
        " * Generated from tool_cap/Schadentool_v032016_2.xlsm by tool_cap/extract_cap_data.py.\n"
        " * Excel table logic is preserved; current legal parameters override outdated workbook constants.\n"
        " */\n\n"
        f"const CAP_DATA = {text};\n\n"
        "if (typeof module !== 'undefined' && module.exports) {\n"
        "    module.exports = CAP_DATA;\n"
        "}\n"
    )


def scale_table(table, factor):
    scaled = deepcopy(table)
    for row in scaled:
        for field in ("min", "mittel", "max"):
            row[field] = round(row.get(field, 0) * factor, 6)
    return scaled


def scale_schlichtung(table, factor):
    scaled = deepcopy(table)
    for row in scaled:
        if "gebuehr" in row:
            row["gebuehr"] = round(row["gebuehr"] * factor, 6)
        if "satz" in row:
            row["satz"] = round(row["satz"] * factor, 6)
    return scaled


def main():
    wb = openpyxl.load_workbook(WORKBOOK, data_only=True, keep_vba=True)
    formula_wb = openpyxl.load_workbook(WORKBOOK, data_only=False, keep_vba=True)
    ws = formula_wb["Eingabemaske"]

    data = {
        "meta": {
            "version": "3.0.0",
            "source": "CAP Schadentool Excel v032016_2",
            "generated_from": "tool_cap/Schadentool_v032016_2.xlsm",
            "reviewed_at": "2026-08-14",
            "mwst": MWST_CURRENT,
            "mwst_legacy_excel": MWST_LEGACY_EXCEL,
            "mwst_current_since": "2024-01-01",
            "spesen_prozent": 0.03,
            "stundensatz_intern": 230,
            "stundensatz_anwalt_default": 250,
        },
        "bemessungskriterien": {
            "zeitaufwand": [
                {"wert": 0, "label": {"de": "minimal", "fr": "minimal"}},
                {"wert": 2, "label": {"de": "unterdurchschnittlich", "fr": "inférieur à la moyenne"}},
                {"wert": 4, "label": {"de": "durchschnittlich", "fr": "moyen"}},
                {"wert": 6, "label": {"de": "überdurchschnittlich", "fr": "supérieur à la moyenne"}},
                {"wert": 8, "label": {"de": "sehr hoch", "fr": "très élevé"}},
            ],
            "bedeutung": [
                {"wert": 0, "label": {"de": "gering", "fr": "faible"}},
                {"wert": 2, "label": {"de": "unterdurchschnittlich", "fr": "inférieur à la moyenne"}},
                {"wert": 4, "label": {"de": "durchschnittlich", "fr": "moyen"}},
                {"wert": 6, "label": {"de": "überdurchschnittlich", "fr": "supérieur à la moyenne"}},
                {"wert": 8, "label": {"de": "sehr hoch", "fr": "très élevé"}},
            ],
            "schwierigkeit": [
                {"wert": 0, "label": {"de": "einfach", "fr": "simple"}},
                {"wert": 2, "label": {"de": "unterdurchschnittlich", "fr": "inférieur à la moyenne"}},
                {"wert": 4, "label": {"de": "durchschnittlich", "fr": "moyen"}},
                {"wert": 6, "label": {"de": "überdurchschnittlich", "fr": "supérieur à la moyenne"}},
                {"wert": 8, "label": {"de": "komplex", "fr": "complexe"}},
            ],
        },
        "erfolgsaussichten": [
            {"wert": "optimistisch", "faktor": 0.5, "label": {"de": "Optimistisch (Vergleich)", "fr": "Optimiste (transaction)"}},
            {"wert": "neutral", "faktor": 0.75, "label": {"de": "Neutral", "fr": "Neutre"}},
            {"wert": "pessimistisch", "faktor": 1.0, "label": {"de": "Pessimistisch (Totalverlust)", "fr": "Pessimiste (perte totale)"}},
        ],
        "verfahrensarten": [
            {"id": "ordentlich", "label": {"de": "Ordentliches/Vereinfachtes Verfahren", "fr": "Procédure ordinaire/simplifiée"}},
            {"id": "summarisch", "label": {"de": "Summarisches Verfahren", "fr": "Procédure sommaire"}},
        ],
        "kantone": {},
    }

    for code, info in CANTON_BLOCKS.items():
        canton = {
            "name": info["name"],
            "rechtsgrundlage": info["basis"],
            "datenqualitaet": "excel",
            "methodik": {
                "de": "Gebührentabellen aus dem CAP-Excel 2016; aktuelle Parameter werden separat angewendet.",
                "fr": "Barèmes extraits du fichier Excel CAP 2016; les paramètres actuels sont appliqués séparément.",
            },
            "quelle": {"title": CANTON_SOURCES[code][0], "url": CANTON_SOURCES[code][1], **CANTON_SOURCE_REVIEWS[code]},
            "gerichtskosten": {},
            "anwaltshonorare": {},
            "schlichtung": extract_schlichtung(wb, code),
        }
        base = info["row"]
        for _, (bucket, key, offset) in GROUPS.items():
            table = extract_table(wb, ws, base + offset)
            if table:
                canton[bucket][key] = table
        data["kantone"][code] = canton

    # The original workbook contains no separate summary-proceedings attorney
    # table for TI, VD and VS. A 50% orientation value avoids the previous zero
    # result while keeping the supplement explicitly identifiable in the UI.
    for code in ("TI", "VD", "VS"):
        canton = data["kantone"][code]
        canton["anwaltshonorare"]["summarisch"] = scale_table(
            canton["anwaltshonorare"]["ordentlich_1inst"], 0.5
        )
        canton["datenqualitaet"] = "excel_ergaenzt"
        canton["methodik"] = {
            "de": "CAP-Excel-Tabellen; das dort fehlende summarische Anwaltshonorar wird als 50% des ordentlichen Tarifs geschätzt.",
            "fr": "Barèmes Excel CAP; les honoraires sommaires manquants sont estimés à 50% du tarif ordinaire.",
        }

    # Federal Supreme Court tariffs are federal and identical for every canton.
    # Store them once and make the calculator use this common source.
    federal_reference = data["kantone"]["ZH"]
    data["bundesgericht"] = {
        "gerichtskosten": federal_reference["gerichtskosten"].pop("bundesgericht"),
        "anwaltshonorare": federal_reference["anwaltshonorare"].pop("bundesgericht"),
        "quellen": FEDERAL_SOURCES[1:4],
    }
    for code, canton in data["kantone"].items():
        if code != "ZH":
            canton["gerichtskosten"].pop("bundesgericht", None)
            canton["anwaltshonorare"].pop("bundesgericht", None)

    # Extend the CAP tool to all 26 cantons. These additions intentionally use
    # an orientation model until independently encoded cantonal tariff tables
    # replace them. The provenance is exposed in the UI and PDF output.
    reference = data["kantone"]["ZH"]
    for code, info in SUPPLEMENTAL_CANTONS.items():
        factor = info["factor"]
        data["kantone"][code] = {
            "name": info["name"],
            "rechtsgrundlage": CANTON_SOURCES[code][0],
            "datenqualitaet": "orientierungsmodell",
            "methodik": {
                "de": f"Orientierungsmodell: Zürcher CAP-Tarifkurven × kantonaler Faktor {factor:.2f}.",
                "fr": f"Modèle indicatif: courbes tarifaires CAP de Zurich × facteur cantonal {factor:.2f}.",
            },
            "faktor": factor,
            "quelle": {"title": CANTON_SOURCES[code][0], "url": CANTON_SOURCES[code][1], **CANTON_SOURCE_REVIEWS[code]},
            "gerichtskosten": {
                key: scale_table(table, factor)
                for key, table in reference["gerichtskosten"].items()
            },
            "anwaltshonorare": {
                key: scale_table(table, factor)
                for key, table in reference["anwaltshonorare"].items()
            },
            "schlichtung": scale_schlichtung(reference["schlichtung"], factor),
        }

    data["quellen"] = {
        "bund": FEDERAL_SOURCES,
        "kantone": {
            code: {"title": source[0], "url": source[1], **CANTON_SOURCE_REVIEWS[code]}
            for code, source in CANTON_SOURCES.items()
        },
    }

    OUTPUT.write_text(js_dump(data), encoding="utf-8")


if __name__ == "__main__":
    main()
