# Schadentool: fachlicher Review und Transparenz

Prüfdatum: **22. September 2026**. Ausgangsstand: `master`, `337e6c6b695ad2883a15d320cea01746a2a31847`.

Betroffene Anwendung: [DE](https://gerichtskostenrechner.ch/de/cap-tool.html), [FR](https://gerichtskostenrechner.ch/fr/cap-tool.html), zugehörige PDF- und Offline-Ausgaben. Der öffentliche Gerichtskostenrechner besitzt eine andere Berechnungslogik; seine Ergebnisse sind kein Nachweis für die Richtigkeit des CAP-Tools.

## Fortschreibung vom 23. September 2026

Die nachfolgenden Befunde dokumentieren den **Ausgangsstand vom 22.09.2026**.
Das erste Korrekturpaket behebt inzwischen:

- Gerichtskostenbefreiungen für die angebotenen Sachgebiete gemäss Art. 114
  lit. a–e/g ZPO in den kantonalen Instanzen, getrennt von Anwaltskosten/PKE
  und Bundesgericht. Art. 115 wird ausdrücklich vorbehalten. Nicht angebotene
  Sachverhalte (insbesondere Art. 114 lit. f) sind nicht Teil dieser Umsetzung.
- Arbeitsrecht: einschliesslich CHF 30’000; massgebend bleibt der ursprüngliche
  Streitwert auch beim kantonalen Rechtsmittel. Quelle für diese Abgrenzung:
  [OGer ZH LA220006](https://www.gerichte-zh.ch/fileadmin/user_upload/entscheide/oeffentlich/LA220006-O5.pdf).
  Zur Kostenfreiheit kantonaler Rechtsmittel:
  [BGer 4A_332/2015](https://www.bger.ch/ext/eurospider/live/de/php/aza/http/index.php?highlight_docid=aza%3A%2F%2F10-02-2016-4A_332-2015&lang=de&type=show_document&zoom=).
  Zur DSG-Befreiung: [EDÖB FAQ](https://www.edoeb.admin.ch/de/faq-datenschutz).
- Ausschluss der Schlichtung im summarischen Verfahren nach Art. 198 lit. a ZPO,
  auch bei direktem Berechnungsaufruf. Oberfläche deaktiviert die Auswahl.
- Zentrale Validierung: aktive manuelle Kosten müssen endliche, nicht negative
  Zahlen sein; aktive Instanzen brauchen einen positiven Streitwert. Fälle
  ausserhalb einer benötigten Gerichts-/Honorartabelle liefern kein Total und
  keinen PDF-Export. Es gibt keine stillschweigende Fortschreibung des Randwerts.
- Prüfstatus nennt Teilkorrektur und offene Arbeiten getrennt. Fallbezogene
  Hinweise erscheinen nur für die verwendeten Komponenten.

DE, FR und IT verwenden denselben Formularcontroller und dieselbe Berechnung.
Alle drei PDF-/Offline-Ausgaben verwenden dieselben Regeln. Die Zahlen der
historischen Tarifkurven wurden in diesem Paket nicht geändert. Insbesondere
bleiben die 16 Faktorkantone, Bundesgerichtstarife und Honorar-/Szenarioannahmen
fachlich offen. Grenzfälle und Gegenbeispiele sind in `test-cap.js` hinterlegt.

## Ergebnis

**Die derzeitigen CAP-Zahlen sind nicht als aktuelle, tarifgetreue Berechnung für alle 26 Kantone freizugeben.** Die Mathematik ist weitgehend nachvollziehbar, aber die Daten und die Auswahl der rechtlich anwendbaren Regeln sind teilweise falsch oder unvollständig.

- Zehn Kantone verwenden historische Kurven aus `Schadentool_v032016_2.xlsm`; bei TI, VD und VS kommt eine Schätzung für summarische Anwaltshonorare hinzu.
- **16 Kantone verwenden keine eigenständigen kantonalen Tarife**, sondern Zürcher Kurven mit pauschalen Faktoren, einschliesslich Honoraren und Schlichtung.
- Die Angabe einer amtlichen Quelle und das bisherige Prüfdatum August 2026 belegen keine Prüfung jeder Zahl. Der Dateiname enthält 2016; daraus lässt sich der letzte inhaltliche Änderungszeitpunkt der gesamten Arbeitsmappe nicht zuverlässig ableiten. Beispielsweise enthält sie den späteren MWST-Satz 7,7%.
- Es gibt reproduzierbare Abweichungen von heutigen Gebührenrahmen sowie fehlende gesetzliche Befreiungen und Verfahrensausnahmen.

**Umfang dieses Reviews:** vollständige Bestandsaufnahme der 26 Datenmodelle, Quellenrecherche für alle 26 kantonalen Gerichtsgebührenordnungen, gezielte Vergleiche der Tarifstruktur und konkreter Gebühren, bundesrechtliche Grundregeln, Rechenlogik, Eingaben, Herkunft und Ausgaben. Dies ist **keine vollständige juristische Validierung sämtlicher kantonaler Honorarpositionen, Sondergerichte, Verfahren und Übergangsbestimmungen**. Für diese bleibt eine positionsweise Neuumsetzung mit Referenzfällen erforderlich. Ein Betrag innerhalb eines gesetzlichen Rahmens ist noch kein positiver Richtigkeitsnachweis.

## Priorisierte Befunde

### P1 — Gesetzliche Kostenbefreiungen fehlen im Entscheidverfahren

`scripts/cap-calculator.js`, `berechneAlles`: `rechtsgebiet` wird übergeben, für die Gerichtskosten der Instanzen aber nicht ausgewertet. Nur die Schlichtungsgebühr berücksichtigt ein separat geliefertes Kostenfrei-Flag.

Reproduktion: ZH, Arbeitsrecht, Streitwert CHF 20’000, Kriterien 4/4/4, erste Instanz, pessimistisch: **CHF 3’150 Gerichtskosten** trotz grundsätzlich kostenfreiem Entscheidverfahren nach Art. 114 lit. c ZPO. Entsprechende Lücken bestehen bei den weiteren in Art. 114 genannten Sachgebieten. Die konkreten Tatbestandsvoraussetzungen und Art. 115 bleiben zu beachten. Mietrecht ist bundesrechtlich nicht pauschal im Entscheidverfahren kostenlos.

Bundesgericht ist separat zu behandeln: Im gleichen Arbeitsrechtsfall ergibt das Modell CHF 1’056, obwohl Art. 65 Abs. 4 BGG im Regelfall einen Rahmen von CHF 200–1’000 vorsieht. Die kantonale ZPO-Befreiung darf dort nicht einfach kopiert werden.

Quelle: [ZPO, insbesondere Art. 113–116](https://www.fedlex.admin.ch/eli/cc/2010/262/de), aktuelle Fassung am Prüftag 01.07.2026; [BGG Art. 65](https://www.fedlex.admin.ch/eli/cc/2006/218/de).

**Beste Korrektur:** rechtliche Anwendbarkeit zentral vor der Tarifberechnung bestimmen, getrennt für Schlichtung, kantonale Entscheide und Bundesgericht. Ergebnis mit Befreiungsgrund und Artikel ausgeben. DE/FR/PDF dürfen keine eigenen abweichenden Regeln enthalten.

### P1 — Zürcher Faktoren ersetzen 16 unabhängige kantonale Tarife

`tool_cap/extract_cap_data.py`, `SUPPLEMENTAL_CANTONS` und Erzeugung der ergänzten Kantone skalieren sämtliche Zürcher Tabellen. Ein Kanton mit einer festen Gebührenstufe, einem anderen Rahmen oder einem aufwandbezogenen Anwaltshonorar kann so nicht korrekt abgebildet werden.

Beispiele: jeweils allgemeines vermögensrechtliches Verfahren, 50% Modellausschöpfung, keine besonderen Erhöhungsgründe, keine Spesen oder Anwaltshonorare im Vergleichsbetrag:

| Kanton | Streitwert | CAP-Gerichtsgebühr | Ordentlicher Grundrahmen bzw. Grundbetrag | Grundlage |
|---|---:|---:|---:|---|
| GE | 100’000 | **10’500** | 2’000–8’000 | RTFMC Art. 17 |
| BS | 100’000 | **6’750** | 3’000–6’000 | GGR § 5 |
| SG | 30’000 | **12’000** | 500–6’000, Kreisgericht kollegial | GKV Art. 10 |
| TG | 100’000 | **4’375** | 1’000–4’000 | GebV § 11 |
| ZG | 100’000 | **10’937.50** | 4’000–6’000 | KoV OG § 11 |
| NW | 100’000 | **7’000** | 2’500–6’000 | PKoG Art. 7 |
| OW | 100’000 | **7’000** | 2’000–6’000 | GebOR Art. 12 |
| UR | 100’000 | **13’125** | 2’000–12’000 | GebR Art. 5 |
| BL | 30’000 | **3’752.50** | 500–3’000 | GebT § 8 |
| NE | 100’000 | **8’750** | 6’100 nach Grundformel | LTFrais Art. 12 |

Quellen sind in der Kantonsmatrix direkt verlinkt. Die Vergleichsbeträge bezeichnen Grundtarife. Gesonderte Zuschläge, besondere Gerichte, Abweichungskompetenzen und Ausnahmefälle bleiben möglich; der Rechner erfasst die dafür erforderlichen Voraussetzungen nicht. Die Tabelle behauptet daher nicht, dass jeder darüberliegende tatsächliche Gerichtsentscheid unzulässig wäre. GE, BS und SG zeigen zudem: Auch die ursprünglichen Excel-Kantone benötigen eine erneute Prüfung.

**Beste Korrektur:** pro Kanton eigene Regelimplementierung. Keine neuen pauschalen Faktoren als Ersatz für Rechtsprüfung. Geschätzte Komponenten müssen dauerhaft getrennt von überprüften Komponenten erkennbar bleiben.

### P1 — Schlichtung wird beim summarischen Verfahren mitgerechnet

`berechneAlles` prüft nur die Schlichtungs-Checkbox und den aussergerichtlichen Hauptschalter. Die Verfahrensart beeinflusst diese Gebühr nicht. Bei ZH, CHF 20’000, summarisch, Schlichtung aktiviert, werden **CHF 615** berechnet. Die UI lässt diese Kombination zu.

Nach [Art. 198 lit. a ZPO](https://www.fedlex.admin.ch/eli/cc/2010/262/de) entfällt die Schlichtung im summarischen Verfahren. Weitere Ausnahmen und der gemeinsame Verzicht ab **mindestens** CHF 100’000 nach Art. 199 benötigen eine differenzierte Auswahl; „über 100’000“ ist als allgemeine Erklärung zu ungenau.

**Beste Korrektur:** in der Berechnungslogik ausschliessen und in der Oberfläche mit Begründung deaktivieren, damit PDF, direkte Funktionsaufrufe und Offline-Version identisch reagieren.

### P1 — Bundesgerichtskurven bilden den gesetzlichen Rahmen nicht ab

Die Bundesgerichtstabellen stammen aus dem Zürcher Bereich der Arbeitsmappe und sind zwar kantonsunabhängig, aber keine vollständige Umsetzung des Bundesrechts.

Bei CHF 30’000 weist das Modell eine Gerichtsgebührenspanne von **CHF 1’166.66–1’612** aus. Der allgemeine bundesgerichtliche Gebührenrahmen für diese Streitwertklasse beträgt **CHF 1’000–5’000**. Die Modellobergrenze darf deshalb nicht als gesetzliches Maximum oder volles Kostenrisiko verstanden werden.

Beim Beschwerdehonorar liefert CHF 100’500 und 0% Ausschöpfung **CHF 3’448.88**; der gewöhnliche Rahmen für über CHF 100’000 bis CHF 500’000 beginnt bei CHF 5’000. Die Ausnahmebestimmungen werden vom Tool nicht abgefragt.

Quellen: [Gerichtsgebührentarif SR 173.110.210.1, Ziff. 1–3](https://www.fedlex.admin.ch/eli/cc/2006/837/de), [Parteientschädigungsreglement SR 173.110.210.3, Art. 3–8](https://www.fedlex.admin.ch/eli/cc/2006/839/de). Die zuvor hinterlegten ELI-Nummern `1055`/`1056` wurden durch die korrekten `837`/`839` ersetzt.

### P2 — Oberhalb der letzten Tabellenstufe wird die Gebühr eingefroren

`interpolate` übernimmt ausserhalb der Datenreihe den Randwert. ZH liefert bei CHF 13 Mio. und CHF 20 Mio. jeweils **CHF 135’750**. Die Zürcher Grundgebühr nach § 4 wächst über CHF 10 Mio. jedoch weiter: bei CHF 20 Mio. ergibt die gesetzliche Grundformel CHF 170’750, vor individuellen Ermässigungen/Erhöhungen.

Auch das Bundesgerichtshonorar endet bei einer gespeicherten Streitwertstufe von CHF 10 Mio. Bei CHF 20 Mio. bleiben min/max bei CHF 25’000/100’000 stehen, obwohl Art. 4 für die obere Klasse eine prozentuale Obergrenze vorsieht.

**Beste Korrektur:** gesetzliche Fortsetzungsformel, sofern vorhanden; andernfalls Ergebnis als nicht unterstützt behandeln. Bis dahin muss die Begrenzung sichtbar sein. Das ist in der neuen Transparenzdarstellung umgesetzt.

### P2 — Verfahren und Honorare sind zu wenig differenziert

Ordentlich und vereinfacht teilen eine Kurve, zweite Instanz immer `berufung_2inst`. Beispielsweise unterscheidet VD TFJC Art. 18 und 23 bei CHF 100’000 zwischen grundsätzlich CHF 7’000 ordentlich und CHF 5’000 vereinfacht. Die Auswahl „ordentlich/vereinfacht“ kann das nicht ausdrücken. Dass vereinfachte Verfahren oberhalb CHF 30’000 nur in bestimmten Sachgebieten vorkommen, macht die Unterscheidung nicht entbehrlich.

Die eigenen Honorare und die gegnerische Parteientschädigung werden aus derselben Kurve abgeleitet. Eine tatsächliche Honorarvereinbarung ist etwas anderes als ein Entschädigungstarif. Der eingegebene Betrag „Honorarvereinbarung“ wird zusätzlich addiert, nicht als Ersatz verwendet.

Für TI/VD/VS sind summarische Anwaltshonorare pauschal **50% des ordentlichen Modells**. Das ist eine ergänzende Schätzung ohne belegte einheitliche Rechtsregel. Für die 16 ergänzten Kantone gilt derselbe Zürcher Faktor auch für Honorare, obwohl z.B. SH Art. 86 andere Bemessungskriterien vorsieht.

Die Zuordnung jeder Honorarposition zu aktuellem kantonalem Erlass, Artikel, Auslagenregel und MWST-Behandlung fehlt. Eine einzige Gerichtsgebührenquelle pro Kanton genügt dafür nicht.

### P2 — PKE, Spesen, MWST und Szenarien sind Annahmen

Eigene Kosten: Modellhonorar plus Zusatz, darauf 3% Spesen, auf beides 8,1% MWST. **8,1% ist der aktuelle Normalsatz**, siehe [ESTV](https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz). Steuerpflicht, Vorsteuerabzug und fallbezogene Ausnahmen werden nicht berücksichtigt. Die 3%-Pauschale ist kein für sämtliche Kantone bestätigter Rechtssatz.

Die gegnerische PKE ist dagegen nur das Modellhonorar, ohne separat ergänzte Spesen/MWST. Das ist kantonal zu validieren; ein pauschales Hinzufügen von 8,1% wäre ebenfalls falsch. Das Bundesgericht berücksichtigt die MWST bereits im Gesamtbetrag nach Art. 12 seines Reglements. Zur kantonalen Differenzierung siehe auch [BGer 4A_465/2016, E. 3.2.3](https://www.bger.ch/ext/eurospider/live/de/php/aza/http/index.php?highlight_docid=aza%3A%2F%2F15-11-2016-4A_465-2016&lang=de&type=show_document&zoom=).

„Neutral“ und „pessimistisch“ rechnen identisch. Der Datensatz enthält zwar einen neutralen Faktor 0,75, dieser steuert das Total nicht. Optimistisch bedeutet fest 50% Gerichtskosten und keine gegnerische PKE; „Obsiegen“ lässt eigene Kosten stehen und zieht keine zugesprochene PKE ab. Das kann als Reservierungsmodell beabsichtigt sein, ist aber keine Wahrscheinlichkeitsrechnung oder vollständige Nettokostenprognose. Eine fachliche Festlegung der gewünschten Reserve ist erforderlich, bevor die Szenarien geändert werden.

### P2 — Ungültige und nicht unterstützte Eingaben liefern scheinbar gültige Zahlen

Negative manuelle Kosten können zu einem negativen Gesamtbetrag führen (Diagnosefall: Expertisen −CHF 1’000). HTML-Attribute `min=0` reichen bei sofortiger Neuberechnung ohne Validitätsprüfung nicht aus. Aktive Instanzen mit Streitwert 0 werden übersprungen; dies darf nicht als Kostenfreiheit einer nicht vermögensrechtlichen Angelegenheit gelesen werden.

**Beste Korrektur:** zentrale Eingabevalidierung auf endliche, zulässige Werte und unterstützte Sachverhalte. Fehler oder „nicht berechenbar“ ausgeben, keine stille Null. Datum, Zuständigkeit und Rechtsmittelzulässigkeit sind bislang nicht Teil einer rechtlichen Prüfung.

### P2 — Die mathematische Mittelspalte ist nicht konsistent

11’133 Gerichts-/Honorartabellenzeilen wurden auf endliche Werte, Sortierung und min/mittel/max geprüft. **28 LU-Zeilen** haben einen Mittelwert ausserhalb min/max (Toleranz CHF 0.01). Beispiel: ordentliche Gerichtskosten bei CHF 3 Mio.: min 40’000, mittel 112’500, max 82’500.

Die aktuelle Rechnung ignoriert `mittel` und nutzt stets `min + Anteil × (max − min)`. Die Anomalie beeinflusst daher nicht unmittelbar die aktuelle Interpolation, widerlegt aber die Annahme einer konsistenten, vollständig übernommenen 0/50/100%-Kurve. Ursache innerhalb der ursprünglichen Arbeitsmappe gegenüber Exportzuordnung ist noch zu klären. Zwei zusätzliche VD-Abweichungen unter einem Rappen wurden als Rundungsartefakte nicht als materieller Befund gewertet.

## Kantonsmatrix: Quellen und Prüfstand

Die Datumsangabe bezeichnet die gefundene Fassung des Erlasses, **nicht** zwingend das Datum einer Änderung gerade des Ziviltarifs. „Aktuelle Sammlung“ ohne Fassungsdatum ist ausdrücklich kein vollständig versionierter Nachweis. Alle Links wurden im Rahmen der Quellenrecherche ermittelt; dynamische Sammlungen wurden teilweise über ihre amtliche Text-API gelesen.

E = ursprüngliche CAP-Kurve; E+ = zusätzlich geschätztes summarisches Anwaltshonorar; Z × Faktor = aus Zürich abgeleitet. Für keine Zeile wird hier eine vollständige Honorar- oder Sonderverfahrensfreigabe erteilt.

| Kanton | CAP-Modell | Gefundene Gerichtsquelle / Fassung | Befund und verbleibende Arbeit |
|---|---|---|---|
| AG | E | [SAR 662.110](https://gesetzessammlungen.ag.ch/app/de/texts_of_law/662.110), 01.07.2024 | § 7 Grundformel bei 100’000 ergibt 7’770 wie CAP. Das ist nur ein positiver Einzelvergleich. § 6 unterscheidet Schlichtung/Entscheid; § 8 hat eigene summarische Regeln. |
| AI | Z × 0.90 | [173.810](https://ai.clex.ch/app/de/texts_of_law/173.810), 01.01.2024 | Eigene Rahmen für Einzel-/Kollegialgericht und streitwertabhängige Erhöhungen; durch Faktor nicht umgesetzt. |
| AR | Z × 0.85 | [233.3](https://ar.clex.ch/app/de/texts_of_law/233.3), 01.12.2017 | Art. 13–20: instanz-/tätigkeitsabhängige Gebühren und Erhöhungen. Kein Zürcher Koeffizient. |
| BE | E | [VKD 161.12](https://www.belex.sites.be.ch/app/de/texts_of_law/161.12), 01.05.2026; [VBRS-Richtlinien](https://www.zsg.justice.be.ch/content/dam/zsg_justice/dokumente/de/zivilrecht/vbrs-richtlinien-gerichtsgebuehren-zivil.pdf), 01.01.2026 | Art. 36/38 und Richtlinien getrennt behandeln. Schlichtung bei 100’000: Richtlinie 900, CAP 800. Amtlicher Gebührenrahmen bleibt vorbehalten. |
| BL | Z × 0.95 | [SGS 170.31](https://bl.clex.ch/app/de/texts_of_law/170.31), 01.01.2021 | § 8: CAP bei 30’000 über allgemeinem Grundrahmen. |
| BS | E | [SG 154.810](https://www.gesetzessammlung.bs.ch/app/de/texts_of_law/154.810), 03.06.2021 | § 5: CAP bei 100’000 über allgemeinem Grundrahmen; mietrechtliche Sonderregeln/Zuschläge gesondert. |
| FR | Z × 1.20 | [RJ 130.11](https://bdlf.fr.ch/app/fr/texts_of_law/130.11), 01.12.2025 | Art. 20–23 sowie ergänzende gerichtliche Skala nach Art. 21 nötig. Breiter Rahmen von 100–500’000 allein bestätigt CAP nicht. Arbeitsrechtliche Sondergebühren fehlen. |
| GE | E | [RTFMC E 1 05.10](https://silgeneve.ch/legis/data/rsg_e1_05p10.htm), 01.07.2025 | Art. 17: CAP bei 100’000 über Grundrahmen. Art. 15 Schlichtung 100/200 passt als Einzelvergleich. |
| GL | Z × 0.85 | [III A/5](https://gesetze.gl.ch/app/de/texts_of_law/III-A.5), 01.01.2026 | Art. 3 eigene Rahmen, summarisch höchstens halbe Gebühr. Neuere Erlassfassung beweist allein keine Änderung der Zivilbeträge. |
| GR | Z × 2.50 | [BR 320.210](https://www.gr-lex.gr.ch/app/de/texts_of_law/320.210), 01.01.2025 | Eigene Verfahrensrahmen; normale Schlichtung 100–500, CAP bei 100’000 1’537.50. Entscheidung/Urteilsvorschlag separat. |
| JU | Z × 1.20 | [176.511](https://rsju.jura.ch/fr/viewdocument.html?download=1&id=34172&idn=20021), aktuelle PDF-Sammlung | Art. 19–21 eigene Punktetarife, Miet-/Arbeitsrecht/Summarverfahren; Punktwert und vollständige Versionszuordnung noch gesondert bestätigen. |
| LU | E | [SRL 265](https://srl.lu.ch/app/de/texts_of_law/265), 01.01.2026 | §§ 5–7 unterscheiden ordentlich/vereinfacht/summarisch. 28 erhebliche Mittelspalten-Anomalien; vollständiger Neuabgleich nötig. |
| NE | Z × 1.00 | [RSN 164.1](https://rsn.ne.ch/DATA/program/books/rsne/pdf/1641.pdf), 01.04.2023 | Art. 12 bei 100’000: Grundbetrag 6’100 statt CAP 8’750. Art. 11 Schlichtung 1’300 statt 615. |
| NW | Z × 0.80 | [261.2](https://gesetze.nw.ch/app/de/texts_of_law/261.2), 01.01.2016 | Art. 7 bei 100’000: 2’500–6’000 statt CAP 7’000. Art. 8 eigener Rechtsmittelabschlag. |
| OW | Z × 0.80 | [134.15](https://gdb.ow.ch/app/de/texts_of_law/134.15), 01.03.2015 | Art. 12 bei 100’000: 2’000–6’000 statt CAP 7’000; Art. 14 Rechtsmittelrahmen gesondert. |
| SG | E | [sGS 941.12](https://www.gesetzessammlung.sg.ch/app/de/texts_of_law/941.12), **01.07.2026** | Art. 10/11: Gerichtstyp und Streitwerterhöhungen nötig; CAP schon bei 30’000 über Kreisgerichtsgrundrahmen. Bisher verlinkte historische Version 1569 ersetzt. |
| SH | Z × 0.90 | [173.200 Art. 81–86](https://rechtsbuch.sh.ch/app/de/texts_of_law/173.200), 01.05.2026 | Art. 83 eigene breite Rahmen, summarisch höchstens Hälfte. Art. 86 PKE aus angemessenem Rechnungsaufwand statt pauschaler Zürcher Kurve. |
| SO | Z × 0.90 | [BGS 615.11](https://bgs.so.ch/app/de/texts_of_law/615.11), 01.03.2026 | § 145 eigene Entscheidrahmen; CAP-Einzelwert innerhalb eines Rahmens ist keine Bestätigung des Modells. |
| SZ | Z × 0.90 | [SRSZ 173.111](https://www.sz.ch/public/upload/assets/32452/173_111.pdf?fp=12), Sammlung 01.02.2026 | §§ 31–35 mit verschiedenen Zuständigkeiten/weiteren Gebühren. Die zuvor verlinkte Verwaltungsgerichtsseite belegt den Ziviltarif nicht ausreichend. |
| TG | Z × 0.50 | [RB 638.1](https://www.rechtsbuch.tg.ch/app/de/texts_of_law/638.1), 01.01.2022 | §§ 8/11/13 eigene Regeln; CAP bei 100’000 über erstinstanzlichem Grundrahmen. |
| TI | E+ | [LTG 178.200](https://m3.ti.ch/CAN/RLeggi/public/index.php/raccolta-leggi/legge/num/137), aktuelle Sammlung | Art. 7 bei 100’000: 3’000–8’000; CAP 6’500 liegt darin, beweist aber keine korrekten Endpunkte. Art. 9 halbiert gerichtliche Summargebühr; daraus folgt kein 50%-Anwaltstarif. Fassungsdatum weiter zu dokumentieren. |
| UR | Z × 1.50 | [RB 2.3232](https://rechtsbuch.ur.ch/app/de/texts_of_law/2.3232), 01.10.2023 | Art. 5: CAP bei 100’000 über allgemeinem Grundrahmen. |
| VD | E+ | [TFJC 270.11.5](https://prestations.vd.ch/pub/blv-publication/actes/consolide/270.11.5), 01.01.2025 ([amtlicher PDF-Text via LexFind](https://www.lexfind.ch/tolv/249849/fr)) | Art. 18/23 unterschiedliche Fixbeträge für ordentlich/vereinfacht. Ordentlich 100’000: 7’000 passt; vereinfacht in einschlägigen Spezialmaterien 5’000 nicht separat modelliert. |
| VS | E+ | [GTar 173.8](https://lex.vs.ch/app/de/texts_of_law/173.8), 01.01.2025 | Art. 16 bei 100’000: 2’700–9’600; summarische Endentscheide und übrige Summarverfahren nach Art. 18 unterscheiden. Art. 19 Rechtsmittelermässigung gesondert. |
| ZG | Z × 1.25 | [BGS 161.7](https://bgs.zg.ch/app/de/texts_of_law/161.7), **01.07.2026** | § 11 bei 100’000: 4’000–6’000 statt 10’937.50; § 10 Schlichtung 300–600 statt 768.75. |
| ZH | E | [LS 211.11](https://www.notes.zh.ch/appl/zhlex_r.nsf/WebView/5894932FD6927E84C12577FF002BB39A/$File/211.11_8.9.10_71.pdf), amtlicher Text ab 01.01.2011 | § 4 Grundbetrag bei 100’000: 8’750 stimmt. Eigenes Verfahrensermessen und Zuschläge nicht mit Modellkriterien gleichsetzen; Fortsetzung oberhalb 13 Mio. fehlt. Vollständiger aktueller Fassungs-/Anwaltstarifabgleich bleibt offen. |

## Herkunft der Probleme

- `29196b0` vom 24.11.2025 führte die Kostenfrei-Funktion unter Art. 114 ein; sie wirkt im aktuellen CAP-Pfad nur auf die Schlichtung. Der Schlichtungsartikel ist tatsächlich Art. 113.
- `23fa285` vom 14.08.2026 übernahm die heutige min/max-Interpolation bei der Ausrichtung am Excel-Modell. Damit ist die technische Herkunft nachvollziehbar; die rechtliche Richtigkeit der Excel-Werte ist dadurch nicht belegt.
- `0de8fc6` vom 14.08.2026 ergänzte die 16 Faktorkantone und die pauschalen summarischen Honorare.
- Die spätere Transparenzdarstellung führte Quellenlisten und Rechennachweise ein. Die bisherige globale Aussage „geprüft“ war weitergehend als die belegte Tarifvalidierung.
- Diese Befunde sind unabhängig vom Font-Fix `337e6c6`.

## In diesem Arbeitsstand umgesetzte Transparenz

Die Tarifbeträge und Szenarien werden durch diese Änderungen **nicht fachlich korrigiert**; die bisherige Berechnung wird vollständig offengelegt:

1. Sichtbarer Modell-/Prüfstatus direkt bei den Ergebnissen, mit dynamischen Hinweisen für Kostenbefreiung, summarische Schlichtung, Bundesgericht und fehlenden Streitwert.
2. Pro Instanz und Kostenart: tatsächliche Datenherkunft, genaue Modellstützpunkte und gespeicherte min/max-Werte, Interpolation oder exakte Tabellenübernahme, Ausschöpfung und Szenariofaktor.
3. Randwertbegrenzung ausdrücklich als nicht belastbare Hochstreitwertberechnung gekennzeichnet.
4. Eigene Honorare, zusätzliche Vereinbarung, Spesen, MWST, PKE und Schlichtungsstufe erläutert. Quellenlinks werden als Rechtsquellen zum Abgleich bezeichnet, nicht als Beleg jeder Modellzahl.
5. Technischer Stand, Versionsbezeichnung und fachliche Validierung getrennt. Keine pauschale Behauptung einer Tarifprüfung im August 2026 mehr.
6. DE/FR und generierte PDF-/Offline-Ausgaben tragen die Hinweise mit. Die Bundesrechtslinks und kantonalen Direktverweise sind korrigiert. Die Quellenübersicht enthält Artikel, gefundene Erlassfassung, Abrufdatum und den ausdrücklich beschränkten Prüfungsumfang.

Die fehlenden fachlichen Regeln werden durch Hinweise nicht ersetzt. Insbesondere dürfen Modellwerte ausserhalb des gesetzlichen Grundrahmens nicht durch einen Disclaimer als korrekte aktuelle Tarife erscheinen.

## Empfohlene fachliche Umsetzung

**Schritt 1:** zentrale Anwendbarkeitsprüfung, klare Fehlermeldungen, ZPO-Befreiungen, keine summarische Schlichtung, getrennte BGG-Regeln und keine still eingefrorenen Obergrenzen. Für jeden Fehler zunächst unabhängigen gesetzlichen Referenzfall definieren.

**Schritt 2:** typisierte kantonale Regeln statt generischer Kurven: fester Betrag, gesetzliche Formel, Rahmen, amtliche Richtlinie, interpolierte Hilfskurve, freie Schätzung. Originalquelle, Artikel, gültig-ab/bis, Abrufdatum, fachlicher Prüfstatus, Geltungsbereich und Ausnahmen als Daten hinterlegen. Nicht unterstützte Konstellationen müssen dies ausgeben.

**Schritt 3:** eigene Honorare und Parteientschädigung trennen, jeweils Auslagen/MWST und Instanzreduktionen konkretisieren. Tatsächliche Honorarvereinbarung muss als Alternative zum Tarifmodell möglich sein. Schätzungen bleiben als solche markiert.

**Schritt 4:** Szenarien fachlich definieren: Bruttoreserve, mögliche Kostenerstattung, Kostenverteilung, Vergleichsannahme und echtes Verlustrisiko nicht vermischen. Kostenvorschuss nach Art. 98 ZPO separat von den endgültigen Kosten darstellen.

Ein grösserer Umbau der Regel- und Herkunftsdaten ist hier sinnvoll. Ein Austausch einzelner Preise in der grossen generierten Datei würde die systematischen Fehler bei Verfahren, Rechtsgebiet, Instanzen und Quellenherkunft fortschreiben.

## Reproduzierbare Nachweise

- `node test-cap.js`: bestehende 109 CAP-Tests beim Ausgangsstand bestanden. Sie prüfen überwiegend Modell-/Excel-Konsistenz, nicht die heutige Rechtslage.
- `node test.js`: 36 Tests des separaten öffentlichen Rechners bestanden.
- `node docs/reviews/cap-audit-2026-09-22.cjs`: diagnostiziert Tabellenstruktur, alle 26 Beispielwerte und die oben beschriebenen Fehler. Snapshot: `cap-audit-2026-09-22.json`. Dieser Diagnosebericht ist bewusst kein Test, der falsche Werte als gewünschtes Verhalten festschreibt.
- Nach Transparenzumbau: **117 CAP-Tests und 36 öffentliche Tests bestanden**; Syntax und `git diff --check` ohne Fehler.
- 1’248 Kombinationen (26 Kantone × 8 Streitwerte × 2 Verfahrensarten × 3 Szenarien) gegen die ursprüngliche Berechnungsfunktion: **identische Gesamttotale**.
- DE und FR im installierten Chrome mit Playwright geprüft: Seitenladen, ZG-Faktor und Quellenfassung, interpolierter Betrag, TI-Summarschätzung, Arbeitsrechtshinweis, PDF-Erzeugung. Dieselben Abläufe mit den neu gebauten Offline-ZIPs bestanden.
- 390px-Ansicht in allen vier Varianten ohne horizontalen Überlauf. Keine JavaScript-Laufzeitfehler. Ein bestehender lokaler 404 für `/favicon.ico` wurde als nicht berechnungsrelevant dokumentiert; andere Konsolenfehler traten nicht auf.
- PDF-Textextraktion und gerenderte Seiten auf lesbare Hinweise und Seitenaufteilung kontrolliert. Die Font-Einbettung bleibt erhalten.
- Browser-Skill nicht verfügbar; Frontend-Testworkflow mit vorhandenem Playwright und installiertem Chrome verwendet, keine neuen Browserabhängigkeiten installiert.

Die Veröffentlichung der Transparenzänderungen ist keine fachliche Freigabe der Modellbeträge. Die dokumentierten Berechnungsfehler bleiben offen; die Hinweise ersetzen deren Korrektur nicht.
