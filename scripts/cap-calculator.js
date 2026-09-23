/**
 * CAP Schadentool - Berechnungslogik
 * Berechnet Prozesskosten basierend auf kantonalen Gebührentabellen
 */

const CAPCalculator = {
    /** Federal exemptions for the supported civil disputes. Art. 115 exceptions
     * and additional cantonal exemptions require a separate assessment. The original
     * claim value controls the labour exemption on cantonal appeal as well. */
    courtExemption(params) {
        const letters = { gleichstellung: 'a', behinderten: 'b', mitwirkung: 'd', zusatzversicherung: 'e', datenschutz: 'g' };
        const letter = params.rechtsgebiet === 'arbeitsrecht' && params.streitwert1 > 0 && params.streitwert1 <= 30000
            ? 'c' : letters[params.rechtsgebiet];
        return letter ? `114 ${letter}` : null;
    },

    conciliationRule(params) {
        if (params.verfahrensart === 'summarisch') return '198 a';
        if (params.rechtsgebiet === 'mietrecht' || this.courtExemption(params)) return '113';
        return null;
    },

    validate(params) {
        const errors = [];
        const add = (code, field, extra = {}) => errors.push({ code, field, ...extra });
        if (!CAP_DATA.kantone[params.kanton]) add('selection', 'kanton');
        if (!['ordentlich', 'summarisch'].includes(params.verfahrensart)) add('selection', 'verfahrensart');
        if (!['standard', 'arbeitsrecht', 'mietrecht', 'gleichstellung', 'behinderten', 'mitwirkung', 'zusatzversicherung', 'datenschutz'].includes(params.rechtsgebiet)) add('selection', 'rechtsgebiet');
        if (!['optimistisch', 'neutral', 'pessimistisch'].includes(params.erfolgsaussichten)) add('selection', 'erfolgsaussichten');
        for (const field of ['zeitaufwand', 'bedeutung', 'schwierigkeit']) {
            if (!Number.isFinite(params[field]) || params[field] < 0 || params[field] > 8) add('criterion', field);
        }
        const outside = params.aussergerichtlichAktiv !== false;
        const fields = [
            ...(outside ? ['stundenAnwalt', 'stundenansatz', 'expertisen', 'betreibung', 'weitereKosten'] : []),
            ...(params.instanz1Aktiv ? ['honorarVereinbarung'] : [])
        ];
        for (const field of fields) {
            if (!Number.isFinite(params[field]) || params[field] < 0) add('number', field);
        }
        const claimNeeded = params.instanz1Aktiv || (outside && params.schlichtung && params.verfahrensart !== 'summarisch') ||
            (params.instanz2Aktiv && params.rechtsgebiet === 'arbeitsrecht');
        for (let i = 1; i <= 3; i++) {
            const active = params[`instanz${i}Aktiv`];
            const field = `streitwert${i}`;
            const value = params[field];
            if (!(active || (i === 1 && claimNeeded))) continue;
            if (!Number.isFinite(value) || value <= 0) { add('dispute', field); continue; }
            if (!active || errors.some(e => e.field === 'kanton' || e.field === 'verfahrensart')) continue;
            const key = i === 3 ? 'bundesgericht' : i === 2 ? 'berufung_2inst' : params.verfahrensart === 'summarisch' ? 'summarisch' : 'ordentlich_1inst';
            for (const kind of ['gerichtskosten', 'anwaltshonorare']) {
                if (kind === 'gerichtskosten' && i < 3 && this.courtExemption(params)) continue;
                const table = i === 3 ? CAP_DATA.bundesgericht[kind] : CAP_DATA.kantone[params.kanton][kind][key];
                if (!table?.length) { add('unsupported', field, { kind }); continue; }
                const min = table[0].streitwert;
                const max = table[table.length - 1].streitwert;
                if (value < min || value > max) add('range', field, { min, max, kind });
            }
        }
        return errors;
    },

    assertValid(params) {
        const errors = this.validate(params);
        if (errors.length) {
            const error = new RangeError('CAP calculation cannot be performed for these inputs.');
            error.issues = errors;
            throw error;
        }
    },

    /**
     * Interpoliert einen Wert zwischen zwei Streitwert-Stufen
     */
    interpolate(streitwert, table, field) {
        if (!table || table.length === 0) return 0;

        // Finde die beiden relevanten Einträge
        let lower = table[0];
        let upper = table[table.length - 1];

        for (let i = 0; i < table.length; i++) {
            if (table[i].streitwert <= streitwert) {
                lower = table[i];
            }
            if (table[i].streitwert >= streitwert) {
                upper = table[i];
                break;
            }
        }

        // Wenn exakter Treffer oder gleiche Grenzen
        if (lower.streitwert === upper.streitwert || streitwert <= lower.streitwert) {
            return lower[field] || 0;
        }

        if (streitwert >= upper.streitwert) {
            return upper[field] || 0;
        }

        // Lineare Interpolation
        const ratio = (streitwert - lower.streitwert) / (upper.streitwert - lower.streitwert);
        const lowerVal = lower[field] || 0;
        const upperVal = upper[field] || 0;

        return lowerVal + ratio * (upperVal - lowerVal);
    },

    /**
     * Liefert die verwendeten Tabellenstufen für einen prüfbaren Rechennachweis.
     */
    getInterpolationContext(streitwert, table) {
        if (!table || table.length === 0) return null;

        let lower = table[0];
        let upper = table[table.length - 1];
        for (let i = 0; i < table.length; i++) {
            if (table[i].streitwert <= streitwert) lower = table[i];
            if (table[i].streitwert >= streitwert) {
                upper = table[i];
                break;
            }
        }

        let ratio = 0;
        let methode = 'untere_grenze';
        if (lower.streitwert === upper.streitwert) {
            methode = streitwert === lower.streitwert ? 'exakter_tabellenwert' : 'begrenzter_tabellenwert';
        } else if (streitwert >= upper.streitwert) {
            ratio = 1;
            methode = 'obere_grenze';
        } else if (streitwert > lower.streitwert) {
            ratio = (streitwert - lower.streitwert) / (upper.streitwert - lower.streitwert);
            methode = 'lineare_interpolation';
        }

        return {
            methode,
            untereStufe: lower.streitwert,
            obereStufe: upper.streitwert,
            untererEintrag: { min: lower.min, mittel: lower.mittel, max: lower.max },
            obererEintrag: { min: upper.min, mittel: upper.mittel, max: upper.max },
            interpolationsfaktor: ratio
        };
    },

    /**
     * Berechnet die Schlichtungsgebühr
     */
    getSchlichtungsgebuehr(streitwert, kanton) {
        const kantonData = CAP_DATA.kantone[kanton];
        if (!kantonData || !kantonData.schlichtung) return 0;

        for (const stufe of kantonData.schlichtung) {
            if (stufe.bis === null || streitwert <= stufe.bis) {
                if (stufe.satz) {
                    return streitwert * stufe.satz;
                }
                return stufe.gebuehr;
            }
        }
        const last = kantonData.schlichtung[kantonData.schlichtung.length - 1];
        return last.satz ? streitwert * last.satz : last.gebuehr;
    },

    /**
     * Berechnet Gerichtskosten für eine Instanz
     */
    getGerichtskosten(streitwert, kanton, instanz, ausschoepfung) {
        const kantonData = CAP_DATA.kantone[kanton];
        if (!kantonData) return { min: 0, mittel: 0, max: 0, berechnet: 0 };

        const table = instanz === 'bundesgericht'
            ? CAP_DATA.bundesgericht?.gerichtskosten
            : kantonData.gerichtskosten[instanz];
        if (!table) return { min: 0, mittel: 0, max: 0, berechnet: 0 };

        const min = this.interpolate(streitwert, table, 'min');
        const mittel = this.interpolate(streitwert, table, 'mittel');
        const max = this.interpolate(streitwert, table, 'max');

        // Ausschöpfung anwenden (0-100%)
        const faktor = ausschoepfung / 100;
        const berechnet = min + faktor * (max - min);

        return {
            min, mittel, max, berechnet,
            nachweis: {
                ...this.getInterpolationContext(streitwert, table),
                streitwert,
                ausschoepfung: ausschoepfung / 100,
                formel: 'min + ausschoepfung * (max - min)'
            }
        };
    },

    /**
     * Berechnet Anwaltshonorar für eine Instanz
     */
    getAnwaltshonorar(streitwert, kanton, instanz, ausschoepfung) {
        const kantonData = CAP_DATA.kantone[kanton];
        if (!kantonData) return { min: 0, mittel: 0, max: 0, berechnet: 0 };

        const table = instanz === 'bundesgericht'
            ? CAP_DATA.bundesgericht?.anwaltshonorare
            : kantonData.anwaltshonorare[instanz];
        if (!table) return { min: 0, mittel: 0, max: 0, berechnet: 0 };

        const min = this.interpolate(streitwert, table, 'min');
        const mittel = this.interpolate(streitwert, table, 'mittel');
        const max = this.interpolate(streitwert, table, 'max');

        const faktor = ausschoepfung / 100;
        const berechnet = min + faktor * (max - min);

        return {
            min, mittel, max, berechnet,
            nachweis: {
                ...this.getInterpolationContext(streitwert, table),
                streitwert,
                ausschoepfung: ausschoepfung / 100,
                formel: 'min + ausschoepfung * (max - min)'
            }
        };
    },

    /**
     * Berechnet Ausschöpfungsfaktor aus Bemessungskriterien
     * Zeitaufwand + Bedeutung + Schwierigkeit = 0-24 Punkte = 0-100%
     */
    berechneAusschoepfung(zeitaufwand, bedeutung, schwierigkeit) {
        const summe = (zeitaufwand || 0) + (bedeutung || 0) + (schwierigkeit || 0);
        return (summe / 24) * 100;
    },

    /**
     * Hauptberechnung - alle Kosten
     */
    berechneAlles(params) {
        this.assertValid(params);
        const {
            kanton,
            streitwert1,
            streitwert2,
            streitwert3,
            verfahrensart,
            rechtsgebiet,
            schlichtungKostenfrei, // Legacy input; exemption is derived centrally below.
            zeitaufwand,
            bedeutung,
            schwierigkeit,
            erfolgsaussichten,
            // Aussergerichtlich
            aussergerichtlichAktiv,
            stundenAnwalt,
            stundenansatz,
            expertisen,
            schlichtung: inkludiereSchlichtung,
            betreibung,
            weitereKosten,
            // Instanzen aktiv
            instanz1Aktiv,
            instanz2Aktiv,
            instanz3Aktiv,
            // Zusätzliche Honorare
            honorarVereinbarung
        } = params;

        const meta = CAP_DATA.meta;
        const ausschoepfung = this.berechneAusschoepfung(zeitaufwand, bedeutung, schwierigkeit);
        const erfolg = CAP_DATA.erfolgsaussichten.find(e => e.wert === erfolgsaussichten);
        const erfolgsFaktor = erfolg ? erfolg.faktor : 1;
        const istOptimistisch = erfolgsaussichten === 'optimistisch';
        const aussergerichtlichIstAktiv = aussergerichtlichAktiv !== false;

        const exemption = this.courtExemption(params);
        const conciliation = this.conciliationRule(params);
        const result = {
            regeln: { gerichtskostenbefreiung: exemption, schlichtung: conciliation },
            kanton,
            kantonName: CAP_DATA.kantone[kanton]?.name || { de: kanton, fr: kanton },
            datenqualitaet: CAP_DATA.kantone[kanton]?.datenqualitaet || 'unbekannt',
            methodik: CAP_DATA.kantone[kanton]?.methodik || { de: '', fr: '' },
            quelle: CAP_DATA.kantone[kanton]?.quelle || null,
            ausschoepfung,
            erfolgsFaktor,

            // Aussergerichtlich
            aussergerichtlich: {
                honorarAnwalt: 0,
                spesen: 0,
                mwst: 0,
                expertisen: expertisen || 0,
                schlichtung: 0,
                betreibung: betreibung || 0,
                weitereKosten: weitereKosten || 0,
                total: 0
            },

            // 1. Instanz
            instanz1: {
                aktiv: instanz1Aktiv,
                streitwert: streitwert1,
                gerichtskosten: { min: 0, mittel: 0, max: 0, berechnet: 0 },
                gerichtskostenEffektiv: 0,
                gerichtskostenFaktor: 1,
                anwaltshonorar: { min: 0, mittel: 0, max: 0, berechnet: 0 },
                honorarVereinbarung: honorarVereinbarung || 0,
                spesen: 0,
                mwst: 0,
                pke: 0,
                total: 0
            },

            // 2. Instanz
            instanz2: {
                aktiv: instanz2Aktiv,
                streitwert: streitwert2,
                gerichtskosten: { min: 0, mittel: 0, max: 0, berechnet: 0 },
                gerichtskostenEffektiv: 0,
                gerichtskostenFaktor: 1,
                anwaltshonorar: { min: 0, mittel: 0, max: 0, berechnet: 0 },
                spesen: 0,
                mwst: 0,
                pke: 0,
                total: 0
            },

            // 3. Instanz (Bundesgericht)
            instanz3: {
                aktiv: instanz3Aktiv,
                streitwert: streitwert3,
                gerichtskosten: { min: 0, mittel: 0, max: 0, berechnet: 0 },
                gerichtskostenEffektiv: 0,
                gerichtskostenFaktor: 1,
                anwaltshonorar: { min: 0, mittel: 0, max: 0, berechnet: 0 },
                spesen: 0,
                mwst: 0,
                pke: 0,
                total: 0
            },

            // Totale
            gesamtAussergerichtlich: 0,
            gesamtInstanz1: 0,
            gesamtInstanz2: 0,
            gesamtInstanz3: 0,
            gesamtTotal: 0,
            szenarien: { obsiegen: 0, vergleich: 0, unterliegen: 0 },
            nachweis: {
                eingaben: {
                    kanton, verfahrensart, rechtsgebiet, streitwert1, streitwert2, streitwert3,
                    instanz1Aktiv, instanz2Aktiv, instanz3Aktiv,
                    schlichtung: inkludiereSchlichtung, schlichtungKostenfrei: !!conciliation,
                    gerichtskostenbefreiung: exemption, schlichtungsregel: conciliation,
                    aussergerichtlichAktiv: aussergerichtlichIstAktiv,
                    stundenAnwalt: stundenAnwalt || 0,
                    stundenansatz: stundenansatz ?? meta.stundensatz_anwalt_default
                },
                bemessung: {
                    zeitaufwand: zeitaufwand || 0,
                    bedeutung: bedeutung || 0,
                    schwierigkeit: schwierigkeit || 0,
                    punkte: (zeitaufwand || 0) + (bedeutung || 0) + (schwierigkeit || 0),
                    maximum: 24,
                    ausschoepfung: ausschoepfung / 100
                },
                saetze: { spesen: meta.spesen_prozent, mwst: meta.mwst },
                szenario: {
                    auswahl: erfolgsaussichten,
                    gerichtskostenFaktor: istOptimistisch ? 0.5 : 1,
                    pkeEnthalten: !istOptimistisch,
                    hinweis: istOptimistisch
                        ? 'Vergleich: 50% Gerichtskosten, keine Parteikostenentschädigung.'
                        : 'Neutral und pessimistisch: volle Gerichtskosten und Parteikostenentschädigung.'
                }
            }
        };

        // === AUSSERGERICHTLICH ===
        if (aussergerichtlichIstAktiv && stundenAnwalt > 0) {
            result.aussergerichtlich.honorarAnwalt = stundenAnwalt * (stundenansatz ?? meta.stundensatz_anwalt_default);
            result.aussergerichtlich.spesen = result.aussergerichtlich.honorarAnwalt * meta.spesen_prozent;
            result.aussergerichtlich.mwst = (result.aussergerichtlich.honorarAnwalt + result.aussergerichtlich.spesen) * meta.mwst;
        }

        if (aussergerichtlichIstAktiv && inkludiereSchlichtung) {
            // Art. 113 / 198 ZPO; caller-supplied flags cannot override the rule.
            if (conciliation) {
                result.aussergerichtlich.schlichtung = 0;
            } else {
                result.aussergerichtlich.schlichtung = this.getSchlichtungsgebuehr(streitwert1, kanton);
            }
        }

        result.aussergerichtlich.total =
            result.aussergerichtlich.honorarAnwalt +
            result.aussergerichtlich.spesen +
            result.aussergerichtlich.mwst +
            (aussergerichtlichIstAktiv ? result.aussergerichtlich.expertisen : 0) +
            result.aussergerichtlich.schlichtung +
            (aussergerichtlichIstAktiv ? result.aussergerichtlich.betreibung : 0) +
            (aussergerichtlichIstAktiv ? result.aussergerichtlich.weitereKosten : 0);

        // Gerichtskostenfaktor basierend auf Erfolgsaussichten (gem. CAP Excel)
        // Optimistisch (Vergleich): 50% Gerichtskosten, keine PKE
        // Alle anderen Szenarien: eigene Parteikosten + PKE + volle Gerichtskosten.
        const gerichtskostenFaktor = istOptimistisch ? 0.5 : 1.0;
        const pkeAktiv = !istOptimistisch;

        // === 1. INSTANZ ===
        if (instanz1Aktiv && streitwert1 > 0) {
            const instanzTyp = verfahrensart === 'summarisch' ? 'summarisch' : 'ordentlich_1inst';

            result.instanz1.gerichtskosten = exemption
                ? { min: 0, mittel: 0, max: 0, berechnet: 0, nachweis: { methode: 'gesetzliche_befreiung', artikel: exemption } }
                : this.getGerichtskosten(streitwert1, kanton, instanzTyp, ausschoepfung);
            result.instanz1.anwaltshonorar = this.getAnwaltshonorar(streitwert1, kanton, instanzTyp, ausschoepfung);

            const honorarTotal = result.instanz1.anwaltshonorar.berechnet + (honorarVereinbarung || 0);
            result.instanz1.spesen = honorarTotal * meta.spesen_prozent;
            result.instanz1.mwst = (honorarTotal + result.instanz1.spesen) * meta.mwst;

            // Parteikostenentschädigung (bei Verlust zu zahlen)
            result.instanz1.pke = result.instanz1.anwaltshonorar.berechnet;

            // Gerichtskosten mit Faktor (50% bei Optimistisch/Vergleich)
            result.instanz1.gerichtskostenEffektiv = result.instanz1.gerichtskosten.berechnet * gerichtskostenFaktor;
            result.instanz1.gerichtskostenFaktor = gerichtskostenFaktor;

            result.instanz1.total =
                result.instanz1.gerichtskostenEffektiv +
                honorarTotal +
                result.instanz1.spesen +
                result.instanz1.mwst +
                (pkeAktiv ? result.instanz1.pke : 0);
        }

        // === 2. INSTANZ ===
        if (instanz2Aktiv && streitwert2 > 0) {
            result.instanz2.gerichtskosten = exemption
                ? { min: 0, mittel: 0, max: 0, berechnet: 0, nachweis: { methode: 'gesetzliche_befreiung', artikel: exemption } }
                : this.getGerichtskosten(streitwert2, kanton, 'berufung_2inst', ausschoepfung);
            result.instanz2.anwaltshonorar = this.getAnwaltshonorar(streitwert2, kanton, 'berufung_2inst', ausschoepfung);

            const honorarTotal = result.instanz2.anwaltshonorar.berechnet;
            result.instanz2.spesen = honorarTotal * meta.spesen_prozent;
            result.instanz2.mwst = (honorarTotal + result.instanz2.spesen) * meta.mwst;
            result.instanz2.pke = result.instanz2.anwaltshonorar.berechnet;

            // Gerichtskosten mit Faktor (50% bei Optimistisch/Vergleich)
            result.instanz2.gerichtskostenEffektiv = result.instanz2.gerichtskosten.berechnet * gerichtskostenFaktor;
            result.instanz2.gerichtskostenFaktor = gerichtskostenFaktor;

            result.instanz2.total =
                result.instanz2.gerichtskostenEffektiv +
                honorarTotal +
                result.instanz2.spesen +
                result.instanz2.mwst +
                (pkeAktiv ? result.instanz2.pke : 0);
        }

        // === 3. INSTANZ (Bundesgericht) ===
        if (instanz3Aktiv && streitwert3 > 0) {
            result.instanz3.gerichtskosten = this.getGerichtskosten(streitwert3, kanton, 'bundesgericht', ausschoepfung);
            result.instanz3.anwaltshonorar = this.getAnwaltshonorar(streitwert3, kanton, 'bundesgericht', ausschoepfung);

            const honorarTotal = result.instanz3.anwaltshonorar.berechnet;
            result.instanz3.spesen = honorarTotal * meta.spesen_prozent;
            result.instanz3.mwst = (honorarTotal + result.instanz3.spesen) * meta.mwst;
            result.instanz3.pke = result.instanz3.anwaltshonorar.berechnet;

            // Gerichtskosten mit Faktor (50% bei Optimistisch/Vergleich)
            result.instanz3.gerichtskostenEffektiv = result.instanz3.gerichtskosten.berechnet * gerichtskostenFaktor;
            result.instanz3.gerichtskostenFaktor = gerichtskostenFaktor;

            result.instanz3.total =
                result.instanz3.gerichtskostenEffektiv +
                honorarTotal +
                result.instanz3.spesen +
                result.instanz3.mwst +
                (pkeAktiv ? result.instanz3.pke : 0);
        }

        // === GESAMTTOTALE ===
        result.gesamtAussergerichtlich = result.aussergerichtlich.total;
        result.gesamtInstanz1 = result.gesamtAussergerichtlich + result.instanz1.total;
        result.gesamtInstanz2 = result.gesamtInstanz1 + result.instanz2.total;
        result.gesamtInstanz3 = result.gesamtInstanz2 + result.instanz3.total;

        // Gesamttotal je nach aktiven Instanzen
        if (instanz3Aktiv) {
            result.gesamtTotal = result.gesamtInstanz3;
        } else if (instanz2Aktiv) {
            result.gesamtTotal = result.gesamtInstanz2;
        } else if (instanz1Aktiv) {
            result.gesamtTotal = result.gesamtInstanz1;
        } else {
            result.gesamtTotal = result.gesamtAussergerichtlich;
        }

        const eigeneKostenInstanzen = [result.instanz1, result.instanz2, result.instanz3]
            .filter(instanz => instanz.aktiv)
            .reduce((summe, instanz) => summe + instanz.anwaltshonorar.berechnet +
                (instanz.honorarVereinbarung || 0) + instanz.spesen + instanz.mwst, 0);
        const volleGerichtskosten = [result.instanz1, result.instanz2, result.instanz3]
            .filter(instanz => instanz.aktiv)
            .reduce((summe, instanz) => summe + instanz.gerichtskosten.berechnet, 0);
        const vollePke = [result.instanz1, result.instanz2, result.instanz3]
            .filter(instanz => instanz.aktiv)
            .reduce((summe, instanz) => summe + instanz.pke, 0);
        const eigeneKosten = result.aussergerichtlich.total + eigeneKostenInstanzen;

        result.szenarien.obsiegen = eigeneKosten;
        result.szenarien.vergleich = eigeneKosten + volleGerichtskosten * 0.5;
        result.szenarien.unterliegen = eigeneKosten + volleGerichtskosten + vollePke;
        result.nachweis.summen = {
            aussergerichtlich: result.aussergerichtlich.total,
            eigeneKostenInstanzen,
            eigeneKosten,
            volleGerichtskosten,
            vollePke,
            ausgewaehltesTotal: result.gesamtTotal,
            formel: 'eigene Kosten + effektive Gerichtskosten + gegebenenfalls PKE'
        };

        if (!Number.isFinite(result.gesamtTotal)) {
            const error = new RangeError('CAP calculation overflow');
            error.issues = [{ code: 'overflow', field: 'stundenansatz' }];
            throw error;
        }
        return result;
    },

    /**
     * Formatiert einen Betrag als CHF
     */
    formatCHF(amount) {
        if (typeof amount !== 'number' || isNaN(amount)) return 'CHF 0.00';
        return 'CHF ' + amount.toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },

    /**
     * Formatiert ein Datum
     */
    formatDate(date) {
        return date.toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
};

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CAPCalculator;
}
