/**
 * Regression tests for the CAP Schadentool.
 * Run with: node test-cap.js
 */

global.CAP_DATA = require('./scripts/cap-data.js');
global.CAPProvenance = require('./scripts/cap-provenance.js');
const CAPCalculator = require('./scripts/cap-calculator.js');

let passed = 0;
let failed = 0;

function test(name, condition) {
    if (condition) {
        console.log(`✅ ${name}`);
        passed++;
    } else {
        console.log(`❌ ${name}`);
        failed++;
    }
}

function approx(actual, expected, tolerance = 0.01) {
    return Math.abs(actual - expected) <= tolerance;
}

const baseParams = {
    kanton: 'BE',
    streitwert1: 20000,
    streitwert2: 20000,
    streitwert3: 20000,
    verfahrensart: 'ordentlich',
    rechtsgebiet: 'standard',
    schlichtungKostenfrei: false,
    zeitaufwand: 6,
    bedeutung: 4,
    schwierigkeit: 4,
    erfolgsaussichten: 'pessimistisch',
    aussergerichtlichAktiv: true,
    stundenAnwalt: 15,
    stundenansatz: 250,
    expertisen: 0,
    schlichtung: false,
    betreibung: 0,
    weitereKosten: 0,
    instanz1Aktiv: true,
    instanz2Aktiv: true,
    instanz3Aktiv: true,
    honorarVereinbarung: 250
};

console.log('=== CAP SCHADENTOOL TESTS ===\n');

console.log('--- Datenbasis ---');
test('Aktuelle MWST ist 8.1%', CAP_DATA.meta.mwst === 0.081);
test('Legacy-MWST aus Excel bleibt dokumentiert', CAP_DATA.meta.mwst_legacy_excel === 0.077);
test('Alle 26 Kantone sind im CAP-Datenmodell vorhanden', Object.keys(CAP_DATA.kantone).length === 26);
test('Bundesgerichtstarife sind zentral hinterlegt',
    CAP_DATA.bundesgericht.gerichtskosten && CAP_DATA.bundesgericht.anwaltshonorare);

for (const [code, canton] of Object.entries(CAP_DATA.kantone)) {
    test(`${code}: kantonale Gerichtskosten vollständig`,
        canton.gerichtskosten.ordentlich_1inst &&
        canton.gerichtskosten.summarisch &&
        canton.gerichtskosten.berufung_2inst);
    test(`${code}: kantonale Anwaltshonorare vollständig`,
        canton.anwaltshonorare.ordentlich_1inst &&
        canton.anwaltshonorare.summarisch &&
        canton.anwaltshonorare.berufung_2inst);
    test(`${code}: offizielle Quelle und Methodik dokumentiert`,
        canton.quelle && canton.quelle.url && canton.methodik.de && canton.methodik.fr);
}

console.log('\n--- Excel-Logik ---');

{
    const result = CAPCalculator.berechneAlles(baseParams);
    test('Ausschöpfung wird intern wie Excel ungerundet berechnet',
        approx(result.ausschoepfung, 58.333333333333336));
    test('BE CHF 20k Gerichtskosten 1. Instanz entsprechen Excel-Interpolation',
        approx(result.instanz1.gerichtskosten.berechnet, 3333.3333333333335));
    test('BE CHF 20k Anwaltshonorar 1. Instanz entspricht Excel-Interpolation',
        approx(result.instanz1.anwaltshonorar.berechnet, 5941.666666666667));
    test('MWST wird mit aktuellem Satz auf Honorar plus Spesen berechnet',
        approx(result.instanz1.mwst, 516.57075));
}

console.log('\n--- Erweiterte Kantonsabdeckung ---');

{
    for (const code of ['TI', 'VD', 'VS']) {
        const result = CAPCalculator.berechneAlles({
            ...baseParams,
            kanton: code,
            verfahrensart: 'summarisch',
            instanz2Aktiv: false,
            instanz3Aktiv: false
        });
        test(`${code}: summarisches Anwaltshonorar ist nicht mehr CHF 0`,
            result.instanz1.anwaltshonorar.berechnet > 0);
    }
}

{
    const zh = CAPCalculator.getGerichtskosten(50000, 'ZH', 'ordentlich_1inst', 50).berechnet;
    const tg = CAPCalculator.getGerichtskosten(50000, 'TG', 'ordentlich_1inst', 50).berechnet;
    const gr = CAPCalculator.getGerichtskosten(50000, 'GR', 'ordentlich_1inst', 50).berechnet;
    test('Orientierungsmodelle wenden dokumentierte Kantonsfaktoren an',
        approx(tg, zh * 0.5) && approx(gr, zh * 2.5));
}

{
    const zh = CAPCalculator.getGerichtskosten(100000, 'ZH', 'bundesgericht', 50).berechnet;
    const ge = CAPCalculator.getGerichtskosten(100000, 'GE', 'bundesgericht', 50).berechnet;
    const gr = CAPCalculator.getGerichtskosten(100000, 'GR', 'bundesgericht', 50).berechnet;
    test('Bundesgerichtskosten sind unabhängig vom ausgewählten Kanton',
        approx(zh, ge) && approx(ge, gr));
}

{
    const result = CAPCalculator.berechneAlles({
        ...baseParams,
        aussergerichtlichAktiv: false
    });
    test('Aussergerichtliche Phase kann wie Excel deaktiviert werden',
        result.gesamtAussergerichtlich === 0 && approx(result.gesamtInstanz1, result.instanz1.total));
}

{
    const result = CAPCalculator.berechneAlles({
        ...baseParams,
        verfahrensart: 'summarisch',
        instanz2Aktiv: false,
        instanz3Aktiv: false
    });
    test('Summarisches Verfahren nutzt summarische Gerichtskosten',
        approx(result.instanz1.gerichtskosten.berechnet, 1000));
    test('Summarisches Verfahren nutzt summarisches Anwaltshonorar',
        approx(result.instanz1.anwaltshonorar.berechnet, 3165));
}

{
    const optimistic = CAPCalculator.berechneAlles({
        ...baseParams,
        erfolgsaussichten: 'optimistisch',
        instanz2Aktiv: false,
        instanz3Aktiv: false
    });
    const pessimistic = CAPCalculator.berechneAlles({
        ...baseParams,
        erfolgsaussichten: 'pessimistisch',
        instanz2Aktiv: false,
        instanz3Aktiv: false
    });
    test('Optimistisch halbiert Gerichtskosten wie Excel',
        approx(optimistic.instanz1.gerichtskostenEffektiv, optimistic.instanz1.gerichtskosten.berechnet * 0.5));
    test('Optimistisch enthält keine PKE, pessimistisch enthält PKE',
        optimistic.instanz1.total < pessimistic.instanz1.total &&
        pessimistic.instanz1.total - optimistic.instanz1.total > pessimistic.instanz1.pke);
    test('Vergleichsszenario entspricht dem optimistischen Gesamttotal',
        approx(optimistic.szenarien.vergleich, optimistic.gesamtTotal));
    test('Volles Kostenrisiko entspricht dem pessimistischen Gesamttotal',
        approx(pessimistic.szenarien.unterliegen, pessimistic.gesamtTotal));
    test('Szenarien sind als echte Komponentenrechnung geordnet',
        pessimistic.szenarien.obsiegen < pessimistic.szenarien.vergleich &&
        pessimistic.szenarien.vergleich < pessimistic.szenarien.unterliegen);
}

{
    const result = CAPCalculator.berechneAlles({ ...baseParams, streitwert1: 20500 });
    const tariff = result.instanz1.gerichtskosten;
    const reconstructed = tariff.min + tariff.nachweis.ausschoepfung * (tariff.max - tariff.min);
    test('Rechennachweis nennt die verwendeten Tarifstufen',
        tariff.nachweis.untereStufe <= 20500 && tariff.nachweis.obereStufe >= 20500);
    test('Rechennachweis rekonstruiert den ungerundeten Tarifbetrag',
        approx(reconstructed, tariff.berechnet));
    test('Summennachweis entspricht dem ausgewählten Gesamttotal',
        approx(result.nachweis.summen.ausgewaehltesTotal, result.gesamtTotal));
}

console.log('\n--- PDF-Export ---');

{
    const context = CAPCalculator.getInterpolationContext(150, [
        { streitwert: 100, min: 10, mittel: 15, max: 20 },
        { streitwert: 200, min: 30, mittel: 45, max: 60 }
    ]);
    test('Nachweis enthält beide unveränderten Ausgangsspannen',
        context.untererEintrag.min === 10 && context.obererEintrag.max === 60 && context.interpolationsfaktor === 0.5);
    test('Randwert über Tabellenende wird nicht als Interpolation bezeichnet',
        CAPCalculator.getInterpolationContext(300, [{ streitwert: 100, min: 10, mittel: 15, max: 20 }]).methode === 'begrenzter_tabellenwert');
    test('TI-Summarschätzung wird nur dem Anwaltshonorar zugeordnet',
        CAPProvenance.origin('TI', 'anwaltshonorare', 'summarisch').includes('50%') &&
        !CAPProvenance.origin('TI', 'gerichtskosten', 'summarisch').includes('50%'));
    test('Bundesgericht übernimmt keine kantonale Faktorherkunft',
        !CAPProvenance.origin('ZG', 'gerichtskosten', 'bundesgericht').includes('1.25'));
    for (const lang of ['de', 'fr', 'it']) {
        const ordinary = CAPProvenance.limitations(baseParams, lang);
        const summary = CAPProvenance.limitations({ ...baseParams, verfahrensart: 'summarisch', schlichtung: true }, lang);
        test(`${lang}: unzulässige summarische Schlichtung erzeugt einen Hinweis`,
            summary.some(text => text.includes('198')) && !ordinary.some(text => text.includes('198')));
        const employment = CAPProvenance.limitations({ ...baseParams, rechtsgebiet: 'arbeitsrecht', streitwert1: 20000 }, lang);
        test(`${lang}: angewendete Kostenbefreiung wird bei passendem Rechtsgebiet angezeigt`,
            employment.some(text => text.includes('114')) && !ordinary.some(text => text.includes('114')));
    }
}

{
    global.jspdf = require('./offline-bundle/jspdf.min.js');
    global.CAPCalculator = CAPCalculator;
    const CAPPdfExport = require('./scripts/cap-pdf.js');
    const params = { ...baseParams, datum: new Date('2026-08-14T12:00:00'), fallnummer: 'CAP-Test' };
    const result = CAPCalculator.berechneAlles(params);
    const document = CAPPdfExport.generatePDF(result, params, 'de', { save: false });
    test('CAP-PDF wird ohne Browser-Download erzeugt', document && document.getNumberOfPages() >= 2);
    test('CAP-PDF enthält ein substanzielles Dokument', document.output('arraybuffer').byteLength > 15000);
    test('CAP-PDF registriert Allianz Neo Regular und Bold',
        document.getFontList().AllianzNeo?.includes('normal') && document.getFontList().AllianzNeo?.includes('bold'));
    test('CAP-PDF verwendet einen sicheren Dateinamen',
        CAPPdfExport.getFilename(params) === 'CAP_Kostenberechnung_CAP-Test.pdf');
    test('PDF-Dateinamen werden sicher normalisiert', CAPPdfExport.cleanFilename('Fall / 42') === 'Fall_42');

    let openedPrintPdf = null;
    global.window = {
        open(url, target) {
            openedPrintPdf = { url, target };
            return {};
        }
    };
    const printDocument = CAPPdfExport.printPDF(result, params, 'de');
    delete global.window;
    test('Drucken öffnet das generierte PDF in einem neuen Tab',
        openedPrintPdf?.url.startsWith('blob:') && openedPrintPdf.target === '_blank');
    test('Druck-PDF enthält den automatischen Druckbefehl', printDocument.output().includes('/OpenAction'));
}


console.log('\n--- Korrekturpaket 23.09.2026: unabhängige Referenzfälle ---');
const calc = overrides => CAPCalculator.berechneAlles({ ...baseParams, ...overrides });
const rejected = (overrides, code, field) => {
    try { calc(overrides); return false; }
    catch (error) { return error.issues?.some(issue => issue.code === code && (!field || issue.field === field)); }
};
// Art. 114(c) ZPO: inclusive threshold; original claim controls cantonal appeal.
for (const sw of [20000, 30000]) {
    const result = calc({ rechtsgebiet: 'arbeitsrecht', streitwert1: sw, schlichtung: true });
    test(`Arbeitsrecht ${sw}: beide kantonalen Entscheide und Schlichtung gebührenfrei`, result.instanz1.gerichtskostenEffektiv === 0 && result.instanz2.gerichtskostenEffektiv === 0 && result.aussergerichtlich.schlichtung === 0);
    test(`Arbeitsrecht ${sw}: eigene Honorare und gegnerische PKE bleiben erhalten`, result.instanz1.anwaltshonorar.berechnet > 0 && result.instanz1.pke > 0);
    test(`Arbeitsrecht ${sw}: ZPO-Befreiung gilt nicht für das Bundesgericht`, result.instanz3.gerichtskostenEffektiv > 0);
    test(`Arbeitsrecht ${sw}: Summennachweis bleibt korrekt`, approx(result.gesamtTotal, result.aussergerichtlich.total + result.instanz1.total + result.instanz2.total + result.instanz3.total));
}
{
    const result = calc({ rechtsgebiet: 'arbeitsrecht', streitwert1: 30000.01, streitwert2: 10000 });
    test('Arbeitsrecht über 30k ursprünglich: reduzierte Berufung bleibt kostenpflichtig', result.instanz1.gerichtskostenEffektiv > 0 && result.instanz2.gerichtskostenEffektiv > 0);
    test('Ursprünglicher Streitwert nötig auch wenn nur die Berufung aktiviert ist', rejected({ rechtsgebiet: 'arbeitsrecht', streitwert1: 0, instanz1Aktiv: false }, 'dispute', 'streitwert1'));
}
for (const area of ['gleichstellung', 'behinderten', 'mitwirkung', 'zusatzversicherung', 'datenschutz']) {
    const result = calc({ rechtsgebiet: area, schlichtung: true });
    test(`${area}: Befreiung nur für kantonale Gerichtskosten`, result.instanz1.gerichtskostenEffektiv === 0 && result.instanz2.gerichtskostenEffektiv === 0 && result.instanz3.gerichtskostenEffektiv > 0 && result.instanz1.pke > 0 && result.aussergerichtlich.schlichtung === 0);
}
{
    const result = calc({ rechtsgebiet: 'mietrecht', schlichtung: true });
    test('Mietrecht: kostenlose Schlichtung ist keine pauschale Entscheidbefreiung', result.aussergerichtlich.schlichtung === 0 && result.instanz1.gerichtskostenEffektiv > 0);
    const summary = calc({ verfahrensart: 'summarisch', schlichtung: true });
    test('Art. 198(a): summarische Schlichtung wird auch bei direktem Aufruf ausgeschlossen', summary.aussergerichtlich.schlichtung === 0);
    const ordinary = calc({ verfahrensart: 'ordentlich', schlichtung: true, schlichtungKostenfrei: true });
    test('Übergebenes Kostenfrei-Flag kann gesetzliche Auswahl nicht überschreiben', ordinary.aussergerichtlich.schlichtung > 0);
}
for (const value of [-1, NaN, Infinity, -Infinity, null, '', '100']) {
    test(`Ungültige manuelle Kosten (${String(value)}) werden abgewiesen`, rejected({ expertisen: value }, 'number', 'expertisen'));
}
for (const field of ['stundenAnwalt', 'stundenansatz', 'betreibung', 'weitereKosten', 'honorarVereinbarung']) test(`Negative Eingabe ${field} wird abgewiesen`, rejected({ [field]: -1 }, 'number', field));
for (let i = 1; i <= 3; i++) {
    test(`Aktive Instanz ${i} ohne Streitwert liefert keine Nullberechnung`, rejected({ [`streitwert${i}`]: 0 }, 'dispute', `streitwert${i}`));
    test(`Aktive Instanz ${i} mit NaN liefert keine Nullberechnung`, rejected({ [`streitwert${i}`]: NaN }, 'dispute', `streitwert${i}`));
}
test('Inaktive Eingaben blockieren nicht die aktive Berechnung', Number.isFinite(calc({ instanz2Aktiv: false, instanz3Aktiv: false, streitwert2: NaN, streitwert3: 0 }).gesamtTotal));
test('Aussergerichtlich ohne aktive Instanzen braucht keinen erfundenen Streitwert', Number.isFinite(calc({ instanz1Aktiv: false, instanz2Aktiv: false, instanz3Aktiv: false, streitwert1: 0, schlichtung: false }).gesamtTotal));
test('Stundenansatz 0 wird nicht stillschweigend durch CHF 250 ersetzt', calc({ stundenansatz: 0 }).aussergerichtlich.honorarAnwalt === 0);
test('Zahlenüberlauf führt zu Fehlermeldung statt unendlichem Total', rejected({ stundenAnwalt: 1e308, stundenansatz: 1e308 }, 'overflow'));
test('Ungültiger Kanton wird nicht als CHF 0 behandelt', rejected({ kanton: 'XX' }, 'selection', 'kanton'));
test('Ungültiges Verfahren wird nicht als ordentlich behandelt', rejected({ verfahrensart: 'unknown' }, 'selection', 'verfahrensart'));
test('Ungültiger Bemessungswert wird abgewiesen', rejected({ bedeutung: 9 }, 'criterion', 'bedeutung'));
// Bounds are checked against each actually used table, including lawyer-only limits.
test('ZH oberhalb 13 Mio.: keine festgehaltene Gerichtsgebühr mehr', rejected({ kanton: 'ZH', streitwert1: 20000000 }, 'range', 'streitwert1'));
test('Bundesgericht oberhalb 10 Mio.: Honorargrenze blockiert vollständiges Total', rejected({ streitwert3: 10000001 }, 'range', 'streitwert3'));
test('Bundesgericht exakt bei 10 Mio. bleibt unterstützt', Number.isFinite(calc({ streitwert3: 10000000 }).gesamtTotal));
for (const code of Object.keys(CAP_DATA.kantone)) {
    const result = calc({ kanton: code, rechtsgebiet: 'arbeitsrecht' });
    test(`${code}: zentrale Befreiung unabhängig von Kurve oder Kantonsfaktor`, result.instanz1.gerichtskostenEffektiv === 0 && result.instanz2.gerichtskostenEffektiv === 0);
}
{
    const exporter = require('./scripts/cap-pdf.js');
    for (const lang of ['de', 'fr', 'it']) {
        const params = { ...baseParams, rechtsgebiet: 'arbeitsrecht', datum: new Date('2026-09-23T12:00:00') };
        const doc = exporter.generatePDF(calc({}), params, lang, { save: false });
        test(`${lang}: PDF mit Befreiung ist ohne NaN oder undefined`, !/NaN|undefined/.test(doc.output()));
        test(`${lang}: PDF-Sprache ist explizit hinterlegt`, CAPLocale.pdf[lang].documentTitle.length > 0 && CAPLocale.ui[lang].proof.title.length > 0);
        test(`${lang}: nur relevante Befreiungshinweise`, CAPProvenance.limitations({ ...params, instanz1Aktiv: false, instanz2Aktiv: false }, lang).every(note => !note.includes('114 c')));
        let blocked = false;
        try { exporter.generatePDF(calc({}), { ...params, expertisen: -1 }, lang, { save: false }); } catch (error) { blocked = !!error.issues; }
        test(`${lang}: PDF prüft Eingaben erneut und kann kein altes Ergebnis exportieren`, blocked);
    }
    test('Italienische Kantonsnamen sind für alle 26 Kantone verfügbar', Object.values(CAP_DATA.kantone).every(c => c.name.it && c.methodik.it));
}

for (const claim of [29999.99, 30000]) {
    const params = { kanton: 'GL', rechtsgebiet: 'arbeitsrecht', streitwert1: claim };
    const result = calc(params);
    test(`GL ${claim}: keine kantonale PKE`, result.instanz1.pke === 0 && result.instanz2.pke === 0);
    test(`GL ${claim}: eigene Honorare und Bundesgerichts-PKE bleiben`, result.instanz1.anwaltshonorar.berechnet > 0 && result.instanz3.pke > 0);
    test(`GL ${claim}: alle Szenarien verwenden korrigierte PKE`, approx(result.szenarien.unterliegen - result.szenarien.obsiegen, result.nachweis.summen.volleGerichtskosten + result.instanz3.pke));
}
test('GL oberhalb Grenze: keine automatische PKE-Befreiung', calc({kanton:'GL',rechtsgebiet:'arbeitsrecht',streitwert1:30000.01}).instanz2.pke > 0);
test('GL anderer Rechtsbereich: PKE bleibt', calc({kanton:'GL',rechtsgebiet:'standard'}).instanz1.pke > 0);
test('ZH Arbeitsrecht: GL-Regel wird nicht übertragen', calc({kanton:'ZH',rechtsgebiet:'arbeitsrecht'}).instanz1.pke > 0);
for (const lang of ['de','fr','it']) test(`${lang}: GL-Rechtsgrundlage im gemeinsamen Web/PDF-Hinweis`, CAPProvenance.limitations({...baseParams,kanton:'GL',rechtsgebiet:'arbeitsrecht'},lang).some(t=>t.includes('GL EG ZPO')));
const tariffReview = require('./scripts/cap-tariff-review.js');
test('Prüfregister deckt genau die unterstützten Kantone ab', Object.keys(tariffReview).sort().join() === Object.keys(CAP_DATA.kantone).sort().join());
for (const [code, review] of Object.entries(tariffReview)) {
    test(`${code}: drei Sprachen und expliziter Teilprüfungsstatus`, ['de','fr','it'].every(lang => review.summary[lang]?.length > 30) && review.status === 'partial_review');
    test(`${code}: getrennte Rechtsquellen für Gericht und Parteientschädigung`, review.sources.some(s=>['court','courtAndPartyCompensation'].includes(s.kind)) && review.sources.some(s=>['lawyer','courtAndPartyCompensation'].includes(s.kind)));
    test(`${code}: Quellen haben Vorschrift, Fassung und HTTPS-Adresse`, review.sources.every(s=>s.provisions && s.version && s.url.startsWith('https://')));
}
console.log('\n=== ERGEBNIS ===');
console.log(`${passed} bestanden, ${failed} fehlgeschlagen`);

if (failed === 0) {
    console.log('✅ Alle CAP-Tests bestanden!');
    process.exit(0);
} else {
    console.log('❌ Einige CAP-Tests fehlgeschlagen');
    process.exit(1);
}
