# CAP-Schadentool: Prozessreview vom 23.09.2026

## Ergebnis und Freigabegrenze

Die geprüften technischen Abläufe funktionieren nach den nachfolgenden Korrekturen zusammen: Eingabe, gespeicherter Zustand, Berechnung, Szenarien, Kostenaufschlüsselung, PDF/Druck und Offlineversionen in DE, FR und IT. Die Änderungen sind als abgegrenzte Verbesserung des bestehenden Schätztools geeignet. **Eine vollständige rechtliche Tarifvalidierung aller 26 Kantone und des Bundesgerichts ist damit nicht abgeschlossen.**

Die verbleibenden Unsicherheiten stehen in der Anwendung und im PDF. Eine bestandene technische Prüfung beweist die korrekte Umsetzung des dokumentierten Modells, nicht die vollständige Übereinstimmung jedes Ergebnisses mit einem gerichtlichen Kostenentscheid.

## Behobene Befunde

| Befund | Ursache und Korrektur | Nachweis |
| --- | --- | --- |
| PDF listete im optimistischen Szenario gegnerische PKE, die nicht im Total enthalten war | Detailzeile verwendete den ungekürzten Betrag; jetzt Szenariobetrag mit ausdrücklichem Ausschlusshinweis | Echte PDF-Exporte in drei Sprachen und Szenarien |
| Positionen fehlten in der Aufschlüsselung | Expertisen, Betreibung, weitere Kosten und PKE höherer Instanzen nicht überall dargestellt; Tabellen und Balken sind ergänzt | Summe der Balken entspricht dem Ergebnis; PDF-Tabellen enthalten aktive Positionen |
| Eigene Vereinbarung und gegnerische Entschädigung waren gekoppelt | Bisher dieselbe Honorarschätzung; jetzt eigene Eingabe je Instanz, unabhängiger PKE-Tarif | CHF 0 und andere eigene Honorare ändern PKE nicht; Zusatz wird bei eigener Eingabe ersetzt |
| MWST pauschal auch ohne entsprechendes eigenes Kostenrisiko | Jetzt Auswahl 8,1% oder 0% auf eigene Honorare und Spesen; keine automatische steuerliche Beurteilung | Berechnung, Web, PDF, Neuladen und Zurücksetzen |
| Aktive/deaktivierte Phasen nach Wiederherstellung inkonsistent | Boolean-Wert statt blosser Existenz prüfen; Sichtbarkeit aus aktivem Zustand ableiten | DE/FR/IT Reload- und Resetabläufe |
| Ungültige Eingaben gingen beim Sprachwechsel verloren; Reset nicht erreichbar | Ungültigen Zustand erhalten; Reset auch in Fehlermeldung | Gespeicherte ungültige Eingabe, Export gesperrt, Wiederherstellung möglich |
| Datum konnte an Tagesgrenze abweichen | Lokale Kalenderkomponenten statt UTC-Datum für das Formular | Schweizer Mitternachtsgrenze |
| Gesperrter Browserspeicher erzeugte Fehler bei Designwechsel | Speicherzugriff abfangen und manuelle Wahl für die Sitzung behalten | SecurityError-Simulation, Systemdesign und manueller Wechsel |
| Lange PDF-Zeilen gefährdeten Seitenlayout | Höhe aus tatsächlichen Zeilenumbrüchen, Seitenwechsel vor Tabellenzeilen | PDF-Fusszeilenabstände und gerenderte Beispiele |

Provenienz: Die genannten Ablauf-/Darstellungsfehler waren im Ausgangsstand `ad5058b` vorhanden oder wurden mit ihm weitergeführt. Der ursprünglich einführende Commit wurde nicht bis zum Erstauftreten eingegrenzt. Die Trennung eigener Honorare sowie der Tarifersatz sind fachliche Erweiterungen; hierfür ist eine historische Fehlerzuweisung nicht sinnvoll.

## Tarifkorrekturen und Herkunft

Die historischen CAP-Rohdaten bleiben unverändert, damit die Herkunft und der Vergleich reproduzierbar bleiben. Die aktuelle Berechnung ersetzt einzelne Komponenten durch separate gesetzliche Grundrahmen:

- **VS:** Gericht und Parteientschädigung in erster ordentlicher/vereinfachter Instanz.
- **BE:** Parteientschädigung erster Instanz bis CHF 2 Millionen, einschliesslich summarischer Grundspanne. CHF 8’000 gehört zur zweiten Tarifstufe.
- **TI:** Parteientschädigung erster ordentlicher/vereinfachter Instanz und kantonaler Rechtsmittel.
- **GL:** Arbeitsrechtliche Parteikostenregel bis ursprünglich CHF 30’000 in den kantonalen Instanzen; eigene Kosten bleiben enthalten.

Die neuen Grundrahmen gelten im Formular für den allgemeinen vermögensrechtlichen Zivilfall. Die Rechenregeln sind keine Prüfung von Gerichtszuständigkeit, Spezialmaterien, Übergangsrecht, Zuschlägen oder konkretem richterlichem Ermessen. Die drei Kriterien bestimmen weiterhin als Modellannahme die Position innerhalb des Grundrahmens.

Das Tarifmodul enthält zusätzlich explizit klassifizierte Zweige (z.B. TI Pretore und VS Berufung). Das heutige Formular liefert diese Klassifikatoren nicht; diese Zweige werden deshalb nicht automatisch verwendet. Fehlende Klassifikation führt zur transparent bezeichneten historischen Schätzung, nicht zu einer geratenen Rechtsregel.

Der [kantonale Prüfbericht](2026-09-23-kantonale-tarifpruefung.md) und sein Datensatz dokumentieren amtliche Quellen und 54 Vergleiche mit den **historischen Ausgangskurven**. Diese Vergleiche beschreiben nicht pauschal das heutige gemischte Ergebnis nach einzelnen Korrekturen.

## Verbleibende fachliche Punkte

- Vollständige kantonale Regeln, Gerichtszuständigkeiten, Rechtsmittelarten, Spezialmaterien und Übergangsrecht fehlen weiterhin teilweise.
- Spesen und MWST der gegnerischen Entschädigung sind kantonal nicht vollständig validiert und werden nicht zusätzlich angesetzt; dadurch kann das Risiko unterschätzt werden. Eigene Spesen von 3% bleiben eine Modellannahme.
- Eigene Honorare ohne Eingabe und alle nicht ausdrücklich ersetzten Positionen bleiben historische CAP-Schätzungen. Auch Original-Excelwerte gelten nicht automatisch als aktuelles Recht.
- Bundesgerichtliche Tarife, Zulässigkeit und Spezialgebühren sind nicht vollständig validiert.
- Die Szenarien modellieren Kostenverteilungen. Sie sind keine Erfolgswahrscheinlichkeiten; erhaltene Parteientschädigungen beim Obsiegen werden nicht abgezogen.
- Das Berechnungsdatum selektiert keine historische Gesetzesfassung. Fassungen und Quellen müssen im Einzelfall passen.

## Ausgeführte Prüfungen

- Bestehende CAP-Tests: **295 bestanden**, öffentliche Rechnerprüfung: **36 bestanden**.
- Separates Tarifmodul: **210 Prüfungen**, einschliesslich direkt unter/an/über jeder implementierten Stufengrenze, Prozentgrenzen und Ablehnung nicht klassifizierter Fälle.
- Integration: unabhängige VS-/BE-/TI-Referenzen, Honorar-/MWST-Trennung, sämtliche 26 Kantone × drei Verfahrensarten und Summengleichheit.
- PDF: **54 echte Exporte und drei Druckpfade**; aktive/inaktive und kostenfreie Phasen, Szenarien, eigene Honorare, Grundrahmen und Quellen. Zwei eingebettete TrueType-Schriften in den Sprachbeispielen bestätigt; gerenderte Seiten geprüft.
- Browser: DE/FR/IT, Dateneingabe, Validierung, Speichern/Wiederherstellen, Reset, deaktivierte Phasen, gesperrter Speicher und Kostenaufschlüsselung.
- Online und vollständig offline: DE/FR/IT, 26 Quellenregister, GL-Grenzfall, PDF, Desktop/Mobil sowie helles/dunkles Design. Kein horizontaler Überlauf bei 390 Pixeln, keine JavaScript-Fehler in diesen Abläufen.

Diese Nachweise sind lokale Prüfungen. Ein Push allein bestätigt weder den erfolgreichen Coolify-Rollout noch die Darstellung im konkreten Allianz-Arbeitsplatzbrowser.
