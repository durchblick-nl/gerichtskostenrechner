/** Real jsPDF export regressions: scenario amounts, phase selection and pagination.
 * Run: node test-cap-pdf-consistency.cjs
 * Set CAP_PDF_QA_DIR to save representative PDFs for visual inspection.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.CAP_DATA = require('./scripts/cap-data.js');
global.CAPProvenance = require('./scripts/cap-provenance.js');
const calculator = require('./scripts/cap-calculator.js');
const exporter = require('./scripts/cap-pdf.js');
const { jsPDF } = require('./offline-bundle/jspdf.min.js');
let textCalls;
global.jspdf = { jsPDF: function (options) {
    const doc = new jsPDF(options);
    const original = doc.text;
    doc.text = function (text, x, y, settings) {
        textCalls.push({ text: Array.isArray(text) ? text.join('\n') : String(text), y,
            lines: Array.isArray(text) ? text.length : 1, settings });
        return original.call(this, text, x, y, settings);
    };
    return doc;
} };
const base = {
    kanton: 'ZH', streitwert1: 20000, streitwert2: 18000, streitwert3: 15000,
    verfahrensart: 'ordentlich', rechtsgebiet: 'standard', zeitaufwand: 4,
    bedeutung: 4, schwierigkeit: 4, aussergerichtlichAktiv: true,
    stundenAnwalt: 2, stundenansatz: 250, expertisen: 120, schlichtung: true,
    betreibung: 80, weitereKosten: 37, honorarVereinbarung: 300,
    instanz1Aktiv: true, instanz2Aktiv: true, instanz3Aktiv: true,
    datum: '2026-09-23', fallnummer: 'PDF-Regression'
};
const fmt = calculator.formatCHF;
const originalTable = exporter.addTable;
const originalSection = exporter.addSectionHeader;
let tables, currentSection;
exporter.addSectionHeader = function (doc, title, y) {
    currentSection = title;
    return originalSection.call(this, doc, title, y);
};
exporter.addTable = function (doc, rows, x, y) {
    tables.push({ section: currentSection, rows });
    return originalTable.call(this, doc, rows, x, y);
};
let exportsChecked = 0;
try {
    for (const lang of ['de', 'fr', 'it']) {
        const texts = exporter.getTexts(lang);
        for (const scenario of ['optimistisch', 'neutral', 'pessimistisch']) {
            for (const variant of ['all', 'outside-only', 'appeal-only', 'exempt', 'zero-active']) {
                const params = { ...base, erfolgsaussichten: scenario };
                if (variant === 'outside-only') Object.assign(params, { instanz1Aktiv: false, instanz2Aktiv: false, instanz3Aktiv: false });
                if (variant === 'appeal-only') Object.assign(params, { aussergerichtlichAktiv: false, instanz1Aktiv: false, instanz3Aktiv: false });
                if (variant === 'exempt') Object.assign(params, { kanton: 'GL', rechtsgebiet: 'arbeitsrecht' });
                if (variant === 'zero-active') Object.assign(params, { kanton: 'GL', rechtsgebiet: 'arbeitsrecht',
                    honorarEigen1: 0, instanz2Aktiv: false, instanz3Aktiv: false, aussergerichtlichAktiv: false });
                const expected = calculator.berechneAlles(params);
                if (variant === 'zero-active') assert.equal(expected.gesamtTotal, 0);
                tables = []; textCalls = []; currentSection = '';
                // A stale caller result must not contaminate the export.
                const doc = exporter.generatePDF({ gesamtTotal: -999 }, params, lang, { save: false });
                const text = textCalls.map(item => item.text).join('\n');
                assert(text.includes(fmt(expected.gesamtTotal)), `${lang}/${scenario}/${variant}: selected total`);
                assert(!/NaN|undefined/.test(text), 'No invalid calculation/source traces');
                for (let index = 1; index <= 3; index++) {
                    const instance = expected[`instanz${index}`];
                    const table = tables.find(item => item.section === texts[`instance${index}`]);
                    assert.equal(Boolean(table), Boolean(instance.aktiv), 'Only active phases are exported');
                    if (!table) continue;
                    assert.equal(table.rows.find(row => row[0] === texts.disputeValue)[1], fmt(instance.streitwert));
                    const compensation = table.rows.find(row => row[0] === texts.partyCompensation)[1];
                    assert.equal(compensation, scenario === 'optimistisch' ? `${fmt(0)} (${texts.proofExcluded})` : fmt(instance.pke));
                    if (instance.gerichtskosten.nachweis?.methode === 'gesetzliche_befreiung') {
                        assert(table.rows.some(row => row[1].startsWith('Art. 114 c')));
                        assert(!table.rows.some(row => row[0] === texts.courtCostsRange));
                    }
                }
                const outside = tables.find(item => item.section === texts.extrajudicial);
                assert.equal(Boolean(outside), params.aussergerichtlichAktiv);
                if (outside) assert(outside.rows.some(row => row[1] === fmt(37)), 'Other costs included in detail as well as total');
                for (const item of textCalls) {
                    if (item.y === 289) continue; // Footer baseline.
                    assert(item.y <= 277 && item.y + (item.lines - 1) * 4 <= 281,
                        `Text must remain above footer: ${item.text.slice(0, 70)} at ${item.y}`);
                }
                assert.equal(exporter._fontFamily, 'AllianzNeo', 'Bundled PDF font registered');
                if (process.env.CAP_PDF_QA_DIR && scenario === 'optimistisch' && variant === 'all') {
                    fs.mkdirSync(process.env.CAP_PDF_QA_DIR, { recursive: true });
                    fs.writeFileSync(path.join(process.env.CAP_PDF_QA_DIR, `cap-review-${lang}.pdf`), Buffer.from(doc.output('arraybuffer')));
                }
                exportsChecked++;
            }
        }
        const params = { ...base, erfolgsaussichten: 'optimistisch' };
        textCalls = []; tables = [];
        const expected = calculator.berechneAlles(params);
        const printDoc = exporter.printPDF({ gesamtTotal: -999 }, params, lang);
        assert(printDoc && textCalls.some(item => item.text === fmt(expected.gesamtTotal)),
            'Print path recalculates the same selected scenario');
    }
    for (const lang of ['de', 'fr', 'it']) {
        for (const canton of ['VS', 'BE', 'TI']) {
            const params = { ...base, kanton: canton, erfolgsaussichten: 'pessimistisch',
                honorarEigen1: 0, honorarEigen2: 1234, honorarEigen3: 1500,
                mwstAnwenden: false };
            const expected = calculator.berechneAlles(params);
            assert.equal(expected.instanz1.anwaltshonorar.berechnet, 0, 'Zero own fee remains an explicit override');
            assert.equal(expected.instanz2.anwaltshonorar.berechnet, 1234);
            assert.equal(expected.instanz3.anwaltshonorar.berechnet, 1500);
            assert.equal(expected.instanz1.honorarVereinbarung, 0, 'Override supersedes legacy additional fee');
            assert.equal(expected.aussergerichtlich.mwst + expected.instanz1.mwst + expected.instanz2.mwst + expected.instanz3.mwst, 0);
            assert.equal(expected.instanz1.pkeTarif.nachweis.methode, 'gesetzlicher_grundrahmen');
            if (canton === 'VS') assert.equal(expected.instanz1.gerichtskosten.nachweis.methode, 'gesetzlicher_grundrahmen');
            if (canton === 'TI') assert.equal(expected.instanz2.pkeTarif.nachweis.methode, 'gesetzlicher_grundrahmen');
            const texts = exporter.getTexts(lang);
            textCalls = []; tables = []; currentSection = '';
            const doc = exporter.generatePDF({}, params, lang, { save: false });
            const text = textCalls.map(item => item.text).join('\n');
            assert(!/NaN|undefined/.test(text), 'Legal and manual traces have no fictional interpolation');
            assert(text.includes(fmt(expected.gesamtTotal)));
            assert(text.includes(expected.instanz1.pkeTarif.nachweis.source.title), 'Party compensation source is included');
            const first = tables.find(table => table.section === texts.instance1);
            assert(!first.rows.some(row => row[0] === texts.attorneyRange), 'Manual fee has no model range');
            assert(!first.rows.some(row => row[0] === texts.additionalFees), 'No superseded extra fee in PDF');
            assert.equal(first.rows.find(row => row[0] === texts.partyCompensation)[1], fmt(expected.instanz1.pke));
            assert(tables.find(table => table.section === texts.extrajudicial).rows.some(row => row[0] === `${texts.vat} (0%)`));
            for (const item of textCalls) {
                if (item.y === 289) continue;
                assert(item.y <= 277 && item.y + (item.lines - 1) * 4 <= 281,
                    `Legal/manual proof remains above footer: ${item.text.slice(0, 70)} at ${item.y}`);
            }
            if (process.env.CAP_PDF_QA_DIR && canton === 'VS') {
                fs.writeFileSync(path.join(process.env.CAP_PDF_QA_DIR, `cap-legal-${lang}.pdf`), Buffer.from(doc.output('arraybuffer')));
            }
            exportsChecked++;
        }
    }
    // A long wrapped value close to a page boundary must move cleanly.
    textCalls = []; tables = [];
    const doc = new global.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    exporter.registerFonts(doc);
    const end = originalTable.call(exporter, doc, [['Source', 'Current official source '.repeat(20)]], 16, 260);
    assert(doc.getNumberOfPages() > 1 && end < 277);
    console.log(`PASS: ${exportsChecked} real DE/FR/IT PDF exports, scenario/phase parity, fonts and pagination.`);
} finally {
    exporter.addTable = originalTable;
    exporter.addSectionHeader = originalSection;
}
