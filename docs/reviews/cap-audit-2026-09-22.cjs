/** Read-only diagnostic, not a tariff approval. Run: node docs/reviews/cap-audit-2026-09-22.cjs */
global.CAP_DATA = require('../../scripts/cap-data.js');
const c = require('../../scripts/cap-calculator.js');
const params = {kanton:'ZH',streitwert1:20000,streitwert2:20000,streitwert3:20000,verfahrensart:'ordentlich',rechtsgebiet:'standard',schlichtungKostenfrei:false,zeitaufwand:4,bedeutung:4,schwierigkeit:4,erfolgsaussichten:'pessimistisch',aussergerichtlichAktiv:true,stundenAnwalt:0,stundenansatz:250,expertisen:0,schlichtung:true,betreibung:0,weitereKosten:0,instanz1Aktiv:true,instanz2Aktiv:false,instanz3Aktiv:false,honorarVereinbarung:0};
const matrices = Object.entries(CAP_DATA.kantone).sort(([a],[b])=>a.localeCompare(b)).map(([code,k])=>({
 canton:code,quality:k.datenqualitaet,factor:k.faktor||null,
 court100k:c.getGerichtskosten(100000,code,'ordentlich_1inst',50),
 attorney100k:c.getAnwaltshonorar(100000,code,'ordentlich_1inst',50),
 conciliation100k:c.getSchlichtungsgebuehr(100000,code),source:k.quelle
}));
const structural=[];let count=0;
const inspect=(name,table)=>{let prev=-Infinity;for(const row of table){count++;if(!Object.values(row).every(Number.isFinite)||row.streitwert<=prev||row.min>row.max||row.mittel<row.min-0.01||row.mittel>row.max+0.01)structural.push({name,row});prev=row.streitwert;}};
for(const [code,k] of Object.entries(CAP_DATA.kantone))for(const kind of ['gerichtskosten','anwaltshonorare'])for(const [key,table] of Object.entries(k[kind]))inspect(`${code}/${kind}/${key}`,table);
for(const kind of ['gerichtskosten','anwaltshonorare'])inspect('Bund/'+kind,CAP_DATA.bundesgericht[kind]);
const run=overrides=>c.berechneAlles({...params,...overrides});
const probes={
 employment20k:run({rechtsgebiet:'arbeitsrecht',schlichtungKostenfrei:true}).instanz1.gerichtskosten.berechnet,
 employment20kFederal:run({rechtsgebiet:'arbeitsrecht',instanz3Aktiv:true}).instanz3.gerichtskosten.berechnet,
 summaryConciliation:run({verfahrensart:'summarisch'}).aussergerichtlich.schlichtung,
 negativeExpenseTotal:run({instanz1Aktiv:false,schlichtung:false,expertisen:-1000}).gesamtTotal,
 activeZeroDisputeCourt:run({streitwert1:0}).instanz1.gerichtskosten.berechnet,
 neutralEqualsPessimistic:run({erfolgsaussichten:'neutral'}).gesamtTotal===run({erfolgsaussichten:'pessimistisch'}).gesamtTotal,
 zh13m:c.getGerichtskosten(13000000,'ZH','ordentlich_1inst',50).berechnet,
 zh20m:c.getGerichtskosten(20000000,'ZH','ordentlich_1inst',50).berechnet,
 federalLawyer20m:c.getAnwaltshonorar(20000000,'ZH','bundesgericht',50),
 federalCourt30k:c.getGerichtskosten(30000,'ZH','bundesgericht',50),
 federalLawyer100500:c.getAnwaltshonorar(100500,'ZH','bundesgericht',0)
};
// Ordinary base ranges only, excluding extraordinary surcharges and special courts.
// These examples diagnose model mismatches, not judicial discretion in a real case.
const comparisons=[
 ['GE',100000,2000,8000,'RTFMC art. 17'],
 ['BS',100000,3000,6000,'GGR § 5'],
 ['SG',30000,500,6000,'GKV art. 10, Kreisgericht Kollegialgericht'],
 ['TG',100000,1000,4000,'GebV § 11'],
 ['ZG',100000,4000,6000,'KoV OG § 11'],
 ['NW',100000,2500,6000,'PkoG art. 7'],
 ['OW',100000,2000,6000,'Gerichtsgebührenverordnung art. 12'],
 ['UR',100000,2000,12000,'Gerichtsgebührenverordnung art. 5'],
 ['BL',30000,500,3000,'GebT § 8'],
 ['NE',100000,6100,6100,'LTFrais art. 12: 4000 + 3% × 70000']
].map(([canton,disputeValue,min,max,law])=>{const actual=c.getGerichtskosten(disputeValue,canton,'ordentlich_1inst',50).berechnet;return {canton,disputeValue,law,ordinaryBaseMin:min,ordinaryBaseMax:max,actual,outsideBaseRange:actual<min||actual>max};});
console.log(JSON.stringify({reviewDate:'2026-09-22',scope:'CAP, not public calculator; legal fixtures require continued maintenance',rowsInspected:count,structural,probes,comparisons,matrices},null,2));
