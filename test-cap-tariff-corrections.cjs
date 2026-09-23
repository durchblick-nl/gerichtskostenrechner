'use strict';
const assert = require('node:assert/strict');
const { quote } = require('./scripts/cap-tariff-corrections.js');
let checks = 0;
const q = (canton, kind, claim, extra={}) => quote({canton,kind,claim,procedure:'ordentlich',instance:1,...extra});
function eq(actual, expected, label) { checks++; assert.deepEqual(actual, expected, label); }
function range(actual) { return actual && [actual.min,actual.max].map(n=>Math.round(n*100)/100); }
// Independent legal reference fixtures, transcribed from the current official
// schedules, including every endpoint rather than old model implementation data.
const fixtures = [
    ['VS','court',{},[
        [2000,180,1200],[8000,650,1800],[20000,900,3600],[50000,1800,6000],
        [100000,2700,9600],[200000,4500,18000],[500000,9000,42000],[1000000,18000,60000]
    ],[27000,120000]],
    ['VS','party',{},[
        [2000,550,1400],[10000,1500,2500],[15000,2300,3300],[20000,2900,4000],
        [30000,3600,5400],[40000,4700,6800],[50000,5800,8200],[60000,6800,9200],
        [70000,7600,10200],[80000,8400,11300],[90000,9100,12300],[100000,9900,13300],
        [150000,11100,15400],[200000,12800,17600],[250000,14400,19700],[300000,16100,21900],
        [350000,17700,24000],[400000,19400,26200],[450000,21000,28300],[500000,22700,30500],
        [600000,24500,30800],[700000,26700,33400],[800000,28900,36100],[900000,31100,38500],
        [1000000,33100,41200]
    ],[33000,33000]],
    ['TI','court',{court:'pretore'},[
        [30000,500,4000],[50000,2500,5000],[100000,3000,8000],[200000,5000,12000],
        [500000,8000,20000],[1000000,15000,40000],[2000000,25000,60000],
        [5000000,35000,80000],[10000000,55000,100000]
    ],[75000,100000]],
    ['BE','party',{},[
        [20000,1500,7900],[50000,3200,15700],[100000,3900,23700],[300000,7900,35400],
        [600000,11800,49200],[1000000,19700,59000],[2000000,38500,78700]
    ],null]
];
for (const [canton,kind,extra,rows,tail] of fixtures) {
    rows.forEach(([limit,min,max],index) => {
        eq(range(q(canton,kind,limit-.01,extra)),[min,max],`${canton}/${kind} below ${limit}`);
        eq(range(q(canton,kind,limit,extra)),[min,max],`${canton}/${kind} at ${limit}`);
        eq(range(q(canton,kind,limit+.01,extra)), index+1<rows.length ? rows[index+1].slice(1) : tail,
            `${canton}/${kind} above ${limit}`);
    });
}
eq(range(q('BE','party',7999.99)),[100,3000],'BE below exclusive 8000');
eq(range(q('BE','party',8000)),[1500,7900],'BE 8000 lower bound is inclusive');
eq(range(q('BE','party',8000.01)),[1500,7900],'BE above 8000');
eq(range(q('BE','party',100000,{procedure:'summarisch'})),[1170,14220],'BE summary independently from full legal frame');
eq(q('BE','party',100000,{instance:2}),null,'BE appeal minimum cannot be invented');
const tiPercent = [[20000,.15,.25],[50000,.1,.2],[100000,.08,.15],[500000,.06,.09],
    [1000000,.04,.06],[2000000,.03,.05],[5000000,.02,.04]];
tiPercent.forEach(([limit,lo,hi],i) => {
    for (const delta of [-.01,0,.01]) {
        const claim=limit+delta, expected=delta>0 ? (tiPercent[i+1]||[Infinity,.02,.02]).slice(1) : [lo,hi];
        eq(range(q('TI','party',claim)),expected.map(n=>Math.round(n*claim*100)/100),`TI percentage boundary ${claim}`);
    }
});
eq(range(q('VS','party',100000,{instance:2,appeal:'berufung'})),[3960,5320],'VS reduction BY sixty percent');
eq(q('VS','party',100000,{instance:2}),null,'VS remedy not specified');
eq(q('VS','party',100000,{instance:2,appeal:'beschwerde'}),null,'VS complaint has different tariff');
eq(q('VS','court',100000,{instance:2,appeal:'berufung'}),null,'VS judicial appeal discount not guessed');
eq(q('VS','party',100000,{procedure:'summarisch'}),null,'VS final summary judgment not inferred');
eq(range(q('VS','party',100000,{procedure:'summarisch',summaryDecision:'final_pecuniary'})),[9900,13300],'VS final summary full schedule');
eq(range(q('VS','court',100000,{procedure:'summarisch',summaryDecision:'final_pecuniary'})),[2700,9600],'VS final summary court full schedule');
eq(range(q('VS','party',5000000)),[140000,140000],'VS statutory fee cap');
eq(range(q('VS','party',5000000,{instance:2,appeal:'berufung'})),[56000,56000],'VS cap before appeal reduction');
eq(q('TI','court',100000),null,'TI competent court not inferred');
eq(q('TI','court',100000,{court:'pretore',procedure:'summarisch'}),null,'TI special summary grounds needed');
eq(range(q('TI','court',100000,{court:'pretore',procedure:'summarisch',summaryDecision:'ordinary_summary'})),[1500,4000],'TI ordinary summary half');
eq(q('TI','court',100000,{court:'pretore',instance:2,appeal:'beschwerde'}),null,'TI complaint is distinct');
eq(range(q('TI','court',100000,{court:'pretore',instance:2,appeal:'berufung'})),[3000,8000],'TI appeal same original tariff');
eq(range(q('TI','party',100000,{instance:2})),[2400,9000],'TI remedy frame 30 to 60 percent');
eq(q('TI','party',100000,{procedure:'summarisch'}),null,'TI summary not automatically special civil');
eq(range(q('TI','party',100000,{procedure:'summarisch',summaryDecision:'special_civil'})),[1600,10500],'TI special civil frame 20 to 70 percent');
eq(q('VD','party',100000),null,'VD current version not confirmed');
eq(q('BE','court',100000),null,'Unsupported court schedule');
for (const value of [0,-1,NaN,Infinity,'100000',undefined]) eq(q('VS','party',value),null,'invalid claim');
eq(q('VS','party',100000,{instance:3}),null,'No BGer extrapolation');
eq(q('VS','party',100000,{nonpecuniary:true}),null,'Nonpecuniary case excluded');
eq(q('VS','party',100000,{specialRulesExcluded:false}),null,'Special rules not silently ignored');
for (const canton of ['VS','TI','BE']) {
    const result=q(canton,'party',100000);
    eq(Boolean(result.source.url && result.source.version && result.source.provisions),true,'source trace');
    eq(Object.keys(result.scope),['de','fr','it'],'three language scope');
    eq(result.vatIncluded,undefined,'Final global award wording alone does not classify base table as gross');
}
console.log(`${checks} tariff correction checks passed`);
