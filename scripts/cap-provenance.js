/** Describes the actual CAP model; it does not certify or change its prices. */
const CAPProvenance = {
    status(lang = 'de') {
        return lang === 'fr'
            ? 'Modèle historique, tarifs non entièrement validés. Les courbes proviennent du fichier CAP v032016_2 (version désignée 2016). La date technique du 14.08.2026 ne constitue pas une validation des tarifs en vigueur. Le contrôle du 22.09.2026 a relevé des écarts et des règles manquantes.'
            : 'Historisches Modell, Tarife nicht vollständig validiert. Die Kurven stammen aus der CAP-Datei v032016_2 (Versionsbezeichnung 2016). Der technische Datenstand 14.08.2026 ist keine Bestätigung der geltenden Tarife. Die Prüfung vom 22.09.2026 hat Abweichungen und fehlende Regeln festgestellt.';
    },

    origin(code, kind, tableKey, lang = 'de') {
        const fr = lang === 'fr';
        if (tableKey === 'bundesgericht') {
            return fr
                ? 'Courbe fédérale reprise du fichier Excel CAP 2016. Les fourchettes et les règles spéciales ne sont pas entièrement reproduites. Le canton sélectionné ne modifie pas cette courbe.'
                : 'Bundesgerichtskurve aus der CAP-Excel-Datei 2016. Tarifrahmen und Sonderregeln werden nicht vollständig abgebildet. Die Kantonsauswahl verändert diese Kurve nicht.';
        }
        const canton = CAP_DATA.kantone[code];
        if (canton?.datenqualitaet === 'orientierungsmodell') {
            return fr
                ? `Estimation: courbe CAP de Zurich (2016) × ${canton.faktor}. Ce facteur est une hypothèse du modèle, pas un coefficient prescrit par le droit de ${code}. Il s’applique aussi aux honoraires et à la conciliation.`
                : `Schätzung: Zürcher CAP-Kurve (2016) × ${canton.faktor}. Dieser Faktor ist eine Modellannahme, kein gesetzlich vorgeschriebener Faktor für ${code}. Er gilt auch für Anwaltshonorare und Schlichtung.`;
        }
        if (kind === 'schlichtung') return fr
            ? 'Paliers de conciliation du modèle CAP: saisis dans le générateur (BS: repris du fichier). Le lien vers la loi ne valide pas ces montants. La sélection utilise un palier ou un pourcentage, sans interpolation.'
            : 'Schlichtungsstufen des CAP-Modells: im Generator hinterlegt (BS: aus der Datei übernommen). Der Gesetzeslink validiert diese Beträge nicht. Auswahl einer Stufe oder eines Prozentsatzes, ohne Interpolation.';
        if (kind === 'anwaltshonorare' && tableKey === 'summarisch' && ['TI', 'VD', 'VS'].includes(code)) {
            return fr
                ? 'Estimation complémentaire: 50% des honoraires ordinaires du fichier CAP 2016. Le fichier ne contient pas de barème sommaire distinct pour ce canton; ce taux n’est pas validé comme règle légale.'
                : 'Ergänzende Schätzung: 50% des ordentlichen CAP-Honorars von 2016. Eine eigene summarische Honorartabelle fehlt in der Datei für diesen Kanton; der Abschlag ist nicht als gesetzliche Regel validiert.';
        }
        return fr
            ? `Courbe ${code} extraite du fichier CAP v032016_2 (version désignée 2016). Un montant repris exactement du tableau n’est pas pour autant un montant légal vérifié. Le lien vers la loi sert au contrôle; il ne prouve pas l’origine de chaque valeur.`
            : `Kurve ${code} aus der CAP-Datei v032016_2 (Versionsbezeichnung 2016). Ein exakt übernommener Tabellenwert ist deshalb noch kein geprüfter gesetzlicher Betrag. Der Gesetzeslink dient zum Abgleich; er belegt nicht die Herkunft jeder Zahl.`;
    },

    method(trace, lang = 'de') {
        if (!trace) return lang === 'fr' ? 'Aucun calcul tarifaire.' : 'Keine Tarifberechnung.';
        const fr = lang === 'fr';
        if (trace.methode === 'exakter_tabellenwert') return fr ? 'Palier exact du modèle (pas une validation légale).' : 'Exakter Modelltabellenwert (keine rechtliche Validierung).';
        if (trace.methode === 'lineare_interpolation') return fr ? 'Interpolation linéaire entre deux paliers du modèle.' : 'Lineare Interpolation zwischen zwei Modellstützpunkten.';
        return fr
            ? 'Hors des paliers disponibles: le montant du palier limite est conservé. Aucune extrapolation; résultat non fiable pour cette valeur litigieuse.'
            : 'Ausserhalb der vorhandenen Stützpunkte: Der Randwert wird festgehalten. Keine Hochrechnung; Ergebnis für diesen Streitwert nicht belastbar.';
    },

    limitations(params = {}, lang = 'de') {
        return this.limitationNotes(params, lang).map(note => note.text);
    },

    limitationNotes(params = {}, lang = 'de') {
        const fr = lang === 'fr';
        const items = [];
        const add = (title, text) => items.push({ title, text });
        const exempt = ['gleichstellung', 'behinderten', 'mitwirkung', 'zusatzversicherung', 'datenschutz'].includes(params.rechtsgebiet) ||
            (params.rechtsgebiet === 'arbeitsrecht' && params.streitwert1 <= 30000);
        if (exempt) add(fr ? 'Exonération des frais judiciaires' : 'Gerichtskostenbefreiung', fr
            ? 'Domaine avec exonération possible selon l’art. 114 CPC: le modèle calcule néanmoins des frais de décision cantonaux. Vérifier les conditions et corriger la réserve avant utilisation. Les règles du Tribunal fédéral sont distinctes.'
            : 'Rechtsgebiet mit möglicher Gerichtskostenbefreiung nach Art. 114 ZPO: Das Modell berechnet trotzdem kantonale Entscheidgebühren. Voraussetzungen prüfen und Reserve vor Verwendung korrigieren. Für das Bundesgericht gelten eigene Regeln.');
        if (params.verfahrensart === 'summarisch' && params.schlichtung && params.aussergerichtlichAktiv !== false) add(fr ? 'Conciliation et procédure sommaire' : 'Schlichtung im summarischen Verfahren', fr
            ? 'Conciliation activée en procédure sommaire: elle est exclue par l’art. 198 let. a CPC. Le modèle conserve actuellement la sélection; désactiver la conciliation pour ce scénario.'
            : 'Schlichtung im summarischen Verfahren aktiviert: Sie entfällt nach Art. 198 lit. a ZPO. Das Modell übernimmt die Auswahl derzeit trotzdem; Schlichtung für dieses Szenario ausschalten.');
        if (params.instanz3Aktiv) add(fr ? 'Tribunal fédéral' : 'Bundesgericht', fr
            ? 'Tribunal fédéral: recevabilité, seuil de valeur litigieuse et frais réduits selon l’art. 65 al. 4 LTF ne sont pas contrôlés automatiquement.'
            : 'Bundesgericht: Zulässigkeit, Streitwertgrenze und reduzierte Gebühren nach Art. 65 Abs. 4 BGG werden nicht automatisch geprüft.');
        for (let i = 1; i <= 3; i++) {
            if (params[`instanz${i}Aktiv`] && !(params[`streitwert${i}`] > 0)) add(fr ? `Valeur litigieuse – instance ${i}` : `Fehlender Streitwert – Instanz ${i}`, fr
                ? `Instance ${i}: sans valeur litigieuse positive, le modèle affiche zéro. Cela ne signifie pas que la procédure est gratuite; les affaires non patrimoniales ne sont pas modélisées.`
                : `Instanz ${i}: Ohne positiven Streitwert zeigt das Modell null an. Das bedeutet keine Kostenfreiheit; nicht vermögensrechtliche Verfahren sind nicht modelliert.`);
        }
        const titles = fr
            ? ['Critères de calcul', 'Honoraires propres', 'Débours et TVA', 'Dépens adverses', 'Scénarios', 'Types de procédure', 'Date et précision']
            : ['Bemessungskriterien', 'Eigenes Anwaltshonorar', 'Spesen und MWST', 'Gegnerische Parteientschädigung', 'Szenarien', 'Verfahrensarten', 'Datum und Genauigkeit'];
        const generalNotes = fr ? [
            'Les trois critères donnent (temps + importance + difficulté) / 24. Ce pourcentage est une hypothèse de calcul, pas une formule légale universelle. La colonne moyenne du fichier Excel ne détermine pas le résultat.',
            'Les honoraires propres sont estimés à partir du même modèle que les dépens. La convention réelle avec l’avocat prévaut; le supplément saisi s’ajoute au modèle et ne le remplace pas.',
            'Débours propres: forfait de 3%, non validé uniformément pour les 26 cantons. TVA: taux normal de 8,1% appliqué aux honoraires et débours, sans contrôle de l’assujettissement ni de la déduction de l’impôt préalable.',
            'Dépens adverses: le modèle reprend les honoraires, sans supplément distinct pour débours ou TVA. Leur traitement doit être contrôlé selon le canton; au Tribunal fédéral, la TVA est comprise dans le montant global (art. 12 du règlement).',
            'Optimiste: transaction supposée avec 50% des frais judiciaires et sans dépens adverses. Neutre et pessimiste donnent le même total. Le gain du procès ne déduit pas les dépens reçus. Aucun de ces scénarios n’est une probabilité calculée.',
            'Procédures ordinaire et simplifiée partagent une courbe; appel et recours ne sont pas distingués. Les exceptions, les frais de preuve et les réductions propres à chaque procédure restent à vérifier.',
            'La date saisie documente le calcul; elle ne sélectionne aucune version historique de la loi. Les montants affichés avec deux décimales ne sont pas plus précis que les hypothèses qui les produisent.'
        ] : [
            'Die drei Kriterien ergeben (Zeitaufwand + Bedeutung + Schwierigkeit) / 24. Dieser Prozentsatz ist eine Rechenannahme, keine allgemeingültige gesetzliche Formel. Die Excel-Spalte «Mittel» bestimmt das Ergebnis nicht.',
            'Das eigene Honorar wird mit demselben Modell wie die Parteientschädigung geschätzt. Massgeblich bleibt die tatsächliche Honorarvereinbarung; der eingegebene Zusatz wird zum Modell addiert und ersetzt es nicht.',
            'Eigene Spesen: pauschal 3%, nicht für alle 26 Kantone einheitlich rechtlich validiert. MWST: Normalsatz 8,1% auf Honorar und Spesen, ohne Prüfung der Steuerpflicht oder des Vorsteuerabzugs.',
            'Gegnerische Parteientschädigung: Das Modell übernimmt das Honorar ohne separate Spesen- oder MWST-Ergänzung. Die Behandlung ist kantonal zu prüfen; beim Bundesgericht ist die MWST im Gesamtbetrag enthalten (Art. 12 des Reglements).',
            'Optimistisch: angenommener Vergleich mit 50% der Gerichtskosten und ohne gegnerische Parteientschädigung. Neutral und pessimistisch ergeben denselben Gesamtbetrag. Beim Obsiegen wird keine erhaltene Parteientschädigung abgezogen. Die Szenarien sind keine berechneten Wahrscheinlichkeiten.',
            'Ordentliches und vereinfachtes Verfahren teilen eine Kurve; Berufung und Beschwerde werden nicht unterschieden. Ausnahmen, Beweiskosten und verfahrensspezifische Ermässigungen sind gesondert zu prüfen.',
            'Das eingegebene Datum dokumentiert die Berechnung; es wählt keine historische Gesetzesfassung aus. Zwei angezeigte Dezimalstellen bedeuten keine entsprechende Genauigkeit der Schätzung.'
        ];
        generalNotes.forEach((text, index) => add(titles[index], text));
        return items;
    }
};

if (typeof module !== 'undefined' && module.exports) module.exports = CAPProvenance;
