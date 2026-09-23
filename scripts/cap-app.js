/** Shared form controller: the same calculation and validation in DE, FR and IT. */
const CAP_LANG = document.documentElement.lang;
const capText = (de, fr, it) => CAPLocale.pick(CAP_LANG, de, fr, it);
const capNumber = id => document.getElementById(id).valueAsNumber;
const capToday = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// Initialisierung
document.addEventListener('DOMContentLoaded', function() {
    // Zuerst gespeicherte Daten laden
    loadFromStorage();

    // Datum auf heute setzen falls leer
    if (!document.getElementById('datum').value) {
        document.getElementById('datum').value = capToday();
    }

    // Event Listeners
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('change', berechneUndZeige);
        input.addEventListener('input', berechneUndZeige);
    });

    // Toggle Listeners
    setupToggle('aussergerichtlich-aktiv', 'aussergerichtlich-content');
    setupToggle('instanz1-aktiv', 'instanz1-content');
    setupToggle('instanz2-aktiv', 'instanz2-content');
    setupToggle('instanz3-aktiv', 'instanz3-content');

    // Slider Labels
    setupSlider('zeitaufwand', 'zeitaufwand-label');
    setupSlider('bedeutung', 'bedeutung-label');
    setupSlider('schwierigkeit', 'schwierigkeit-label');

    // Initial Berechnung
    berechneUndZeige();
});

function setupToggle(checkboxId, contentId) {
    const checkbox = document.getElementById(checkboxId);
    const content = document.getElementById(contentId);
    const resultCard = document.getElementById('result-' + checkboxId.replace('-aktiv', ''));

    checkbox.addEventListener('change', function() {
        if (this.checked) {
            content.classList.remove('collapsed');
            if (resultCard) resultCard.classList.remove('hidden');
        } else {
            content.classList.add('collapsed');
            if (resultCard) resultCard.classList.add('hidden');
        }
        berechneUndZeige();
    });
}

function setupSlider(sliderId, labelId) {
    const slider = document.getElementById(sliderId);
    const label = document.getElementById(labelId);
    const labels = capText(['minimal', 'unterdurchschnittlich', 'durchschnittlich', 'überdurchschnittlich', 'sehr hoch'], ['minimal', 'inférieur à la moyenne', 'moyen', 'supérieur à la moyenne', 'très élevé'], ['minimo', 'inferiore alla media', 'medio', 'superiore alla media', 'molto elevato']);
    label.textContent = labels[Math.floor(slider.value / 2)];

    slider.addEventListener('input', function() {
        const idx = Math.floor(this.value / 2);
        label.textContent = labels[idx] || labels[2];
        updateAusschoepfung();
    });
}

function updateAusschoepfung() {
    const z = parseInt(document.getElementById('zeitaufwand').value) || 0;
    const b = parseInt(document.getElementById('bedeutung').value) || 0;
    const s = parseInt(document.getElementById('schwierigkeit').value) || 0;
    const prozent = Math.round(((z + b + s) / 24) * 100);

    document.getElementById('ausschoepfung-fill').style.width = prozent + '%';
    document.getElementById('ausschoepfung-prozent').textContent = prozent + '%';
}

function showCalculationError(error) {
    const box = document.getElementById('calculation-error');
    box.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = capText('Keine Berechnung möglich', 'Calcul impossible', 'Calcolo non possibile');
    box.append(title);
    const list = document.createElement('ul');
    for (const issue of error.issues || []) {
        const id = { stundenAnwalt: 'stunden-anwalt', honorarVereinbarung: 'honorar-vereinbarung', honorarEigen1: 'honorar-eigen-1', honorarEigen2: 'honorar-eigen-2', honorarEigen3: 'honorar-eigen-3' }[issue.field] || issue.field;
        const input = document.getElementById(id);
        input?.setAttribute('aria-invalid', 'true');
        const label = document.querySelector(`label[for="${id}"]`);
        const name = label?.textContent?.trim() || issue.field;
        const item = document.createElement('li');
        let message = capText('Bitte eine endliche Zahl ab 0 eingeben.', 'Saisir un nombre fini supérieur ou égal à 0.', 'Inserire un numero finito maggiore o uguale a 0.');
        if (issue.code === 'dispute') message = capText('Positiver Streitwert erforderlich. Nicht vermögensrechtliche Verfahren sind nicht unterstützt.', 'Valeur litigieuse positive requise. Les affaires non patrimoniales ne sont pas prises en charge.', 'È necessario un valore litigioso positivo. Le cause non patrimoniali non sono supportate.');
        if (issue.code === 'range') {
            const kind = issue.kind === 'gerichtskosten' ? capText('Gerichtskosten', 'Frais judiciaires', 'Spese processuali') : capText('Anwaltshonorar', 'Honoraires', 'Onorario');
            message = capText('Ausserhalb des unterstützten Bereichs', 'Hors de la plage prise en charge', 'Al di fuori dell’intervallo supportato') + ` (${kind}: ${CAPCalculator.formatCHF(issue.min)} - ${CAPCalculator.formatCHF(issue.max)}). ` + capText('Kein Gesamtbetrag; die letzte Tabellenstufe wird nicht weiterverwendet.', 'Aucun total; le dernier palier n’est pas reconduit.', 'Nessun totale; l’ultima soglia non viene riutilizzata.');
        }
        if (issue.code === 'criterion') message = capText('Wert zwischen 0 und 8 erforderlich.', 'Valeur entre 0 et 8 requise.', 'È richiesto un valore tra 0 e 8.');
        if (issue.code === 'selection' || issue.code === 'unsupported') message = capText('Auswahl nicht unterstützt.', 'Sélection non prise en charge.', 'Selezione non supportata.');
        if (issue.code === 'overflow') message = capText('Die eingegebenen Zahlen sind zu gross.', 'Les nombres saisis sont trop grands.', 'I numeri inseriti sono troppo grandi.');
        item.textContent = name + ': ' + message;
        list.append(item);
    }
    box.append(list);
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'btn btn-outline';
    reset.textContent = capText('Zurücksetzen', 'Réinitialiser', 'Ripristina');
    reset.addEventListener('click', resetForm);
    box.append(reset);
    box.hidden = false;
    document.getElementById('results-section').hidden = true;
    document.querySelectorAll('[onclick="exportPDF()"], [onclick="printPDF()"]').forEach(button => button.disabled = true);
}

function updateLegalInfo(params) {
    const summary = params.verfahrensart === 'summarisch';
    const toggle = document.getElementById('schlichtung-aktiv');
    toggle.disabled = summary;
    if (summary) toggle.checked = false;
    const info = document.getElementById('art114-info');
    const exemption = CAPCalculator.courtExemption(params);
    const conciliation = CAPCalculator.conciliationRule(params);
    const messages = [];
    if (summary) messages.push(capText('Keine Schlichtung im summarischen Verfahren (Art. 198 lit. a ZPO). Die Auswahl ist deaktiviert.', 'Pas de conciliation en procédure sommaire (art. 198 let. a CPC). La sélection est désactivée.', 'Nessuna conciliazione nella procedura sommaria (art. 198 lett. a CPC). La selezione è disattivata.'));
    if (exemption && (params.instanz1Aktiv || params.instanz2Aktiv)) messages.push(capText(`Gerichtskostenbefreiung für die kantonalen Instanzen (Art. ${exemption} ZPO), Art. 115 vorbehalten. Anwaltskosten und Parteientschädigungen bleiben separat.`, `Exonération des frais judiciaires cantonaux (art. ${exemption} CPC), art. 115 réservé. Honoraires et dépens restent distincts.`, `Esenzione dalle spese processuali cantonali (art. ${exemption} CPC), riservato l’art. 115. Onorari e ripetibili restano distinti.`));
    if (!summary && conciliation && params.aussergerichtlichAktiv && params.schlichtung) messages.push(capText('Schlichtung ohne Gerichtsgebühr (Art. 113 ZPO).', 'Conciliation sans émolument judiciaire (art. 113 CPC).', 'Conciliazione senza tassa giudiziaria (art. 113 CPC).'));
    info.textContent = messages.join(' ');
    info.style.display = messages.length ? 'block' : 'none';
    document.getElementById('art114-arbeitsrecht-warning').style.display = params.rechtsgebiet === 'arbeitsrecht' && params.streitwert1 > 30000 ? 'block' : 'none';
    document.getElementById('streitwert-warning').classList.toggle('visible', !summary && params.aussergerichtlichAktiv && params.schlichtung && params.streitwert1 >= 100000);
}

function berechneUndZeige() {
    updateAusschoepfung();
    document.querySelectorAll('[aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
    const params = readParams();
    updateLegalInfo(params);
    // Re-read the checkbox after applying the procedural exclusion.
    params.schlichtung = document.getElementById('schlichtung-aktiv').checked;
    // Retain the actual form state across language changes, including a pending correction.
    saveToStorage();
    try {
        const result = CAPCalculator.berechneAlles(params);
        document.getElementById('calculation-error').hidden = true;
        document.getElementById('results-section').hidden = false;
        document.querySelectorAll('[onclick="exportPDF()"], [onclick="printPDF()"]').forEach(button => button.disabled = false);
        zeigeErgebnisse(result);
    } catch (error) {
        if (!error.issues) throw error;
        showCalculationError(error);
    }
}

function zeigeErgebnisse(r) {
    const fmt = CAPCalculator.formatCHF;
    const fmtShort = (v) => 'CHF ' + Math.round(v).toLocaleString(CAP_LANG + '-CH');

    // Aussergerichtlich
    document.getElementById('r-ag-honorar').textContent = fmt(r.aussergerichtlich.honorarAnwalt);
    document.getElementById('r-ag-spesen').textContent = fmt(r.aussergerichtlich.spesen);
    document.getElementById('r-ag-mwst').textContent = fmt(r.aussergerichtlich.mwst);
    document.getElementById('r-ag-schlichtung').textContent = fmt(r.aussergerichtlich.schlichtung);
    document.getElementById('r-ag-total').textContent = fmt(r.aussergerichtlich.total);
    const outsideActive = r.nachweis.eingaben.aussergerichtlichAktiv;
    for (const key of ['expertisen', 'betreibung']) {
        const row = document.getElementById('r-ag-' + key);
        if (row) row.textContent = fmt(outsideActive ? r.aussergerichtlich[key] : 0);
    }
    document.getElementById('result-aussergerichtlich').classList.toggle('hidden', !outsideActive);
    document.getElementById('tl-dot-ag').classList.toggle('inactive', !outsideActive);

    // 1. Instanz - Gerichtskosten mit Faktor anzeigen
    const gkLabel1 = r.instanz1.gerichtskostenFaktor < 1
        ? fmt(r.instanz1.gerichtskostenEffektiv) + ' (50%)'
        : fmt(r.instanz1.gerichtskostenEffektiv);
    document.getElementById('r-i1-gericht').textContent = gkLabel1;
    document.getElementById('r-i1-honorar').textContent = fmt(r.instanz1.anwaltshonorar.berechnet + r.instanz1.honorarVereinbarung);
    document.getElementById('r-i1-nebenkosten').textContent = fmt(r.instanz1.spesen + r.instanz1.mwst);
    document.getElementById('r-i1-pke').textContent = fmt(r.nachweis.szenario.pkeEnthalten ? r.instanz1.pke : 0);
    document.getElementById('r-i1-total').textContent = fmt(r.instanz1.total);

    // 2. Instanz - Gerichtskosten mit Faktor anzeigen
    const gkLabel2 = r.instanz2.gerichtskostenFaktor < 1
        ? fmt(r.instanz2.gerichtskostenEffektiv) + ' (50%)'
        : fmt(r.instanz2.gerichtskostenEffektiv);
    document.getElementById('r-i2-gericht').textContent = gkLabel2;
    document.getElementById('r-i2-honorar').textContent = fmt(r.instanz2.anwaltshonorar.berechnet);
    document.getElementById('r-i2-nebenkosten').textContent = fmt(r.instanz2.spesen + r.instanz2.mwst);
    document.getElementById('r-i2-total').textContent = fmt(r.instanz2.total);
    const pke2 = document.getElementById('r-i2-pke');
    if (pke2) pke2.textContent = fmt(r.nachweis.szenario.pkeEnthalten ? r.instanz2.pke : 0);

    // 3. Instanz - Gerichtskosten mit Faktor anzeigen
    const gkLabel3 = r.instanz3.gerichtskostenFaktor < 1
        ? fmt(r.instanz3.gerichtskostenEffektiv) + ' (50%)'
        : fmt(r.instanz3.gerichtskostenEffektiv);
    document.getElementById('r-i3-gericht').textContent = gkLabel3;
    document.getElementById('r-i3-honorar').textContent = fmt(r.instanz3.anwaltshonorar.berechnet);
    document.getElementById('r-i3-nebenkosten').textContent = fmt(r.instanz3.spesen + r.instanz3.mwst);
    document.getElementById('r-i3-total').textContent = fmt(r.instanz3.total);
    const pke3 = document.getElementById('r-i3-pke');
    if (pke3) pke3.textContent = fmt(r.nachweis.szenario.pkeEnthalten ? r.instanz3.pke : 0);

    // Gesamt
    document.getElementById('r-gesamt').textContent = fmt(r.gesamtTotal);

    // Result cards visibility
    document.getElementById('result-instanz2').classList.toggle('hidden', !r.instanz2.aktiv);
    document.getElementById('result-instanz3').classList.toggle('hidden', !r.instanz3.aktiv);

    // === NEUE VISUALISIERUNGEN ===

    // Streitwert-Warnung
    const streitwert = parseFloat(document.getElementById('streitwert1').value) || 0;


    // Streitwert-Validierung: 2./3. Instanz sollte nicht > 1. Instanz sein
    const sw1 = parseFloat(document.getElementById('streitwert1').value) || 0;
    const sw2 = parseFloat(document.getElementById('streitwert2').value) || 0;
    const sw3 = parseFloat(document.getElementById('streitwert3').value) || 0;
    const streitwertInvalid = (sw2 > sw1 && r.instanz2.aktiv) || (sw3 > sw1 && r.instanz3.aktiv);
    document.getElementById('streitwert-instanz-warning').classList.toggle('visible', streitwertInvalid);

    // Timeline
    document.getElementById('tl-ag').textContent = fmtShort(r.aussergerichtlich.total);
    document.getElementById('tl-ag-cum').textContent = capText('Kumuliert: ', 'Cumulé: ', 'Cumulato: ') + fmtShort(r.gesamtAussergerichtlich);
    document.getElementById('tl-i1').textContent = fmtShort(r.instanz1.total);
    document.getElementById('tl-i1-cum').textContent = capText('Kumuliert: ', 'Cumulé: ', 'Cumulato: ') + fmtShort(r.gesamtInstanz1);

    if (r.instanz2.aktiv) {
        document.getElementById('tl-dot-i2').classList.remove('inactive');
        document.getElementById('tl-i2').textContent = fmtShort(r.instanz2.total);
        document.getElementById('tl-i2-cum').textContent = capText('Kumuliert: ', 'Cumulé: ', 'Cumulato: ') + fmtShort(r.gesamtInstanz2);
    } else {
        document.getElementById('tl-dot-i2').classList.add('inactive');
        document.getElementById('tl-i2').textContent = '-';
        document.getElementById('tl-i2-cum').textContent = '';
    }

    if (r.instanz3.aktiv) {
        document.getElementById('tl-dot-i3').classList.remove('inactive');
        document.getElementById('tl-i3').textContent = fmtShort(r.instanz3.total);
        document.getElementById('tl-i3-cum').textContent = capText('Kumuliert: ', 'Cumulé: ', 'Cumulato: ') + fmtShort(r.gesamtInstanz3);
    } else {
        document.getElementById('tl-dot-i3').classList.add('inactive');
        document.getElementById('tl-i3').textContent = '-';
        document.getElementById('tl-i3-cum').textContent = '';
    }

    // Szenarien berechnen - effektive Gerichtskosten verwenden
    const totalPKE = r.nachweis.szenario.pkeEnthalten ? r.instanz1.pke + r.instanz2.pke + r.instanz3.pke : 0;
    const totalGericht = r.instanz1.gerichtskostenEffektiv + r.instanz2.gerichtskostenEffektiv + r.instanz3.gerichtskostenEffektiv;
    const totalAnwalt = r.aussergerichtlich.honorarAnwalt + r.aussergerichtlich.spesen + r.aussergerichtlich.mwst +
                      r.instanz1.anwaltshonorar.berechnet + (r.instanz1.aktiv ? r.instanz1.honorarVereinbarung : 0) + r.instanz1.spesen + r.instanz1.mwst +
                      r.instanz2.anwaltshonorar.berechnet + r.instanz2.spesen + r.instanz2.mwst +
                      r.instanz3.anwaltshonorar.berechnet + r.instanz3.spesen + r.instanz3.mwst;

    const bestCase = r.szenarien.obsiegen;
    const likelyCase = r.szenarien.vergleich;
    const worstCase = r.szenarien.unterliegen;

    document.getElementById('scenario-best').textContent = fmtShort(bestCase);
    document.getElementById('scenario-likely').textContent = fmtShort(likelyCase);
    document.getElementById('scenario-worst').textContent = fmtShort(worstCase);

    // Every selected cost belongs to one bar, including non-lawyer out-of-court costs.
    const totalWeitere = outsideActive ? r.aussergerichtlich.schlichtung + r.aussergerichtlich.expertisen + r.aussergerichtlich.betreibung + r.aussergerichtlich.weitereKosten : 0;
    const maxCost = Math.max(totalGericht, totalAnwalt, totalPKE, totalWeitere, 1);
    document.getElementById('bar-gericht').style.width = (totalGericht / maxCost * 80) + '%';
    document.getElementById('bar-gericht-val').textContent = fmt(totalGericht);
    document.getElementById('bar-anwalt').style.width = (totalAnwalt / maxCost * 80) + '%';
    document.getElementById('bar-anwalt-val').textContent = fmt(totalAnwalt);
    document.getElementById('bar-pke').style.width = (totalPKE / maxCost * 80) + '%';
    document.getElementById('bar-pke-val').textContent = fmt(totalPKE);
    const otherBar = document.getElementById('bar-weitere');
    if (otherBar) otherBar.style.width = (totalWeitere / maxCost * 80) + '%';
    const otherValue = document.getElementById('bar-weitere-val');
    if (otherValue) otherValue.textContent = fmt(totalWeitere);

    // Zusammenfassung generieren
    const kantonName = r.kantonName[CAP_LANG] || r.kantonName.de;
    const instances = [1, 2, 3].filter(i => r[`instanz${i}`].aktiv).join(', ') || capText('keine', 'aucune', 'nessuna');
    const summary = capText(
        `Kanton ${kantonName}, Streitwert ${fmtShort(streitwert)}, gewählte Instanzen: ${instances}. Geschätzter Gesamtaufwand: ${fmt(r.gesamtTotal)}. Vergleichsmodell: ${fmtShort(likelyCase)}. Eigene Kosten beim Obsiegen vor erhaltener Parteientschädigung: ${fmtShort(bestCase)}.`,
        `Canton ${kantonName}, valeur litigieuse ${fmtShort(streitwert)}, instances sélectionnées: ${instances}. Total estimé: ${fmt(r.gesamtTotal)}. Modèle de transaction: ${fmtShort(likelyCase)}. Frais propres en cas de gain avant dépens reçus: ${fmtShort(bestCase)}.`,
        `Cantone ${kantonName}, valore litigioso ${fmtShort(streitwert)}, istanze selezionate: ${instances}. Spesa totale stimata: ${fmt(r.gesamtTotal)}. Modello di transazione: ${fmtShort(likelyCase)}. Spese proprie in caso di vittoria prima delle ripetibili ricevute: ${fmtShort(bestCase)}.`);
    document.getElementById('summary-text').textContent = summary;
    if (window.CAPTransparency) window.CAPTransparency.render(r, CAP_LANG);
    for (let i = 1; i <= 3; i++) document.getElementById(`result-instanz${i}`).classList.toggle('hidden', !r[`instanz${i}`].aktiv);
    document.getElementById('tl-dot-i1').classList.toggle('inactive', !r.instanz1.aktiv);
}

function readParams() {
    const ownFees = [1, 2, 3].map(i => {
        const input = document.getElementById('honorar-eigen-' + i);
        return !input || (input.value === '' && !input.validity.badInput) ? null : input.valueAsNumber;
    });
    // An agreed own fee replaces the model; do not add the legacy supplement twice.
    document.getElementById('honorar-vereinbarung').disabled = ownFees[0] !== null;
    return {
        kanton: document.getElementById('kanton').value,
        streitwert1: capNumber('streitwert1'), streitwert2: capNumber('streitwert2'), streitwert3: capNumber('streitwert3'),
        verfahrensart: document.getElementById('verfahrensart').value,
        rechtsgebiet: document.getElementById('rechtsgebiet').value,
        zeitaufwand: capNumber('zeitaufwand'), bedeutung: capNumber('bedeutung'), schwierigkeit: capNumber('schwierigkeit'),
        erfolgsaussichten: document.getElementById('erfolgsaussichten').value,
        stundenAnwalt: capNumber('stunden-anwalt'), stundenansatz: capNumber('stundenansatz'), expertisen: capNumber('expertisen'),
        aussergerichtlichAktiv: document.getElementById('aussergerichtlich-aktiv').checked,
        schlichtung: document.getElementById('schlichtung-aktiv').checked, betreibung: capNumber('betreibung'), weitereKosten: 0,
        instanz1Aktiv: document.getElementById('instanz1-aktiv').checked,
        instanz2Aktiv: document.getElementById('instanz2-aktiv').checked,
        instanz3Aktiv: document.getElementById('instanz3-aktiv').checked,
        honorarVereinbarung: ownFees[0] === null ? capNumber('honorar-vereinbarung') : 0,
        honorarEigen1: ownFees[0], honorarEigen2: ownFees[1], honorarEigen3: ownFees[2],
        mwstAnwenden: document.getElementById('mwst-anwenden')?.checked !== false,
        fallnummer: document.getElementById('fallnummer').value,
        datum: document.getElementById('datum').valueAsDate || new Date()
    };
}

function getPDFCalculation() {
    const params = readParams();
    return { result: CAPCalculator.berechneAlles(params), params };
}

function exportPDF() { exportOrPrint(false); }
function printPDF() { exportOrPrint(true); }
function exportOrPrint(print) {
    try {
        const { result, params } = getPDFCalculation();
        if (print) CAPPdfExport.printPDF(result, params, CAP_LANG);
        else CAPPdfExport.generatePDF(result, params, CAP_LANG);
    } catch (error) {
        if (!error.issues) throw error;
        showCalculationError(error);
    }
}

function resetForm() {
    document.querySelectorAll('input').forEach(input => {
        if (input.type === 'checkbox') input.checked = input.defaultChecked;
        else input.value = input.defaultValue;
    });
    document.querySelectorAll('select').forEach(select => {
        select.selectedIndex = Math.max(0, Array.from(select.options).findIndex(option => option.defaultSelected));
    });
    document.getElementById('datum').value = capToday();
    for (const section of ['aussergerichtlich', 'instanz1', 'instanz2', 'instanz3']) document.getElementById(section + '-content').classList.toggle('collapsed', !document.getElementById(section + '-aktiv').checked);
    for (const id of ['zeitaufwand', 'bedeutung', 'schwierigkeit']) document.getElementById(id).dispatchEvent(new Event('input'));
    berechneUndZeige();
}

function syncStreitwert() {
    const streitwert1 = document.getElementById('streitwert1').value;
    document.getElementById('streitwert2').value = streitwert1;
    document.getElementById('streitwert3').value = streitwert1;
    berechneUndZeige();
}

function estimateHours() {
    const streitwert = parseFloat(document.getElementById('streitwert1').value) || 0;
    let hours = 0;

    // Schätzung basierend auf Streitwert (für aussergerichtliche Phase)
    if (streitwert <= 5000) {
        hours = 3;
    } else if (streitwert <= 10000) {
        hours = 5;
    } else if (streitwert <= 30000) {
        hours = 10;
    } else if (streitwert <= 50000) {
        hours = 15;
    } else if (streitwert <= 100000) {
        hours = 20;
    } else if (streitwert <= 250000) {
        hours = 30;
    } else if (streitwert <= 500000) {
        hours = 40;
    } else {
        hours = 60;
    }

    document.getElementById('stunden-anwalt').value = hours;
    document.getElementById('stunden-help').textContent = '~' + hours + capText(' h (unverbindlicher Richtwert)', ' h (estimation indicative)', ' h (stima indicativa)');
    berechneUndZeige();
}

// === LOCAL STORAGE ===
const STORAGE_KEY = 'cap_tool_data';

function saveToStorage() {
    const data = {
        fallnummer: document.getElementById('fallnummer').value,
        datum: document.getElementById('datum').value,
        kanton: document.getElementById('kanton').value,
        verfahrensart: document.getElementById('verfahrensart').value,
        rechtsgebiet: document.getElementById('rechtsgebiet').value,
        streitwert1: document.getElementById('streitwert1').value,
        streitwert2: document.getElementById('streitwert2').value,
        streitwert3: document.getElementById('streitwert3').value,
        zeitaufwand: document.getElementById('zeitaufwand').value,
        bedeutung: document.getElementById('bedeutung').value,
        schwierigkeit: document.getElementById('schwierigkeit').value,
        erfolgsaussichten: document.getElementById('erfolgsaussichten').value,
        stundenAnwalt: document.getElementById('stunden-anwalt').value,
        stundenansatz: document.getElementById('stundenansatz').value,
        expertisen: document.getElementById('expertisen').value,
        betreibung: document.getElementById('betreibung').value,
        honorarVereinbarung: document.getElementById('honorar-vereinbarung').value,
        honorarEigen1: document.getElementById('honorar-eigen-1')?.value ?? '',
        honorarEigen2: document.getElementById('honorar-eigen-2')?.value ?? '',
        honorarEigen3: document.getElementById('honorar-eigen-3')?.value ?? '',
        schlichtungAktiv: document.getElementById('schlichtung-aktiv').checked,
        aussergerichtlichAktiv: document.getElementById('aussergerichtlich-aktiv').checked,
        instanz1Aktiv: document.getElementById('instanz1-aktiv').checked,
        instanz2Aktiv: document.getElementById('instanz2-aktiv').checked,
        instanz3Aktiv: document.getElementById('instanz3-aktiv').checked,
        mwstAnwenden: document.getElementById('mwst-anwenden')?.checked !== false,
        savedAt: new Date().toISOString()
    };
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
        console.warn('LocalStorage nicht verfügbar:', e);
    }
}

function loadFromStorage() {
    try {
        const legacyKey = 'cap_tool_data_' + CAP_LANG;
        const storageKey = localStorage.getItem(STORAGE_KEY) ? STORAGE_KEY : legacyKey;
        const saved = localStorage.getItem(storageKey);
        if (!saved) return;

        const data = JSON.parse(saved);

        // Nur laden wenn nicht älter als 7 Tage
        const savedAt = new Date(data.savedAt);
        const daysDiff = (new Date() - savedAt) / (1000 * 60 * 60 * 24);
        if (!Number.isFinite(daysDiff) || daysDiff < 0 || daysDiff > 7) {
            localStorage.removeItem(storageKey);
            return;
        }

        // Werte wiederherstellen
        if (data.fallnummer !== undefined) document.getElementById('fallnummer').value = data.fallnummer;
        if (data.datum !== undefined) document.getElementById('datum').value = data.datum;
        if (data.kanton !== undefined) document.getElementById('kanton').value = data.kanton;
        if (data.verfahrensart !== undefined) document.getElementById('verfahrensart').value = data.verfahrensart;
        if (data.rechtsgebiet !== undefined) document.getElementById('rechtsgebiet').value = data.rechtsgebiet;
        if (data.streitwert1 !== undefined) document.getElementById('streitwert1').value = data.streitwert1;
        if (data.streitwert2 !== undefined) document.getElementById('streitwert2').value = data.streitwert2;
        if (data.streitwert3 !== undefined) document.getElementById('streitwert3').value = data.streitwert3;
        if (data.zeitaufwand !== undefined) document.getElementById('zeitaufwand').value = data.zeitaufwand;
        if (data.bedeutung !== undefined) document.getElementById('bedeutung').value = data.bedeutung;
        if (data.schwierigkeit !== undefined) document.getElementById('schwierigkeit').value = data.schwierigkeit;
        if (data.erfolgsaussichten !== undefined) document.getElementById('erfolgsaussichten').value = data.erfolgsaussichten;
        if (data.stundenAnwalt !== undefined) document.getElementById('stunden-anwalt').value = data.stundenAnwalt;
        if (data.stundenansatz !== undefined) document.getElementById('stundenansatz').value = data.stundenansatz;
        if (data.expertisen !== undefined) document.getElementById('expertisen').value = data.expertisen;
        if (data.betreibung !== undefined) document.getElementById('betreibung').value = data.betreibung;
        if (data.honorarVereinbarung !== undefined) document.getElementById('honorar-vereinbarung').value = data.honorarVereinbarung;

        for (let i = 1; i <= 3; i++) {
            const input = document.getElementById('honorar-eigen-' + i);
            if (input && data['honorarEigen' + i] !== undefined) input.value = data['honorarEigen' + i];
        }

        const vat = document.getElementById('mwst-anwenden');
        if (vat) vat.checked = data.mwstAnwenden !== false;

        // Checkboxen
        document.getElementById('schlichtung-aktiv').checked = data.schlichtungAktiv !== false;
        document.getElementById('aussergerichtlich-aktiv').checked = data.aussergerichtlichAktiv !== false;
        document.getElementById('instanz1-aktiv').checked = data.instanz1Aktiv !== false;
        document.getElementById('instanz2-aktiv').checked = data.instanz2Aktiv === true;
        document.getElementById('instanz3-aktiv').checked = data.instanz3Aktiv === true;

        // UI aktualisieren
        for (const section of ['aussergerichtlich', 'instanz1', 'instanz2', 'instanz3']) {
            document.getElementById(section + '-content').classList.toggle('collapsed', !document.getElementById(section + '-aktiv').checked);
        }

    } catch (e) {
        console.warn('Fehler beim Laden:', e);
    }
}
