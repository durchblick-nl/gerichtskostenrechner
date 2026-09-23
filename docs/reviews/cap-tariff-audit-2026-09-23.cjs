/** Diagnostic review, not a regression test that enshrines incorrect tariffs.
 * Run from any directory. Rebuilds the reproducible comparison report and UI source projection.
 */
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const root = path.resolve(dir, '../..');
global.CAP_DATA = require(path.join(root, 'scripts/cap-data.js'));
const calc = require(path.join(root, 'scripts/cap-calculator.js'));
const review = require('./cap-tariff-review-2026-09-23.json');
const projection = {};
const fmt = n => typeof n === 'number' ? n.toLocaleString('de-CH', {maximumFractionDigits:2}) : '–';
const out = [
'# Kantonale Tarifprüfung des CAP-Schadentools – 23.09.2026',
'',
'**Ergebnis: Überarbeitung erforderlich. Abdeckung: alle 26 Kantone erfasst; Prüfungstiefe teilweise.** Die Erfassung ist keine vollständige rechtliche Freigabe. Die historischen Rohdaten bleiben unverändert. Die Anwendung ersetzt einzelne Positionen durch geprüfte Grundrahmen; zusätzlich ist die Glarner Parteikostenregel umgesetzt. Der nachfolgende Referenzvergleich dokumentiert ausdrücklich den historischen Ausgangszustand.',
'',
'## Nach dem Prozessreview umgesetzt',
'',
'Webseite und PDF verwenden dieselbe Komponentenrechnung. Eigene Nettohonorare können je Instanz die CAP-Schätzung ersetzen; gegnerische Parteientschädigungen bleiben unabhängig. Die eigene MWST ist wählbar. Fehlende Kostenpositionen, optimistische PDF-PKE, Zeilenumbrüche sowie Speicher-/Resetfehler wurden korrigiert.',
'',
'Aktiv angewendete Grundrahmen für allgemeine vermögensrechtliche Zivilsachen: VS Gericht und Partei erste ordentliche/vereinfachte Instanz; BE Partei erste Instanz bis CHF 2 Mio. einschliesslich summarischer Grundspanne; TI Partei ordentlich/vereinfacht erste Instanz und kantonale Rechtsmittel. Die Auswahl in der Spanne bleibt modelliert. Auslagen/MWST der Gegenpartei, Sonderregeln und Übergangsrecht sind nicht abschliessend validiert.',
'',
'Weitere Regeln im isolierten Tarifmodul benötigen zusätzliche Klassifikatoren und werden vom aktuellen Formular deshalb nicht automatisch aktiviert (z.B. TI Pretore oder VS Berufung). Alle übrigen Positionen behalten ausdrücklich gekennzeichnete historische Modellwerte. Eine vollständige rechtliche Freigabe ist damit nicht erreicht.',
'',
'## Prüfbereich und Grenzen',
'',
review.scope,
'',
'Geprüft wurden die auffindbaren amtlichen Grundregeln zu Gerichten, Schlichtung, Parteientschädigung und ausgewählten Nebenpositionen. Die unten aufgeführten Referenzen vergleichen Gesetzesgrundbeträge oder Grundrahmen mit der historischen Modellkurve bei 50% Ausschöpfung. Gerichtliches Ermessen, Zuschläge, Reduktionen, Verfahrensvarianten und Übergangsrecht sind separat zu beurteilen. Ein Grundrahmen ist insbesondere kein absolutes Maximum für Ausnahmefälle. Eine Abweichung von der Grundgebühr ist ohne passende Annahmen nicht automatisch ein rechtswidriger Entscheid.',
'',
'Es wurde keine vollständige Matrix aller Streitwertgrenzen, Verfahrensarten, Gerichtsbesetzungen und Sonderfälle validiert. VD und SZ haben ausdrücklich offene Fragen zur Aktualität der gefundenen Honorartariffassung; ZH zur Beschaffung des aktuellen Honorartarif-Volltexts. Der veröffentlichte GR-Tarif ab 2027 wurde nicht vorzeitig verwendet. Ursprüngliche Tabellen und Exceldateien sind keine aktuellen Rechtsquellen.',
'',
'## Priorisierte Befunde und Massnahmen',
'',
'1. **P1 – Getrennte kantonale Rechenregeln fehlen.** 16 Kantone sind aus der Zürcher Kurve mit einem Faktor abgeleitet. Auch Original-Excelkantone haben falsche Grenzen oder veraltete Formeln. Vorgeschlagen: Rechtsregeln nach Kanton, Kostenart und Verfahren implementieren; dann Grenzwerte und Zwischenwerte gegen amtliche Referenzen testen. Einzelne Tabellenzellen auszutauschen würde die fehlende Verfahrensabgrenzung nicht beheben.',
'2. **P1 – Zusätzliche Kostenbefreiungen fehlen.** GE und NE benötigen unter anderem eine präzise Abgrenzung von Gerichtszuständigkeit und Mietgegenstand; eine pauschale Erweiterung des heutigen Felds wäre zu weit. **Behoben:** GL arbeitsrechtliche Parteikosten bis ursprünglich CHF 30’000 in beiden kantonalen Instanzen, ohne mutwillige Prozessführung. Eigene Honorare und Bundesgericht bleiben separat.',
'3. **P1 – Eigenes Honorar und erstattungsfähige Parteientschädigung sind fachlich verschieden.** Aufwandstarife, Honorarvereinbarung, Zuschläge, Spesenobergrenzen und MWST-Behandlung müssen getrennt werden. Drei Slider und pauschal 3% Spesen bilden dies nicht gesetzeskonform für alle Kantone ab. Vorgeschlagen: eigene Honorare aus Vertrag/Aufwand, gegnerische Entschädigung aus dem zutreffenden kantonalen Tarif.',
'4. **P1 – Verfahrens- und Quellenzuordnung.** Ordentlich und vereinfacht sind auswählbar, teilen aber teilweise historische Kurven. Berufung/Beschwerde sind noch nicht getrennt. **Behoben auf der Informationsseite:** alle 26 Kantone haben nachvollziehbare Befunde und gesonderte Rechtsquellen im Web/PDF, DE/FR/IT. **Offen:** vollständige Implementierung und Validierung dieser Regeln; keine automatische Aktualitätsgarantie.',
'',
'## Prüfbarkeit',
'',
'`cap-tariff-review-2026-09-23.json` enthält Quellen, Fassungen, Vorschriften, Prüfbedingungen und einzelne Referenzwerte. `node docs/reviews/cap-tariff-audit-2026-09-23.cjs` berechnet die Modellwerte erneut und erzeugt diesen Bericht sowie die Webseiten-Daten. Er ist ein Diagnosewerkzeug und schreibt falsche Beträge nicht als gewünschtes Testverhalten fest. Die 50%-Vergleiche verwenden einzelne Tarifpositionen ohne zusätzliche Gesamtkosten oder gesetzliche Befreiungen; besondere Referenzbedingungen stehen jeweils dabei.',
'',
'## Kantonsregister',
''
];
const snapshots = [];
for (const row of review.cantons) {
    projection[row.code] = {summary:row.summary, sources:row.sources, status:row.status};
    out.push(`### ${row.code} – ${CAP_DATA.kantone[row.code].name.de}`, '', row.summary.de, '', `**Untersucht:** ${row.checkedScope}`, '');
    for (const source of row.sources) out.push(`- [${source.title}](${source.url}) — ${source.provisions}. Fassung: ${source.version}.`);
    out.push('', '**Befunde:**', '');
    for (const finding of row.findings) out.push(`- ${typeof finding === 'string' ? finding : JSON.stringify(finding)}`);
    for (const repair of row.repairs || []) out.push(`- **Behoben:** ${repair}`);
    out.push('', '**Offene Punkte:**', '');
    for (const gap of row.gaps) out.push(`- ${gap}`);
    out.push('', `**Nächster Schritt:** ${row.recommendation}`, '');
    if (row.cases.length) out.push('| Position / Streitwert | Historisches CAP min–max; bei 50% | Amtliche Referenz | Vorschrift / Bedingungen |', '| --- | --- | --- | --- |');
    for (const test of row.cases) {
        const procedure = test.procedure === 'vereinfacht' ? 'ordentlich_1inst' : test.procedure;
        const model = test.kind === 'conciliation' ? {berechnet:calc.getSchlichtungsgebuehr(test.claim,row.code)} :
            test.kind === 'court' ? calc.getGerichtskosten(test.claim,row.code,procedure,50) :
            calc.getAnwaltshonorar(test.claim,row.code,procedure,50);
        const official = Number.isFinite(test.expectedBase) ? `Grundbetrag CHF ${fmt(test.expectedBase)}` : `Grundrahmen CHF ${fmt(test.officialMin)}–${fmt(test.officialMax)}`;
        const kind = {court:'Gericht',lawyer:'Parteientschädigung',conciliation:'Schlichtung'}[test.kind];
        out.push(`| ${kind}, ${test.procedure}, CHF ${fmt(test.claim)} | ${fmt(model.min)}–${fmt(model.max)}; **${fmt(model.berechnet)}** | ${official} | [${test.provision}](${test.sourceUrl}); ${test.conditions || 'Grundfall'} |`);
        snapshots.push({canton:row.code, ...test, historicalModel:{min:model.min,max:model.max,computed:model.berechnet}});
    }
    out.push('');
}
fs.writeFileSync(path.join(dir, '2026-09-23-kantonale-tarifpruefung.md'), out.join('\n').trimEnd()+'\n');
fs.writeFileSync(path.join(dir, 'cap-tariff-comparisons-2026-09-23.json'), JSON.stringify(snapshots,null,2)+'\n');
fs.writeFileSync(path.join(root, 'scripts/cap-tariff-review.js'), '/** Generated from docs/reviews/cap-tariff-review-2026-09-23.json. Source review does not replace tariff curves. */\nconst CAPTariffReview = '+JSON.stringify(projection,null,2)+';\nif (typeof module !== "undefined" && module.exports) module.exports = CAPTariffReview;\n');
console.log(`${review.cantons.length} cantons, ${snapshots.length} reference comparisons; partial review, not tariff certification.`);
