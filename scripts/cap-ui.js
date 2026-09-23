/** CAP tool UI enhancements shared by the DE, FR and IT pages. */
(function () {
    'use strict';

    const CANTON_ORDER = [
        'AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE',
        'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH'
    ];

    const TEXTS = CAPLocale.ui;

    function addTooltip(target, text, language) {
        if (!target || !text || target.querySelector('.tooltip-trigger')) return;
        const existing = target.querySelector('[data-tooltip]');
        if (existing) existing.removeAttribute('data-tooltip');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tooltip-trigger no-print';
        button.textContent = 'i';
        button.dataset.tooltip = text;
        button.setAttribute('aria-label', TEXTS[language].help);
        button.setAttribute('aria-expanded', 'false');
        button.addEventListener('click', function () {
            const open = this.getAttribute('aria-expanded') === 'true';
            document.querySelectorAll('.tooltip-trigger[aria-expanded="true"]').forEach(item => item.setAttribute('aria-expanded', 'false'));
            this.setAttribute('aria-expanded', String(!open));
        });
        button.addEventListener('blur', function () { this.setAttribute('aria-expanded', 'false'); });
        target.appendChild(button);
    }

    function enhanceTooltips(language) {
        Object.entries(TEXTS[language].tooltips).forEach(([id, text]) => {
            const input = document.getElementById(id);
            if (!input) return;
            let label = document.querySelector(`label[for="${id}"]`);
            if (!label) label = input.closest('.slider-group')?.querySelector('label');
            if (!label && input.closest('.section')) label = input.closest('.section').querySelector('.section-title');
            addTooltip(label, text, language);
        });
        const resultLabels = document.querySelectorAll('.result-row > span:first-child, .cost-bar-label');
        resultLabels.forEach(label => {
            const key = Object.keys(TEXTS[language].resultTooltips).find(prefix => label.textContent.trim().startsWith(prefix));
            if (key) addTooltip(label, TEXTS[language].resultTooltips[key], language);
        });
    }

    function populateCantons(language) {
        const select = document.getElementById('kanton');
        if (!select || typeof CAP_DATA === 'undefined') return;
        const selected = select.value || (CAPLocale.pick(language, 'ZH', 'GE', "TI"));
        const availableCodes = CANTON_ORDER.filter(code => CAP_DATA.kantone && CAP_DATA.kantone[code]);
        if (!availableCodes.length) return;
        select.replaceChildren(...availableCodes.map(code => {
            const option = document.createElement('option');
            option.value = code;
            option.textContent = `${code} – ${CAP_DATA.kantone[code].name[language] || CAP_DATA.kantone[code].name.de}`;
            option.defaultSelected = code === selected;
            option.selected = code === selected;
            return option;
        }));
    }

    function updateDataBasis(language) {
        const box = document.getElementById('canton-data-basis');
        const code = document.getElementById('kanton')?.value;
        const canton = typeof CAP_DATA !== 'undefined' && CAP_DATA.kantone
            ? CAP_DATA.kantone[code]
            : null;
        if (!box || !canton) return;
        const t = TEXTS[language];
        const quality = t.quality[canton.datenqualitaet] || canton.datenqualitaet;
        const modelClass = canton.datenqualitaet === 'orientierungsmodell' ? ' model' : '';
        const source = CAPTariffReview[code]?.sources.find(source => ['court', 'courtAndPartyCompensation'].includes(source.kind)) || canton.quelle;
        const method = canton.methodik && (canton.methodik[language] || canton.methodik.de);
        box.innerHTML = `<strong>${t.dataTitle}: ${code} – ${canton.name[language] || canton.name.de}</strong>` +
            `<span class="quality-badge${modelClass}">${quality}</span>` +
            `<p>${method || t.sourceHint}</p>` +
            (source ? `<a href="${source.url}" target="_blank" rel="noopener">${t.officialSource}: ${source.title}</a>` : '') +
            (source ? `<small>${sourceReviewText(source, language)}</small>` : '') +
            `<p>${CAPProvenance.origin(code, 'gerichtskosten', 'ordentlich_1inst', language)}</p>` +
            `<small>${t.reviewed}</small>` + renderCantonReview(code, language, true);
    }

    function renderCantonReview(code, language, showSummary = false) {
        const review = typeof CAPTariffReview !== 'undefined' && CAPTariffReview[code];
        if (!review) return '';
        const heading = CAPLocale.pick(language, 'Kantonale Tarifprüfung · 23.09.2026', 'Examen cantonal des tarifs · 23.09.2026', 'Esame cantonale delle tariffe · 23.09.2026');
        const limit = CAPLocale.pick(language,
            'Grundregeln und Referenzfälle geprüft. Die Tarifkurven sind noch nicht vollständig korrigiert oder validiert. Rechtsquellen belegen die Regeln, nicht automatisch die berechneten Modellbeträge.',
            'Règles de base et cas de référence examinés. Les courbes tarifaires ne sont pas encore entièrement corrigées ou validées. Les sources établissent les règles, pas automatiquement les montants du modèle.',
            'Esaminate le regole di base e i casi di riferimento. Le curve tariffarie non sono ancora interamente corrette o convalidate. Le fonti attestano le regole, non automaticamente gli importi del modello.');
        return (showSummary ? `<p class="cap-review-summary">${review.summary[language]}</p>` : '') +
            `<details class="cap-tariff-review"><summary>${heading}</summary>${showSummary ? '' : `<p>${review.summary[language]}</p>`}<p><strong>${limit}</strong></p>` +
            review.sources.map(source => `<p><a href="${source.url}" target="_blank" rel="noopener">${sourceKind(source.kind, language)}: ${source.title}</a><small>${source.provisions} · ${CAPLocale.sourceVersion(source, language)}</small></p>`).join('') + '</details>';
    }

    function sourceKind(kind, language) {
        return kind === 'court' ? CAPLocale.pick(language, 'Gerichtsgebühren', 'Frais judiciaires', 'Spese processuali') :
            kind === 'lawyer' ? CAPLocale.pick(language, 'Parteientschädigung', 'Dépens', 'Ripetibili') :
            CAPLocale.pick(language, 'Ergänzende Rechtsgrundlage', 'Base légale complémentaire', 'Base legale complementare');
    }

    function renderSources(language) {
        const federal = document.getElementById('federal-sources');
        const cantons = document.getElementById('canton-sources');
        if (!federal || !cantons || typeof CAP_DATA === 'undefined') return;
        const t = TEXTS[language];
        document.getElementById('source-hint').textContent = t.sourceHint;
        document.getElementById('source-method').innerHTML = t.methodNote + `<p><strong>${CAPProvenance.status(language)}</strong></p>`;
        const federalSources = CAP_DATA.quellen?.bund || CAP_DATA.bundesgericht?.quellen || [];
        federal.innerHTML = federalSources.map(source =>
            `<li><a class="source-link" href="${source.url}" target="_blank" rel="noopener">${source.title}<small>${t.federalDetail}</small></a></li>`
        ).join('');
        cantons.innerHTML = CANTON_ORDER.filter(code => CAP_DATA.kantone?.[code]).map(code => {
            const source = CAPTariffReview[code]?.sources.find(source => ['court', 'courtAndPartyCompensation'].includes(source.kind)) || CAP_DATA.kantone[code].quelle;
            if (!source) return '';
            const name = CAP_DATA.kantone[code].name[language] || CAP_DATA.kantone[code].name.de;
            return `<li><a class="source-link" href="${source.url}" target="_blank" rel="noopener">${code} – ${name}<small>${source.title}</small><small>${sourceReviewText(source, language)}</small><small>${t.quality[CAP_DATA.kantone[code].datenqualitaet]} · ${CAPLocale.pick(language, 'Betragsprüfung unvollständig', 'validation des montants incomplète', "Verifica degli importi incompleta")}</small></a>${renderCantonReview(code, language)}</li>`;
        }).join('');
    }

    function sourceReviewText(source, language) {
        if (source.version) return CAPLocale.pick(language,
            `${source.provisions} · Gefundene Fassung: ${CAPLocale.sourceVersion(source, language)} · Untersucht am 23.09.2026: Grundregeln und Referenzfälle; keine vollständige Betragsvalidierung.`,
            `${source.provisions} · Version trouvée: ${CAPLocale.sourceVersion(source, language)} · Examen du 23.09.2026: règles de base et cas de référence; montants non entièrement validés.`,
            `${source.provisions} · Versione reperita: ${CAPLocale.sourceVersion(source, language)} · Esame del 23.09.2026: regole di base e casi di riferimento; importi non interamente convalidati.`);
        if (!source.source_checked_at) return '';
        return CAPLocale.pick(language, `${source.provisions} · Gefundene Fassung: ${CAPLocale.sourceVersion(source, language)} · Abgerufen am ${source.source_checked_at}. Stichprobe der Gerichtsgebühren; keine vollständige Honorarvalidierung.`, `${source.provisions} · Version trouvée: ${CAPLocale.sourceVersion(source, language)} · Consultée le ${source.source_checked_at}. Contrôle ponctuel des frais judiciaires; pas de validation complète des honoraires.`, `${source.provisions} · Versione reperita: ${CAPLocale.sourceVersion(source, language)} · Consultata il ${source.source_checked_at}. Controllo a campione delle spese processuali; onorari non interamente verificati.`);
    }

    function formatMoney(value, language) {
        return 'CHF ' + Number(value || 0).toLocaleString(CAPLocale.pick(language, 'de-CH', 'fr-CH', "it-CH"), {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function formatPercent(value, digits = 1, language = (['de', 'fr', 'it'].includes(document.documentElement.lang) ? document.documentElement.lang : 'de')) {
        return `${(Number(value || 0) * 100).toLocaleString(CAPLocale.pick(language, 'de-CH', 'fr-CH', "it-CH"), {
            minimumFractionDigits: digits,
            maximumFractionDigits: digits
        })}%`;
    }

    function renderTariffProof(label, tariff, language, effectiveFactor = 1, origin = '', source = null) {
        const p = TEXTS[language].proof;
        if (!tariff || !tariff.nachweis) return '';
        const trace = tariff.nachweis;
        const effective = tariff.berechnet * effectiveFactor;
        if (trace.methode === 'gesetzliche_befreiung') return `<div class="proof-formula"><strong>${label}</strong><span>${CAPProvenance.method(trace, language)}</span><code>${formatMoney(0, language)}</code><a href="https://www.fedlex.admin.ch/eli/cc/2010/262/${language}" target="_blank" rel="noopener">${TEXTS[language].officialSource}: ${language === 'de' ? 'ZPO' : 'CPC'}</a></div>`;
        if (['gesetzlicher_grundrahmen', 'honorar_eingabe'].includes(trace.methode)) {
            const legal = trace.methode === 'gesetzlicher_grundrahmen';
            return `<div class="proof-formula"><strong>${label}</strong><span class="quality-badge model">${CAPProvenance.method(trace, language)}</span><span>${origin}</span>` +
                (legal ? `<a href="${trace.source.url}" target="_blank" rel="noopener">${TEXTS[language].officialSource}: ${trace.source.title} · ${trace.source.provisions}</a><span>${p.range}: ${formatMoney(tariff.min, language)} – ${formatMoney(tariff.max, language)}</span><code>${formatMoney(tariff.min, language)} + ${formatPercent(trace.ausschoepfung)} × (${formatMoney(tariff.max, language)} − ${formatMoney(tariff.min, language)}) = ${formatMoney(tariff.berechnet, language)}</code>`
                    : `<code>${formatMoney(tariff.berechnet, language)}</code>`) +
                (effectiveFactor !== 1 ? `<code>${formatMoney(tariff.berechnet, language)} × ${formatPercent(effectiveFactor, 0)} = ${formatMoney(effective, language)}</code>` : '') +
                '</div>';
        }
        return `<div class="proof-formula">` +
            `<strong>${label}</strong>` +
            `<span class="quality-badge model">${CAPProvenance.method(trace, language)}</span>` +
            `<span>${origin}</span>` +
            (source ? `<a href="${source.url}" target="_blank" rel="noopener">${TEXTS[language].officialSource}: ${source.title}</a>` : '') +
            (source ? `<span>${sourceReviewText(source, language)}</span>` : '') +
            `<span>${p.interpolation}: ${p.lower} ${formatMoney(trace.untereStufe, language)}, ${p.upper} ${formatMoney(trace.obereStufe, language)}, ${p.share} ${formatPercent(trace.interpolationsfaktor)}</span>` +
            (trace.untererEintrag ? `<span>${CAPLocale.pick(language, 'Gespeicherte Werte min / max', 'Valeurs enregistrées min / max', "Valori memorizzati min / max")}: ${p.lower} ${formatMoney(trace.untererEintrag.min, language)} / ${formatMoney(trace.untererEintrag.max, language)}; ${p.upper} ${formatMoney(trace.obererEintrag.min, language)} / ${formatMoney(trace.obererEintrag.max, language)}</span>` : '') +
            (trace.methode === 'lineare_interpolation' ? `<code>${CAPLocale.pick(language, 'Je Spanngrenze', 'Pour chaque limite', "Per ogni limite della fascia")}: ${CAPLocale.pick(language, 'unten', 'bas', "inferiore")} + ${formatPercent(trace.interpolationsfaktor)} × (${CAPLocale.pick(language, 'oben − unten', 'haut − bas', "superiore − inferiore")})</code>` : '') +
            `<span>${p.range}: ${formatMoney(tariff.min, language)} - ${formatMoney(tariff.max, language)}</span>` +
            `<code>${formatMoney(tariff.min, language)} + ${formatPercent(trace.ausschoepfung)} × (${formatMoney(tariff.max, language)} - ${formatMoney(tariff.min, language)}) = ${formatMoney(tariff.berechnet, language)}</code>` +
            (effectiveFactor < 1 ? `<code>${formatMoney(tariff.berechnet, language)} × ${formatPercent(effectiveFactor, 0)} = ${formatMoney(effective, language)}</code>` : '') +
            `</div>`;
    }

    function renderInstanceProof(instance, title, language, result, tableKey) {
        if (!instance || !instance.aktiv) return '';
        const p = TEXTS[language].proof;
        const ownFee = instance.anwaltshonorar.berechnet + (instance.honorarVereinbarung || 0);
        const federal = tableKey === 'bundesgericht';
        const courtSource = federal ? CAP_DATA.quellen.bund[2] : CAPTariffReview[result.kanton]?.sources.find(source => ['court', 'courtAndPartyCompensation'].includes(source.kind)) || result.quelle;
        const reviewedLawyer = typeof CAPTariffReview !== 'undefined' && CAPTariffReview[result.kanton]?.sources.find(source => ['lawyer', 'courtAndPartyCompensation'].includes(source.kind));
        const lawyerSource = federal ? CAP_DATA.quellen.bund[3] : reviewedLawyer;
        return `<details class="proof-instance" open>` +
            `<summary>${title}<span>${formatMoney(instance.total, language)}</span></summary>` +
            `<div class="proof-instance-body">` +
            renderTariffProof(p.court, instance.gerichtskosten, language, instance.gerichtskostenFaktor, CAPProvenance.origin(result.kanton, 'gerichtskosten', tableKey, language, instance.gerichtskosten.nachweis), courtSource) +
            renderTariffProof(p.attorney, instance.anwaltshonorar, language, 1, CAPProvenance.origin(result.kanton, 'anwaltshonorare', tableKey, language, instance.anwaltshonorar.nachweis), lawyerSource) +
            (instance.anwaltshonorar.nachweis?.methode !== 'honorar_eingabe' && !federal ? `<div class="proof-formula">${CAPLocale.pick(language, 'Zahlenquelle des Honorars bleibt die CAP-Datei. Die separat aufgeführten Rechtsgrundlagen wurden für Grundregeln und Referenzfälle untersucht; sie validieren die Modellkurve nicht vollständig.', 'Les honoraires proviennent toujours du fichier CAP. Les bases légales distinctes ont été examinées pour les règles de base et des cas de référence; elles ne valident pas entièrement la courbe du modèle.', "Gli onorari provengono ancora dal file CAP. Le basi legali separate sono state esaminate per regole di base e casi di riferimento; non convalidano integralmente la curva del modello.")}</div>` : '') +
            (instance.pkeTarif ? renderTariffProof(p.pke, instance.pkeTarif, language, result.nachweis.szenario.pkeEnthalten ? 1 : 0, CAPProvenance.origin(result.kanton, 'anwaltshonorare', tableKey, language, instance.pkeTarif.nachweis), lawyerSource) : '') +
            `<div class="proof-formula"><strong>${p.ancillary}</strong>` +
            `<code>${formatMoney(instance.anwaltshonorar.berechnet, language)} + ${formatMoney(instance.honorarVereinbarung || 0, language)} = ${formatMoney(ownFee, language)}</code>` +
            `<code>${formatMoney(ownFee, language)} × 3% = ${formatMoney(instance.spesen, language)}</code>` +
            `<code>(${formatMoney(ownFee, language)} + ${formatMoney(instance.spesen, language)}) × ${formatPercent(result.nachweis.saetze.mwst)} = ${formatMoney(instance.mwst, language)}</code>` +
            `<span>${p.pke}: ${formatMoney(instance.pke, language)} (${instance.gerichtskostenFaktor < 1 ? p.excluded : p.included})</span></div>` +
            `</div></details>`;
    }

    function renderCalculationProof(result, language) {
        const target = document.getElementById('calculation-proof');
        if (!target || !result || !result.nachweis) return;
        const p = TEXTS[language].proof;
        renderLimitations(result, language);
        const b = result.nachweis.bemessung;
        const s = result.nachweis.summen;
        const scenarioText = result.nachweis.szenario.auswahl === 'optimistisch'
            ? (CAPLocale.pick(language, 'Vergleich: 50% der Gerichtskosten, keine PKE.', 'Transaction: 50% des frais judiciaires, sans dépens adverses.', "Transazione: 50% delle spese processuali, senza ripetibili alla controparte."))
            : (CAPLocale.pick(language, 'Neutral und pessimistisch: volle Gerichtskosten und PKE.', 'Neutre et pessimiste: frais judiciaires complets et dépens adverses.', "Neutro e pessimistico: spese processuali intere e ripetibili alla controparte."));
        const quality = TEXTS[language].quality[result.datenqualitaet] || result.datenqualitaet;

        target.innerHTML = `<div class="proof-heading"><div><h3>${p.title}</h3><p>${p.intro}</p></div><span class="quality-badge${result.datenqualitaet === 'orientierungsmodell' ? ' model' : ''}">${p.quality}: ${quality}</span></div>` +
            `<div class="proof-assumptions">` +
            `<div><strong>${p.criteria}</strong><code>${b.zeitaufwand} + ${b.bedeutung} + ${b.schwierigkeit} = ${b.punkte} / ${b.maximum} = ${formatPercent(b.ausschoepfung)}</code></div>` +
            `<div><strong>${p.rates}</strong><span>${CAPLocale.pick(language, 'Spesen', 'Débours', "Spese accessorie")} 3% | ${CAPLocale.pick(language, 'MWST', 'TVA', "IVA")} ${formatPercent(result.nachweis.saetze.mwst)}</span></div>` +
            `<div><strong>${p.scenario}</strong><span>${scenarioText}</span></div>` +
            `</div>` +
            renderOutsideProof(result, language) +
            renderInstanceProof(result.instanz1, p.instance1, language, result, result.nachweis.eingaben.verfahrensart === 'summarisch' ? 'summarisch' : 'ordentlich_1inst') +
            renderInstanceProof(result.instanz2, p.instance2, language, result, 'berufung_2inst') +
            renderInstanceProof(result.instanz3, p.instance3, language, result, 'bundesgericht') +
            `<div class="proof-total"><strong>${p.total}</strong>` +
            `<span>${p.outside}: ${formatMoney(s.aussergerichtlich, language)}</span>` +
            `<span>${p.ownCosts}: ${formatMoney(s.eigeneKosten, language)}</span>` +
            `<span>${p.fullCourt}: ${formatMoney(s.volleGerichtskosten, language)}</span>` +
            `<span>${p.pke}: ${formatMoney(s.vollePke, language)}</span>` +
            `<code>${CAPLocale.pick(language, 'Eigene Kosten + effektive Gerichtskosten + gegebenenfalls PKE', 'Frais propres + frais judiciaires effectifs + dépens éventuels', 'Spese proprie + spese processuali effettive + eventuali ripetibili')} = ${formatMoney(s.ausgewaehltesTotal, language)}</code></div>`;
    }

    function renderOutsideProof(result, language) {
        const input = result.nachweis.eingaben;
        if (!input.aussergerichtlichAktiv) return '';
        const outside = result.aussergerichtlich;
        const fmt = value => formatMoney(value, language);
        const stage = CAP_DATA.kantone[result.kanton].schlichtung.find(row => row.bis === null || input.streitwert1 <= row.bis);
        const calculation = stage?.satz
            ? `${fmt(input.streitwert1)} × ${formatPercent(stage.satz)}`
            : stage ? fmt(stage.gebuehr) : '–';
        const reason = input.schlichtungsregel === '198 a' ? CAPLocale.pick(language, 'Keine Schlichtung (Art. 198 lit. a ZPO).', 'Pas de conciliation (art. 198 let. a CPC).', 'Nessuna conciliazione (art. 198 lett. a CPC).') : !input.aussergerichtlichAktiv || !input.schlichtung
            ? (CAPLocale.pick(language, 'Deaktiviert; kein Betrag enthalten.', 'Désactivée; aucun montant inclus.', "Disattivata; nessun importo incluso."))

            : input.schlichtungKostenfrei
                ? (CAPLocale.pick(language, 'Kostenfreiheit nach gewähltem Rechtsgebiet (Art. 113 ZPO).', 'Gratuité sélectionnée selon le domaine (art. 113 CPC).', "Gratuità secondo il settore selezionato (art. 113 CPC)."))
                : `${CAPLocale.pick(language, 'Gewählte Stufe bis', 'Palier sélectionné jusqu’à', "Soglia selezionata fino a")} ${stage?.bis === null ? '∞' : fmt(stage?.bis)}: ${calculation}`;
        return `<details class="proof-instance" open><summary>${TEXTS[language].proof.outside}<span>${fmt(outside.total)}</span></summary>` +
            `<div class="proof-instance-body"><div class="proof-formula"><strong>${CAPLocale.pick(language, 'Eingegebenes Honorar und Nebenkosten', 'Honoraires saisis et frais annexes', "Onorario inserito e spese accessorie")}</strong>` +
            `<span>${CAPLocale.pick(language, 'Phase aktiviert', 'Phase active', "Fase attiva")}: ${input.aussergerichtlichAktiv ? (CAPLocale.pick(language, 'ja', 'oui', "sì")) : (CAPLocale.pick(language, 'nein', 'non', "no"))}</span>` +
            `<code>${input.aussergerichtlichAktiv ? input.stundenAnwalt : 0} h × ${fmt(input.stundenansatz)} = ${fmt(outside.honorarAnwalt)}</code>` +
            `<span>${CAPLocale.pick(language, 'Spesen / MWST', 'Débours / TVA', "Spese accessorie / IVA")}: ${fmt(outside.spesen)} / ${fmt(outside.mwst)}</span>` +
            `<span>${CAPLocale.pick(language, 'Expertisen / Betreibung / Weiteres (Eingaben)', 'Expertises / poursuite / autres (saisies)', "Perizie / esecuzione / altri costi (inseriti)")}: ${fmt(input.aussergerichtlichAktiv ? outside.expertisen : 0)} / ${fmt(input.aussergerichtlichAktiv ? outside.betreibung : 0)} / ${fmt(input.aussergerichtlichAktiv ? outside.weitereKosten : 0)}</span></div>` +
            `<div class="proof-formula"><strong>${CAPLocale.pick(language, 'Schlichtung: Stufenauswahl, keine Interpolation', 'Conciliation: palier, sans interpolation', "Conciliazione: soglie, senza interpolazione")}</strong>` +
            `<span>${CAPProvenance.origin(result.kanton, 'schlichtung', 'schlichtung', language)}</span>` +
            `<span>${reason}</span><code>${fmt(outside.schlichtung)}</code></div></div></details>`;
    }

    function renderLimitations(result, language) {
        let box = document.getElementById('cap-model-status');
        if (!box) {
            box = document.createElement('div');
            box.id = 'cap-model-status';
            box.className = 'cap-model-status';
            document.getElementById('results-section').prepend(box);
        }
        box.innerHTML = `<h3>${CAPLocale.pick(language, 'Verlässlichkeit und Grenzen dieser Schätzung', 'Fiabilité et limites de cette estimation', "Affidabilità e limiti di questa stima")}</h3>` +
            `<p><strong>${CAPProvenance.status(language)}</strong></p>` +
            `<p>${CAPProvenance.origin(result.kanton, 'gerichtskosten', 'ordentlich_1inst', language)}</p>` +
            renderCantonReview(result.kanton, language, true) +
            `<details open><summary>${CAPLocale.pick(language, 'Annahmen und vor Verwendung zu prüfende Regeln', 'Hypothèses et règles à vérifier avant utilisation', "Ipotesi e regole da verificare prima dell’utilizzo")}</summary><ul>` +
            CAPProvenance.limitations(result.nachweis.eingaben, language).map(text => `<li>${text}</li>`).join('') +
            `</ul></details>`;
    }

    window.CAPTransparency = { render: renderCalculationProof };

    document.addEventListener('DOMContentLoaded', function () {
        const language = (['de', 'fr', 'it'].includes(document.documentElement.lang) ? document.documentElement.lang : 'de');
        if (typeof DarkMode !== 'undefined') DarkMode.init();
        populateCantons(language);
        enhanceTooltips(language);
        renderSources(language);
        updateDataBasis(language);
        document.getElementById('kanton')?.addEventListener('change', () => updateDataBasis(language));
        document.getElementById('kanton')?.addEventListener('input', () => updateDataBasis(language));
        setTimeout(() => updateDataBasis(language), 0);
    });
})();
