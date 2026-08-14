/**
 * Regression tests for the CAP Schadentool.
 * Run with: node test-cap.js
 */

global.CAP_DATA = require('./scripts/cap-data.js');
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

for (const [code, canton] of Object.entries(CAP_DATA.kantone)) {
    test(`${code}: Gerichtskosten vollständig`,
        canton.gerichtskosten.ordentlich_1inst &&
        canton.gerichtskosten.summarisch &&
        canton.gerichtskosten.berufung_2inst &&
        canton.gerichtskosten.bundesgericht);
    test(`${code}: Anwaltshonorare für ordentliche Instanzen vorhanden`,
        canton.anwaltshonorare.ordentlich_1inst &&
        canton.anwaltshonorare.berufung_2inst &&
        canton.anwaltshonorare.bundesgericht);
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
