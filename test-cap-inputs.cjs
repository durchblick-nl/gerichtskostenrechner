/** Browser regressions for stateful CAP form flows. Start a static server at
 * CAP_TEST_BASE_URL (default http://127.0.0.1:8766), then run with Playwright
 * installed or CAP_PLAYWRIGHT_MODULE pointing to its installed package. */
const assert = require('node:assert/strict');
const { chromium } = require(process.env.CAP_PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.CAP_TEST_BASE_URL || 'http://127.0.0.1:8766';
const toggle = (page, id) => page.locator('label.toggle-switch').filter({ has: page.locator('#' + id) }).click();
(async () => {
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    try {
        for (const lang of ['de', 'fr', 'it']) {
            const context = await browser.newContext({ timezoneId: 'Europe/Zurich' });
            const page = await context.newPage();
            const errors = [];
            page.on('pageerror', e => errors.push(e.message));
            await page.goto(`${base}/${lang}/cap-tool.html`);
            await page.waitForFunction(() => document.querySelector('#r-gesamt').textContent !== 'CHF 0.00');
            await toggle(page, 'aussergerichtlich-aktiv');
            await page.reload();
            assert(await page.locator('#result-aussergerichtlich').evaluate(e => e.classList.contains('hidden')));
            for (const section of ['aussergerichtlich', 'instanz2', 'instanz3']) {
                assert(await page.locator('#' + section + '-content').evaluate(e => e.classList.contains('collapsed')), `${lang}: inactive ${section} collapsed after reload`);
            }
            // Invalid hidden phase data must not block a valid active phase.
            await page.evaluate(() => { document.getElementById('expertisen').value = '-500'; berechneUndZeige(); });
            assert(!(await page.locator('#calculation-error').isVisible()));
            await page.locator('[onclick="resetForm()"]').click();
            assert(await page.locator('#result-aussergerichtlich').isVisible(), `${lang}: reset restores result card`);
            await page.fill('#streitwert1', '');
            assert(await page.locator('#calculation-error').isVisible());
            await page.reload();
            assert.equal(await page.inputValue('#streitwert1'), '', `${lang}: invalid pending input survives reload`);
            assert(await page.locator('#calculation-error').isVisible());
            assert(await page.locator('[onclick="exportPDF()"]').isDisabled());
            const fieldLabel = await page.locator('label[for="streitwert1"]').innerText();
            assert((await page.locator('#calculation-error').innerText()).includes(fieldLabel.trim()), `${lang}: readable error label`);
            await page.locator('#calculation-error button').click();
            await page.fill('#expertisen', '1234'); await page.fill('#betreibung', '567');
            await toggle(page, 'instanz2-aktiv'); await toggle(page, 'instanz3-aktiv');
            {
                assert.equal(await page.locator('#r-i2-pke').count(), 1, 'appeal cost breakdown is present');
                assert.equal(await page.locator('#r-ag-expertisen').innerText(), "CHF 1'234.00");
                assert.equal(await page.locator('#r-ag-betreibung').innerText(), 'CHF 567.00');
                const totals = await page.evaluate(() => {
                    const r = getPDFCalculation().result;
                    const parse = id => Number(document.getElementById(id).textContent.replace(/[^0-9.-]/g, ''));
                    return { bars: ['gericht', 'anwalt', 'pke', 'weitere'].reduce((s, key) => s + parse('bar-' + key + '-val'), 0), total: r.gesamtTotal,
                        pke2: parse('r-i2-pke'), expected2: r.instanz2.pke, pke3: parse('r-i3-pke'), expected3: r.instanz3.pke };
                });
                assert(Math.abs(totals.bars - totals.total) < 0.02, `${lang}: complete cost decomposition`);
                assert(Math.abs(totals.pke2 - totals.expected2) < 0.0051);
                assert(Math.abs(totals.pke3 - totals.expected3) < 0.0051);
            }
            {
                assert.equal(await page.locator('#honorar-eigen-1').count(), 1, 'own-fee override is present');
                const initialPke = await page.evaluate(() => getPDFCalculation().result.instanz1.pke);
                await page.fill('#honorar-vereinbarung', '400');
                await page.fill('#honorar-eigen-1', '0');
                assert(await page.locator('#honorar-vereinbarung').isDisabled());
                assert.equal(await page.locator('#r-i1-honorar').innerText(), 'CHF 0.00');
                assert.equal(await page.evaluate(() => getPDFCalculation().result.instanz1.pke), initialPke);
                await page.reload();
                assert.equal(await page.inputValue('#honorar-eigen-1'), '0');
                assert.equal(await page.evaluate(() => readParams().honorarVereinbarung), 0);
                await page.fill('#honorar-eigen-1', '');
                assert(!(await page.locator('#honorar-vereinbarung').isDisabled()));
                assert.equal(await page.inputValue('#honorar-vereinbarung'), '400');
                await page.locator('[onclick="resetForm()"]').click();
                assert.equal(await page.inputValue('#honorar-eigen-1'), '');
                await page.locator('#mwst-anwenden').uncheck();
                assert.equal(await page.locator('#r-ag-mwst').innerText(), 'CHF 0.00');
                await page.reload();
                assert.equal(await page.locator('#mwst-anwenden').isChecked(), false);
                await page.locator('[onclick="resetForm()"]').click();
                assert.equal(await page.locator('#mwst-anwenden').isChecked(), true);
            }
            assert.deepEqual(errors, []);
            console.log(`PASS ${lang}: reload, inactive inputs, reset, invalid state, breakdown and own-fee flow`);
            await context.close();
        }
        const context = await browser.newContext({ timezoneId: 'Europe/Zurich' });
        const page = await context.newPage();
        await page.clock.install({ time: new Date('2026-09-23T22:30:00Z') });
        await page.goto(`${base}/de/cap-tool.html`);
        assert.equal(await page.inputValue('#datum'), '2026-09-24', 'date uses local calendar near midnight');
        await page.evaluate(() => localStorage.setItem('cap_tool_data', JSON.stringify({ savedAt: 'bad-date', fallnummer: 'MUST-NOT-RESTORE' })));
        await page.reload();
        assert.equal(await page.inputValue('#fallnummer'), '', 'undated storage must not bypass seven-day expiry');
        await context.close();
        console.log('PASS local date and storage expiry');
        const restricted = await browser.newContext({ colorScheme: 'dark' });
        const restrictedPage = await restricted.newPage();
        const restrictedErrors = [];
        restrictedPage.on('pageerror', error => restrictedErrors.push(error.message));
        await restrictedPage.addInitScript(() => Object.defineProperty(window, 'localStorage', {
            get() { throw new DOMException('Storage blocked', 'SecurityError'); }
        }));
        await restrictedPage.goto(`${base}/de/cap-tool.html`);
        assert.equal(await restrictedPage.locator('html').getAttribute('data-theme'), 'dark', 'blocked storage follows system theme');
        assert(!(await restrictedPage.locator('#calculation-error').isVisible()));
        await restrictedPage.emulateMedia({ colorScheme: 'light' });
        await restrictedPage.waitForFunction(() => !document.documentElement.hasAttribute('data-theme'));
        await restrictedPage.locator('.dark-mode-toggle').click();
        assert.equal(await restrictedPage.locator('html').getAttribute('data-theme'), 'dark');
        await restrictedPage.emulateMedia({ colorScheme: 'dark' });
        await restrictedPage.emulateMedia({ colorScheme: 'light' });
        assert.equal(await restrictedPage.locator('html').getAttribute('data-theme'), 'dark', 'explicit page preference survives system changes');
        await restrictedPage.locator('.dark-mode-toggle').click();
        assert.equal(await restrictedPage.locator('html').getAttribute('data-theme'), null);
        assert.deepEqual(restrictedErrors, []);
        await restricted.close();
        console.log('PASS restricted storage, system theme and manual theme changes');
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
