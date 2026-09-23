/**
 * Separately verified base schedules. These never mutate the historical CAP data.
 * Sources were retrieved from the official current collections on 2026-09-23.
 * A quote is a BASE FRAME, not the total award or a predicted judicial decision.
 * Caller must establish a pecuniary civil dispute with no special court/subject
 * rules, exemptions, extraordinary adjustments or early termination. Contractual
 * own-counsel fees must not be represented as a statutory party-compensation fee.
 *
 * Optional discriminators: appeal: 'berufung'|'beschwerde'; court: 'pretore';
 * summaryDecision: 'final_pecuniary'|'ordinary_summary'|'special_civil'.
 * Ambiguous branches return null rather than silently choosing a legal rule.
 */
const CAPTariffCorrections = (() => {
    const checkedAt = '2026-09-23';
    const sources = {
        VS: { url: 'https://lex.vs.ch/app/de/texts_of_law/173.8', title: 'GTar / LTar 173.8', version: '01.01.2025' },
        BE: { url: 'https://www.belex.sites.be.ch/app/de/texts_of_law/168.811', title: 'PKV / ORD 168.811', version: '01.01.2012' },
        TIcourt: { url: 'https://www3.ti.ch/CAN/RLeggi/public/index.php/raccolta-leggi/legge-piatta/num/137', title: 'LTG 178.200', version: 'Amtliche geltende Sammlung / raccolta vigente, 23.09.2026' },
        TIparty: { url: 'https://www3.ti.ch/CAN/RLeggi/public/index.php/raccolta-leggi/legge-piatta/num/141', title: 'RTar 178.310', version: 'Amtliche geltende Sammlung / raccolta vigente, 23.09.2026' }
    };
    // Upper bounds are inclusive. Printed adjacent whole-franc bands (e.g.
    // 2,000 / 2,001) are treated as continuous bands for cent-valued claims.
    const vsCourt = [
        [2000,180,1200],[8000,650,1800],[20000,900,3600],[50000,1800,6000],
        [100000,2700,9600],[200000,4500,18000],[500000,9000,42000],
        [1000000,18000,60000],[Infinity,27000,120000]
    ];
    const vsParty = [
        [2000,550,1400],[10000,1500,2500],[15000,2300,3300],[20000,2900,4000],
        [30000,3600,5400],[40000,4700,6800],[50000,5800,8200],[60000,6800,9200],
        [70000,7600,10200],[80000,8400,11300],[90000,9100,12300],[100000,9900,13300],
        [150000,11100,15400],[200000,12800,17600],[250000,14400,19700],
        [300000,16100,21900],[350000,17700,24000],[400000,19400,26200],
        [450000,21000,28300],[500000,22700,30500],[600000,24500,30800],
        [700000,26700,33400],[800000,28900,36100],[900000,31100,38500],
        [1000000,33100,41200]
    ];
    const beParty = [
        [20000,1500,7900],[50000,3200,15700],[100000,3900,23700],
        [300000,7900,35400],[600000,11800,49200],[1000000,19700,59000],
        [2000000,38500,78700]
    ];
    const tiCourt = [
        [30000,500,4000],[50000,2500,5000],[100000,3000,8000],[200000,5000,12000],
        [500000,8000,20000],[1000000,15000,40000],[2000000,25000,60000],
        [5000000,35000,80000],[10000000,55000,100000]
    ];
    const tiParty = [
        [20000,.15,.25],[50000,.10,.20],[100000,.08,.15],[500000,.06,.09],
        [1000000,.04,.06],[2000000,.03,.05],[5000000,.02,.04],[Infinity,.02,.02]
    ];
    function band(rows, claim) {
        const row = rows.find(row => claim <= row[0]);
        return row ? { min: row[1], max: row[2] } : null;
    }
    function frame(range, source, provisions, ruleId, extra = {}) {
        if (!range || !Number.isFinite(range.min) || !Number.isFinite(range.max)) return null;
        return { ...range, source: { ...source, provisions, checkedAt }, ruleId,
            scope: {
                de: 'Grundrahmen für vermögensrechtliche Zivilsachen ohne Sonderregeln oder ausserordentliche Zu-/Abschläge. Die Wahl innerhalb der Spanne ist eine Modellannahme; Auslagen und MWST sind nur soweit ausdrücklich angegeben enthalten.',
                fr: 'Cadre de base des affaires civiles patrimoniales, sans règles spéciales ni majorations/réductions extraordinaires. Le choix dans la fourchette est une hypothèse du modèle; débours et TVA inclus uniquement si indiqué expressément.',
                it: 'Fascia di base per cause civili patrimoniali, senza norme speciali né aumenti/riduzioni straordinari. La scelta nella fascia è un’ipotesi del modello; spese e IVA incluse solo se espressamente indicato.'
            }, ...extra };
    }
    function quote(input = {}) {
        const { canton, kind, claim, procedure, instance } = input;
        if (!Number.isFinite(claim) || claim <= 0 || !['court','party'].includes(kind) ||
            !['ordentlich','vereinfacht','summarisch'].includes(procedure) || ![1,2].includes(instance) ||
            input.nonpecuniary === true || input.specialRulesExcluded === false) return null;

        if (canton === 'VS') {
            // SchKG and non-final summary matters have other frames (Arts.18,33).
            if (procedure === 'summarisch' && input.summaryDecision !== 'final_pecuniary') return null;
            if (kind === 'court') {
                // Art.19 permits a judicial reduction; no automatic appeal multiplier.
                if (instance !== 1) return null;
                return frame(band(vsCourt, claim), sources.VS, 'Art.16 Abs.1–3', 'VS-court-16');
            }
            let range = claim > 1000000 ? { min: Math.min(claim * .033,140000), max: Math.min(claim * .033,140000) } : band(vsParty, claim);
            if (instance === 2) {
                if (input.appeal !== 'berufung') return null;
                // Reduction BY 60%, i.e. 40% remains. Confirmed in BGer
                // 4A_281/2021, E.3.1.4; do not use the old CAP multiplier .6.
                range = { min: range.min * .4, max: range.max * .4 };
            }
            return frame(range, sources.VS, instance === 2 ? 'Art.27 Abs.5, Art.32, Art.35 Abs.1' : 'Art.27 Abs.5, Art.32',
                instance === 2 ? 'VS-party-35-appeal' : 'VS-party-32', { ancillaryTreatment: 'not_validated' });
        }
        if (canton === 'BE' && kind === 'party') {
            // Above 2m the law supplies only a maximum. An artificial zero minimum
            // would imply an unsupported exhaustive range. Art.7 also needs more
            // information (same counsel, type and workload of remedy).
            if (instance !== 1 || claim > 2000000) return null;
            let range = claim < 8000 ? { min:100, max:3000 } : band(beParty, claim);
            if (procedure === 'summarisch') range = { min: range.min * .3, max: range.max * .6 };
            return frame(range, sources.BE, procedure === 'summarisch' ? 'Art.5 Abs.1 und 3' : 'Art.5 Abs.1',
                procedure === 'summarisch' ? 'BE-party-5-summary' : 'BE-party-5', { expensesIncluded: false });
        }
        if (canton === 'TI') {
            if (kind === 'party') {
                const percentages = band(tiParty,claim);
                let range = { min: claim * percentages.min, max: claim * percentages.max };
                let provisions = 'Art.10–11 Abs.1, Art.14';
                let ruleId = 'TI-party-11';
                if (instance === 2) {
                    range = { min: range.min * .3, max: range.max * .6 };
                    provisions = 'Art.11 Abs.2 lett.a, Art.14'; ruleId += '-remedy';
                } else if (procedure === 'summarisch') {
                    if (input.summaryDecision !== 'special_civil') return null;
                    range = { min: range.min * .2, max: range.max * .7 };
                    provisions = 'Art.11 Abs.2 lett.b, Art.14'; ruleId += '-special';
                }
                return frame(range, sources.TIparty, provisions, ruleId, { ancillaryTreatment: 'not_validated' });
            }
            // Pretore schedule only. No inference of competent court from a
            // numeric claim; special jurisdiction may override default rules.
            if (input.court !== 'pretore') return null;
            if (instance === 2 && input.appeal !== 'berufung') return null;
            let range = claim > 10000000 ? { min:75000, max:claim * .01 } : band(tiCourt,claim);
            let provisions = procedure === 'vereinfacht' ? 'Art.7–8' : 'Art.7';
            if (procedure === 'summarisch') {
                // Explicitly excludes clear cases, interim relief and tenancy:
                // their Art.9(2–3)/10 frames cannot be chosen from claim alone.
                if (input.summaryDecision !== 'ordinary_summary') return null;
                range = { min:range.min * .5, max:range.max * .5 }; provisions = 'Art.7, Art.9 Abs.1';
            }
            if (instance === 2) provisions += ', Art.13';
            return frame(range, sources.TIcourt, provisions, `TI-court-${procedure}-${instance}`);
        }
        // VD: the located TDC PDF has not yet had its current version chain
        // confirmed. No numeric correction may masquerade as verified current law.
        return null;
    }
    return Object.freeze({ quote, checkedAt });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CAPTariffCorrections;
