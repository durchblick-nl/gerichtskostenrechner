// Independent integration references: current base frames, contractual own
// fees, scenario accounting and conservative historical fallback.
const assert = require('node:assert/strict');
global.CAP_DATA = require('./scripts/cap-data.js');
const calc = require('./scripts/cap-calculator.js');
const base = {
    kanton: 'VS', rechtsgebiet: 'standard', verfahrensart: 'ordentlich',
    streitwert1: 20000, streitwert2: 20000, streitwert3: 20000,
    instanz1Aktiv: true, instanz2Aktiv: false, instanz3Aktiv: false,
    aussergerichtlichAktiv: false, schlichtung: false,
    zeitaufwand: 4, bedeutung: 4, schwierigkeit: 4,
    erfolgsaussichten: 'pessimistisch', honorarVereinbarung: 300,
    honorarEigen1: 1000, mwstAnwenden: false
};
const run = extra => calc.berechneAlles({ ...base, ...extra });
const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);
let r = run({});
// VS Art.16: 900–3600; Art.32: 2900–4000 at CHF 20,000.
near(r.instanz1.gerichtskosten.berechnet, 2250);
near(r.instanz1.pke, 3450);
near(r.instanz1.anwaltshonorar.berechnet, 1000);
near(r.instanz1.honorarVereinbarung, 0);
near(r.instanz1.total, 2250 + 3450 + 1000 + 30);
near(r.szenarien.obsiegen, 1030);
near(r.szenarien.vergleich, 1030 + 1125);
near(r.szenarien.unterliegen, 1030 + 2250 + 3450);
assert.equal(r.instanz1.gerichtskosten.nachweis.methode, 'gesetzlicher_grundrahmen');
assert.equal(r.instanz1.pkeTarif.nachweis.source.provisions, 'Art.27 Abs.5, Art.32');
assert(!('untereStufe' in r.instanz1.gerichtskosten.nachweis));
for (const own of [0, 100, 50000]) {
    const x = run({ honorarEigen1: own });
    near(x.instanz1.pke, 3450);
    near(x.instanz1.total, 5700 + own * 1.03);
}
const taxed = run({ mwstAnwenden: true });
near(taxed.gesamtTotal - r.gesamtTotal, 1030 * .081);
near(taxed.instanz1.pke, r.instanz1.pke);
near(run({ erfolgsaussichten: 'optimistisch' }).gesamtTotal, r.szenarien.vergleich);
near(run({ erfolgsaussichten: 'neutral' }).gesamtTotal, r.szenarien.unterliegen);
// Missing remedy classification must NOT silently activate VS Art.35.
assert.notEqual(run({ instanz2Aktiv: true }).instanz2.pkeTarif.nachweis.methode, 'gesetzlicher_grundrahmen');
// BE PKV Art.5 first bracket excludes CHF 8,000; second includes it.
near(run({ kanton: 'BE', streitwert1: 7999.99 }).instanz1.pke, 1550);
near(run({ kanton: 'BE', streitwert1: 8000 }).instanz1.pke, 4700);
near(run({ kanton: 'TI' }).instanz1.pke, 4000);
near(run({ kanton: 'TI', instanz2Aktiv: true, honorarEigen2: 0 }).instanz2.pke, 1950);
// An explicit own fee cannot widen an unsupported opposing/federal model.
assert.throws(() => run({ kanton: 'ZH', streitwert1: 1e9 }), RangeError);
assert.throws(() => run({ instanz3Aktiv: true, streitwert3: 1e9, honorarEigen3: 0 }), RangeError);
for (const fee of [-1, NaN, Infinity, '0', '']) {
    assert.throws(() => run({ honorarEigen1: fee }), RangeError);
}
assert.doesNotThrow(() => run({ honorarEigen2: -1 })); // inactive input
assert.notEqual(run({ rechtsgebiet: 'mietrecht' }).instanz1.pkeTarif.nachweis.methode, 'gesetzlicher_grundrahmen');
for (const canton of Object.keys(CAP_DATA.kantone)) {
    for (const procedure of ['ordentlich', 'vereinfacht', 'summarisch']) {
        const x = run({ kanton: canton, verfahrensart: procedure, instanz2Aktiv: true, instanz3Aktiv: true });
        near(x.gesamtTotal, x.instanz1.total + x.instanz2.total + x.instanz3.total);
        near(x.gesamtTotal, x.szenarien.unterliegen);
        assert(Number.isFinite(x.gesamtTotal));
    }
}
console.log('PASS: independent VS/BE/TI references, own-fee/VAT separation, all 26 cantons × 3 procedures and scenario totals');
