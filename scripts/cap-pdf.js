if (typeof module !== 'undefined' && module.exports) {
    global.CAPLocale = require('./cap-i18n.js');
    global.CAPTariffReview = require('./cap-tariff-review.js');
    global.CAPCalculator = require('./cap-calculator.js');
}
/**
 * CAP Prozesskostenrechner - PDF export in Allianz One Compact styling.
 */

const CAPPdfExport = {
    _fontFamily: 'helvetica',

    colors: {
        blue: [0, 55, 129],
        blueDark: [0, 39, 94],
        blueLight: [232, 241, 250],
        ink: [30, 43, 60],
        muted: [92, 105, 121],
        line: [211, 219, 228],
        surface: [246, 248, 250],
        white: [255, 255, 255]
    },

    generatePDF(result, params, lang = 'de', options = {}) {
        CAPCalculator.assertValid(params);
        // Recompute rather than exporting a stale or externally supplied result.
        result = CAPCalculator.berechneAlles(params);
        if (typeof jspdf === 'undefined' && typeof jsPDF === 'undefined') {
            console.error('jsPDF nicht geladen');
            if (typeof window !== 'undefined') window.print();
            return null;
        }

        const jsPdfNamespace = typeof window !== 'undefined' && window.jspdf
            ? window.jspdf
            : (typeof jspdf !== 'undefined' ? jspdf : { jsPDF });
        const texts = this.getTexts(lang);
        const doc = new jsPdfNamespace.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
        this._fontFamily = this.registerFonts(doc) ? 'AllianzNeo' : 'helvetica';
        doc.setProperties({
            title: texts.documentTitle,
            subject: texts.subtitle,
            author: 'CAP Rechtsschutz',
            creator: 'gerichtskostenrechner.ch'
        });
        const fmt = CAPCalculator.formatCHF;

        this._texts = texts;
        this._lang = lang;
        this._params = params;

        this.drawHeader(doc, false);
        let y = 38;

        doc.setTextColor(...this.colors.ink);
        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(18);
        doc.text(texts.title, 16, y);
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(...this.colors.muted);
        doc.text(texts.subtitle, 16, y + 6);
        y += 13;

        y = this.addNote(doc, CAPLocale.pick(lang, 'Modell nicht vollständig validiert', 'Modèle non entièrement validé', "Modello non interamente verificato"), CAPProvenance.status(lang), y, true);
        y += 4;
        y = this.addSummary(doc, result, y, fmt, texts);
        y += 5;
        y = this.addScenarioSummary(doc, result, y, fmt, texts);
        y += 8;

        y = this.addSectionHeader(doc, texts.baseData, y);
        const cantonName = result.kantonName[lang] || result.kantonName.de;
        y = this.addTable(doc, [
            [texts.canton, cantonName],
            [texts.procedure, params.verfahrensart === 'summarisch' ? texts.summary : params.verfahrensart === 'vereinfacht' ? CAPLocale.pick(lang, 'Vereinfachtes Verfahren', 'Procédure simplifiée', 'Procedura semplificata') : texts.ordinary],
            [texts.legalArea, this.getRechtsgebietText(params.rechtsgebiet, lang)],
            [texts.disputeValue, fmt(params.streitwert1)],
            [texts.utilizationRate, Math.round(result.ausschoepfung) + '%'],
            [texts.successProspects, this.getErfolgsText(params.erfolgsaussichten, lang)]
        ], 16, y);
        y += 8;

        if (result.nachweis.eingaben.aussergerichtlichAktiv) {
            y = this.ensureSpace(doc, y, 58);
            y = this.addSectionHeader(doc, texts.extrajudicial, y);
            const rows = [
                [CAPLocale.pick(lang, 'Stunden × Stundenansatz', 'Heures × taux horaire', 'Ore × tariffa oraria'), `${result.nachweis.eingaben.stundenAnwalt} × ${fmt(result.nachweis.eingaben.stundenansatz)}`],
                [texts.attorneyFees, fmt(result.aussergerichtlich.honorarAnwalt)],
                [`${texts.expenses} (${result.nachweis.saetze.spesen * 100}%)`, fmt(result.aussergerichtlich.spesen)],
                [`${texts.vat} (${result.nachweis.saetze.mwst * 100}%)`, fmt(result.aussergerichtlich.mwst)],
                [texts.conciliation, fmt(result.aussergerichtlich.schlichtung)]
            ];
            if (result.aussergerichtlich.expertisen > 0) rows.push([texts.expertises, fmt(result.aussergerichtlich.expertisen)]);
            if (result.aussergerichtlich.betreibung > 0) rows.push([texts.enforcement, fmt(result.aussergerichtlich.betreibung)]);
            if (result.aussergerichtlich.weitereKosten > 0) rows.push([CAPLocale.pick(lang, 'Weitere Kosten', 'Autres frais', 'Altri costi'), fmt(result.aussergerichtlich.weitereKosten)]);
            y = this.addTable(doc, rows, 16, y);
            y = this.addTotalLine(doc, texts.subtotal, fmt(result.aussergerichtlich.total), y);
            y += 8;
        }

        y = this.addInstance(doc, result.instanz1, texts.instance1, y, fmt, texts, true);
        y = this.addInstance(doc, result.instanz2, texts.instance2, y, fmt, texts, false);
        y = this.addInstance(doc, result.instanz3, texts.instance3, y, fmt, texts, false);

        y = this.ensureSpace(doc, y + 2, 35);
        y = this.addGrandTotal(doc, texts.grandTotal, fmt(result.gesamtTotal), y);
        y += 10;

        y = this.addCalculationProof(doc, result, y, fmt, texts);

        y = this.ensureSpace(doc, y, 75);
        y = this.addSectionHeader(doc, texts.calculationBasis, y);
        const tariffReview = typeof CAPTariffReview !== 'undefined' && CAPTariffReview[result.kanton];
        const reviewedCourt = tariffReview?.sources.find(source => ['court', 'courtAndPartyCompensation'].includes(source.kind));
        const sourceTitle = reviewedCourt?.title || result.quelle?.title || texts.notAvailable;
        y = this.addTable(doc, [
            [texts.dataBasis, this.getDataQualityText(result.datenqualitaet, lang)],
            [texts.tariffSource, sourceTitle],
            [texts.reviewedAt, texts.dataDate]
        ], 16, y);
        y += 6;

        y = this.ensureSpace(doc, y, 88);
        y = this.addSectionHeader(doc, texts.methodSources, y);
        const method = result.methodik && (result.methodik[lang] || result.methodik.de);
        if (method) y = this.addNote(doc, texts.methodLabel, method, y);
        y = this.addLimitations(doc, CAPProvenance.limitationNotes(params, lang), y + 4, lang);
        y = this.addSectionHeader(doc, CAPLocale.pick(lang, 'Quellen und Rechtsrahmen', 'Sources et cadre juridique', "Fonti e quadro giuridico"), this.ensureSpace(doc, y + 6, 40));
        if (!tariffReview && result.quelle && result.quelle.url) y = this.addSourceLink(doc, result.quelle.url, y);
        if (!tariffReview && result.quelle?.source_checked_at) {
            const source = result.quelle;
            const description = CAPLocale.pick(lang, `${source.provisions}. Gefundene Fassung: ${CAPLocale.sourceVersion(source, lang)}. Abgerufen am ${source.source_checked_at}. Stichprobe der Gerichtsgebühren; Honorare nicht vollständig validiert.`, `${source.provisions}. Version trouvée: ${CAPLocale.sourceVersion(source, lang)}. Consultée le ${source.source_checked_at}. Contrôle ponctuel des frais judiciaires; les honoraires ne sont pas entièrement validés.`, `${source.provisions}. Versione reperita: ${CAPLocale.sourceVersion(source, lang)}. Consultata il ${source.source_checked_at}. Controllo a campione delle spese processuali; onorari non interamente verificati.`);
            y = this.addNote(doc, texts.source, description, y);
        }
        if (tariffReview) {
            y = this.addNote(doc, CAPLocale.pick(lang, 'Kantonale Tarifprüfung · 23.09.2026', 'Examen cantonal des tarifs · 23.09.2026', 'Esame cantonale delle tariffe · 23.09.2026'), tariffReview.summary[lang], y + 4);
            for (const source of tariffReview.sources) {
                y = this.addSourceLink(doc, source.url, y, source.title);
                y = this.addNote(doc, source.provisions, CAPLocale.sourceVersion(source, lang), y);
            }
        }
        y = this.addNote(doc, texts.legalBasisLabel, texts.legalBasis, y + 2);
        texts.federalSources.forEach(source => {
            y = this.addSourceLink(doc, source.url, y, source.label);
        });
        this.addNote(doc, CAPLocale.pick(lang, 'Einordnung der Schätzung', 'Portée de l’estimation', "Portata della stima"), texts.disclaimer, y + 2, true);

        this.addFooters(doc, texts);

        const filename = this.getFilename(params);

        if (options.save !== false) doc.save(filename);
        return doc;
    },

    printPDF(result, params, lang = 'de') {
        const doc = this.generatePDF(result, params, lang, { save: false });
        if (!doc) return null;
        if (typeof doc.autoPrint === 'function') doc.autoPrint();

        if (typeof window !== 'undefined') {
            const pdfUrl = doc.output('bloburl');
            const printWindow = window.open(pdfUrl, '_blank');
            if (!printWindow) doc.save(this.getFilename(params));
        }
        return doc;
    },

    getFilename(params) {
        return params.fallnummer
            ? `CAP_Kostenberechnung_${this.cleanFilename(params.fallnummer)}.pdf`
            : `CAP_Kostenberechnung_${this.formatDateFile(params.datum)}.pdf`;
    },

    registerFonts(doc) {
        let fontData = typeof CAPFontData !== 'undefined' ? CAPFontData : null;
        if (!fontData && typeof require === 'function') {
            try {
                fontData = require('./cap-fonts.js');
            } catch (error) {
                fontData = null;
            }
        }
        if (!fontData || !fontData.regular || !fontData.bold) return false;

        doc.addFileToVFS('AllianzNeo-Regular.ttf', fontData.regular);
        doc.addFont('AllianzNeo-Regular.ttf', 'AllianzNeo', 'normal');
        doc.addFileToVFS('AllianzNeo-Bold.ttf', fontData.bold);
        doc.addFont('AllianzNeo-Bold.ttf', 'AllianzNeo', 'bold');
        return true;
    },

    drawHeader(doc, continuation) {
        const texts = this._texts;
        doc.setFillColor(...this.colors.blue);
        doc.rect(0, 0, 210, 4, 'F');

        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(18);
        doc.setTextColor(...this.colors.blue);
        doc.text('CAP', 16, 17);
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...this.colors.muted);
        doc.text(texts.legalProtection, 16, 22);

        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...this.colors.ink);
        doc.text(continuation ? texts.documentTitleShort : texts.documentTitle, 194, 15, { align: 'right' });
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...this.colors.muted);
        if (this._params.fallnummer) {
            doc.text(`${texts.caseNo}: ${this._params.fallnummer}`, 194, 20, { align: 'right' });
            doc.text(`${texts.date}: ${this.formatDate(this._params.datum, this._lang)}`, 194, 24, { align: 'right' });
        } else {
            doc.text(`${texts.date}: ${this.formatDate(this._params.datum, this._lang)}`, 194, 21, { align: 'right' });
        }

        doc.setDrawColor(...this.colors.line);
        doc.setLineWidth(0.25);
        doc.line(16, 27, 194, 27);
    },

    addSummary(doc, result, y, fmt, texts) {
        doc.setFillColor(...this.colors.blueLight);
        doc.roundedRect(16, y, 178, 25, 2, 2, 'F');
        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...this.colors.blue);
        doc.text(texts.estimatedTotal.toUpperCase(), 22, y + 8);
        doc.setFontSize(18);
        doc.setTextColor(...this.colors.blueDark);
        doc.text(fmt(result.gesamtTotal), 22, y + 18);

        const quality = this.getDataQualityText(result.datenqualitaet, this._lang);
        doc.setFillColor(...this.colors.white);
        doc.roundedRect(132, y + 7, 56, 11, 1.5, 1.5, 'F');
        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(...this.colors.blue);
        doc.text(doc.splitTextToSize(quality, 48).slice(0, 2), 160, y + 11.5, { align: 'center' });
        return y + 25;
    },

    addScenarioSummary(doc, result, y, fmt, texts) {
        const items = [
            [texts.scenarioWin, result.szenarien.obsiegen],
            [texts.scenarioSettlement, result.szenarien.vergleich],
            [texts.scenarioRisk, result.szenarien.unterliegen]
        ];
        const width = 178 / items.length;

        doc.setFillColor(...this.colors.surface);
        doc.roundedRect(16, y, 178, 22, 2, 2, 'F');
        items.forEach(([label, amount], index) => {
            const x = 16 + index * width;
            if (index > 0) {
                doc.setDrawColor(...this.colors.line);
                doc.setLineWidth(0.25);
                doc.line(x, y + 4, x, y + 18);
            }
            doc.setFont(this._fontFamily, 'bold');
            doc.setFontSize(7.2);
            doc.setTextColor(...this.colors.blue);
            doc.text(label, x + width / 2, y + 7, { align: 'center', maxWidth: width - 8 });
            doc.setFontSize(11);
            doc.setTextColor(...this.colors.blueDark);
            doc.text(fmt(amount), x + width / 2, y + 15, { align: 'center', maxWidth: width - 8 });
        });
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(6.7);
        doc.setTextColor(...this.colors.muted);
        doc.text(texts.scenarioNote, 16, y + 27, { maxWidth: 178 });
        return y + 29;
    },

    addInstance(doc, instance, title, y, fmt, texts, allowAdditionalFee) {
        if (!instance.aktiv) return y;
        y = this.ensureSpace(doc, y, 65);
        y = this.addSectionHeader(doc, title, y);
        const courtCosts = instance.gerichtskostenFaktor < 1
            ? `${fmt(instance.gerichtskostenEffektiv)} (${texts.reducedCourtCosts})`
            : fmt(instance.gerichtskostenEffektiv);
        const rows = [
            [texts.disputeValue, fmt(instance.streitwert)],
            [texts.courtCosts, courtCosts],
            instance.gerichtskosten.nachweis?.methode === 'gesetzliche_befreiung'
                ? [texts.legalBasisLabel, `Art. ${instance.gerichtskosten.nachweis.artikel} ${this._lang === 'de' ? 'ZPO' : 'CPC'}`]
                : [instance.gerichtskosten.nachweis?.methode === 'gesetzlicher_grundrahmen' ? CAPLocale.pick(this._lang, 'Gerichtskosten | Grundrahmen', 'Frais judiciaires | cadre de base', 'Spese processuali | fascia di base') : texts.courtCostsRange, `${fmt(instance.gerichtskosten.min)} - ${fmt(instance.gerichtskosten.max)}`],
            [instance.anwaltshonorar.nachweis?.methode === 'honorar_eingabe' ? CAPLocale.pick(this._lang, 'Eigenes Honorar (Eingabe)', 'Honoraires propres (saisie)', 'Onorario proprio (inserito)') : texts.attorneyFeeTariff, fmt(instance.anwaltshonorar.berechnet)]
        ];
        if (instance.anwaltshonorar.nachweis?.methode !== 'honorar_eingabe') rows.push([texts.attorneyRange, `${fmt(instance.anwaltshonorar.min)} - ${fmt(instance.anwaltshonorar.max)}`]);
        if (allowAdditionalFee && instance.honorarVereinbarung > 0) rows.push([texts.additionalFees, fmt(instance.honorarVereinbarung)]);
        const pkeIncluded = this._params.erfolgsaussichten !== 'optimistisch';
        rows.push([texts.expensesVat, fmt(instance.spesen + instance.mwst)], [texts.partyCompensation, pkeIncluded ? fmt(instance.pke) : `${fmt(0)} (${texts.proofExcluded})`]);
        y = this.addTable(doc, rows, 16, y);
        y = this.addTotalLine(doc, texts.subtotal, fmt(instance.total), y);
        return y + 8;
    },

    addSectionHeader(doc, title, y) {
        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...this.colors.blue);
        doc.text(title.toUpperCase(), 16, y + 4);
        doc.setDrawColor(...this.colors.blue);
        doc.setLineWidth(0.65);
        doc.line(16, y + 7, 194, y + 7);
        return y + 13;
    },

    addTable(doc, rows, x, y) {
        rows.forEach((row, index) => {
            doc.setFont(this._fontFamily, 'normal');
            doc.setFontSize(8.7);
            const label = doc.splitTextToSize(String(row[0]), 82);
            doc.setFont(this._fontFamily, 'bold');
            const value = doc.splitTextToSize(String(row[1]), 82);
            const rowHeight = Math.max(7.5, Math.max(label.length, value.length) * 4 + 3.5);
            // Reserve the final row with its subtotal; wrapped rows must never
            // extend into the footer or collide with the next row.
            y = this.ensureSpace(doc, y, rowHeight + (index === rows.length - 1 ? 9 : 0));
            if (index % 2 === 0) {
                doc.setFillColor(...this.colors.surface);
                doc.rect(x, y - 4.8, 178, rowHeight, 'F');
            }
            doc.setFont(this._fontFamily, 'normal');
            doc.setFontSize(8.7);
            doc.setTextColor(...this.colors.ink);
            doc.text(label, x + 3, y, { lineHeightFactor: 4 / (8.7 * 25.4 / 72) });
            doc.setFont(this._fontFamily, 'bold');
            doc.text(value, x + 172, y, { align: 'right', lineHeightFactor: 4 / (8.7 * 25.4 / 72) });
            y += rowHeight;
        });
        return y;
    },

    addTotalLine(doc, label, amount, y) {
        y = this.ensureSpace(doc, y, 9);
        doc.setFillColor(...this.colors.blueLight);
        doc.rect(16, y - 4.8, 178, 9, 'F');
        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...this.colors.blueDark);
        doc.text(label, 19, y + 0.7);
        doc.text(amount, 188, y + 0.7, { align: 'right' });
        return y + 9;
    },

    addGrandTotal(doc, label, amount, y) {
        doc.setFillColor(...this.colors.blue);
        doc.roundedRect(16, y, 178, 22, 2, 2, 'F');
        doc.setFont(this._fontFamily, 'bold');
        doc.setTextColor(...this.colors.white);
        doc.setFontSize(9);
        doc.text(label.toUpperCase(), 22, y + 9);
        doc.setFontSize(16);
        doc.text(amount, 188, y + 15, { align: 'right' });
        return y + 22;
    },

    addCalculationProof(doc, result, y, fmt, texts) {
        y = this.ensureSpace(doc, y, 65);
        y = this.addSectionHeader(doc, texts.proofTitle, y);
        const basis = result.nachweis.bemessung;
        y = this.addNote(doc, texts.proofCriteria,
            `${basis.zeitaufwand} + ${basis.bedeutung} + ${basis.schwierigkeit} = ${basis.punkte} / ${basis.maximum} = ${(basis.ausschoepfung * 100).toFixed(1)}%. ${texts.proofRounding}`, y);

        [
            [texts.instance1, result.instanz1],
            [texts.instance2, result.instanz2],
            [texts.instance3, result.instanz3]
        ].forEach(([title, instance]) => {
            if (!instance.aktiv || !instance.gerichtskosten.nachweis) return;
            const tableKey = instance === result.instanz3 ? 'bundesgericht' : instance === result.instanz2 ? 'berufung_2inst' : this._params.verfahrensart === 'summarisch' ? 'summarisch' : 'ordentlich_1inst';
            const tariffs = [['gerichtskosten', texts.courtCosts, instance.gerichtskosten], ['anwaltshonorare', texts.attorneyFees, instance.anwaltshonorar]];
            if (instance.pkeTarif) tariffs.push(['parteientschaedigung', texts.partyCompensation, instance.pkeTarif]);
            for (const [kind, label, tariff] of tariffs) {
                const t = tariff.nachweis;
                let detail = (t?.methode === 'gesetzliche_befreiung' ? '' : CAPProvenance.origin(result.kanton, kind, tableKey, this._lang, t) + ' ') + CAPProvenance.method(t, this._lang);
                if (t?.methode === 'gesetzlicher_grundrahmen') {
                    detail += ` ${fmt(tariff.min)} + ${(t.ausschoepfung * 100).toFixed(2)}% × (${fmt(tariff.max)} - ${fmt(tariff.min)}) = ${fmt(tariff.berechnet)}.`;
                }
                if (t?.methode === 'honorar_eingabe') detail += `: ${fmt(tariff.berechnet)}.`;
                if (t?.untererEintrag) detail += ` ${texts.proofLevels}: ${fmt(t.untereStufe)} / ${fmt(t.obereStufe)}. Min/max: ${fmt(t.untererEintrag.min)} / ${fmt(t.untererEintrag.max)}; ${fmt(t.obererEintrag.min)} / ${fmt(t.obererEintrag.max)}. ${(t.interpolationsfaktor * 100).toFixed(2)}%. ${fmt(tariff.min)} + ${(t.ausschoepfung * 100).toFixed(2)}% × (${fmt(tariff.max)} - ${fmt(tariff.min)}) = ${fmt(tariff.berechnet)}.`;
                y = this.addNote(doc, title + ' / ' + label, detail, y);
                if (t?.methode === 'gesetzlicher_grundrahmen' && t.source?.url) y = this.addSourceLink(doc, t.source.url, y, t.source.title);
                if (kind === 'parteientschaedigung' && ((instance.pkeSpesen || 0) > 0 || (instance.pkeMwst || 0) > 0)) {
                    y = this.addNote(doc, texts.partyCompensation, `${texts.attorneyFees}: ${fmt(tariff.berechnet)}; ${texts.expenses}: ${fmt(instance.pkeSpesen || 0)}; ${texts.vat}: ${fmt(instance.pkeMwst || 0)}; ${texts.subtotal}: ${fmt(instance.pke)}.`, y);
                }
            }
            const trace = instance.gerichtskosten.nachweis;
            let courtProof;
            if (trace.methode === 'gesetzliche_befreiung') {
                courtProof = CAPProvenance.method(trace, this._lang) + ' ';
            } else {
                const interpolation = trace.untereStufe != null
                    ? `${texts.proofLevels}: ${fmt(trace.untereStufe)} - ${fmt(trace.obereStufe)} (${(trace.interpolationsfaktor * 100).toFixed(1)}%). `
                    : '';
                courtProof = interpolation + `${texts.courtCosts}: ${fmt(instance.gerichtskosten.berechnet)}; ` +
                    `${texts.proofScenarioFactor} ${(instance.gerichtskostenFaktor * 100).toFixed(0)}% = ${fmt(instance.gerichtskostenEffektiv)}. `;
            }
            const pkeIncluded = result.nachweis.szenario.pkeEnthalten;
            const line = courtProof +
                `${texts.attorneyFees}: ${fmt(instance.anwaltshonorar.berechnet)}; ` +
                (instance.honorarVereinbarung > 0 ? `${texts.additionalFees}: ${fmt(instance.honorarVereinbarung)}; ` : '') +
                `${texts.expensesVat}: ${fmt(instance.spesen + instance.mwst)}; ` +
                `${texts.partyCompensation}: ${fmt(pkeIncluded ? instance.pke : 0)} (${pkeIncluded ? texts.proofIncluded : texts.proofExcluded}).`;
            y = this.addNote(doc, title, line, y);
        });

        const sums = result.nachweis.summen;
        const totalLine = `${texts.proofOwnCosts}: ${fmt(sums.eigeneKosten)}; ${texts.proofFullCourt}: ${fmt(sums.volleGerichtskosten)}; ` +
            `${texts.partyCompensation}: ${fmt(sums.vollePke)}. ${texts.proofSelectedTotal}: ${fmt(sums.ausgewaehltesTotal)}.`;
        return this.addNote(doc, texts.proofTotal, totalLine, y, true);
    },

    addLimitations(doc, notes, y, lang) {
        const heading = CAPLocale.pick(lang, 'Annahmen und Grenzen', 'Hypothèses et limites', "Ipotesi e limiti");
        y = this.addSectionHeader(doc, heading, this.ensureSpace(doc, y, 45));
        for (const note of notes) {
            doc.setFont(this._fontFamily, 'normal');
            doc.setFontSize(9);
            const lines = doc.splitTextToSize(note.text, 172);
            const height = 8 + lines.length * 4;
            const nextY = this.ensureSpace(doc, y, height + 10);
            if (nextY !== y) {
                y = this.addSectionHeader(doc, heading + (CAPLocale.pick(lang, ' (Fortsetzung)', ' (suite)', " (seguito)")), nextY);
            }
            doc.setFont(this._fontFamily, 'bold');
            doc.setFontSize(9);
            doc.setTextColor(...this.colors.blue);
            doc.text(note.title, 19, y + 4);
            doc.setFont(this._fontFamily, 'normal');
            doc.setTextColor(...this.colors.ink);
            doc.text(lines, 19, y + 9, { lineHeightFactor: 4 / (9 * 25.4 / 72) });
            y += height + 1;
        }
        return y;
    },

    addNote(doc, label, text, y, highlighted = false) {
        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(8);
        const labelLines = doc.splitTextToSize(label, 166);
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(7.5);
        const lines = doc.splitTextToSize(text, 166);
        const extraLabelHeight = Math.max(0, labelLines.length - 1) * 3.5;
        const height = Math.max(13, 8 + lines.length * 4 + extraLabelHeight);
        y = this.ensureSpace(doc, y, height + 2);
        doc.setFillColor(...(highlighted ? this.colors.blueLight : this.colors.surface));
        doc.roundedRect(16, y, 178, height, 1.5, 1.5, 'F');
        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...this.colors.blue);
        doc.text(labelLines, 21, y + 5.5);
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...this.colors.ink);
        doc.text(lines, 21, y + 10 + extraLabelHeight);
        return y + height + 3;
    },

    addSourceLink(doc, url, y, label = this._texts.source) {
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(7.2);
        doc.setTextColor(...this.colors.blue);
        const displayUrl = url.replace(/^https?:\/\//, '');
        const lines = doc.splitTextToSize(`${label}: ${displayUrl}`, 172);
        y = this.ensureSpace(doc, y, lines.length * 4 + 6);
        // A new page draws its header and changes the active font and colour.
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(7.2);
        doc.setTextColor(...this.colors.blue);
        doc.text(lines, 19, y + 4);
        if (typeof doc.link === 'function') doc.link(19, y, 172, lines.length * 4 + 2, { url });
        return y + lines.length * 4 + 3;
    },

    ensureSpace(doc, y, requiredSpace) {
        if (y + requiredSpace <= 277) return y;
        doc.addPage();
        this.drawHeader(doc, true);
        return 34;
    },

    addFooters(doc, texts) {
        const pageCount = doc.getNumberOfPages();
        for (let page = 1; page <= pageCount; page++) {
            doc.setPage(page);
            doc.setDrawColor(...this.colors.line);
            doc.setLineWidth(0.25);
            doc.line(16, 283, 194, 283);
            doc.setFont(this._fontFamily, 'normal');
            doc.setFontSize(7);
            doc.setTextColor(...this.colors.muted);
            doc.text(`${texts.footerLabel} | ${texts.dataStatus}`, 16, 289);
            doc.text(`${texts.page} ${page} / ${pageCount}`, 194, 289, { align: 'right' });
        }
    },

    formatDate(date, lang) {
        if (!date) date = new Date();
        if (typeof date === 'string') date = new Date(date);
        return date.toLocaleDateString(CAPLocale.pick(lang, 'de-CH', 'fr-CH', "it-CH"), { day: '2-digit', month: '2-digit', year: 'numeric' });
    },

    formatDateFile(date) {
        if (!date) date = new Date();
        if (typeof date === 'string') date = new Date(date);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    },

    cleanFilename(value) {
        return String(value).trim().replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80) || 'Berechnung';
    },

    getErfolgsText(value, lang) {
        const texts = {
            it: { optimistisch: 'Ottimistico (transazione)', neutral: 'Neutro', pessimistisch: 'Pessimistico (soccombenza totale)' },
            de: { optimistisch: 'Optimistisch (Vergleich)', neutral: 'Neutral', pessimistisch: 'Pessimistisch (Totalverlust)' },
            fr: { optimistisch: 'Optimiste (transaction)', neutral: 'Neutre', pessimistisch: 'Pessimiste (perte totale)' }
        };
        return texts[lang]?.[value] || texts.de[value] || value;
    },

    getDataQualityText(quality, lang) {
        const texts = {
            it: { excel: 'Tabella Excel CAP', excel_ergaenzt: 'Excel CAP + integrazione', orientierungsmodell: 'Modello indicativo' },
            de: { excel: 'CAP-Excel-Tabelle', excel_ergaenzt: 'CAP-Excel + Ergänzung', orientierungsmodell: 'Orientierungsmodell' },
            fr: { excel: 'Barème Excel CAP', excel_ergaenzt: 'Excel CAP + complément', orientierungsmodell: 'Modèle indicatif' }
        };
        return texts[lang]?.[quality] || texts.de[quality] || quality || '-';
    },

    getRechtsgebietText(value, lang) {
        const texts = {
            it: { standard: 'Standard', arbeitsrecht: 'Diritto del lavoro (art. 114 CPC)', mietrecht: 'Locazione (conciliazione: art. 113 CPC)', gleichstellung: 'Parità dei sessi (art. 114 CPC)', behinderten: 'Legge sui disabili (art. 114 CPC)', mitwirkung: 'Legge sulla partecipazione (art. 114 CPC)', zusatzversicherung: 'Assicurazione complementare malattia (art. 114 CPC)', datenschutz: 'Protezione dei dati (art. 114 CPC)' },
            de: {
                standard: 'Standard', arbeitsrecht: 'Arbeitsrecht (Art. 114 ZPO)', mietrecht: 'Mietrecht (Schlichtung: Art. 113 ZPO)',
                gleichstellung: 'Gleichstellungsgesetz (Art. 114 ZPO)', behinderten: 'Behindertengleichstellung (Art. 114 ZPO)',
                mitwirkung: 'Mitwirkungsgesetz (Art. 114 ZPO)', zusatzversicherung: 'Zusatzversicherung KVG (Art. 114 ZPO)',
                datenschutz: 'Datenschutzgesetz (Art. 114 ZPO)'
            },
            fr: {
                standard: 'Standard', arbeitsrecht: 'Droit du travail (art. 114 CPC)', mietrecht: 'Droit du bail (conciliation: art. 113 CPC)',
                gleichstellung: 'Loi sur l\'égalité (art. 114 CPC)', behinderten: 'Égalité handicapés (art. 114 CPC)',
                mitwirkung: 'Loi sur la participation (art. 114 CPC)', zusatzversicherung: 'Assurance compl. (art. 114 CPC)',
                datenschutz: 'Protection des données (art. 114 CPC)'
            }
        };
        return texts[lang]?.[value] || texts.de[value] || value || 'Standard';
    },

    getTexts(lang) { return CAPLocale.pdf[lang] || CAPLocale.pdf.de; }
};

if (typeof module !== 'undefined' && module.exports) module.exports = CAPPdfExport;
