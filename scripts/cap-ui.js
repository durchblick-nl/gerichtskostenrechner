/** CAP tool UI enhancements shared by the German and French pages. */
(function () {
    'use strict';

    const CANTON_ORDER = [
        'AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE',
        'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH'
    ];

    const TEXTS = {
        de: {
            help: 'Erklärung anzeigen',
            dataTitle: 'Datenbasis',
            quality: {
                excel: 'Historische CAP-Kurve (2016)',
                excel_ergaenzt: 'Historische Kurve + Schätzung',
                orientierungsmodell: 'Schätzung aus Zürcher Kurve'
            },
            officialSource: 'Rechtsquelle zum Abgleich (kein Nachweis der Modellbeträge)',
            reviewed: 'Modellbasis: CAP-Datei 2016 · technische Aufbereitung: 14.08.2026 · fachliche Prüfung: unvollständig',
            proof: {
                title: 'Rechennachweis',
                intro: 'Alle Beträge werden intern mit voller Genauigkeit berechnet und erst für die Anzeige auf zwei Dezimalstellen gerundet.',
                assumptions: 'Eingaben und Annahmen',
                criteria: 'Tarifausschöpfung',
                rates: 'Pauschalen',
                scenario: 'Gewähltes Szenario',
                interpolation: 'Tarifinterpolation',
                lower: 'untere Stufe',
                upper: 'obere Stufe',
                share: 'Anteil zwischen den Stufen',
                range: 'Berechnete Modellspanne (nicht rechtlich validiert)',
                applied: 'Ansatz innerhalb des Rahmens',
                court: 'Gerichtskosten',
                attorney: 'Anwaltshonorar',
                ancillary: 'Spesen und MWST',
                pke: 'Parteikostenentschädigung',
                included: 'im Total enthalten',
                excluded: 'nicht im Total enthalten',
                total: 'Summenprüfung',
                ownCosts: 'Eigene Kosten',
                fullCourt: 'Gerichtskosten vor Szenariofaktor',
                comparison: 'Vergleichsmodell',
                loss: 'Volles Kostenrisiko',
                win: 'Obsiegen (Modell)',
                outside: 'Aussergerichtlich',
                instance1: '1. Instanz',
                instance2: '2. Instanz',
                instance3: 'Bundesgericht',
                noTariff: 'Keine aktive Tarifberechnung',
                quality: 'Datenqualität'
            },
            federalDetail: 'Bundesrecht und gemeinsame Tarife',
            cantonDetail: 'Kantonale Rechtsgrundlagen',
            sourceHint: 'Die Links führen zu den offiziellen Erlassen oder Gesetzessammlungen. Gerichte legen Gebühren innerhalb gesetzlicher Rahmen nach Aufwand, Schwierigkeit und Bedeutung des Falls fest.',
            methodNote: '<strong>Methodik:</strong> Die zehn ursprünglichen CAP-Kantone verwenden aus dem Excel-Modell extrahierte Tarifkurven. TI, VD und VS enthalten eine gekennzeichnete Ergänzung für summarische Anwaltshonorare. Die übrigen 16 Kantone sind transparente Orientierungsmodelle auf Basis der Zürcher CAP-Kurve und des dokumentierten Kantonsfaktors. Es handelt sich nicht um verbindliche Kostenvoranschläge eines Gerichts.',
            resultTooltips: {
                'Anwaltshonorar': 'Kosten des eigenen Anwalts. Vertragliches Honorar und gerichtlich zugesprochene Parteientschädigung können voneinander abweichen.',
                'Spesen': 'Pauschal modellierte Auslagen von 3% des Honorars, etwa für Porto, Kopien und Kommunikation.',
                'MwSt': 'Mehrwertsteuer auf steuerbare Anwaltsleistungen und Spesen; aktueller Normalsatz 8,1%.',
                'Schlichtung': 'Gerichtsgebühr der Schlichtungsbehörde. In den Fällen von Art. 113 ZPO kann sie CHF 0 betragen.',
                'Gerichtskosten': 'Entscheidgebühr des Gerichts. Zusätzliche Beweis-, Übersetzungs- und Gutachterkosten sind nicht automatisch enthalten.',
                'PKE': 'Parteikostenentschädigung an die Gegenpartei bei Unterliegen. Der Rechner schätzt sie mit derselben historischen Honorarkurve; der gesetzlich geschuldete Betrag kann abweichen.',
                'Anwaltskosten': 'Summe der modellierten eigenen Anwaltskosten einschliesslich Spesen und MWST.'
            },
            tooltips: {
                fallnummer: 'Optionale interne Referenz. Sie beeinflusst die Berechnung nicht und wird nur lokal im Browser gespeichert.',
                datum: 'Berechnungsdatum für Dokumentation und PDF. Die hinterlegten Tarife werden nicht historisch nach Datum umgeschaltet.',
                kanton: 'Massgebend ist der Gerichtsstand. Die kantonalen Tarife gelten für die erste und zweite Instanz; das Bundesgericht verwendet einen eidgenössischen Tarif.',
                verfahrensart: 'Ordentlich/vereinfacht: reguläre Zivilprozesse; das vereinfachte Verfahren gilt grundsätzlich bis CHF 30’000. Summarisch: beschleunigte Verfahren, etwa vorsorgliche Massnahmen, Rechtsschutz in klaren Fällen oder gesetzlich bezeichnete Angelegenheiten.',
                rechtsgebiet: 'Das Rechtsgebiet bestimmt insbesondere, ob das Schlichtungsverfahren nach Art. 113 ZPO gerichtskostenfrei ist. Andere Kosten können trotzdem anfallen.',
                streitwert1: 'Geldwert des eingeklagten Anspruchs oder Streitgegenstands. Er steuert die meisten Gerichts- und Parteikostentarife.',
                streitwert2: 'Wert der vor der kantonalen Rechtsmittelinstanz noch streitigen Begehren. Er kann tiefer sein, wenn nur ein Teil des Urteils angefochten wird.',
                streitwert3: 'Wert der vor Bundesgericht noch streitigen Begehren. Zusätzlich gelten die Eintretensvoraussetzungen des BGG, darunter Streitwertgrenzen und zulässige Rügen.',
                zeitaufwand: 'Schätzt den objektiv gebotenen Aufwand. Ein höherer Wert verschiebt die Berechnung innerhalb der gespeicherten Modellspanne nach oben.',
                bedeutung: 'Berücksichtigt wirtschaftliche und persönliche Bedeutung sowie Verantwortung. Dies ist ein Ermessenskriterium, kein eigener Zuschlag.',
                schwierigkeit: 'Berücksichtigt rechtliche und tatsächliche Komplexität, Umfang der Akten und Beweisfragen.',
                erfolgsaussichten: 'Optimistisch modelliert einen Vergleich mit 50% Gerichtskosten und ohne gegnerische Parteientschädigung. Neutral und pessimistisch zeigen eine stärkere Kostenbelastung; dies ist keine Erfolgsprognose.',
                'aussergerichtlich-aktiv': 'Schaltet Beratung, Korrespondenz, Verhandlungen und weitere Kosten vor Klageeinreichung ein oder aus.',
                'stunden-anwalt': 'Geschätzter Zeitaufwand des eigenen Anwalts in der aussergerichtlichen Phase.',
                stundenansatz: 'Vertraglicher Stundenansatz des eigenen Anwalts. Er ist vom kantonalen Parteientschädigungstarif zu unterscheiden.',
                expertisen: 'Externe Gutachten oder Abklärungen. Tatsächliche Kosten werden direkt eingegeben und nicht aus dem Streitwert berechnet.',
                betreibung: 'Bereits angefallene Betreibungs- oder Rechtsöffnungskosten. Die Gebühren richten sich gegebenenfalls nach der GebV SchKG.',
                'schlichtung-aktiv': 'Vor der Klage ist grundsätzlich ein Schlichtungsversuch erforderlich. Ausnahmen und ein Verzicht bei hohem Streitwert richten sich nach Art. 198/199 ZPO.',
                'instanz1-aktiv': 'Erstinstanzliches Verfahren vor dem sachlich und örtlich zuständigen kantonalen Gericht.',
                'honorar-vereinbarung': 'Zusätzlich vereinbartes Honorar des eigenen Anwalts. Es wird neben dem tarifbasierten Modellbetrag berücksichtigt.',
                'instanz2-aktiv': 'Kantonales Rechtsmittelverfahren. Berufung und Beschwerde haben unterschiedliche Voraussetzungen und Prüfungsbefugnisse.',
                'instanz3-aktiv': 'Beschwerde an das Bundesgericht. Gerichtskosten und Parteientschädigung beruhen auf eidgenössischen, nicht kantonalen Tarifen.'
            }
        },
        fr: {
            help: 'Afficher l’explication',
            dataTitle: 'Base de données',
            quality: {
                excel: 'Courbe CAP historique (2016)',
                excel_ergaenzt: 'Courbe historique + estimation',
                orientierungsmodell: 'Estimation à partir de Zurich'
            },
            officialSource: 'Source légale pour contrôle (ne valide pas les montants)',
            reviewed: 'Base: fichier CAP 2016 · préparation technique: 14.08.2026 · validation juridique: incomplète',
            proof: {
                title: 'Justificatif du calcul',
                intro: 'Tous les montants sont calculés avec leur précision complète et ne sont arrondis à deux centimes que pour l’affichage.',
                assumptions: 'Saisies et hypothèses',
                criteria: 'Utilisation du tarif',
                rates: 'Forfaits',
                scenario: 'Scénario sélectionné',
                interpolation: 'Interpolation du tarif',
                lower: 'palier inférieur',
                upper: 'palier supérieur',
                share: 'part entre les paliers',
                range: 'Fourchette du modèle (non validée juridiquement)',
                applied: 'Montant dans la fourchette',
                court: 'Frais judiciaires',
                attorney: 'Honoraires d’avocat',
                ancillary: 'Débours et TVA',
                pke: 'Dépens adverses',
                included: 'compris dans le total',
                excluded: 'non compris dans le total',
                total: 'Contrôle du total',
                ownCosts: 'Frais propres',
                fullCourt: 'Frais judiciaires avant facteur de scénario',
                comparison: 'Modèle de transaction',
                loss: 'Risque de frais complet',
                win: 'Gain du procès (modèle)',
                outside: 'Phase extrajudiciaire',
                instance1: '1re instance',
                instance2: '2e instance',
                instance3: 'Tribunal fédéral',
                noTariff: 'Aucun calcul tarifaire actif',
                quality: 'Qualité des données'
            },
            federalDetail: 'Droit fédéral et tarifs communs',
            cantonDetail: 'Bases légales cantonales',
            sourceHint: 'Les liens renvoient aux actes officiels ou aux recueils législatifs. Les tribunaux fixent les frais dans les fourchettes légales selon la charge, la difficulté et l’importance de l’affaire.',
            methodNote: '<strong>Méthode:</strong> Les dix cantons CAP d’origine utilisent les courbes tarifaires extraites du fichier Excel. TI, VD et VS comprennent un complément signalé pour les honoraires en procédure sommaire. Les seize autres cantons sont des modèles indicatifs transparents fondés sur la courbe CAP zurichoise et le facteur cantonal documenté. Il ne s’agit pas d’un devis contraignant d’un tribunal.',
            resultTooltips: {
                'Honoraires': 'Coût de votre propre avocat. Les honoraires contractuels peuvent différer des dépens fixés par le tribunal.',
                'Débours': 'Débours modélisés forfaitairement à 3% des honoraires, par exemple port, copies et communications.',
                'TVA': 'TVA sur les prestations d’avocat et les débours imposables; taux normal actuel de 8,1%.',
                'Conciliation': 'Émolument de l’autorité de conciliation. Il peut être nul dans les cas des art. 113 CPC.',
                'Frais judiciaires': 'Émolument de décision. Les frais de preuve, traduction et expertise ne sont pas automatiquement compris.',
                'Dépens': 'Indemnité due à la partie adverse en cas de perte, estimée ici par la même courbe historique d’honoraires; le montant légal peut différer.',
                'Frais d’avocat': 'Total modélisé de vos propres frais d’avocat, débours et TVA compris.'
            },
            tooltips: {
                fallnummer: 'Référence interne facultative. Elle n’influence pas le calcul et reste enregistrée localement dans le navigateur.',
                datum: 'Date du calcul pour la documentation et le PDF. Les tarifs historiques ne sont pas sélectionnés automatiquement selon cette date.',
                kanton: 'Le for est déterminant. Les tarifs cantonaux s’appliquent aux deux premières instances; le Tribunal fédéral applique un tarif fédéral.',
                verfahrensart: 'Ordinaire/simplifiée: procès civils réguliers; la procédure simplifiée s’applique en principe jusqu’à CHF 30’000. Sommaire: procédure accélérée, notamment pour mesures provisionnelles ou cas clairs.',
                rechtsgebiet: 'Le domaine détermine notamment la gratuité de la conciliation selon les art. 113 CPC. D’autres frais peuvent néanmoins subsister.',
                streitwert1: 'Valeur pécuniaire de la prétention ou de l’objet litigieux. Elle détermine la plupart des tarifs judiciaires et dépens.',
                streitwert2: 'Valeur des conclusions encore litigieuses devant l’instance cantonale de recours. Elle peut baisser si seule une partie du jugement est contestée.',
                streitwert3: 'Valeur encore litigieuse devant le Tribunal fédéral. Les conditions de recevabilité de la LTF s’appliquent en plus.',
                zeitaufwand: 'Estime le temps objectivement nécessaire. Une valeur élevée déplace le calcul vers le haut de la fourchette tarifaire.',
                bedeutung: 'Tient compte de l’importance économique ou personnelle et de la responsabilité. Il s’agit d’un critère d’appréciation.',
                schwierigkeit: 'Tient compte de la complexité juridique et factuelle, du volume du dossier et des questions de preuve.',
                erfolgsaussichten: 'Optimiste modélise une transaction avec 50% des frais judiciaires et sans dépens adverses. Neutre et pessimiste montrent une charge plus élevée; ce n’est pas un pronostic.',
                'aussergerichtlich-aktiv': 'Active ou désactive les conseils, échanges et négociations avant l’introduction de l’action.',
                'stunden-anwalt': 'Temps estimé de votre avocat pendant la phase extrajudiciaire.',
                stundenansatz: 'Taux horaire contractuel de votre avocat, distinct du tarif cantonal des dépens.',
                expertisen: 'Expertises ou analyses externes. Le montant réel est saisi directement.',
                betreibung: 'Frais de poursuite ou de mainlevée déjà encourus; le cas échéant, l’OELP s’applique.',
                'schlichtung-aktiv': 'Une tentative de conciliation précède en principe l’action. Les exceptions et la renonciation sont régies par les art. 198/199 CPC.',
                'instanz1-aktiv': 'Procédure de première instance devant le tribunal cantonal compétent.',
                'honorar-vereinbarung': 'Honoraires supplémentaires convenus avec votre avocat, ajoutés au montant indicatif fondé sur le tarif.',
                'instanz2-aktiv': 'Voie de recours cantonale. L’appel et le recours ont des conditions et pouvoirs d’examen différents.',
                'instanz3-aktiv': 'Recours au Tribunal fédéral. Les frais et dépens reposent sur des tarifs fédéraux.'
            }
        }
    };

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
        const selected = select.value || (language === 'fr' ? 'GE' : 'ZH');
        const availableCodes = CANTON_ORDER.filter(code => CAP_DATA.kantone && CAP_DATA.kantone[code]);
        if (!availableCodes.length) return;
        select.replaceChildren(...availableCodes.map(code => {
            const option = document.createElement('option');
            option.value = code;
            option.textContent = `${code} – ${CAP_DATA.kantone[code].name[language] || CAP_DATA.kantone[code].name.de}`;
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
        const source = canton.quelle || (CAP_DATA.quellen && CAP_DATA.quellen.kantone && CAP_DATA.quellen.kantone[code]);
        const method = canton.methodik && (canton.methodik[language] || canton.methodik.de);
        box.innerHTML = `<strong>${t.dataTitle}: ${code} – ${canton.name[language] || canton.name.de}</strong>` +
            `<span class="quality-badge${modelClass}">${quality}</span>` +
            `<p>${method || t.sourceHint}</p>` +
            (source ? `<a href="${source.url}" target="_blank" rel="noopener">${t.officialSource}: ${source.title}</a>` : '') +
            (source ? `<small>${sourceReviewText(source, language)}</small>` : '') +
            `<p>${CAPProvenance.origin(code, 'gerichtskosten', 'ordentlich_1inst', language)}</p>` +
            `<small>${t.reviewed}</small>`;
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
            const source = CAP_DATA.quellen?.kantone?.[code] || CAP_DATA.kantone[code].quelle;
            if (!source) return '';
            const name = CAP_DATA.kantone[code].name[language] || CAP_DATA.kantone[code].name.de;
            return `<li><a class="source-link" href="${source.url}" target="_blank" rel="noopener">${code} – ${name}<small>${source.title}</small><small>${sourceReviewText(source, language)}</small><small>${t.quality[CAP_DATA.kantone[code].datenqualitaet]} · ${language === 'fr' ? 'validation des montants incomplète' : 'Betragsprüfung unvollständig'}</small></a></li>`;
        }).join('');
    }

    function sourceReviewText(source, language) {
        if (!source.source_checked_at) return '';
        return language === 'fr'
            ? `${source.provisions} · Version trouvée: ${source.law_version || 'date non confirmée'} · Consultée le ${source.source_checked_at}. Contrôle ponctuel des frais judiciaires; pas de validation complète des honoraires.`
            : `${source.provisions} · Gefundene Fassung: ${source.law_version || 'Datum nicht bestätigt'} · Abgerufen am ${source.source_checked_at}. Stichprobe der Gerichtsgebühren; keine vollständige Honorarvalidierung.`;
    }

    function formatMoney(value, language) {
        return 'CHF ' + Number(value || 0).toLocaleString(language === 'fr' ? 'fr-CH' : 'de-CH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function formatPercent(value, digits = 1, language = document.documentElement.lang === 'fr' ? 'fr' : 'de') {
        return `${(Number(value || 0) * 100).toLocaleString(language === 'fr' ? 'fr-CH' : 'de-CH', {
            minimumFractionDigits: digits,
            maximumFractionDigits: digits
        })}%`;
    }

    function renderTariffProof(label, tariff, language, effectiveFactor = 1, origin = '', source = null) {
        const p = TEXTS[language].proof;
        if (!tariff || !tariff.nachweis) return '';
        const trace = tariff.nachweis;
        const effective = tariff.berechnet * effectiveFactor;
        return `<div class="proof-formula">` +
            `<strong>${label}</strong>` +
            `<span class="quality-badge model">${CAPProvenance.method(trace, language)}</span>` +
            `<span>${origin}</span>` +
            (source ? `<a href="${source.url}" target="_blank" rel="noopener">${TEXTS[language].officialSource}: ${source.title}</a>` : '') +
            (source ? `<span>${sourceReviewText(source, language)}</span>` : '') +
            `<span>${p.interpolation}: ${p.lower} ${formatMoney(trace.untereStufe, language)}, ${p.upper} ${formatMoney(trace.obereStufe, language)}, ${p.share} ${formatPercent(trace.interpolationsfaktor)}</span>` +
            (trace.untererEintrag ? `<span>${language === 'fr' ? 'Valeurs enregistrées min / max' : 'Gespeicherte Werte min / max'}: ${p.lower} ${formatMoney(trace.untererEintrag.min, language)} / ${formatMoney(trace.untererEintrag.max, language)}; ${p.upper} ${formatMoney(trace.obererEintrag.min, language)} / ${formatMoney(trace.obererEintrag.max, language)}</span>` : '') +
            (trace.methode === 'lineare_interpolation' ? `<code>${language === 'fr' ? 'Pour chaque limite' : 'Je Spanngrenze'}: ${language === 'fr' ? 'bas' : 'unten'} + ${formatPercent(trace.interpolationsfaktor)} × (${language === 'fr' ? 'haut − bas' : 'oben − unten'})</code>` : '') +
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
        const courtSource = federal ? CAP_DATA.quellen.bund[2] : result.quelle;
        const lawyerSource = federal ? CAP_DATA.quellen.bund[3] : null;
        return `<details class="proof-instance" open>` +
            `<summary>${title}<span>${formatMoney(instance.total, language)}</span></summary>` +
            `<div class="proof-instance-body">` +
            renderTariffProof(p.court, instance.gerichtskosten, language, instance.gerichtskostenFaktor, CAPProvenance.origin(result.kanton, 'gerichtskosten', tableKey, language), courtSource) +
            renderTariffProof(p.attorney, instance.anwaltshonorar, language, 1, CAPProvenance.origin(result.kanton, 'anwaltshonorare', tableKey, language), lawyerSource) +
            (!federal ? `<div class="proof-formula">${language === 'fr' ? 'La source des honoraires est le fichier CAP. Une correspondance complète avec les dispositions cantonales sur les dépens manque.' : 'Zahlenquelle des Honorars ist die CAP-Datei. Eine vollständige Zuordnung zu den kantonalen Bestimmungen über Parteientschädigungen fehlt.'}</div>` : '') +
            `<div class="proof-formula"><strong>${p.ancillary}</strong>` +
            `<code>${formatMoney(instance.anwaltshonorar.berechnet, language)} + ${formatMoney(instance.honorarVereinbarung || 0, language)} = ${formatMoney(ownFee, language)}</code>` +
            `<code>${formatMoney(ownFee, language)} × 3% = ${formatMoney(instance.spesen, language)}</code>` +
            `<code>(${formatMoney(ownFee, language)} + ${formatMoney(instance.spesen, language)}) × 8.1% = ${formatMoney(instance.mwst, language)}</code>` +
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
            ? (language === 'fr' ? 'Transaction: 50% des frais judiciaires, sans dépens adverses.' : 'Vergleich: 50% der Gerichtskosten, keine PKE.')
            : (language === 'fr' ? 'Neutre et pessimiste: frais judiciaires complets et dépens adverses.' : 'Neutral und pessimistisch: volle Gerichtskosten und PKE.');
        const quality = TEXTS[language].quality[result.datenqualitaet] || result.datenqualitaet;

        target.innerHTML = `<div class="proof-heading"><div><h3>${p.title}</h3><p>${p.intro}</p></div><span class="quality-badge${result.datenqualitaet === 'orientierungsmodell' ? ' model' : ''}">${p.quality}: ${quality}</span></div>` +
            `<div class="proof-assumptions">` +
            `<div><strong>${p.criteria}</strong><code>${b.zeitaufwand} + ${b.bedeutung} + ${b.schwierigkeit} = ${b.punkte} / ${b.maximum} = ${formatPercent(b.ausschoepfung)}</code></div>` +
            `<div><strong>${p.rates}</strong><span>${language === 'fr' ? 'Débours' : 'Spesen'} 3% | ${language === 'fr' ? 'TVA' : 'MWST'} 8.1%</span></div>` +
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
            `<code>${s.formel} = ${formatMoney(s.ausgewaehltesTotal, language)}</code></div>`;
    }

    function renderOutsideProof(result, language) {
        const input = result.nachweis.eingaben;
        const outside = result.aussergerichtlich;
        const fr = language === 'fr';
        const fmt = value => formatMoney(value, language);
        const stage = CAP_DATA.kantone[result.kanton].schlichtung.find(row => row.bis === null || input.streitwert1 <= row.bis);
        const calculation = stage?.satz
            ? `${fmt(input.streitwert1)} × ${formatPercent(stage.satz)}`
            : stage ? fmt(stage.gebuehr) : '–';
        const reason = !input.aussergerichtlichAktiv || !input.schlichtung
            ? (fr ? 'Désactivée; aucun montant inclus.' : 'Deaktiviert; kein Betrag enthalten.')
            : input.schlichtungKostenfrei
                ? (fr ? 'Gratuité sélectionnée selon le domaine (art. 113 CPC).' : 'Kostenfreiheit nach gewähltem Rechtsgebiet (Art. 113 ZPO).')
                : `${fr ? 'Palier sélectionné jusqu’à' : 'Gewählte Stufe bis'} ${stage?.bis === null ? '∞' : fmt(stage?.bis)}: ${calculation}`;
        return `<details class="proof-instance" open><summary>${TEXTS[language].proof.outside}<span>${fmt(outside.total)}</span></summary>` +
            `<div class="proof-instance-body"><div class="proof-formula"><strong>${fr ? 'Honoraires saisis et frais annexes' : 'Eingegebenes Honorar und Nebenkosten'}</strong>` +
            `<span>${fr ? 'Phase active' : 'Phase aktiviert'}: ${input.aussergerichtlichAktiv ? (fr ? 'oui' : 'ja') : (fr ? 'non' : 'nein')}</span>` +
            `<code>${input.aussergerichtlichAktiv ? input.stundenAnwalt : 0} h × ${fmt(input.stundenansatz)} = ${fmt(outside.honorarAnwalt)}</code>` +
            `<span>${fr ? 'Débours / TVA' : 'Spesen / MWST'}: ${fmt(outside.spesen)} / ${fmt(outside.mwst)}</span>` +
            `<span>${fr ? 'Expertises / poursuite / autres (saisies)' : 'Expertisen / Betreibung / Weiteres (Eingaben)'}: ${fmt(input.aussergerichtlichAktiv ? outside.expertisen : 0)} / ${fmt(input.aussergerichtlichAktiv ? outside.betreibung : 0)} / ${fmt(input.aussergerichtlichAktiv ? outside.weitereKosten : 0)}</span></div>` +
            `<div class="proof-formula"><strong>${fr ? 'Conciliation: palier, sans interpolation' : 'Schlichtung: Stufenauswahl, keine Interpolation'}</strong>` +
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
        const fr = language === 'fr';
        box.innerHTML = `<h3>${fr ? 'Fiabilité et limites de cette estimation' : 'Verlässlichkeit und Grenzen dieser Schätzung'}</h3>` +
            `<p><strong>${CAPProvenance.status(language)}</strong></p>` +
            `<p>${CAPProvenance.origin(result.kanton, 'gerichtskosten', 'ordentlich_1inst', language)}</p>` +
            `<details open><summary>${fr ? 'Hypothèses et règles à vérifier avant utilisation' : 'Annahmen und vor Verwendung zu prüfende Regeln'}</summary><ul>` +
            CAPProvenance.limitations(result.nachweis.eingaben, language).map(text => `<li>${text}</li>`).join('') +
            `</ul></details>`;
    }

    window.CAPTransparency = { render: renderCalculationProof };

    document.addEventListener('DOMContentLoaded', function () {
        const language = document.documentElement.lang === 'fr' ? 'fr' : 'de';
        if (typeof DarkMode !== 'undefined') DarkMode.init();
        populateCantons(language);
        enhanceTooltips(language);
        renderSources(language);
        updateDataBasis(language);
        document.getElementById('kanton')?.addEventListener('change', () => updateDataBasis(language));
        setTimeout(() => updateDataBasis(language), 0);
    });
})();
