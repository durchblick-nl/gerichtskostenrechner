if (typeof module !== 'undefined' && module.exports) {
    global.CAPLocale = require('./cap-i18n.js');
    global.CAPCalculator = require('./cap-calculator.js');
}
/** Describes the actual CAP model; it does not certify or change its prices. */
const CAPProvenance = {
    status(lang = 'de') {
        return CAPLocale.pick(lang,
            'Prüfstand 23.09.2026: Alle 26 Kantone sind mit Grundregeln und Referenzfällen erfasst; dies ist keine vollständige Tarifvalidierung. Umgesetzt: Glarner Parteikostenregel im Arbeitsrecht sowie ausgewählte Grundrahmen für allgemeine vermögensrechtliche Zivilsachen: VS Gericht 1. Instanz und Parteientschädigung 1. Instanz (ordentlich/vereinfacht), BE Parteientschädigung 1. Instanz bis CHF 2 Mio., TI Parteientschädigung ordentlich/vereinfacht und kantonales Rechtsmittel. Quelle und verbleibende Grenzen stehen bei jeder Position. Frühere Teilkorrekturen: Eingabe- und Bereichsprüfung, Ausschluss der summarischen Schlichtung und Gerichtskostenbefreiungen nach Art. 114 ZPO für die auswählbaren Sachgebiete. Offen bleiben die vollständige Prüfung und Korrektur der kantonalen und bundesgerichtlichen Tarife sowie der Honorar- und Szenarioannahmen. Die historischen CAP-Kurven sind weiterhin Schätzgrundlagen, keine bestätigten aktuellen Tarife.',
            'État au 23.09.2026: les 26 cantons sont documentés avec règles de base et cas de référence; les tarifs ne sont pas entièrement validés. Appliqués: règle glaronnaise en droit du travail et certains cadres de base des affaires civiles patrimoniales générales: VS frais et dépens de première instance ordinaire/simplifiée; BE dépens de première instance jusqu’à CHF 2 millions; TI dépens ordinaires/simplifiés et recours cantonal. Sources et limites figurent pour chaque poste. Corrections précédentes: validation des saisies et limites, exclusion de la conciliation en procédure sommaire et exonérations selon l’art. 114 CPC pour les domaines proposés. La vérification et la correction complètes des tarifs cantonaux et fédéraux, des honoraires et des scénarios restent ouvertes. Les courbes CAP historiques restent des bases d’estimation, pas des tarifs actuels validés.',
            'Stato al 23.09.2026: documentati tutti i 26 cantoni con regole di base e casi di riferimento; le tariffe non sono interamente convalidate. Applicati: regola glaronese nel diritto del lavoro e alcune fasce di base delle cause civili patrimoniali generali: VS spese e ripetibili di prima istanza ordinaria/semplificata; BE ripetibili di prima istanza fino a CHF 2 milioni; TI ripetibili ordinarie/semplificate e impugnazione cantonale. Fonti e limiti indicati per ogni voce. Correzioni precedenti: verifica dei dati e dei limiti, esclusione della conciliazione nella procedura sommaria ed esenzioni secondo l’art. 114 CPC per i settori proposti. Restano aperte la verifica e la correzione complete delle tariffe cantonali e federali, degli onorari e degli scenari. Le curve CAP storiche rimangono basi di stima, non tariffe attuali convalidate.');
    },

    origin(code, kind, tableKey, lang = 'de', trace = null) {
        if (trace?.methode === 'honorar_eingabe') return CAPLocale.pick(lang,
            'Eingegebenes eigenes Nettohonorar; ersetzt die CAP-Schätzung. Kein gesetzlicher Tarif.',
            'Honoraires propres nets saisis; remplacent l’estimation CAP. Aucun tarif légal.',
            'Onorario proprio netto inserito; sostituisce la stima CAP. Non è una tariffa legale.');
        if (trace?.methode === 'gesetzlicher_grundrahmen') return [
            trace.source.title, trace.source.provisions, trace.source.version,
            trace.scope[lang] || trace.scope.de
        ].join(' · ');

        const fr = lang === 'fr';
        if (tableKey === 'bundesgericht') {
            return CAPLocale.pick(lang, 'Bundesgerichtskurve aus der CAP-Excel-Datei 2016. Tarifrahmen und Sonderregeln werden nicht vollständig abgebildet. Die Kantonsauswahl verändert diese Kurve nicht.', 'Courbe fédérale reprise du fichier Excel CAP 2016. Les fourchettes et les règles spéciales ne sont pas entièrement reproduites. Le canton sélectionné ne modifie pas cette courbe.', "Curva federale tratta dal file Excel CAP 2016. Le fasce tariffarie e le regole speciali non sono riprodotte integralmente. Il cantone selezionato non modifica questa curva.");
        }
        const canton = CAP_DATA.kantone[code];
        if (canton?.datenqualitaet === 'orientierungsmodell') {
            return CAPLocale.pick(lang, `Schätzung: Zürcher CAP-Kurve (2016) × ${canton.faktor}. Dieser Faktor ist eine Modellannahme, kein gesetzlich vorgeschriebener Faktor für ${code}. Er gilt auch für Anwaltshonorare und Schlichtung.`, `Estimation: courbe CAP de Zurich (2016) × ${canton.faktor}. Ce facteur est une hypothèse du modèle, pas un coefficient prescrit par le droit de ${code}. Il s’applique aussi aux honoraires et à la conciliation.`, `Stima: curva CAP zurighese (2016) × ${canton.faktor}. Il fattore è un’ipotesi del modello, non un coefficiente prescritto dal diritto di ${code}. Si applica anche agli onorari e alla conciliazione.`);
        }
        if (kind === 'schlichtung') return CAPLocale.pick(lang, 'Schlichtungsstufen des CAP-Modells: im Generator hinterlegt (BS: aus der Datei übernommen). Der Gesetzeslink validiert diese Beträge nicht. Auswahl einer Stufe oder eines Prozentsatzes, ohne Interpolation.', 'Paliers de conciliation du modèle CAP: saisis dans le générateur (BS: repris du fichier). Le lien vers la loi ne valide pas ces montants. La sélection utilise un palier ou un pourcentage, sans interpolation.', "Soglie di conciliazione del modello CAP: inserite nel generatore (BS: riprese dal file). Il collegamento alla legge non convalida gli importi. Selezione di una soglia o di una percentuale, senza interpolazione.");
        if (kind === 'anwaltshonorare' && tableKey === 'summarisch' && ['TI', 'VD', 'VS'].includes(code)) {
            return CAPLocale.pick(lang, 'Ergänzende Schätzung: 50% des ordentlichen CAP-Honorars von 2016. Eine eigene summarische Honorartabelle fehlt in der Datei für diesen Kanton; der Abschlag ist nicht als gesetzliche Regel validiert.', 'Estimation complémentaire: 50% des honoraires ordinaires du fichier CAP 2016. Le fichier ne contient pas de barème sommaire distinct pour ce canton; ce taux n’est pas validé comme règle légale.', "Stima supplementare: 50% dell’onorario ordinario CAP 2016. Il file non contiene una tabella distinta per gli onorari nella procedura sommaria di questo cantone; la riduzione non è verificata come regola legale.");
        }
        return CAPLocale.pick(lang, `Kurve ${code} aus der CAP-Datei v032016_2 (Versionsbezeichnung 2016). Ein exakt übernommener Tabellenwert ist deshalb noch kein geprüfter gesetzlicher Betrag. Der Gesetzeslink dient zum Abgleich; er belegt nicht die Herkunft jeder Zahl.`, `Courbe ${code} extraite du fichier CAP v032016_2 (version désignée 2016). Un montant repris exactement du tableau n’est pas pour autant un montant légal vérifié. Le lien vers la loi sert au contrôle; il ne prouve pas l’origine de chaque valeur.`, `Curva ${code} tratta dal file CAP v032016_2 (versione denominata 2016). Un valore ripreso esattamente dalla tabella non è necessariamente un importo legale verificato. Il collegamento alla legge serve al confronto, non prova l’origine di ogni valore.`);
    },

    method(trace, lang = 'de') {
        if (!trace) return CAPLocale.pick(lang, 'Keine Tarifberechnung.', 'Aucun calcul tarifaire.', "Nessun calcolo tariffario.");
        const fr = lang === 'fr';
        if (trace.methode === 'honorar_eingabe') return CAPLocale.pick(lang, 'Eigenes Honorar: Eingabe', 'Honoraires propres: saisie', 'Onorario proprio: inserimento');
        if (trace.methode === 'gesetzlicher_grundrahmen') return CAPLocale.pick(lang,
            'Gesetzlicher Grundrahmen; Auswahl innerhalb der Spanne modelliert.',
            'Cadre légal de base; choix dans la fourchette modélisé.',
            'Fascia legale di base; scelta nella fascia modellizzata.');
        if (trace.methode === 'gesetzliche_befreiung') return CAPLocale.pick(lang, `Gerichtskostenbefreiung: Art. ${trace.artikel} ZPO (Art. 115 vorbehalten).`, `Exonération: art. ${trace.artikel} CPC (art. 115 réservé).`, `Esenzione: art. ${trace.artikel} CPC (riservato l’art. 115).`);
        if (trace.methode === 'exakter_tabellenwert') return CAPLocale.pick(lang, 'Exakter Modelltabellenwert (keine rechtliche Validierung).', 'Palier exact du modèle (pas une validation légale).', "Valore esatto della tabella del modello (nessuna convalida giuridica).");
        if (trace.methode === 'lineare_interpolation') return CAPLocale.pick(lang, 'Lineare Interpolation zwischen zwei Modellstützpunkten.', 'Interpolation linéaire entre deux paliers du modèle.', "Interpolazione lineare tra due soglie del modello.");
        return CAPLocale.pick(lang, 'Ausserhalb der vorhandenen Stützpunkte: Berechnung nicht unterstützt. Keine Hochrechnung.', 'Hors des paliers disponibles: calcul non pris en charge. Aucune extrapolation.', "Al di fuori delle soglie disponibili: il calcolo non è supportato. Nessuna estrapolazione.");
    },

    limitations(params = {}, lang = 'de') {
        return this.limitationNotes(params, lang).map(note => note.text);
    },

    limitationNotes(params = {}, lang = 'de') {
        const fr = lang === 'fr';
        const items = [];
        const add = (title, text) => items.push({ title, text });
        const exempt = CAPCalculator.courtExemption(params);
        const active = params.instanz1Aktiv || params.instanz2Aktiv || params.instanz3Aktiv;
        if (CAPCalculator.partyCompensationExemption(params) && (params.instanz1Aktiv || params.instanz2Aktiv)) add(
            CAPLocale.pick(lang, 'Behoben: Parteikosten in Glarus', 'Corrigé: dépens à Glaris', 'Corretto: ripetibili a Glarona'),
            CAPLocale.pick(lang,
                'GL EG ZPO Art. 20 Abs. 3: Bei arbeitsrechtlichen Streitigkeiten bis CHF 30’000 tragen die Parteien ihre eigenen Parteikosten. Deshalb keine gegnerische Parteientschädigung in den kantonalen Instanzen. Eigene Anwaltskosten bleiben enthalten. Annahmen: ursprünglicher Streitwert massgebend; keine mutwillige Prozessführung. Gilt nicht vor Bundesgericht.',
                'GL EG ZPO art. 20 al. 3: pour les litiges de travail jusqu’à CHF 30’000, chaque partie supporte ses propres dépens. Aucun dépens adverse dans les instances cantonales; les honoraires propres restent inclus. Hypothèses: valeur litigieuse initiale déterminante et absence de procédure téméraire. Ne s’applique pas au Tribunal fédéral.',
                'GL EG ZPO art. 20 cpv. 3: nelle controversie di lavoro fino a CHF 30’000 ciascuna parte sostiene le proprie spese. Nessuna ripetibile alla controparte nelle istanze cantonali; gli onorari propri restano inclusi. Ipotesi: valore litigioso iniziale determinante e assenza di temerarietà. Non si applica al Tribunale federale.'));

        if (exempt && (params.instanz1Aktiv || params.instanz2Aktiv)) add(CAPLocale.pick(lang, 'Behoben: Gerichtskostenbefreiung', 'Corrigé: exonération', 'Corretto: esenzione'), CAPLocale.pick(lang,
            `Kantonale Gerichtskosten auf CHF 0 nach Art. ${exempt} ZPO. Im Arbeitsrecht zählt auch für kantonale Rechtsmittel der ursprüngliche Streitwert (1. Instanz). Voraussetzung: Die gewählte ZPO-Sachmaterie trifft zu; keine bös- oder mutwillige Prozessführung nach Art. 115. Anwaltskosten und Parteientschädigungen bleiben separat; diese Befreiung gilt nicht vor Bundesgericht.`,
            `Frais judiciaires cantonaux fixés à CHF 0 selon l’art. ${exempt} CPC. En droit du travail, la valeur initiale (1re instance) compte aussi pour le recours cantonal. Hypothèses: matière CPC correctement choisie et absence de procédure téméraire ou de mauvaise foi (art. 115). Honoraires et dépens restent distincts; cette exonération ne s’applique pas au Tribunal fédéral.`,
            `Spese processuali cantonali fissate a CHF 0 secondo l’art. ${exempt} CPC. Nel diritto del lavoro conta il valore iniziale (prima istanza) anche per l’impugnazione cantonale. Ipotesi: settore CPC selezionato correttamente e assenza di temerarietà o malafede (art. 115). Onorari e ripetibili restano distinti; l’esenzione non si applica al Tribunale federale.`));
        if (params.verfahrensart === 'summarisch' && params.aussergerichtlichAktiv !== false) add(CAPLocale.pick(lang, 'Behoben: keine summarische Schlichtung', 'Corrigé: pas de conciliation sommaire', 'Corretto: nessuna conciliazione sommaria'), CAPLocale.pick(lang,
            'Die Schlichtung wird nach Art. 198 lit. a ZPO automatisch ausgeschlossen. Es wird keine Schlichtungsgebühr berechnet.',
            'La conciliation est automatiquement exclue selon l’art. 198 let. a CPC. Aucun émolument de conciliation n’est calculé.',
            'La conciliazione è esclusa automaticamente secondo l’art. 198 lett. a CPC. Non viene calcolata alcuna tassa di conciliazione.'));
        if (params.instanz3Aktiv) add(CAPLocale.pick(lang, 'Bundesgericht', 'Tribunal fédéral', "Tribunale federale"), CAPLocale.pick(lang, 'Bundesgericht: Zulässigkeit, Streitwertgrenze und reduzierte Gebühren nach Art. 65 Abs. 4 BGG werden nicht automatisch geprüft.', 'Tribunal fédéral: recevabilité, seuil de valeur litigieuse et frais réduits selon l’art. 65 al. 4 LTF ne sont pas contrôlés automatiquement.', "Tribunale federale: ammissibilità, soglie del valore litigioso e spese ridotte secondo l’art. 65 cpv. 4 LTF non sono verificati automaticamente."));
        const titles = lang === 'it' ? ['Criteri di calcolo', 'Onorario proprio', 'Spese accessorie e IVA', 'Ripetibili alla controparte', 'Scenari', 'Tipi di procedura', 'Data e precisione'] : fr
            ? ['Critères de calcul', 'Honoraires propres', 'Débours et TVA', 'Dépens adverses', 'Scénarios', 'Types de procédure', 'Date et précision']
            : ['Bemessungskriterien', 'Eigenes Anwaltshonorar', 'Spesen und MWST', 'Gegnerische Parteientschädigung', 'Szenarien', 'Verfahrensarten', 'Datum und Genauigkeit'];
        const generalNotes = lang === 'it' ? [
            "I tre criteri danno (tempo + importanza + difficoltà) / 24. La percentuale è un’ipotesi di calcolo, non una formula legale universale. La colonna media del file Excel non determina il risultato.",
            "L’onorario proprio netto inserito per istanza (anche CHF 0) sostituisce la stima CAP e, in prima istanza, il supplemento. Senza inserimento: CAP 2016 più eventuale supplemento. Le ripetibili alla controparte sono calcolate indipendentemente.",
            "Spese proprie: forfait del modello del 3%, senza convalida legale uniforme. IVA su onorari e spese proprie secondo selezione: 8,1% oppure 0%. Assoggettamento e deduzione da valutare separatamente.",
            "Ripetibili alla controparte: fascia di base verificata se indicata nel calcolo, altrimenti stima CAP storica. Spese e IVA supplementari non interamente convalidate per cantone e non aggiunte separatamente: rischio di sottostima. Al Tribunale federale IVA compresa nel totale (art. 12 del regolamento).",
            "Ottimistico: transazione ipotizzata con il 50% delle spese processuali e senza ripetibili alla controparte. Neutro e pessimistico danno lo stesso totale. La vittoria non deduce le ripetibili ricevute. Gli scenari non sono probabilità calcolate.",
            "Le procedure ordinaria e semplificata condividono una curva; appello e reclamo non sono distinti. Eccezioni, spese probatorie e riduzioni specifiche della procedura vanno verificate separatamente.",
            "La data inserita documenta il calcolo; non seleziona una versione storica della legge. Due decimali visualizzati non implicano una precisione equivalente della stima."
] : fr ? [
            'Les trois critères donnent (temps + importance + difficulté) / 24. Ce pourcentage est une hypothèse de calcul, pas une formule légale universelle. La colonne moyenne du fichier Excel ne détermine pas le résultat.',
            'Les honoraires propres nets saisis par instance (même CHF 0) remplacent l’estimation CAP et, en première instance, le supplément. Sans saisie: CAP 2016 plus éventuel supplément. Les dépens adverses sont calculés indépendamment.',
            'Débours propres: forfait du modèle de 3%, sans validation légale uniforme. TVA sur honoraires et débours propres selon sélection: 8,1% ou 0%. Assujettissement et déduction doivent être appréciés séparément.',
            'Dépens adverses: cadre de base vérifié si indiqué au calcul, sinon estimation CAP historique. Débours et TVA supplémentaires non entièrement validés par canton, donc non ajoutés séparément: le risque peut être sous-estimé. Au Tribunal fédéral, TVA comprise dans le total (art. 12 du règlement).',
            'Optimiste: transaction supposée avec 50% des frais judiciaires et sans dépens adverses. Neutre et pessimiste donnent le même total. Le gain du procès ne déduit pas les dépens reçus. Aucun de ces scénarios n’est une probabilité calculée.',
            'Procédures ordinaire et simplifiée partagent une courbe; appel et recours ne sont pas distingués. Les exceptions, les frais de preuve et les réductions propres à chaque procédure restent à vérifier.',
            'La date saisie documente le calcul; elle ne sélectionne aucune version historique de la loi. Les montants affichés avec deux décimales ne sont pas plus précis que les hypothèses qui les produisent.'
        ] : [
            'Die drei Kriterien ergeben (Zeitaufwand + Bedeutung + Schwierigkeit) / 24. Dieser Prozentsatz ist eine Rechenannahme, keine allgemeingültige gesetzliche Formel. Die Excel-Spalte «Mittel» bestimmt das Ergebnis nicht.',
            'Das eigene Nettohonorar kann je Instanz eingegeben werden (auch CHF 0). Es ersetzt dort die historische CAP-Schätzung; in der 1. Instanz entfällt dann auch der Zusatz. Ohne Eingabe bleibt CAP 2016 plus allfälliger Zusatz. Gegnerische Parteientschädigung und eigenes Honorar werden unabhängig berechnet.',
            'Eigene Spesen: Modellpauschale 3%, keine kantonsübergreifend bestätigte Rechtsregel. MWST auf eigene Honorare und Spesen gemäss Auswahl: 8,1% oder 0%. Steuerpflicht und Vorsteuerabzug sind selbst zu beurteilen.',
            'Gegnerische Parteientschädigung: geprüfter Grundrahmen, soweit beim Rechenschritt ausgewiesen, sonst historische CAP-Schätzung. Zusätzliche Spesen und MWST sind kantonal nicht vollständig validiert und werden nicht separat addiert; das Risiko kann deshalb zu tief ausfallen. Beim Bundesgericht ist die MWST im Gesamtbetrag enthalten (Art. 12 des Reglements).',
            'Optimistisch: angenommener Vergleich mit 50% der Gerichtskosten und ohne gegnerische Parteientschädigung. Neutral und pessimistisch ergeben denselben Gesamtbetrag. Beim Obsiegen wird keine erhaltene Parteientschädigung abgezogen. Die Szenarien sind keine berechneten Wahrscheinlichkeiten.',
            'Ordentliches und vereinfachtes Verfahren teilen eine Kurve; Berufung und Beschwerde werden nicht unterschieden. Ausnahmen, Beweiskosten und verfahrensspezifische Ermässigungen sind gesondert zu prüfen.',
            'Das eingegebene Datum dokumentiert die Berechnung; es wählt keine historische Gesetzesfassung aus. Zwei angezeigte Dezimalstellen bedeuten keine entsprechende Genauigkeit der Schätzung.'
        ];
        generalNotes.forEach((text, index) => {
            // Only show assumptions used by the selected calculation.
            if ([0, 1, 3, 4, 5].includes(index) && !active) return;
            if (index === 2 && !active && !(params.aussergerichtlichAktiv !== false && params.stundenAnwalt > 0)) return;
            add(titles[index], text);
        });
        return items;
    }
};

if (typeof module !== 'undefined' && module.exports) module.exports = CAPProvenance;
