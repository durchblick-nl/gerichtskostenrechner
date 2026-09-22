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
    for (const lang of ['de', 'fr']) {
        const ordinary = CAPProvenance.limitations(baseParams, lang);
        const summary = CAPProvenance.limitations({ ...baseParams, verfahrensart: 'summarisch', schlichtung: true }, lang);
        test(`${lang}: unzulässige summarische Schlichtung erzeugt einen Hinweis`,
            summary.some(text => text.includes('198')) && !ordinary.some(text => text.includes('198')));
        const employment = CAPProvenance.limitations({ ...baseParams, rechtsgebiet: 'arbeitsrecht', streitwert1: 20000 }, lang);
        test(`${lang}: fehlende Kostenbefreiung wird bei passendem Rechtsgebiet angezeigt`,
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

console.log('\n=== ERGEBNIS ===');
console.log(`${passed} bestanden, ${failed} fehlgeschlagen`);

if (failed === 0) {
    console.log('✅ Alle CAP-Tests bestanden!');
    process.exit(0);
} else {
    console.log('❌ Einige CAP-Tests fehlgeschlagen');
    process.exit(1);
}
