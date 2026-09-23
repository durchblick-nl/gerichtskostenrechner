# Kantonale Tarifprüfung des CAP-Schadentools – 23.09.2026

**Ergebnis: Überarbeitung erforderlich. Abdeckung: alle 26 Kantone erfasst; Prüfungstiefe teilweise.** Die Erfassung ist keine vollständige rechtliche Freigabe. Die historischen Rohdaten bleiben unverändert. Die Anwendung ersetzt einzelne Positionen durch geprüfte Grundrahmen; zusätzlich ist die Glarner Parteikostenregel umgesetzt. Der nachfolgende Referenzvergleich dokumentiert ausdrücklich den historischen Ausgangszustand.

## Nach dem Prozessreview umgesetzt

Webseite und PDF verwenden dieselbe Komponentenrechnung. Eigene Nettohonorare können je Instanz die CAP-Schätzung ersetzen; gegnerische Parteientschädigungen bleiben unabhängig. Die eigene MWST ist wählbar. Fehlende Kostenpositionen, optimistische PDF-PKE, Zeilenumbrüche sowie Speicher-/Resetfehler wurden korrigiert.

Aktiv angewendete Grundrahmen für allgemeine vermögensrechtliche Zivilsachen: VS Gericht und Partei erste ordentliche/vereinfachte Instanz; BE Partei erste Instanz bis CHF 2 Mio. einschliesslich summarischer Grundspanne; TI Partei ordentlich/vereinfacht erste Instanz und kantonale Rechtsmittel. Die Auswahl in der Spanne bleibt modelliert. Auslagen/MWST der Gegenpartei, Sonderregeln und Übergangsrecht sind nicht abschliessend validiert.

Weitere Regeln im isolierten Tarifmodul benötigen zusätzliche Klassifikatoren und werden vom aktuellen Formular deshalb nicht automatisch aktiviert (z.B. TI Pretore oder VS Berufung). Alle übrigen Positionen behalten ausdrücklich gekennzeichnete historische Modellwerte. Eine vollständige rechtliche Freigabe ist damit nicht erreicht.

## Prüfbereich und Grenzen

26 Kantone: Gerichtskosten, Schlichtung, Parteientschädigung; Grundregeln und ausgewählte Referenzfälle. Bundesgericht nicht erneut geprüft. Keine vollständige Grenzwert- oder Sonderfallvalidierung.

Geprüft wurden die auffindbaren amtlichen Grundregeln zu Gerichten, Schlichtung, Parteientschädigung und ausgewählten Nebenpositionen. Die unten aufgeführten Referenzen vergleichen Gesetzesgrundbeträge oder Grundrahmen mit der historischen Modellkurve bei 50% Ausschöpfung. Gerichtliches Ermessen, Zuschläge, Reduktionen, Verfahrensvarianten und Übergangsrecht sind separat zu beurteilen. Ein Grundrahmen ist insbesondere kein absolutes Maximum für Ausnahmefälle. Eine Abweichung von der Grundgebühr ist ohne passende Annahmen nicht automatisch ein rechtswidriger Entscheid.

Es wurde keine vollständige Matrix aller Streitwertgrenzen, Verfahrensarten, Gerichtsbesetzungen und Sonderfälle validiert. VD und SZ haben ausdrücklich offene Fragen zur Aktualität der gefundenen Honorartariffassung; ZH zur Beschaffung des aktuellen Honorartarif-Volltexts. Der veröffentlichte GR-Tarif ab 2027 wurde nicht vorzeitig verwendet. Ursprüngliche Tabellen und Exceldateien sind keine aktuellen Rechtsquellen.

## Priorisierte Befunde und Massnahmen

1. **P1 – Getrennte kantonale Rechenregeln fehlen.** 16 Kantone sind aus der Zürcher Kurve mit einem Faktor abgeleitet. Auch Original-Excelkantone haben falsche Grenzen oder veraltete Formeln. Vorgeschlagen: Rechtsregeln nach Kanton, Kostenart und Verfahren implementieren; dann Grenzwerte und Zwischenwerte gegen amtliche Referenzen testen. Einzelne Tabellenzellen auszutauschen würde die fehlende Verfahrensabgrenzung nicht beheben.
2. **P1 – Zusätzliche Kostenbefreiungen fehlen.** GE und NE benötigen unter anderem eine präzise Abgrenzung von Gerichtszuständigkeit und Mietgegenstand; eine pauschale Erweiterung des heutigen Felds wäre zu weit. **Behoben:** GL arbeitsrechtliche Parteikosten bis ursprünglich CHF 30’000 in beiden kantonalen Instanzen, ohne mutwillige Prozessführung. Eigene Honorare und Bundesgericht bleiben separat.
3. **P1 – Eigenes Honorar und erstattungsfähige Parteientschädigung sind fachlich verschieden.** Aufwandstarife, Honorarvereinbarung, Zuschläge, Spesenobergrenzen und MWST-Behandlung müssen getrennt werden. Drei Slider und pauschal 3% Spesen bilden dies nicht gesetzeskonform für alle Kantone ab. Vorgeschlagen: eigene Honorare aus Vertrag/Aufwand, gegnerische Entschädigung aus dem zutreffenden kantonalen Tarif.
4. **P1 – Verfahrens- und Quellenzuordnung.** Ordentlich und vereinfacht sind auswählbar, teilen aber teilweise historische Kurven. Berufung/Beschwerde sind noch nicht getrennt. **Behoben auf der Informationsseite:** alle 26 Kantone haben nachvollziehbare Befunde und gesonderte Rechtsquellen im Web/PDF, DE/FR/IT. **Offen:** vollständige Implementierung und Validierung dieser Regeln; keine automatische Aktualitätsgarantie.

## Prüfbarkeit

`cap-tariff-review-2026-09-23.json` enthält Quellen, Fassungen, Vorschriften, Prüfbedingungen und einzelne Referenzwerte. `node docs/reviews/cap-tariff-audit-2026-09-23.cjs` berechnet die Modellwerte erneut und erzeugt diesen Bericht sowie die Webseiten-Daten. Er ist ein Diagnosewerkzeug und schreibt falsche Beträge nicht als gewünschtes Testverhalten fest. Die 50%-Vergleiche verwenden einzelne Tarifpositionen ohne zusätzliche Gesamtkosten oder gesetzliche Befreiungen; besondere Referenzbedingungen stehen jeweils dabei.

## Kantonsregister

### AG – Aargau

Bei CHF 100’000 stimmen die Grundbeträge für Gericht (CHF 7’770) und Anwalt (CHF 12’930) im Einzelvergleich. Summarische Verfahren, Rechtsmittel, Zuschläge und Auslagen müssen jedoch anhand eigener Regeln abgegrenzt werden; die vollständige Tarifprüfung ist damit nicht abgeschlossen.

**Untersucht:** Aktuelle amtliche Texte gelesen: Grundgebühr, Schlichtung, summarisch, kantonale Rechtsmittel; zivilrechtliche Grundentschädigung, Zuschläge/Abzüge, Auslagen, Übergangsrecht.

- [Gebührendekret](https://gesetzessammlungen.ag.ch/app/de/texts_of_law/662.110) — §§ 5–10, 29. Fassung: Aktuelle Version in Kraft seit: 01.07.2024 (Beschlussdatum: 19.09.2023).
- [Dekret über die Entschädigung der Anwälte](https://gesetzessammlungen.ag.ch/app/de/texts_of_law/291.150) — §§ 3–8, 13, 17. Fassung: Aktuelle Version in Kraft seit: 01.01.2024 (Beschlussdatum: 19.09.2023).

**Befunde:**

- Gerichtsgrundansatz bei CHF100000: §7 CHF770 +7%=7770; Modellmittel stimmt punktuell. Der Modellrahmen 3885–11655 ist kein wörtlicher gesetzlicher Grundrahmen.
- Anwaltsgrundentschädigung bei CHF100000: §3 CHF6530+6,4%=12930; Modellmittel stimmt punktuell. §6 setzt für zusätzliche Rechtsschriften/Verhandlungen 5–30% fest, §7 gesonderte ausserordentliche Anpassungen; Sliderpunkte sind keine gesetzliche Umsetzung.
- Schlichtung §6 Gericht: 50–300 für Vergleich/Rückzug/Klagebewilligung, 100–500 Urteil/Vorschlag. Zusammenfassung nach Streitwert allein kann diese Erledigungsarten nicht unterscheiden.
- Anwalt: Vollstreckung10–50%, übrige summarische Verfahren25–100% (§3 Abs2); Rechtsmittel50–100% (§8). §13 notwendige Auslagen; Gerichtsbehörde darf Pauschale festsetzen, aber keine generelle3%-Regel im Erlass.
- GebührD §29 stellt für bereits begonnene Vorgänge auf bisheriges Recht ab; Berechnungsdatum reicht zur Tarifversionierung nicht.

**Offene Punkte:**

- Nicht sämtliche Stufen/Grenzen abgeglichen. Zivilrechtliche MWST-Praxis zusätzlich klären; §8c inkl.MWST gilt Verwaltungssachen und darf nicht auf Zivilsachen übertragen werden.

**Nächster Schritt:** Kantonsspezifische Grundregeln mit getrennten Verfahrensarten, Instanzen und belegten Anpassungen implementieren; bis dahin als historisches Modell ausweisen. Musterfälle sind keine vollständige Tarifvalidierung.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 3'885–11'655; **7'770** | Grundbetrag CHF 7'770 | [§7 Abs1](https://gesetzessammlungen.ag.ch/app/de/texts_of_law/662.110); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 6'465–19'395; **12'930** | Grundbetrag CHF 12'930 | [§3 Abs1 lit.a Ziff6](https://gesetzessammlungen.ag.ch/app/de/texts_of_law/291.150); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |

### AI – Appenzell Innerrhoden

Gerichts- und Honorartarif sind getrennt geprüft. Die aus Zürich abgeleiteten Honorargrenzen entsprechen dem ordentlichen AI-Grundrahmen nicht; Gerichtstyp, Rechtsmittel und Spesen benötigen eigene Regeln.

**Untersucht:** Amtliche Gerichtsgebühren: Schlichtung, erste Instanz, Summarverfahren, kantonale Rechtsmittel,Amtliche Grundlage der Parteientschädigung: Regelstruktur und ausgewählte Referenzwerte, Spesen/MWST soweit belegt

- [173.810 Verordnung über die Gebühren der Gerichte](https://ai.clex.ch/app/de/texts_of_law/173.810) — Art. 2, 7, 10–16, 27bis. Fassung: Aktuelle Version in Kraft seit: 01.01.2024 (Beschlussdatum: 23.10.2023).
- [177.410 Verordnung über die Honorare der Anwälte](https://ai.clex.ch/app/de/texts_of_law/177.410) — Art. 9–14, 25–30, 32a. Fassung: Aktuelle Version in Kraft seit: 01.01.2024 (Beschlussdatum: 23.10.2023).

**Befunde:**

- AnwHV Art. 10: mittleres Honorar bei CHF 100’000 = 3’600 + 8,8% = CHF 12’400. Grundhonorar ohne Zuschläge nach Art. 13: CHF 9’300–15’500. CAP: CHF 6’540–19’620; bei 50% CHF 13’080. Die Modellgrenzen sind kein gesetzlicher Grundrahmen.
- Gerichtsgebühren unterscheiden Einzel- und Kollegialgericht sowie Streitwerterhöhungen ab CHF 50’000. Der Zürcher Faktor 0,90 bildet diese Auswahl nicht ab.
- Summarhonorar: 10–50%; Rechtsmittel: schriftlich 20–50%, mündlich 40–75%. Spesenpauschale: 4%, höchstens CHF 1’000. MWST wird hinzugefügt.

**Offene Punkte:**

- Gerichtstyp, Zuschläge, effektive Auslagen und MWST-Tatbestand fehlen.
- Gerichtskostenrevision 2024: bisherige Regeln für hängige Instanzen; Honorarrevision 2024: neue Regeln auch für hängige Instanzen.

**Nächster Schritt:** Eigene AI-Regeln und getrennte Versionierung für Gerichtskosten und Honorare.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 6'540–19'620; **13'080** | Grundbetrag CHF 12'400 | [AnwHV Art.10 lit.d / Art.13](https://ai.clex.ch/app/de/texts_of_law/177.410); Grundhonorar ohne Zuschläge; Ermessensabweichungen bleiben vorbehalten |

### AR – Appenzell Ausserrhoden

Gerichtsgebühren hängen von Gericht und Aufwand ab; die Honorare haben eine eigene Formel. Der Zürcher Faktor bildet insbesondere Grundhonorargrenzen, Schlichtungsdauer und Rechtsmittelabschläge nicht ab.

**Untersucht:** Amtliche Gerichtsgebühren: Schlichtung, erste Instanz, Summarverfahren, kantonale Rechtsmittel,Amtliche Grundlage der Parteientschädigung: Regelstruktur und ausgewählte Referenzwerte, Spesen/MWST soweit belegt

- [233.3 Verordnung über die Rechtskosten und Entschädigungen in der Zivil- und Strafrechtspflege](https://ar.clex.ch/app/de/texts_of_law/233.3) — Art. 4, 13–20. Fassung: Aktuelle Version in Kraft seit: 01.12.2017 (Beschlussdatum: 25.09.2017).
- [145.53 Verordnung über den Anwaltstarif](https://ar.clex.ch/app/de/texts_of_law/145.53) — Art. 3, 8–12, 20–22. Fassung: Aktuelle Version in Kraft seit: 01.01.2019 (Beschlussdatum: 26.09.2017).

**Befunde:**

- Mittleres Honorar bei CHF 100’000: CHF 12’400 (Art. 9); Grundhonorar ohne Zuschläge CHF 9’300–15’500 (Art. 11). CAP: CHF 6’176.67–18’530, bei 50% CHF 12’353.33. Eine nahe Mitte bestätigt die abweichenden Grenzen nicht.
- Schlichtung Art. 13: CHF 50–200 für bis eine Stunde, zusätzlich CHF 100 pro weitere Stunde; ab CHF 100’000 verdoppelbar. CAP CHF 522.75 bei CHF 30’000 setzt eine nicht abgefragte Mehrdauer voraus.
- Summarhonorar 10–50%; schriftliche Rechtsmittel 20–50%, mündliche 40–75%. Effektive Barauslagen nach Art. 22, MWST-Zuschlag nach Art. 3. Keine allgemeine 3%-Pauschale in diesem Tarif.

**Offene Punkte:**

- Schlichtungsdauer, Gerichtstyp, mündliche Verhandlung, Zuschläge und effektive Spesen fehlen.
- Sonderverfahren und alle Ausnahmefälle nicht vollständig validiert.

**Nächster Schritt:** AR-Tarif eigenständig abbilden; Schlichtungsdauer und Rechtsmitteltyp erfassen.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 6'176.67–18'530; **12'353.33** | Grundbetrag CHF 12'400 | [Art.9 lit.d / Art.11](https://ar.clex.ch/app/de/texts_of_law/145.53); Grundhonorar ohne Zuschläge |

### BE – Bern

Die PKV und die VBRS-Richtlinien sind separat geprüft. Bei CHF 100’000 weichen die Schlichtungsgebühr und die untere Honorarmodellgrenze ab; bei Rechtsmitteln fehlen die Unterscheidung zur Beschwerde und die Regel für den bisherigen Anwalt.

**Untersucht:** Ordentlich/vereinfacht: Grundtarif und Stichprobe,Summarisch: Regelstruktur,Kantonale Rechtsmittel: Regelstruktur,Schlichtung: Grundregel,Parteientschädigung, Auslagen und MWST: Abgrenzung

- [VKD BSG161.12](https://www.belex.sites.be.ch/app/de/texts_of_law/161.12) — Art.4–8,35–40,44,46. Fassung: 01.05.2026.
- [VBRS Gebührenrichtlinien Zivil](https://www.zsg.justice.be.ch/content/dam/zsg_justice/dokumente/de/zivilrecht/vbrs-richtlinien-gerichtsgebuehren-zivil.pdf) — S.1–5,8. Fassung: 01.01.2026.
- [PKV BSG168.811](https://www.belex.sites.be.ch/app/de/texts_of_law/168.811) — Art.2,5–10. Fassung: 01.01.2012 (amtliche aktuelle Fassung).

**Befunde:**

- Schlichtung bei CHF 100’000: CAP 800, VBRS-Richtlinie 900; der gesetzliche Rahmen 100–1’000 bleibt vorbehalten.
- Honorar bei CHF 100’000: CAP 7’900–23’700, PKV Art. 5 dagegen 3’900–23’700. Der CAP-Mittelwert 15’800 ist kein gesetzlicher Mittelwert.
- Rechtsmittel mit bisherigem Anwalt: höchstens 50% des Honorars nach Art. 5; bei geringem Aufwand einer Beschwerde höchstens 20%. CAP-Maximum 14’220 entspricht 60% von 23’700 und überschreitet die gewöhnliche 50%-Obergrenze 11’850.
- Notwendige Auslagen kommen nach Art. 2 hinzu; MWST und Vorsteuerabzug sind fallbezogen separat zu prüfen. Gerichtskosten: Taxpunkte mit Grundwert CHF 1; Berufung (Art. 44 VKD) und Beschwerde (Art. 46 VKD) haben unterschiedliche Tarife.

**Offene Punkte:**

- Sämtliche Streitwertgrenzen, Sondergerichte und Zuschläge nicht abschliessend fallweise validiert.
- MWST-Behandlung bei Parteikosten nicht aus AmtlichkeitsentschädigungArt42KAG ableiten.

**Nächster Schritt:** PKV-Spannen, Rechtsmittelart und Anwaltswechsel getrennt modellieren; VBRS-Werte als Richtwerte kennzeichnen.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Schlichtung, conciliation, CHF 100'000 | –––; **800** | Grundbetrag CHF 900 | [VBRS S.2](https://www.zsg.justice.be.ch/content/dam/zsg_justice/dokumente/de/zivilrecht/vbrs-richtlinien-gerichtsgebuehren-zivil.pdf); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 7'900–23'700; **15'800** | Grundrahmen CHF 3'900–23'700 | [PKVArt5](https://www.belex.sites.be.ch/app/de/texts_of_law/168.811); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, berufung_2inst, CHF 100'000 | 2'370–14'220; **8'295** | Grundrahmen CHF ––11'850 | [PKVArt7; bisheriger Anwalt](https://www.belex.sites.be.ch/app/de/texts_of_law/168.811); Bisheriger Anwalt, keine ausserordentlichen Zuschläge |

### BL – Basel-Landschaft

Gerichts- und Anwaltstarif weichen vom Zürcher Faktormodell ab: Bei CHF 100’000 liegt das Modellhonorar über dem ordentlichen Grundrahmen. Mehrere Verfahren werden nach Zeitaufwand entschädigt; Auslagen und MWST sind separat geregelt.

**Untersucht:** Gerichts-Grundrahmen/Schlichtung/Berufung/Beschwerde und Anwalts-Streitwert-/Zeittarif gelesen; Auslagen/MWST ausdrücklich zugeordnet.

- [Verordnung über die Gebühren der Gerichte](https://bl.clex.ch/app/de/texts_of_law/170.31) — §§3,7–9. Fassung: Aktuelle Version in Kraft seit: 01.01.2021 (Beschlussdatum: 26.11.2020).
- [Tarifordnung für die Anwältinnen und Anwälte](https://bl.clex.ch/app/de/texts_of_law/178.112) — §§2–10,15–18. Fassung: Aktuelle Version in Kraft seit: 01.01.2014 (Beschlussdatum: 12.04.2013).

**Befunde:**

- Gericht CHF30000: Modell3752.50 über Grundrahmen500–3000 (§8 Abs1f). Besondere Erhöhungen §3 sind gesondert und im Tool nicht als Sachverhalt erfasst.
- Anwalt CHF100000: Modell13806.67 über Grundhonorar6000–10500 (§7 Abs1f), vor spezifischen Zuschlägen (§8). Historischer ZH-Faktor0,95 bildet die kantonale Skala nicht ab.
- §2 bestimmt Zeitaufwand u.a. für Beschwerde/Rekurs, vorsorgliche Verfügungen/provisorische Bauhandwerkerpfandrechte; §3 CHF200–350/h. Eine allgemeine Summarkurve ist unzureichend.
- Berufungsanwalt nach §10 ohne schriftliche Begründung50%, mit Begründung bis100%; Gericht Berufung §8 sinngemäss, Beschwerde200–10000 (§9).
- §§15–16 tatsächliche Auslagen/Kopiertarife, keine allgemeine3%-Pauschale; §17 MWST gesondert zusätzlich.

**Offene Punkte:**

- Zusätzliche Erhöhungs-/Ermässigungsfälle und Grenzwerte vollständig testen; Zeitaufwand je Verfahren fehlt.

**Nächster Schritt:** Kantonsspezifische Grundregeln mit getrennten Verfahrensarten, Instanzen und belegten Anpassungen implementieren; bis dahin als historisches Modell ausweisen. Musterfälle sind keine vollständige Tarifvalidierung.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 30'000 | 2'501.67–5'003.33; **3'752.5** | Grundrahmen CHF 500–3'000 | [§8 Abs1 lit.f Ziff2](https://bl.clex.ch/app/de/texts_of_law/170.31); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 6'903.33–20'710; **13'806.67** | Grundrahmen CHF 6'000–10'500 | [§7 Abs1 lit.f](https://bl.clex.ch/app/de/texts_of_law/178.112); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |

### BS – Basel-Stadt

Bei CHF 100’000 überschreiten sowohl die Gerichtsgebühr als auch das Anwaltshonorar des Modells die ordentlichen Grundrahmen. Der aktuelle Honorartarif unterscheidet zudem vereinfachte und verschiedene summarische Verfahren sowie Auslagen und MWST.

**Untersucht:** Aktuelle Grundrahmen von Gericht und Anwalt, summarische Unterarten, Rechtsmittel sowie Auslagen/MWST gelesen.

- [Reglement über die Gerichtsgebühren](https://www.gesetzessammlung.bs.ch/app/de/texts_of_law/154.810) — §§3–6,10–17. Fassung: Aktuelle Version in Kraft seit: 03.06.2021 (Beschlussdatum: 26.04.2021).
- [Reglement über das Honorar und die Entschädigung der berufsmässigen Vertretung im Gerichtsverfahren](https://www.gesetzessammlung.bs.ch/app/de/texts_of_law/291.400) — §§4–8,12,23–26. Fassung: Aktuelle Version in Kraft seit: 23.05.2024 (Beschlussdatum: 15.04.2024).

**Befunde:**

- CHF100000: Gericht Modell6750 vs Grundrahmen3000–6000 (§5 GGR); Anwalt Modell18200 vs4500–10000 (§5 HoR). Die geltenden Grundrahmen unterscheiden sich erheblich von den historischen Kurven.
- HoR §5 Abs2 reduziert im vereinfachten Verfahren nach Art243 Abs2 ZPO bei Streitwert über30000 das Grundhonorar um ein Drittel. §6 SchKG-Summarhonorar und §7 übrige Summarhonorare/Pfandrechte/Ausweisung separat.
- Gericht Berufung gleicher Grundrahmen (§12), Beschwerde Art319a ein- bis anderthalbfach (§13); HoR Rechtsmittelhälfte bis zweiDrittel, übrige Beschwerde nachZeit (§12).
- HoR §23 Auslagenpauschale maximal3% mit Mindestbetrag30, ausserordentliche Auslagen separat; §24 allfällige MWST zusätzlich. Modell-PKE enthält weder separate Auslagen noch MWST.
- HoR §26 Übergangsrecht unterscheidet erstinstanzliche Rechtshängigkeit und Versand schriftlicher Begründung fürs Rechtsmittel.

**Offene Punkte:**

- Kantonale Mietkostenbefreiung/Sonderregeln (§6 GGR i.V.m. Gerichtsgebührengesetz §2a) gesondert prüfen; alle Summarunterfälle/Grenzwerte offen.

**Nächster Schritt:** Kantonsspezifische Grundregeln mit getrennten Verfahrensarten, Instanzen und belegten Anpassungen implementieren; bis dahin als historisches Modell ausweisen. Musterfälle sind keine vollständige Tarifvalidierung.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 2'700–10'800; **6'750** | Grundrahmen CHF 3'000–6'000 | [§5 Abs1 GGR](https://www.gesetzessammlung.bs.ch/app/de/texts_of_law/154.810); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 4'550–31'850; **18'200** | Grundrahmen CHF 4'500–10'000 | [§5 Abs1 HoR](https://www.gesetzessammlung.bs.ch/app/de/texts_of_law/291.400); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |

### FR – Freiburg

Die amtliche Gebührenskala 130.16 ist zusätzlich zur Justizverordnung erfasst. Die Zürcher Faktorkurve bildet weder die Arbeitsgerichtsgebühren noch die globale oder stundenbezogene Parteientschädigung mit Zuschlägen, 5% Basisauslagen und separater MWST ab.

**Untersucht:** Ordentlich/vereinfacht: Grundtarif und Stichprobe,Summarisch: Regelstruktur,Kantonale Rechtsmittel: Regelstruktur,Schlichtung: Grundregel,Parteientschädigung, Auslagen und MWST: Abgrenzung

- [RJ130.11](https://bdlf.fr.ch/app/fr/texts_of_law/130.11) — Art.18–23. Fassung: 01.12.2025.
- [Gerichtliche Gebührenskala130.16](https://bdlf.fr.ch/app/fr/texts_of_law/130.16) — Art.1–3. Fassung: 01.02.2016 (amtliche aktuelle Fassung).
- [RJ130.11](https://bdlf.fr.ch/app/fr/texts_of_law/130.11) — Art.62–68,76ff. Fassung: 01.12.2025.

**Befunde:**

- Die bisher fehlende Skala 130.16 ist gefunden: bei CHF 75’000 allgemeiner Gerichtsrahmen 2’500–20’000, CAP dagegen 6’040–12’080.
- Arbeitsgericht bei CHF 30’001–100’000 grundsätzlich 50–3’000 nach Art. 22 RJ; die allgemeine CAP-Kurve unterscheidet dies nicht.
- Parteientschädigung: globale Festsetzung in den Fällen nach Art. 64 (vereinfachtes Verfahren bis CHF 30’000 gewöhnlich höchstens 6’000) oder detailliert CHF 250/Stunde plus Zuschläge nach Art. 66 und Anhang. CAP liefert bei CHF 30’000 maximal 12’000 ohne gesonderten Erhöhungsgrund.
- Auslagen nach Art. 68: Kopien, Porto und Telefon pauschal 5% der Basisentschädigung ohne Erhöhung; übrige notwendige Auslagen effektiv. MWST ist nach Art. 63 Abs. 4 separat.

**Offene Punkte:**

- Zuschläge nach Art. 66 und Anhang 2 sind noch nicht vollständig in Referenzfälle übertragen.
- Globale/detaillierte Festsetzung sowie Sondererhöhungen benötigen zusätzliche Fallangaben.

**Nächster Schritt:** Zürichfaktor 1.2 durch die kantonale Gerichtsskala ersetzen; globale/detaillierte PKE und Basisstunden/Zuschläge gesondert erfassen.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 75'000 | 6'040–12'080; **9'060** | Grundrahmen CHF 2'500–20'000 | [130.16Art2](https://bdlf.fr.ch/app/fr/texts_of_law/130.16); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Gericht, ordentlich_1inst, CHF 75'000 | 6'040–12'080; **9'060** | Grundrahmen CHF 50–3'000 | [RJArt22](https://bdlf.fr.ch/app/fr/texts_of_law/130.11); Tribunal des prud’hommes, keine besonderen Schwierigkeiten |
| Parteientschädigung, ordentlich_1inst, CHF 30'000 | 4'000–12'000; **8'000** | Grundrahmen CHF ––6'000 | [RJArt64(1)b](https://bdlf.fr.ch/app/fr/texts_of_law/130.11); Vereinfachtes Verfahren, keine Ausnahme/Sondererhöhung |

### GE – Genf

Der Honorarbasiswert bei CHF 100’000 stimmt als Einzelprobe; die Gerichtsgebühr liegt über dem gewöhnlichen Grundrahmen. Zusätzlich fehlen Genfer Sonderregeln zur Kostenfreiheit bei Mietsachen und zur fehlenden Parteientschädigung vor den Arbeitsgerichten sowie Auslagen/MWST bei der PKE.

**Untersucht:** Ordentlich/vereinfacht: Grundtarif und Stichprobe,Summarisch: Regelstruktur,Kantonale Rechtsmittel: Regelstruktur,Schlichtung: Grundregel,Parteientschädigung, Auslagen und MWST: Abgrenzung

- [RTFMC E1 05.10](https://silgeneve.ch/legis/data/rsg_e1_05p10.htm) — Art.15,17,26,35–40,68–71. Fassung: 01.07.2025.
- [RTFMC E1 05.10](https://silgeneve.ch/legis/data/rsg_e1_05p10.htm) — Art.84–90. Fassung: 01.07.2025.
- [LaCC E1 05](https://silgeneve.ch/legis/data/rsg_e1_05.htm) — Art.19,22–26. Fassung: 04.07.2026.

**Befunde:**

- Ordentlich bei CHF 100’000: CAP 5’000–16’000, berechnet 10’500, statt Grundrahmen 2’000–8’000. Schlichtung 200 entspricht Art. 15.
- Honorar bei CHF 100’000: Basis 9’700 + 6% × 20’000 = 10’900; mit ±10% ergibt sich 9’810–11’990. Diese Einzelprobe stimmt mit CAP überein.
- LaCC Art. 25: notwendige Auslagen grundsätzlich 3% zusätzlich; Art. 26: festgesetzte PKE inkl. MWST. CAP rechnet bei gegnerischer PKE nur das Grundhonorar.
- LaCC Art. 22: keine Kosten in der Mietgerichtsbarkeit; keine PKE vor den Prud’hommes. RTFMC Art. 69/71 und LaCC Art. 19 unterscheiden bei den Arbeitsgerichtskosten CHF 75’000 in erster und CHF 50’000 in zweiter Instanz. Diese Sonderregeln fehlen.

**Offene Punkte:**

- Gerichtstyp, Mietgerichtsbarkeit und arbeitsrechtliche Zuständigkeit sind nicht als Eingabe differenziert.
- Nicht sämtliche Tarifgrenzen, Zuschläge, Reduktionen sowie Summar-/Nicht-Endentscheidregeln durch Referenzfälle geprüft.

**Nächster Schritt:** Genfer Sonderregeln zuerst bei der Anwendbarkeit erfassen; eigenständige Gerichtsrahmen und PKE mit Auslagen/MWST verwenden.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 5'000–16'000; **10'500** | Grundrahmen CHF 2'000–8'000 | [RTFMCArt17](https://silgeneve.ch/legis/data/rsg_e1_05p10.htm); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 9'810–11'990; **10'900** | Grundbetrag CHF 10'900 | [RTFMCArt85](https://silgeneve.ch/legis/data/rsg_e1_05p10.htm); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Schlichtung, conciliation, CHF 100'000 | –––; **200** | Grundbetrag CHF 200 | [RTFMCArt15](https://silgeneve.ch/legis/data/rsg_e1_05p10.htm); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### GL – Glarus

Die Gerichtsgebührenrahmen sind belegt, die Zürcher Honorarableitung hingegen nicht. Bei arbeitsrechtlichen Streitigkeiten bis CHF 30’000 tragen die Parteien grundsätzlich ihre eigenen Parteikosten; die kantonale Ausnahme gilt auch im Berufungsverfahren. Diese Parteikostenregel ist jetzt für beide kantonalen Instanzen umgesetzt; eigene Honorare bleiben bestehen.

**Untersucht:** Amtliche Gerichtsgebühren: Schlichtung, erste Instanz, Summarverfahren, kantonale Rechtsmittel,Amtliche Grundlage der Parteientschädigung: Regelstruktur und ausgewählte Referenzwerte, Spesen/MWST soweit belegt

- [III A/5 Verordnung zu den Kosten im Zivil- und Strafprozess](https://gesetze.gl.ch/app/de/texts_of_law/III-A.5) — Art. 1–3, 10. Fassung: Aktuelle Version in Kraft seit: 01.01.2026 (Beschlussdatum: 18.02.2026).
- [III C/1 Einführungsgesetz zur Schweizerischen Zivilprozessordnung](https://gesetze.gl.ch/app/de/texts_of_law/III-C.1) — EG ZPO Art. 20 Abs. 1–3. Fassung: Aktuelle Version in Kraft seit: 01.07.2022 (Beschlussdatum: 05.09.2021).
- [Obergericht GL, OG.2016.00053 vom 07.08.2020](https://findinfo.gl.ch/cgi-bin/nph-omniscgi.exe?Aufruf=getMarkupDocument&OmnisClass=rtFindinfoWebHtmlService&OmnisLibrary=JURISWEB&OmnisPlatform=WINDOWS&OmnisServer=JURISWEB%2C7000&Parametername=WEB&Schema=GLWEB&Source=&Template=simple%2Fsearch_result_document.html&W10_KEY=218274&WebServerScript=%2Fcgi-bin%2Fnph-omniscgi.exe&WebServerUrl=&cSprache=DE&nF30_KEY=1316&nTrefferzeile=7) — IV.1; bestätigt Art. 20 Abs. 3 EG ZPO auch für Berufungsverfahren. Fassung: 07.08.2020, aufgerufen 23.09.2026.
- [GS III I/5 Tarif für öffentliche Verteidigung und unentgeltliche Rechtsvertretung](https://gesetze.gl.ch/app/de/texts_of_law/III-I.5) — Art. 1–3, 8; KEIN allgemeiner privater Honorartarif. Fassung: 01.01.2008.

**Befunde:**

- Gerichtsgebühr bei CHF 100’000: CHF 500–10’000 pro Instanz (Art. 3). CAP CHF 7’437.50 liegt darin, bestätigt aber keine Zürcher Tarifableitung.
- EG ZPO Art. 20 Abs. 3: Bei Arbeitsstreitigkeiten bis CHF 30’000 trägt jede Partei eigene Parteikosten; Ausnahme mutwillige Prozessführung. CAP berechnet dennoch gegnerische PKE. OG.2016.00053 vom 07.08.2020, IV.1 bestätigt den Ausschluss auch in der Berufung.
- PKE richtet sich nach notwendigem Zeitaufwand, Streit- oder Interessenwert und Schwierigkeit. GS III I/5 betrifft unentgeltliche Vertretung; dieser Tarif darf nicht pauschal als gewöhnlicher PKE-Tarif verwendet werden.
- **Behoben:** Umgesetzt: gegnerische PKE bei arbeitsrechtlichen Streitigkeiten mit ursprünglichem Streitwert bis CHF 30’000 in beiden kantonalen Instanzen auf null; eigene Honorare und Bundesgericht unverändert. Keine mutwillige Prozessführung angenommen.

**Offene Punkte:**

- Allgemeiner ergänzender Anwaltstarif samt Spesen/MWST-Praxis nicht abschliessend gefunden; Art. 20 Abs. 2 delegiert dessen Erlass.
- Grenzfall: ursprünglicher Erstinstanzstreitwert über CHF 30’000, später tieferer Rechtsmittelstreitwert für PKE separat prüfen.

**Nächster Schritt:** Arbeitsrechtliche PKE-Ausnahme begrenzt umsetzen; übrige Honorare weiterhin ungeprüft ausweisen.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 4'958.33–9'916.67; **7'437.5** | Grundrahmen CHF 500–10'000 | [Art.3 Abs.1 lit.b](https://gesetze.gl.ch/app/de/texts_of_law/III-A.5); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| undefined, ordentlich_1inst, CHF 30'000 | 2'833.33–8'500; **5'666.67** | Grundbetrag CHF 0 | [EG ZPO Art.20 Abs.3](https://gesetze.gl.ch/app/de/texts_of_law/III-C.1); Keine mutwillige Prozessführung; eigene Honorare bleiben |

### GR – Graubünden

Die Gerichtsordnung 2025 unterscheidet Verfahren und Rechtsmittel deutlich. Die normale Schlichtungsgebühr und der vereinfachte Grundrahmen werden in Referenzfällen überschritten; die Parteientschädigung richtet sich nach angemessenem Aufwand und Vereinbarung.

**Untersucht:** Amtliche Gerichtsgebühren: Schlichtung, erste Instanz, Summarverfahren, kantonale Rechtsmittel,Amtliche Grundlage der Parteientschädigung: Regelstruktur und ausgewählte Referenzwerte, Spesen/MWST soweit belegt

- [320.210 Verordnung über die Gerichtsgebühren in Zivilverfahren](https://www.gr-lex.gr.ch/app/de/texts_of_law/320.210) — Art. 1–5, 7, 10–14. Fassung: Aktuelle Version in Kraft seit: 01.01.2025 (Beschlussdatum: 02.01.2025).
- [310.250 Verordnung über die Bemessung des Honorars der Rechtsanwältinnen und Rechtsanwälte](https://www.gr-lex.gr.ch/app/de/texts_of_law/310.250) — Art. 1–4, 7. Fassung: Aktuelle Version in Kraft seit: 01.01.2011 bis: 31.12.2026 (Beschlussdatum: 21.12.2010).

**Befunde:**

- Schlichtung Art. 2: CHF 100–500; Entscheid/Urteilsvorschlag CHF 300–3’000; besonders aufwendig bis doppelt. CAP CHF 1’537.50 bei CHF 100’000 überschreitet die gewöhnliche Schlichtung.
- Vereinfachtes Verfahren Art. 4: höchstens CHF 8’000 ohne besonderen Aufwand. CAP CHF 9’875 bei CHF 30’000 wegen gemeinsamer Kurve für ordentlich/vereinfacht.
- PKE nach berechtigter Rechnung und üblichem vereinbartem Stundenansatz CHF 210–270 sowie angemessenem Interessenwertzuschlag. CAP CHF 36’333.33 bei CHF 100’000 folgt daraus nicht. Die veröffentlichte HV-Version ab Januar 2027 gilt am Prüftag noch nicht.

**Offene Punkte:**

- Notwendige Stunden, Honorarvereinbarung und Interessenwertzuschlag fehlen.
- Spesen/MWST für reguläre PKE sowie konkrete Gerichtspraxis noch zu prüfen.

**Nächster Schritt:** Eigene Gerichtsrahmen und aufwandbezogene PKE; kommende HV-Änderung 2027 separat behandeln.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Schlichtung, conciliation, CHF 100'000 | –––; **1'537.5** | Grundrahmen CHF 100–500 | [VGZ Art.2 Abs.1](https://www.gr-lex.gr.ch/app/de/texts_of_law/320.210); Gewöhnliche Schlichtung ohne Entscheid/Urteilsvorschlag/besonderen Aufwand |
| Gericht, ordentlich_1inst, CHF 30'000 | 6'583.33–13'166.67; **9'875** | Grundrahmen CHF 1'000–8'000 | [VGZ Art.4 Abs.1](https://www.gr-lex.gr.ch/app/de/texts_of_law/320.210); Einzelrichter ohne besonderen Aufwand; CAP verwendet dieselbe Kurve für ordentlich/vereinfacht |

### JU – Jura

Gerichtstarif, Honorartarif und der seit 2025 geltende Taxpunktwert von CHF 1.05 sind belegt. Der Zürcher Faktor bildet die kantonalen Rahmen, Spezialgerichte und Rechtsmittelreduktionen nicht ab; Auslagen und MWST sind beim Parteikostenersatz zusätzlich zu berücksichtigen.

**Untersucht:** Ordentlich/vereinfacht: Grundtarif und Stichprobe,Summarisch: Regelstruktur,Kantonale Rechtsmittel: Regelstruktur,Schlichtung: Grundregel,Parteientschädigung, Auslagen und MWST: Abgrenzung

- [DEJ176.511](https://rsju.jura.ch/fr/viewdocument.html?download=1&id=34172&idn=20021) — Art.4–6,9,19–22. Fassung: letzte dokumentierte Änderung01.01.2024.
- [Indexierung176.210.12](https://rsju.jura.ch/fr/viewdocument.html?download=1&id=39138&idn=20021) — Art.1–2. Fassung: 01.01.2025.
- [OTar188.61](https://rsju.jura.ch/fr/viewdocument.html?detectnav=1&download=1&id=27021) — Art.3,6–8,10–15. Fassung: letzte dokumentierte Änderung01.09.2015; aktuellerSammlungsdownload.

**Befunde:**

- Taxpunkt CHF 1.05 seit 2025 bestätigt. Bei CHF 75’000: allgemeiner Gerichtsrahmen 4’000–30’000 Punkte = CHF 4’200–31’500; CAP dagegen 6’040–12’080.
- Separate Miet- und Arbeitsgerichtsrahmen; summarisch 200–4’000 Punkte, Schlichtung 200–1’000 Punkte; Rechtsmittel 30–150% des erstinstanzlichen Tarifs.
- PKE bei CHF 75’000: 3’800–22’900 statt CAP 7’400–22’200. Summarisch 30–60%; Rechtsmittel mit gleichem Anwalt 30–50%, bei Entscheid nur aufgrund der Akten ohne Verhandlung/neue Schriftsätze bis 20%.
- Grundsatz CHF 270/Stunde gilt unter Vorbehalt von Art. 11/13 für vermögensrechtliche PKE; Auslagen effektiv und MWST zusätzlich. Der Zürcher Faktor 1.2 ist keine Umsetzung dieses Tarifs.

**Offene Punkte:**

- Vollständige Versionshistorie, Spezialzuständigkeiten und Übergangsfälle nicht abschliessend geprüft.
- Keine vollständige Referenzfallabdeckung sämtlicher Punktestufen.

**Nächster Schritt:** Punktwertversion separat führen; Gerichtstyp und PKE-Stufen mit Rechtsmittelreduktionen eigenständig modellieren.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 75'000 | 6'040–12'080; **9'060** | Grundrahmen CHF 4'200–31'500 | [DEJArt19(1);176.210.12Art1](https://rsju.jura.ch/fr/viewdocument.html?download=1&id=34172&idn=20021); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, ordentlich_1inst, CHF 75'000 | 7'400–22'200; **14'800** | Grundrahmen CHF 3'800–22'900 | [OTarArt13(1)a](https://rsju.jura.ch/fr/viewdocument.html?detectnav=1&download=1&id=27021); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### LU – Luzern

Die Modelluntergrenze bei CHF 100’000 ist für Gericht und Anwalt höher als der ordentliche Tarifrahmen. Luzern unterscheidet ordentlich und vereinfacht; zusätzlich sind die Auslagenpauschalen je Instanz gedeckelt und seit 2026 gilt ein neuer Honorar-Referenzwert.

**Untersucht:** Gerichtsrahmen ordentlich/vereinfacht/summarisch, Rechtsmittel und Verknüpfung der Anwaltsgebühr mit Gerichtsgebührenrahmen gelesen.

- [Verordnung über die Kosten in Zivil-, Straf- und verwaltungsgerichtlichen Verfahren](https://srl.lu.ch/app/de/texts_of_law/265) — §§1–10,30–33. Fassung: Aktuelle Version in Kraft seit: 01.01.2026 (Beschlussdatum: 11.11.2025).
- [Weisung vom 27. November 2025 betreffend Referenzwert](https://gerichte.lu.ch/-/media/Gerichte/Dokumente/rechtsprechung/Weisungvom27November2025betreffenddenReferenzwertzurGebhrenbemessungbeiberufsmssigerVertretung.pdf?rev=86c29074dc3f4689b6afb0b8574f4cc7) — Ziff.1–3. Fassung: 01.01.2026.

**Befunde:**

- Ordentlich CHF100000: gesetzlicher Gerichtsrahmen2500–8000 (§5), Modell5000–8000. Vereinfachtes Verfahren bei gleichem Streitwert in einschlägigen Spezialmaterien2000–5000 (§6), im Tool nicht getrennt.
- §31 Abs1 berufsmässige Vertretung75–150% des Gebührenrahmens nach§§4–8; bei ordentlichem CHF100000 daraus1875–12000, Modell3750–12000. ZweiteInstanz50–120% nach§31 Abs2.
- §33 Auslagen3% möglich, aber höchstens500 vorerster und300 vorRechtsmittelinstanz; tatsächliche Auslagen alternativ. Pauschale ohne Deckel bildet dies nicht ab.
- §2 Abs1bis mit Weisung27.11.2025: Referenz-Stundenwert ab01.01.2026 CHF250 zzgl.MWST statt230, bei Altleistungen230. Rahmenbemessung bleibt bestehen.

**Offene Punkte:**

- Ordentlich/vereinfacht müssen auswählbar werden; konkrete Gebührenbemessung und Referenzwert berücksichtigen; MWST auf PKE fallbezogen weiter prüfen. Mittelspaltenanomalien der historischen Daten bleiben ungeklärt.

**Nächster Schritt:** Kantonsspezifische Grundregeln mit getrennten Verfahrensarten, Instanzen und belegten Anpassungen implementieren; bis dahin als historisches Modell ausweisen. Musterfälle sind keine vollständige Tarifvalidierung.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 5'000–8'000; **6'500** | Grundrahmen CHF 2'500–8'000 | [§5 Abs2 lit.b](https://srl.lu.ch/app/de/texts_of_law/265); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 3'750–12'000; **7'875** | Grundrahmen CHF 1'875–12'000 | [§31 Abs1 i.V.m.§5 Abs2 lit.b](https://srl.lu.ch/app/de/texts_of_law/265); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |

### NE – Neuenburg

Die aktuellen Grundformeln ergeben bei CHF 100’000 andere Gerichts- und Schlichtungskosten als das Modell; auch dessen Honorarmodellobergrenze übersteigt den gewöhnlichen Tarif. Wohnraummietverfahren sind kantonal kostenfrei; Auslagen und MWST benötigen eine eigene Behandlung.

**Untersucht:** Ordentlich/vereinfacht: Grundtarif und Stichprobe,Summarisch: Regelstruktur,Kantonale Rechtsmittel: Regelstruktur,Schlichtung: Grundregel,Parteientschädigung, Auslagen und MWST: Abgrenzung

- [LTFrais164.1](https://rsn.ne.ch/DATA/program/books/rsne/pdf/1641.pdf) — Art.6–13,34,56–57. Fassung: 01.04.2023.
- [LTFrais164.1](https://rsn.ne.ch/DATA/program/books/rsne/pdf/1641.pdf) — Art.58–65. Fassung: 01.04.2023.

**Befunde:**

- Bei CHF 100’000: ordentliche Grundformel 4’000 + 3% × 70’000 = 6’100, CAP 8’750; summarisch 2’000 + 1.5% × 70’000 = 3’050, CAP 2’625. Schlichtung 1’300 statt CAP 615.
- PKE bei CHF 100’000: gewöhnliche Obergrenze 15’000 exkl. MWST; CAP-Maximum 21’800. Art. 61 erlaubt begründete Ausnahmen, nicht eine pauschale Überschreitung.
- Auslagen: Reise effektiv; Porto, Kopien und Telefon effektiv oder 10% des Honorars. Die tatsächliche Honorarvereinbarung wird gemäss Art. 65 nicht durch diesen Tarif geregelt.
- Art. 56 befreit Wohnraummietsachen von Gerichtskosten; Art. 57/115 ZPO bleibt vorbehalten. CAP unterscheidet Wohn- und Geschäftsmiete nicht.

**Offene Punkte:**

- Die obere Stufenbeschriftung der Art.-13-PDF-Tabelle ist auffällig; vor Umsetzung anhand Originalbild und Rechtsauslegung klären.
- Sonderregeln, Befreiungsvoraussetzungen und Ermessensabweichungen benötigen weitere Fallmerkmale.

**Nächster Schritt:** Grundformeln und Obergrenzen eigenständig abbilden; Wohnmiete ergänzen; tatsächliches Honorar und Parteientschädigung trennen.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 5'833.33–11'666.67; **8'750** | Grundbetrag CHF 6'100 | [Art12](https://rsn.ne.ch/DATA/program/books/rsne/pdf/1641.pdf); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Gericht, summarisch, CHF 100'000 | 1'750–3'500; **2'625** | Grundbetrag CHF 3'050 | [Art13](https://rsn.ne.ch/DATA/program/books/rsne/pdf/1641.pdf); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Schlichtung, conciliation, CHF 100'000 | –––; **615** | Grundbetrag CHF 1'300 | [Art11](https://rsn.ne.ch/DATA/program/books/rsne/pdf/1641.pdf); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 7'266.67–21'800; **14'533.33** | Grundrahmen CHF ––15'000 | [Art59](https://rsn.ne.ch/DATA/program/books/rsne/pdf/1641.pdf); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### NW – Nidwalden

Bei CHF 100’000 überschreitet die Modell-Gerichtsgebühr den ordentlichen Grundrahmen. Der einzelne Honorarwert liegt zwar im Rahmen, die Modellgrenzen stimmen aber nicht; Rechtsmittel, effektive Auslagen und MWST verlangen eigene Regeln.

**Untersucht:** Schlichtung, Kantonsgericht, Berufung/Beschwerde, Anwaltshonorar, Auslagen/MWST gelesen.

- [Gesetz über die Kosten im Verfahren vor den Gerichten und den Justizbehörden](https://gesetze.nw.ch/app/de/texts_of_law/261.2) — Art.2–8,31–37,42–44,49–54. Fassung: Aktuelle Version in Kraft seit: 01.01.2016 (Beschlussdatum: 27.05.2015).

**Befunde:**

- CHF100000: Gericht Modell7000 vs Grundrahmen2500–6000 (Art7). Anwalt Modell11626.67 liegt im Grundrahmen4000–13000 (Art42), doch Modellspanne5813.33–17440 bildet die gesetzlichen Endpunkte nicht ab.
- Gericht Berufung Erstinstanztarif um einDrittel reduziert mindestens500; Beschwerde300–4000 (Art8). Anwalt Berufung20–60% mindestens500 (Art43); Beschwerde eigene RegelArt44.
- Art31 enthält notwendige Auslagen und MWST ausdrücklich als separate Bestandteile der Anwaltskosten. Art52–53 effektive Barauslagen/Kopien, Art54 ErsatzMWST; keine allgemeine3%-Pauschale.
- Bei Missverhältnis zumAufwand Art34 Zeithonorar220–250/h statt blosser Streitwertkurve.

**Offene Punkte:**

- Summarische Verfahrenszuordnung und sämtliche Stufen/Grenzen noch vollständig prüfen; Tarifwert innerhalbRahmen ist keine Validierung.

**Nächster Schritt:** Kantonsspezifische Grundregeln mit getrennten Verfahrensarten, Instanzen und belegten Anpassungen implementieren; bis dahin als historisches Modell ausweisen. Musterfälle sind keine vollständige Tarifvalidierung.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 4'666.67–9'333.33; **7'000** | Grundrahmen CHF 2'500–6'000 | [Art7 Abs1 Ziff5](https://gesetze.nw.ch/app/de/texts_of_law/261.2); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 5'813.33–17'440; **11'626.67** | Grundrahmen CHF 4'000–13'000 | [Art42 Abs1 Ziff5](https://gesetze.nw.ch/app/de/texts_of_law/261.2); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |

### OW – Obwalden

Bei CHF 100’000 liegen die Modellwerte für Gericht und Anwalt über den ordentlichen Grundrahmen. Der Kanton unterscheidet Gericht und Gerichtspräsidium sowie Berufung und Beschwerde; das Zürcher Faktormodell bildet diese Unterschiede nicht ab.

**Untersucht:** Gerichtsinstanz/Präsidium und Rechtsmittelrahmen; ordentliche/summarische Anwaltsgebühr und Auslagen gelesen.

- [Gebührenordnung für die Rechtspflege](https://gdb.ow.ch/app/de/texts_of_law/134.15) — Art.3–4a,8–14,31–36,41–42,45. Fassung: Aktuelle Version in Kraft seit: 01.03.2015 (Beschlussdatum: 04.12.2014).

**Befunde:**

- CHF100000: Kantonsgericht Grundrahmen2000–6000 (Art12), Modell7000; Anwalt Grundrahmen3000–11000 (Art35), Modell11626.67. Gesonderte Zuschläge bleiben vorbehalten.
- Gerichtspräsidium Art9 anderer Rahmen (bei100000:300–4000); Zuständigkeit wird vom Modell nicht abgefragt. Berufung70–100% des einschlägigen Erstinstanztarifs, Beschwerde eigene Rahmen (Art14).
- Anwalt summarisch400–5000, bei sehrhohemWert bis15000 (Art35a); Rechtsmittel20–100% mit Mindestbetrag500 (Art36).
- Auslagen tatsächlich gemäss Art42; keine allgemeine3%-Regel im gelesenen Tarif.

**Offene Punkte:**

- Gerichtszuständigkeit und summarische Unterarten vollständig zuordnen; MWST-Praxis zusätzlich verifizieren.

**Nächster Schritt:** Kantonsspezifische Grundregeln mit getrennten Verfahrensarten, Instanzen und belegten Anpassungen implementieren; bis dahin als historisches Modell ausweisen. Musterfälle sind keine vollständige Tarifvalidierung.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 4'666.67–9'333.33; **7'000** | Grundrahmen CHF 2'000–6'000 | [Art12 Abs1 Ziff2 (Kantonsgericht)](https://gdb.ow.ch/app/de/texts_of_law/134.15); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 5'813.33–17'440; **11'626.67** | Grundrahmen CHF 3'000–11'000 | [Art35 Abs1 Ziff3](https://gdb.ow.ch/app/de/texts_of_law/134.15); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |

### SG – St. Gallen

Die aktuellen Gerichts- und Honorarvorschriften sind belegt. Ein Gerichtsgebühren-Referenzfall überschreitet den Grundrahmen; auch die historischen Honorarformeln, Spesen und Rechtsmittelansätze brauchen eine eigene Aktualisierung.

**Untersucht:** Amtliche Gerichtsgebühren: Schlichtung, erste Instanz, Summarverfahren, kantonale Rechtsmittel,Amtliche Grundlage der Parteientschädigung: Regelstruktur und ausgewählte Referenzwerte, Spesen/MWST soweit belegt

- [941.12 Gerichtskostenverordnung](https://www.gesetzessammlung.sg.ch/app/de/texts_of_law/941.12) — Art. 6, 8–13. Fassung: Aktuelle Fassung in Vollzug seit: 01.07.2026 (Erlassdatum: 05.12.2025).
- [963.75 Honorarordnung](https://www.gesetzessammlung.sg.ch/app/de/texts_of_law/963.75) — Art. 14–18, 25–29, 30bis. Fassung: Aktuelle Fassung in Vollzug seit: 01.01.2019 (Erlassdatum: 28.11.2018).

**Befunde:**

- Kreisgericht als Kollegialgericht: CHF 500–6’000 bei CHF 30’000 (Art. 10); CAP CHF 12’000. Streitwerterhöhung erst über CHF 50’000; aussergewöhnlicher Aufwand nach Art. 6 bleibt vorbehalten.
- HonO Art. 14: mittleres Honorar CHF 6’200 bei CHF 30’000 (CAP CHF 5’540), CHF 12’500 bei CHF 100’000 (CAP CHF 12’400). Art. 17 erlaubt derzeit ±50%; Modellgrenzen entsprechen ±25%.
- Summarhonorar 10–60%; Rechtsmittel schriftlich 20–50%, mündlich 40–75%. Spesenpauschale 4%, höchstens CHF 1’000. MWST nur soweit anfallend auf begründeten Antrag.

**Offene Punkte:**

- Gerichtstyp, aussergewöhnlicher Aufwand, Auslagen und MWST-Antrag fehlen.
- Übergangsrecht nach Art. 30bis separat berücksichtigen.

**Nächster Schritt:** SG-Gerichts- und Honorarregeln einschliesslich Nebenpositionen eigenständig aktualisieren.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 30'000 | 4'000–20'000; **12'000** | Grundrahmen CHF 500–6'000 | [GKV Art.10 Ziff.121, Art.11](https://www.gesetzessammlung.sg.ch/app/de/texts_of_law/941.12); Kreisgerichtkollegial;kein aussergewöhnlicher Aufwand |
| Parteientschädigung, ordentlich_1inst, CHF 30'000 | 4'155–6'925; **5'540** | Grundbetrag CHF 6'200 | [HonO Art.14 lit.b,Art.17](https://www.gesetzessammlung.sg.ch/app/de/texts_of_law/963.75); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### SH – Schaffhausen

Die gesetzlichen Gerichtsrahmen sind bestätigt; ein Wert darin bestätigt die Zürcher Kurve nicht. Die Parteientschädigung beruht auf angemessener Rechnung und Honorarvereinbarung, nicht auf einem Zürcher Streitwertfaktor.

**Untersucht:** Amtliche Gerichtsgebühren: Schlichtung, erste Instanz, Summarverfahren, kantonale Rechtsmittel,Amtliche Grundlage der Parteientschädigung: Regelstruktur und ausgewählte Referenzwerte, Spesen/MWST soweit belegt

- [173.200 Justizgesetz](https://rechtsbuch.sh.ch/app/de/texts_of_law/173.200) — Art. 81–83; Art. 86. Fassung: Aktuelle Version in Kraft seit: 01.05.2026 (Beschlussdatum: 15.12.2025).

**Befunde:**

- Gerichtsgebühr bei CHF 100’000: CHF 500–25’000 je Instanz. CAP CHF 7’875 liegt darin; kein Nachweis für Zürich × 0,90.
- Summarisch höchstens halbe Gebühr; ohne schriftliche Begründung zwei Drittel (Art. 83).
- Art. 86: PKE auf Basis eines üblichen vereinbarten Ansatzes, angemessenen notwendigen Aufwands und Bedeutung. Vollständige Honorarvereinbarung frühzeitig einreichen. CAP CHF 13’080 bei CHF 100’000 lässt sich daraus nicht ableiten.

**Offene Punkte:**

- Keine verifizierte pauschale Spesen/MWST-Regel für gewöhnliche PKE.
- Kantonale Praxis zu Stundenansätzen und konkrete Aufwandsszenarien fehlen.

**Nächster Schritt:** PKE aufwandsbasiert modellieren; Gerichtsrahmen und Ermässigungen getrennt offenlegen.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 5'250–10'500; **7'875** | Grundrahmen CHF 500–25'000 | [JGArt83Abs1litc](https://rechtsbuch.sh.ch/app/de/texts_of_law/173.200); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### SO – Solothurn

Solothurn verwendet eigene Gerichtsgebührenrahmen und bemisst die Parteientschädigung nach notwendigem Aufwand. Der Zürcher Faktor 0,90 bildet diese Regeln nicht ab. Teuerungsweisungen für Stundenansätze müssen zusätzlich geprüft werden.

**Untersucht:** Amtliche Grundregeln und ausgewählte numerische Referenzfälle; keine vollständige Prüfung aller Sonderfälle.

- [Gebührentarif BGS 615.11](https://bgs.so.ch/app/de/texts_of_law/615.11) — §§ 3, 144–145. Fassung: 01.03.2026.
- [Parteientschädigung BGS 615.11](https://bgs.so.ch/app/de/texts_of_law/615.11) — § 160. Fassung: 01.03.2026.

**Befunde:**

- Bei CHF 100’000 liegt die Gerichtsgebühr grundsätzlich bei CHF 800–8’000 (§ 145). CAP verwendet 5’250–10’500, bei 50% CHF 7’875. Der Einzelwert liegt im Rahmen, die Modellgrenzen stimmen nicht.
- § 160 bemisst die Parteientschädigung nach erforderlichem Aufwand und Honorarnote. Gesetzlicher Basisansatz 230–330 CHF/h zuzüglich MWST; Abs. 4 verlangt Berücksichtigung der Teuerungsweisungen. Streitwertkurve CHF 13’080 ist kein Ersatz für diesen Nachweis.

**Offene Punkte:**

- Aktuelle Teuerungsweisungen und tatsächliche Stunden fehlen; Sonderfälle, Auslagen und jede Streitwertgrenze noch nicht vollständig geprüft.

**Nächster Schritt:** Eigenständige kantonale Tarifregeln und benötigte Eingaben implementieren; historische Modellkurve bis dahin nicht als geltenden Tarif behandeln.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 5'250–10'500; **7'875** | Grundrahmen CHF 800–8'000 | [§ 145](https://bgs.so.ch/app/de/texts_of_law/615.11); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### SZ – Schwyz

Schwyz unterscheidet Einzelrichter, Bezirksgericht und Rechtsmittel sowie eigene Anwaltstarife. Das gefundene Anwaltstarif-PDF trägt den Stand 2015; seine Aktualität ist noch zu bestätigen. Pauschale Parteientschädigungen enthalten laut § 2 die MWST.

**Untersucht:** Amtliche Grundregeln und ausgewählte numerische Referenzfälle; keine vollständige Prüfung aller Sonderfälle.

- [Gebührenordnung SRSZ 173.111](https://www.sz.ch/public/upload/assets/32452/173_111.pdf) — §§ 31–35. Fassung: Sammlung 01.02.2026.
- [Gebührentarif für Rechtsanwälte SRSZ 280.411](https://www.sz.ch/public/upload/assets/5862/280_411.pdf) — §§ 1–2, 8–12, 16–17. Fassung: PDF Sammlung 01.01.2015; Aktualität nicht abschliessend bestätigt.

**Befunde:**

- Gefundener Anwaltstarif § 8: CHF 100’000 Grundhonorar 3’300–9’250; CAP 6’540–19’620, bei 50% CHF 13’080. Wegen offener Aktualitätsbestätigung nur historisch belegter Vergleich.
- § 10 summarisch 300–4’800; CAP bei CHF 100’000 CHF 7’187.46. §§ 11/12 unterscheiden Berufung (20–60%) und Beschwerde (180–2’400). Ausnahmen nach § 16 separat. Gerichtsgebühren enthalten zusätzliche Kanzleipositionen (§ 32).

**Offene Punkte:**

- Aktualität des Anwaltstarifs, genaue Gerichtsbesetzung/Kanzleipositionen und besondere Verfahren offen.

**Nächster Schritt:** Eigenständige kantonale Tarifregeln und benötigte Eingaben implementieren; historische Modellkurve bis dahin nicht als geltenden Tarif behandeln.


### TG – Thurgau

Seit 2025 gilt ein neuer Anwaltstarif mit gesetzlicher Streitwertinterpolation. Die Referenzfälle zeigen Abweichungen bei Gerichtsgebühr und Honorar; zudem fehlen die Spesenobergrenze und die Unterscheidung alter, bereits hängiger Instanzen.

**Untersucht:** Amtliche Gerichtsgebühren: Schlichtung, erste Instanz, Summarverfahren, kantonale Rechtsmittel,Amtliche Grundlage der Parteientschädigung: Regelstruktur und ausgewählte Referenzwerte, Spesen/MWST soweit belegt

- [638.1 Verordnung des Grossen Rates über die Gebühren der Strafverfolgungs- und Gerichtsbehörden](https://www.rechtsbuch.tg.ch/app/de/texts_of_law/638.1) — §§ 3, 7, 8, 11, 13. Fassung: Aktuelle Version in Kraft seit: 01.01.2022 (Beschlussdatum: 24.03.2021).
- [176.31 Anwaltstarif in Zivil- und Strafsachen](https://www.rechtsbuch.tg.ch/app/de/texts_of_law/176.31) — §§ 1–7, 11, 13–15, 17. Fassung: Aktuelle Version in Kraft seit: 01.01.2025 (Beschlussdatum: 11.12.2024).

**Befunde:**

- Gerichtskosten bei CHF 100’000: CHF 1’000–4’000 (§ 11); CAP CHF 4’375 überschreitet den Grundrahmen ohne besonderen Aufwand.
- Neuer AnwT ab 01.01.2025: Grundhonorar CHF 10’000 bei CHF 100’000 nach gesetzlicher Interpolation (§ 5); CAP CHF 7’266.67. Summarisch 10–60%; Berufung 1/2 oder 2/3, Beschwerde 1/3–1/2; bei neuer Vertretung in zweiter Instanz keine Reduktion.
- Spesen 3%, höchstens CHF 800 (§ 15); allfällige MWST zusätzlich (§ 1). Nach § 17 gilt für bereits hängige Instanzen der bisherige Tarif. Berechnungsdatum allein genügt nicht.

**Offene Punkte:**

- Instanzbeginn, Anwaltswechsel, Zahl der Schriftenwechsel und Zuschläge fehlen.
- Übergangsrecht 2025 verhindert eine pauschale Neubewertung alter Fälle ohne weitere Angaben.

**Nächster Schritt:** Neue TG-Formeln mit Verfahrensparametern und Übergangsrecht; Spesenobergrenze berücksichtigen.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 2'916.67–5'833.33; **4'375** | Grundrahmen CHF 1'000–4'000 | [VGG§11Ziff1.1](https://www.rechtsbuch.tg.ch/app/de/texts_of_law/638.1); Ohne besonderen Aufwand |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 3'633.33–10'900; **7'266.67** | Grundbetrag CHF 10'000 | [AnwT§5Abs1–2](https://www.rechtsbuch.tg.ch/app/de/texts_of_law/176.31); Neue Instanz ab 01.01.2025, keine Zu-/Abschläge; § 2 Abs. 2 vorbehalten |

### TI – Tessin

Tessin: Bei CHF 100’000 stimmt die ordentliche Honorarfassung des Modells mit dem Grundrahmen 8–15% überein. Die Gerichtsuntergrenze ist dagegen zu hoch; summarische Verfahren und Mietstreitigkeiten haben eigene Regeln. Die Parteientschädigung umfasst nach Art. 14 die MWST; das eigene Honorar bleibt vertraglich.

**Untersucht:** Amtliche Grundregeln und ausgewählte numerische Referenzfälle; keine vollständige Prüfung aller Sonderfälle.

- [LTG RL 178.200](https://www3.ti.ch/CAN/RLeggi/public/index.php/raccolta-leggi/legge-piatta/num/137) — Art. 2, 5–14. Fassung: Amtliche Sammlung geltender Gesetze, Abruf 23.09.2026.
- [RTar RL 178.310](https://www3.ti.ch/CAN/RLeggi/public/index.php/raccolta-leggi/legge-piatta/num/141) — Art. 10–14. Fassung: Amtliche Sammlung geltender Gesetze, Abruf 23.09.2026.

**Befunde:**

- LTG Art. 7: CHF 100’000 Gericht 3’000–8’000, CAP 5’000–8’000. Art. 9 Abs. 1 summarisch grundsätzlich Hälfte des ordentlichen Rahmens, mit Ausnahmen Abs. 2/3 und Art. 10. CAP wendet eine andere Kurve an.
- RTar Art. 11: CHF 100’000 ordentliche PKE 8’000–15’000 entspricht CAP. Rechtsmittel 30–60%, spezielle Zivil-/SchKG-Verfahren 20–70%; CAP pauschal50% summarisch. Art. 10 trennt Mandatsvertrag, Art. 14 Gesamtentschädigung inkl.MWST.

**Offene Punkte:**

- Mietgegenstand, klarer Fall/vorsorgliche Massnahme, Berufung/Beschwerde und Auslagenzuordnung benötigen differenzierte Eingaben; vollständige Grenzwertprüfung offen.

**Nächster Schritt:** Eigenständige kantonale Tarifregeln und benötigte Eingaben implementieren; historische Modellkurve bis dahin nicht als geltenden Tarif behandeln.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 5'000–8'000; **6'500** | Grundrahmen CHF 3'000–8'000 | [LTG Art. 7](https://www3.ti.ch/CAN/RLeggi/public/index.php/raccolta-leggi/legge-piatta/num/137); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 8'000–15'000; **11'500** | Grundrahmen CHF 8'000–15'000 | [RTar Art. 11 Abs. 1](https://www3.ti.ch/CAN/RLeggi/public/index.php/raccolta-leggi/legge-piatta/num/141); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### UR – Uri

Uri: Bei CHF 100’000 überschreiten die Modellwerte für Gericht und Parteientschädigung bereits die ordentlichen Grundrahmen. Vereinfachte, summarische und familienrechtliche Verfahren sind gesondert geregelt. Für die Entschädigung im Rechtsmittel ist auch relevant, ob derselbe Anwalt weiterführt.

**Untersucht:** Amtliche Grundregeln und ausgewählte numerische Referenzfälle; keine vollständige Prüfung aller Sonderfälle.

- [GGebR RB 2.3232](https://rechtsbuch.ur.ch/app/de/texts_of_law/2.3232) — Art. 2–9. Fassung: 01.10.2023.
- [GGebR RB 2.3232](https://rechtsbuch.ur.ch/app/de/texts_of_law/2.3232) — Art. 28–29. Fassung: 01.10.2023.

**Befunde:**

- CHF 100’000 ordentlich: Gericht 2’000–12’000 (Art. 5), CAP 13’125 bei50%; PKE 3’500–15’000 (Art. 28), CAP21’800. Sondererhöhungen sind keine pauschale Rechtfertigung der Kurve.
- Art. 29 begrenzt PKE bei Rechtsmitteln desselben Anwalts auf bis60% der Erstinstanzansätze; Art. 28 Abs. 4 summarisch maximal50% des Maximalansatzes, mit separaten Familienregeln.

**Offene Punkte:**

- Anwaltswechsel, besondere Umstände nach Gebührenverordnung2.3231, Auslagen/MWST und alle Grenzen offen.

**Nächster Schritt:** Eigenständige kantonale Tarifregeln und benötigte Eingaben implementieren; historische Modellkurve bis dahin nicht als geltenden Tarif behandeln.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 8'750–17'500; **13'125** | Grundrahmen CHF 2'000–12'000 | [Art. 5 Abs. 2 lit. a](https://rechtsbuch.ur.ch/app/de/texts_of_law/2.3232); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 10'900–32'700; **21'800** | Grundrahmen CHF 3'500–15'000 | [Art. 28 Abs. 1 lit. d](https://rechtsbuch.ur.ch/app/de/texts_of_law/2.3232); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### VD – Waadt

Ordentliche Gerichtsgebühr und Schlichtung bei CHF 100’000 stimmen als Einzelproben. Die gefundenen TDC-Honorarräume und Auslagen von 5%/2% werden jedoch nicht korrekt abgebildet; vereinfachte Verfahren, Beschwerden und kantonale Sonderregeln bleiben zu unterscheiden. Die aktuelle TDC-Version ist noch abschliessend zu bestätigen.

**Untersucht:** Ordentlich/vereinfacht: Grundtarif und Stichprobe,Summarisch: Regelstruktur,Kantonale Rechtsmittel: Regelstruktur,Schlichtung: Grundregel,Parteientschädigung, Auslagen und MWST: Abgrenzung

- [TFJC270.11.5 (amtlichesPDF viaLexFind)](https://www.lexfind.ch/tolv/249849/fr) — Art.15,17–29,62ff. Fassung: 01.01.2025.
- [TDC270.11.6 (amtlichesPDF viaLexFind)](https://www.lexfind.ch/tolv/183367/fr) — Art.2–8,16,19–21. Fassung: 01.05.2019; PDFgeneriert22.02.2020, Aktualität nicht abschliessend bestätigt.

**Befunde:**

- Bei CHF 100’000 stimmen ordentliche Gerichtsgebühr 7’000 und Schlichtung 900 als Einzelproben. Vereinfachtes Verfahren: 5’000, bislang nicht separat. Summarisch nach Gericht 150–800/300–1’600/900–3’000 statt pauschal 30% ordentlich.
- TDC bei CHF 100’000: ordentlich 3’000–15’000 (CAP 6’000–15’000), summarisch 1’500–6’000 (CAP 3’000–7’500), Berufung 1’500–7’500 (CAP 3’000–7’500), Beschwerde 1’000–5’000 (nicht separat erfasst).
- Auslagen nach Art. 19 TDC: 5% in erster und 2% in zweiter Instanz, nicht durchgehend 3%. Die MWST-Behandlung ist im gefundenen TDC nicht ausdrücklich abschliessend geregelt.
- Art. 22 Abs. 9 TFJC halbiert die Gerichtsgebühr im Arbeitsrecht bis CHF 100’000. Mietsonderregeln und Ausnahmen nach Art. 16 TDC fehlen.

**Offene Punkte:**

- TDC-Fassung vom 01.05.2019 gefunden; aktuelle Versionskette vor Zahlenfreigabe bestätigen.
- Gerichtszuständigkeit, ordentlich/vereinfacht und Berufung/Beschwerde benötigen eigene Auswahl; MWST-Rechtsprechung abschliessend prüfen.

**Nächster Schritt:** Vaud nach Verfahrens- und Gerichtstyp implementieren; 50%-Summarhonorarschätzung nach Versionsbestätigung durch TDC-Rahmen ersetzen.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 7'000–7'000; **7'000** | Grundbetrag CHF 7'000 | [TFJCArt18](https://www.lexfind.ch/tolv/249849/fr); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Gericht, vereinfacht, CHF 100'000 | 7'000–7'000; **7'000** | Grundbetrag CHF 5'000 | [TFJCArt23](https://www.lexfind.ch/tolv/249849/fr); VereinfachtesVerfahrenbeiSachgebiets-Ausnahme |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 6'000–15'000; **10'500** | Grundrahmen CHF 3'000–15'000 | [TDCArt4](https://www.lexfind.ch/tolv/183367/fr); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, summarisch, CHF 100'000 | 3'000–7'500; **5'250** | Grundrahmen CHF 1'500–6'000 | [TDCArt6](https://www.lexfind.ch/tolv/183367/fr); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### VS – Wallis

Die gefundenen Gerichts- und Honorarräume stimmen nicht mit den Modellgrenzen überein. Summarische Endurteile verwenden teilweise den vollen Tarif; bei Berufungshonoraren bedeutet die gesetzliche Reduktion um 60%, dass 40% verbleiben. Die Parteientschädigung versteht sich bereits inklusive MWST.

**Untersucht:** Ordentlich/vereinfacht: Grundtarif und Stichprobe,Summarisch: Regelstruktur,Kantonale Rechtsmittel: Regelstruktur,Schlichtung: Grundregel,Parteientschädigung, Auslagen und MWST: Abgrenzung

- [GTar/LTar173.8](https://lex.vs.ch/app/fr/texts_of_law/173.8) — Art.13–19. Fassung: 01.01.2025.
- [GTar/LTar173.8](https://lex.vs.ch/app/fr/texts_of_law/173.8) — Art.27–35. Fassung: 01.01.2025.
- [BGer4A_281/2021](https://search.bger.ch/ext/eurospider/live/de/php/aza/http/index.php?highlight_docid=aza%3A%2F%2F01-09-2021-4A_281-2021&lang=de&type=show_document) — E.3.1.4:60%Reduktion=40%verbleibend. Fassung: 01.09.2021.

**Befunde:**

- Bei CHF 100’000: Gerichtsrahmen 2’700–9’600 statt CAP 4’500–8’000; Honorarrahmen 9’900–13’300 statt CAP 11’100–13’300.
- Art. 16 Abs. 3 und Art. 32 Abs. 2: summarische vermögensrechtliche Endurteile unterliegen dem vollen Grundtarif; CAP rechnet pauschal 30% Gericht und 50% Honorar.
- Berufungs-PKE nach Art. 35 Abs. 1: 60% Reduktion bedeutet 40% Rest, also 3’960–5’320 bei CHF 100’000. CAP 6’660–7’980 behält 60% des falschen Grundrahmens. Die gerichtliche Reduktion nach Art. 19 ist dagegen Ermessensregel.
- Art. 27 Abs. 5: PKE inkl. MWST; eigene Honorarvereinbarung separat. Art. 35 Abs. 2 hat einen eigenen Beschwerderahmen; die deutsche Fassung nennt 8’880, die französische 8’800 als Obergrenze. Diese Sprachabweichung vor Automatisierung klären.

**Offene Punkte:**

- Auslagen im Zusammenhang mit ZPO und kantonaler Praxis vollständig prüfen.
- Nicht sämtliche Spezial- und Übergangsfälle validiert; gerichtliches Reduktionsermessen benötigt eigene Behandlung.

**Nächster Schritt:** Tarifspannen und 60%-Reduktion korrigieren; summarischen Endentscheid separat erfassen; doppelte MWST-Addition bei PKE vermeiden.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 4'500–8'000; **6'250** | Grundrahmen CHF 2'700–9'600 | [Art16](https://lex.vs.ch/app/fr/texts_of_law/173.8); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 11'100–13'300; **12'200** | Grundrahmen CHF 9'900–13'300 | [Art32](https://lex.vs.ch/app/fr/texts_of_law/173.8); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
| Parteientschädigung, summarisch, CHF 100'000 | 5'550–6'650; **6'100** | Grundrahmen CHF 9'900–13'300 | [Art32(2)](https://lex.vs.ch/app/fr/texts_of_law/173.8); VermögensrechtlicherEndentscheid |
| Parteientschädigung, berufung_2inst, CHF 100'000 | 6'660–7'980; **7'320** | Grundrahmen CHF 3'960–5'320 | [Art35(1) i.V.m.Art32;BGer4A_281/2021E3.1.4](https://lex.vs.ch/app/fr/texts_of_law/173.8); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |

### ZG – Zug

Die aktuellen Fassungen von 2026 sind belegt. Bei CHF 100’000 weichen Gerichtsgebühr und Honorar deutlich vom kantonalen Grundtarif ab; die Auslagenpauschale ist auf CHF 1’000 begrenzt und MWST wird auf Antrag zusätzlich berücksichtigt.

**Untersucht:** Amtliche Fassungen Gericht01.07.2026 und Anwalt01.01.2026; Grundformel, Verfahrensabschläge, Auslagen/MWST gelesen.

- [Verordnung über die Kosten in der Zivil- und Strafrechtspflege](https://bgs.zg.ch/app/de/texts_of_law/161.7) — §§3–5,10–15. Fassung: Aktuelle Version in Kraft seit: 01.07.2026 (Beschlussdatum: 23.06.2026).
- [Verordnung über den Anwaltstarif](https://bgs.zg.ch/app/de/texts_of_law/163.4) — §§3–8,25–26. Fassung: Aktuelle Version in Kraft seit: 01.01.2026 (Beschlussdatum: 26.11.2025).

**Befunde:**

- CHF100000: Gericht Modell10937.50 vs Grundrahmen4000–6000 (§11); Anwalt Modell18166.67 vs Grundhonorar10900 (§3:9700+6% über80000). Individuelle +/-einDrittel sowie Zuschläge/Abzüge sind gesondert zu begründen, nicht automatisch aus Modellslider ableitbar.
- Schlichtung bei100000 Grundrahmen300–600 (§10); Modell768.75. Zuschlag für Entscheid/Vorschlag100–800 gesondert.
- Gericht summarisch einDrittel bis dreiViertel (§12), RechtsmittelVorinstanzregel (§15). Anwalt summarisch grundsätzlich einFünftel bisHälfte (§6); Rechtsmittelein biszweiDrittel, besondereFällevoll (§8).
- AnwT§25 Auslagenpauschale3% höchstens1000; §25a MWST aufAntrag zusätzlich. Modell3% ohneDeckel/PKEohneergänzteAuslagen entspricht demnicht.
- AnwT§26 ZeitpunktTätigkeit fürgeänderteStundenansätze; Familienverfahren und weitereTatbestände2026revidiert.

**Offene Punkte:**

- Kantonsspezifische Stufen samt prozentualen Gerichtskostenobergrenzen, Übergangsrecht und besondererAnpassungen vollimplementieren; nichtgenerellneue3%aufallePKEaufschlagen.

**Nächster Schritt:** Kantonsspezifische Grundregeln mit getrennten Verfahrensarten, Instanzen und belegten Anpassungen implementieren; bis dahin als historisches Modell ausweisen. Musterfälle sind keine vollständige Tarifvalidierung.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 7'291.67–14'583.33; **10'937.5** | Grundrahmen CHF 4'000–6'000 | [§11 Abs1](https://bgs.zg.ch/app/de/texts_of_law/161.7); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |
| Parteientschädigung, ordentlich_1inst, CHF 100'000 | 9'083.33–27'250; **18'166.67** | Grundbetrag CHF 10'900 | [§3 Abs1](https://bgs.zg.ch/app/de/texts_of_law/163.4); Vermögensrechtlicher Grundfall ohne besondere Zuschläge, Abzüge, Auslagen oder MWST; Modell mit 50% Ausschöpfung. Ein Grundrahmen ist kein absolutes Maximum für Ausnahmefälle. |

### ZH – Zürich

Zürich: Die ordentliche Gerichtsgrundgebühr bei CHF 100’000 beträgt CHF 8’750 und stimmt im Stichprobenfall mit dem Modellwert überein. Gesetzliche Grundgebühr und Ermessenszu-/abschläge sind jedoch nicht dasselbe wie eine lineare Ausschöpfung. Die aktuellen Nachtragsnummern beider Erlasse sind ermittelt; die vollständige Honorarprüfung bleibt offen.

**Untersucht:** Amtliche Grundregeln und ausgewählte numerische Referenzfälle; keine vollständige Prüfung aller Sonderfälle.

- [GebV OG LS 211.11](https://www.zh.ch/de/politik-staat/gesetze-beschluesse/gesetzessammlung/zhlex-ls/erlass-211_11-2010_09_08-2011_01_01-087.html) — §§ 3–4, 8, 12. Fassung: Aktuelle Nachtragsnummer087, amtliche Detailseite bestätigt.
- [AnwGebV LS 215.3](https://www.zh.ch/de/politik-staat/gesetze-beschluesse/gesetzessammlung/zhlex-ls/erlass-215_3-2010_09_08-2011_01_01-087.html) — §§ 4, 9, 11–12, 22. Fassung: Aktuelle Nachtragsnummer087 (Publikation01.01.2015); Volltextabruf dieser Fassung offen.

**Befunde:**

- Gerichtsgrundgebühr nach § 4: CHF 7’950 + 4% × (100’000 − 80’000) = CHF 8’750. CAP bei 50% = CHF 8’750. Diese Einzelübereinstimmung bestätigt weder alle Grenzen noch das Min/Max-Modell.
- Die amtliche Detailseite bezeichnet AnwGebV Nachtrag 087 als aktuell; der zuvor beigezogene Nachtrag 071 ist seit 01.01.2015 ausser Kraft. Die alte Fassung ergibt nach § 4 eine Grundgebühr von CHF 10’900 bei CHF 100’000, CAP dagegen CHF 14’533.33. Gegen den aktuellen Volltext noch zu verifizieren; daher kein aktueller Sollwert für die Honorare.

**Offene Punkte:**

- Aktueller AnwGebV-Volltext, Zuschläge für Verhandlungen/Schriftsätze, Auslagen und MWST sowie sämtliche Grenzfälle bleiben offen.

**Nächster Schritt:** Eigenständige kantonale Tarifregeln und benötigte Eingaben implementieren; historische Modellkurve bis dahin nicht als geltenden Tarif behandeln.

| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |
| --- | --- | --- | --- |
| Gericht, ordentlich_1inst, CHF 100'000 | 5'833.33–11'666.67; **8'750** | Grundbetrag CHF 8'750 | [§4 Abs.1; ohne Zu-/Abschläge](https://www.zh.ch/de/politik-staat/gesetze-beschluesse/gesetzessammlung/zhlex-ls/erlass-211_11-2010_09_08-2011_01_01-087.html); Vermögensrechtlicher Referenzfall; Grundtarif ohne Sonderzu- oder Abschläge. Modell mit 50% Ausschöpfung; keine Aussage über den Ermessensentscheid im Einzelfall. |
