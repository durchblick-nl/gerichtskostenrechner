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

        y = this.addNote(doc, lang === 'fr' ? 'Modèle non entièrement validé' : 'Modell nicht vollständig validiert', CAPProvenance.status(lang), y, true);
        y += 4;
        y = this.addSummary(doc, result, y, fmt, texts);
        y += 5;
        y = this.addScenarioSummary(doc, result, y, fmt, texts);
        y += 8;

        y = this.addSectionHeader(doc, texts.baseData, y);
        const cantonName = result.kantonName[lang] || result.kantonName.de;
        y = this.addTable(doc, [
            [texts.canton, cantonName],
            [texts.procedure, params.verfahrensart === 'summarisch' ? texts.summary : texts.ordinary],
            [texts.legalArea, this.getRechtsgebietText(params.rechtsgebiet, lang)],
            [texts.disputeValue, fmt(params.streitwert1)],
            [texts.utilizationRate, Math.round(result.ausschoepfung) + '%'],
            [texts.successProspects, this.getErfolgsText(params.erfolgsaussichten, lang)]
        ], 16, y);
        y += 8;

        if (result.aussergerichtlich.total > 0) {
            y = this.ensureSpace(doc, y, 58);
            y = this.addSectionHeader(doc, texts.extrajudicial, y);
            const rows = [
                [texts.attorneyFees, fmt(result.aussergerichtlich.honorarAnwalt)],
                [texts.expenses + ' (3%)', fmt(result.aussergerichtlich.spesen)],
                [texts.vat + ' (8.1%)', fmt(result.aussergerichtlich.mwst)],
                [texts.conciliation, fmt(result.aussergerichtlich.schlichtung)]
            ];
            if (result.aussergerichtlich.expertisen > 0) rows.push([texts.expertises, fmt(result.aussergerichtlich.expertisen)]);
            if (result.aussergerichtlich.betreibung > 0) rows.push([texts.enforcement, fmt(result.aussergerichtlich.betreibung)]);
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
        const sourceTitle = result.quelle && result.quelle.title ? result.quelle.title : texts.notAvailable;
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
        y = this.addSectionHeader(doc, lang === 'fr' ? 'Sources et cadre juridique' : 'Quellen und Rechtsrahmen', this.ensureSpace(doc, y + 6, 40));
        if (result.quelle && result.quelle.url) y = this.addSourceLink(doc, result.quelle.url, y);
        if (result.quelle?.source_checked_at) {
            const source = result.quelle;
            const description = lang === 'fr'
                ? `${source.provisions}. Version trouvée: ${source.law_version || 'date non confirmée'}. Consultée le ${source.source_checked_at}. Contrôle ponctuel des frais judiciaires; les honoraires ne sont pas entièrement validés.`
                : `${source.provisions}. Gefundene Fassung: ${source.law_version || 'Datum nicht bestätigt'}. Abgerufen am ${source.source_checked_at}. Stichprobe der Gerichtsgebühren; Honorare nicht vollständig validiert.`;
            y = this.addNote(doc, texts.source, description, y);
        }
        y = this.addNote(doc, texts.legalBasisLabel, texts.legalBasis, y + 2);
        texts.federalSources.forEach(source => {
            y = this.addSourceLink(doc, source.url, y, source.label);
        });
        this.addNote(doc, lang === 'fr' ? 'Portée de l’estimation' : 'Einordnung der Schätzung', texts.disclaimer, y + 2, true);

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
        if (!instance.aktiv || instance.total <= 0) return y;
        y = this.ensureSpace(doc, y, 65);
        y = this.addSectionHeader(doc, title, y);
        const courtCosts = instance.gerichtskostenFaktor < 1
            ? `${fmt(instance.gerichtskostenEffektiv)} (${texts.reducedCourtCosts})`
            : fmt(instance.gerichtskostenEffektiv);
        const rows = [
            [texts.courtCosts, courtCosts],
            [texts.courtCostsRange, `${fmt(instance.gerichtskosten.min)} - ${fmt(instance.gerichtskosten.max)}`],
            [texts.attorneyFeeTariff, fmt(instance.anwaltshonorar.berechnet)],
            [texts.attorneyRange, `${fmt(instance.anwaltshonorar.min)} - ${fmt(instance.anwaltshonorar.max)}`]
        ];
        if (allowAdditionalFee && instance.honorarVereinbarung > 0) rows.push([texts.additionalFees, fmt(instance.honorarVereinbarung)]);
        rows.push([texts.expensesVat, fmt(instance.spesen + instance.mwst)], [texts.partyCompensation, fmt(instance.pke)]);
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
        const rowHeight = 7.5;
        rows.forEach((row, index) => {
            if (index % 2 === 0) {
                doc.setFillColor(...this.colors.surface);
                doc.rect(x, y - 4.8, 178, rowHeight, 'F');
            }
            doc.setFont(this._fontFamily, 'normal');
            doc.setFontSize(8.7);
            doc.setTextColor(...this.colors.ink);
            doc.text(String(row[0]), x + 3, y);
            doc.setFont(this._fontFamily, 'bold');
            doc.text(String(row[1]), x + 172, y, { align: 'right', maxWidth: 88 });
            y += rowHeight;
        });
        return y;
    },

    addTotalLine(doc, label, amount, y) {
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
            for (const [kind, label, tariff] of [['gerichtskosten', texts.courtCosts, instance.gerichtskosten], ['anwaltshonorare', texts.attorneyFees, instance.anwaltshonorar]]) {
                const t = tariff.nachweis;
                let detail = CAPProvenance.origin(result.kanton, kind, tableKey, this._lang) + ' ' + CAPProvenance.method(t, this._lang);
                if (t?.untererEintrag) detail += ` ${texts.proofLevels}: ${fmt(t.untereStufe)} / ${fmt(t.obereStufe)}. Min/max: ${fmt(t.untererEintrag.min)} / ${fmt(t.untererEintrag.max)}; ${fmt(t.obererEintrag.min)} / ${fmt(t.obererEintrag.max)}. ${(t.interpolationsfaktor * 100).toFixed(2)}%. ${fmt(tariff.min)} + ${(t.ausschoepfung * 100).toFixed(2)}% × (${fmt(tariff.max)} - ${fmt(tariff.min)}) = ${fmt(tariff.berechnet)}.`;
                y = this.addNote(doc, title + ' / ' + label, detail, y);
            }
            const trace = instance.gerichtskosten.nachweis;
            const line = `${texts.proofLevels}: ${fmt(trace.untereStufe)} - ${fmt(trace.obereStufe)} ` +
                `(${(trace.interpolationsfaktor * 100).toFixed(1)}%). ` +
                `${texts.courtCosts}: ${fmt(instance.gerichtskosten.min)} + ${(trace.ausschoepfung * 100).toFixed(1)}% × ` +
                `(${fmt(instance.gerichtskosten.max)} - ${fmt(instance.gerichtskosten.min)}) = ${fmt(instance.gerichtskosten.berechnet)}; ` +
                `${texts.proofScenarioFactor} ${(instance.gerichtskostenFaktor * 100).toFixed(0)}% = ${fmt(instance.gerichtskostenEffektiv)}. ` +
                `${texts.attorneyFees}: ${fmt(instance.anwaltshonorar.berechnet)}; ${texts.expensesVat}: ${fmt(instance.spesen + instance.mwst)}; ` +
                `${texts.partyCompensation}: ${fmt(instance.pke)} (${instance.gerichtskostenFaktor < 1 ? texts.proofExcluded : texts.proofIncluded}).`;
            y = this.addNote(doc, title, line, y);
        });

        const sums = result.nachweis.summen;
        const totalLine = `${texts.proofOwnCosts}: ${fmt(sums.eigeneKosten)}; ${texts.proofFullCourt}: ${fmt(sums.volleGerichtskosten)}; ` +
            `${texts.partyCompensation}: ${fmt(sums.vollePke)}. ${texts.proofSelectedTotal}: ${fmt(sums.ausgewaehltesTotal)}.`;
        return this.addNote(doc, texts.proofTotal, totalLine, y, true);
    },

    addLimitations(doc, notes, y, lang) {
        const heading = lang === 'fr' ? 'Hypothèses et limites' : 'Annahmen und Grenzen';
        y = this.addSectionHeader(doc, heading, this.ensureSpace(doc, y, 45));
        for (const note of notes) {
            doc.setFont(this._fontFamily, 'normal');
            doc.setFontSize(9);
            const lines = doc.splitTextToSize(note.text, 172);
            const height = 8 + lines.length * 4;
            const nextY = this.ensureSpace(doc, y, height + 10);
            if (nextY !== y) {
                y = this.addSectionHeader(doc, heading + (lang === 'fr' ? ' (suite)' : ' (Fortsetzung)'), nextY);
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
        const lines = doc.splitTextToSize(text, 166);
        const height = Math.max(13, 8 + lines.length * 4);
        y = this.ensureSpace(doc, y, height + 2);
        doc.setFillColor(...(highlighted ? this.colors.blueLight : this.colors.surface));
        doc.roundedRect(16, y, 178, height, 1.5, 1.5, 'F');
        doc.setFont(this._fontFamily, 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...this.colors.blue);
        doc.text(label, 21, y + 5.5);
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...this.colors.ink);
        doc.text(lines, 21, y + 10);
        return y + height + 3;
    },

    addSourceLink(doc, url, y, label = this._texts.source) {
        y = this.ensureSpace(doc, y, 12);
        doc.setFont(this._fontFamily, 'normal');
        doc.setFontSize(7.2);
        doc.setTextColor(...this.colors.blue);
        const displayUrl = url.replace(/^https?:\/\//, '');
        const lines = doc.splitTextToSize(`${label}: ${displayUrl}`, 172).slice(0, 2);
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
        return date.toLocaleDateString(lang === 'fr' ? 'fr-CH' : 'de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' });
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
            de: { optimistisch: 'Optimistisch (Vergleich)', neutral: 'Neutral', pessimistisch: 'Pessimistisch (Totalverlust)' },
            fr: { optimistisch: 'Optimiste (transaction)', neutral: 'Neutre', pessimistisch: 'Pessimiste (perte totale)' }
        };
        return texts[lang]?.[value] || texts.de[value] || value;
    },

    getDataQualityText(quality, lang) {
        const texts = {
            de: { excel: 'CAP-Excel-Tabelle', excel_ergaenzt: 'CAP-Excel + Ergänzung', orientierungsmodell: 'Orientierungsmodell' },
            fr: { excel: 'Barème Excel CAP', excel_ergaenzt: 'Excel CAP + complément', orientierungsmodell: 'Modèle indicatif' }
        };
        return texts[lang]?.[quality] || texts.de[quality] || quality || '-';
    },

    getRechtsgebietText(value, lang) {
        const texts = {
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

    getTexts(lang) {
        if (lang === 'fr') {
            return {
                legalProtection: 'Protection juridique', documentTitle: 'Analyse des frais de procédure', documentTitleShort: 'Analyse des frais',
                title: 'Estimation des frais de procédure', subtitle: 'Procédure civile suisse | Calcul indicatif et transparent',
                caseNo: 'Dossier', date: 'Date', estimatedTotal: 'Frais totaux estimés', baseData: 'Données de base', canton: 'Canton',
                dataBasis: 'Qualité des données', procedure: 'Type de procédure', ordinary: 'Procédure ordinaire/simplifiée', summary: 'Procédure sommaire',
                legalArea: 'Domaine juridique', disputeValue: 'Valeur litigieuse', utilizationRate: 'Utilisation du barème', successProspects: 'Chances de succès',
                extrajudicial: 'Phase extrajudiciaire', attorneyFees: 'Honoraires d\'avocat', attorneyFeeTariff: 'Honoraires selon modèle',
                additionalFees: 'Honoraires supplémentaires', expenses: 'Débours', expensesVat: 'Débours + TVA', vat: 'TVA', conciliation: 'Conciliation',
                expertises: 'Expertises', enforcement: 'Poursuite/mainlevée', instance1: '1re instance | Procédure judiciaire', instance2: '2e instance | Appel',
                instance3: '3e instance | Tribunal fédéral', courtCosts: 'Frais judiciaires', courtCostsRange: 'Fourchette du modèle (tribunal)',
                attorneyRange: 'Fourchette du modèle (honoraires)', partyCompensation: 'Dépens en cas de perte', reducedCourtCosts: '50 % selon scénario',
                subtotal: 'Sous-total', grandTotal: 'Total estimé', calculationBasis: 'Base de calcul et limites', tariffSource: 'Source tarifaire',
                reviewedAt: 'Préparation technique (pas validation)' , methodSources: 'Méthode, cadre juridique et sources', methodLabel: 'Méthode', source: 'Source officielle', important: 'Important', notAvailable: 'Non disponible',
                scenarioWin: 'GAIN (AVANT DÉPENS)', scenarioSettlement: 'TRANSACTION', scenarioRisk: 'RISQUE COMPLET',
                scenarioNote: 'Comparaison de modèles, sans pronostic de probabilité. Le gain indique les frais propres avant les dépens éventuellement accordés.',
                proofTitle: 'Justificatif du calcul', proofCriteria: 'Utilisation du tarif',
                proofRounding: 'Le calcul interne conserve la précision complète; l’affichage est arrondi à deux centimes.',
                proofLevels: 'Paliers de valeur litigieuse', proofScenarioFactor: 'facteur de scénario',
                proofIncluded: 'compris', proofExcluded: 'non compris', proofOwnCosts: 'frais propres',
                proofFullCourt: 'frais judiciaires avant facteur', proofSelectedTotal: 'total sélectionné', proofTotal: 'Contrôle du total',
                legalBasisLabel: 'Cadre juridique',
                legalBasis: 'Les art. 95 à 106 CPC règlent les frais et leur répartition; l’art. 113 CPC règle la conciliation gratuite et l’art. 114 l’exonération des frais de décision. Depuis le 1er janvier 2025, l’avance selon l’art. 98 CPC est en principe limitée à la moitié des frais judiciaires présumés. Les prestations d’avocat sont modélisées avec une TVA de 8,1%.',
                federalSources: [
                    { label: 'CPC', url: 'https://www.fedlex.admin.ch/eli/cc/2010/262/fr' },
                    { label: 'LTF', url: 'https://www.fedlex.admin.ch/eli/cc/2006/218/fr' },
                    { label: 'Tarif du Tribunal fédéral', url: 'https://www.fedlex.admin.ch/eli/cc/2006/837/fr' },
                    { label: 'Dépens au Tribunal fédéral', url: 'https://www.fedlex.admin.ch/eli/cc/2006/839/fr' },
                    { label: 'TVA', url: 'https://www.estv.admin.ch/estv/fr/accueil/taxe-sur-la-valeur-ajoutee/taux-tva-suisse.html' }
                ],
                disclaimer: 'Ce document est une estimation sans engagement et ne remplace pas un conseil juridique. Les frais effectifs dépendent notamment de la décision du tribunal, du déroulement de la procédure, des preuves, des suppléments et de la répartition des frais. Les modèles cantonaux signalés comme indicatifs ne reproduisent pas un tarif cantonal complet.',
                footerLabel: 'CAP | Estimation des frais de procédure', dataStatus: 'Base CAP 2016 | Validation incomplète', page: 'Page', dataDate: '14.08.2026'
            };
        }

        return {
            legalProtection: 'Rechtsschutz', documentTitle: 'Prozesskostenanalyse', documentTitleShort: 'Prozesskostenanalyse',
            title: 'Voraussichtliche Prozesskosten', subtitle: 'Schweizer Zivilverfahren | Transparente Orientierungsberechnung',
            caseNo: 'Fall-Nr.', date: 'Datum', estimatedTotal: 'Geschätzter Gesamtaufwand', baseData: 'Basisdaten', canton: 'Kanton',
            dataBasis: 'Datenqualität', procedure: 'Verfahrensart', ordinary: 'Ordentliches/vereinfachtes Verfahren', summary: 'Summarisches Verfahren',
            legalArea: 'Rechtsgebiet', disputeValue: 'Streitwert', utilizationRate: 'Tarifausschöpfung', successProspects: 'Erfolgsaussichten',
            extrajudicial: 'Aussergerichtliche Phase', attorneyFees: 'Anwaltshonorar', attorneyFeeTariff: 'Anwaltshonorar nach Modell',
            additionalFees: 'Zusatzhonorar', expenses: 'Spesen', expensesVat: 'Spesen + MWST', vat: 'MWST', conciliation: 'Schlichtung',
            expertises: 'Expertisen', enforcement: 'Betreibung/Rechtsöffnung', instance1: '1. Instanz | Gerichtliches Verfahren',
            instance2: '2. Instanz | Berufung', instance3: '3. Instanz | Bundesgericht', courtCosts: 'Gerichtskosten',
            courtCostsRange: 'Gerichtskosten | Modellspanne', attorneyRange: 'Anwaltshonorar | Modellspanne',
            partyCompensation: 'Parteikostenentschädigung bei Verlust', reducedCourtCosts: '50 % gemäss Szenario', subtotal: 'Zwischentotal',
            grandTotal: 'Voraussichtlicher Gesamtaufwand', calculationBasis: 'Berechnungsgrundlage und Grenzen', tariffSource: 'Rechtsquelle zum Abgleich',
            reviewedAt: 'Technische Aufbereitung (keine Validierung)', methodSources: 'Methodik, Rechtsrahmen und Quellen', methodLabel: 'Methodik', source: 'Offizielle Quelle', important: 'Wichtiger Hinweis', notAvailable: 'Nicht verfügbar',
            scenarioWin: 'OBSIEGEN (VOR PKE)', scenarioSettlement: 'VERGLEICH', scenarioRisk: 'VOLLES KOSTENRISIKO',
            scenarioNote: 'Modellvergleich ohne Wahrscheinlichkeitsprognose. Obsiegen zeigt die eigenen Kosten vor einer zugesprochenen Parteientschädigung.',
            proofTitle: 'Rechennachweis', proofCriteria: 'Tarifausschöpfung',
            proofRounding: 'Intern wird mit voller Genauigkeit gerechnet; die Anzeige wird auf zwei Dezimalstellen gerundet.',
            proofLevels: 'Streitwertstufen', proofScenarioFactor: 'Szenariofaktor',
            proofIncluded: 'enthalten', proofExcluded: 'nicht enthalten', proofOwnCosts: 'eigene Kosten',
            proofFullCourt: 'Gerichtskosten vor Faktor', proofSelectedTotal: 'ausgewähltes Total', proofTotal: 'Summenprüfung',
            legalBasisLabel: 'Rechtlicher Rahmen',
            legalBasis: 'Art. 95 bis 106 ZPO regeln Prozesskosten und Kostenverteilung; Art. 113 ZPO regelt kostenlose Schlichtung, Art. 114 die Gerichtskostenbefreiung im Entscheidverfahren. Seit 1. Januar 2025 ist der Vorschuss nach Art. 98 ZPO grundsätzlich auf die Hälfte der mutmasslichen Gerichtskosten begrenzt. Anwaltsleistungen werden mit 8,1% MWST modelliert.',
            federalSources: [
                { label: 'ZPO', url: 'https://www.fedlex.admin.ch/eli/cc/2010/262/de' },
                { label: 'BGG', url: 'https://www.fedlex.admin.ch/eli/cc/2006/218/de' },
                { label: 'Tarif Bundesgericht', url: 'https://www.fedlex.admin.ch/eli/cc/2006/837/de' },
                { label: 'Parteientschädigung Bundesgericht', url: 'https://www.fedlex.admin.ch/eli/cc/2006/839/de' },
                { label: 'MWST', url: 'https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz' }
            ],
            disclaimer: 'Dieses Dokument ist eine unverbindliche Schätzung und ersetzt keine Rechtsberatung. Die tatsächlichen Kosten hängen insbesondere vom richterlichen Entscheid, Verfahrensverlauf, Beweisverfahren, Zuschlägen und der Kostenverteilung ab. Als Orientierungsmodell gekennzeichnete Kantone bilden keinen vollständigen kantonalen Tarif ab.',
            footerLabel: 'CAP | Prozesskostenanalyse', dataStatus: 'CAP-Basis 2016 | Validierung unvollständig', page: 'Seite', dataDate: '14.08.2026'
        };
    }
};

if (typeof module !== 'undefined' && module.exports) module.exports = CAPPdfExport;
