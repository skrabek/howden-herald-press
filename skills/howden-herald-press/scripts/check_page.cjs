// Browser check for a page that uses howden-herald-press.
//   node check_page.cjs path/to/page.html
// Needs Playwright with Chromium. Set HOWDEN_PLAYWRIGHT to the playwright package path if
// it is not resolvable from here.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.HOWDEN_PLAYWRIGHT || 'playwright');

async function fontsFor(session, selector) {
  const { root } = await session.send('DOM.getDocument', { depth: -1 });
  const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  assert.ok(nodeId, 'missing element ' + selector);
  return (await session.send('CSS.getPlatformFontsForNode', { nodeId })).fonts.map(f => f.postScriptName);
}

(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '../assets/template.html'));
  const browser = await chromium.launch();
  try {
    for (const [name, viewport, scale] of [['desktop', { width: 1180, height: 900 }, 1], ['mobile', { width: 390, height: 844 }, 2]]) {
      const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
      const errors = [], remote = [];
      page.on('pageerror', e => errors.push(String(e)));
      page.on('request', r => { if (/^https?:/.test(r.url())) remote.push(r.url()); });
      await page.goto(pathToFileURL(file).href);
      await page.evaluate(() => document.fonts.ready);
      const session = await page.context().newCDPSession(page);
      await session.send('DOM.enable'); await session.send('CSS.enable');
      assert.deepEqual(await fontsFor(session, '.hh-article > p'), ['HowdenHeraldSerif-Regular']);
      if (await page.locator('.hh-headline').count())
        assert.deepEqual(await fontsFor(session, '.hh-headline'), ['HowdenHeraldHeadline-Light']);
      const s = await page.locator('.hh-article > p').first().evaluate(p => {
        const c = getComputedStyle(p);
        return { lead: parseFloat(c.lineHeight) / parseFloat(c.fontSize), indent: parseFloat(c.textIndent) / parseFloat(c.fontSize), align: c.textAlign };
      });
      assert.ok(s.lead > 0.9 && s.lead < 1.0, 'leading ' + s.lead);
      assert.ok(s.indent > 0.8 && s.indent < 1.0, 'indent ' + s.indent);
      assert.equal(s.align, 'justify');
      const single = await page.locator('.hh-article').first().evaluate(a => a.matches('.hh-single,.hh-wide'));
      if (viewport.width >= 900 && !single) {
        const cols = await page.locator('.hh-article').first().evaluate(a => getComputedStyle(a).columnCount);
        assert.equal(cols, '3');
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow');
      for (const ink of ['clean', 'worn', 'press']) {
        if (!(await page.locator(`input[name="hh-ink"][value="${ink}"]`).count())) continue;
        await page.locator(`input[name="hh-ink"][value="${ink}"] + span`).click();
        for (const value of await page.locator('.hh-paper').evaluateAll(ps => ps.map(p => p.dataset.hhInk))) assert.equal(value, ink);
        const filter = await page.locator('.hh-article > p').first().evaluate(p => getComputedStyle(p).filter);
        assert.equal(filter === 'none', ink === 'clean', 'filter for ' + ink + ': ' + filter);
      }
      const marked = await page.locator('[data-hh-mark]').count();
      if (marked) {
        await page.waitForFunction(() => document.querySelectorAll('.hh-marks path').length > 0);
        const drawn = await page.locator('.hh-marks path').count();
        assert.ok(drawn >= marked, `only ${drawn} strokes for ${marked} marked spans`);
        // Strokes can exist and still not show, so look at the sheet with and without them.
        await page.waitForTimeout(1500);
        const sheet = page.locator('.hh-paper').filter({ has: page.locator('[data-hh-mark]') }).first();
        const withMarks = await sheet.screenshot();
        const hide = await page.addStyleTag({ content: '.hh-marks{visibility:hidden}' });
        const without = await sheet.screenshot();
        await hide.evaluate(e => e.remove());
        assert.ok(!withMarks.equals(without), 'the marks are drawn but cannot be seen');
        const inside = await page.evaluate(() => [...document.querySelectorAll('.hh-marks')].every(svg => {
          const box = svg.getBoundingClientRect(), paper = svg.parentElement.getBoundingClientRect();
          return Math.abs(box.width - paper.width) < 2 && Math.abs(box.height - paper.height) < 2;
        }));
        assert.ok(inside, 'mark layer does not match its sheet');
      }
      const notes = await page.locator('[data-hh-note]').count();
      if (notes) assert.equal(await page.locator('.hh-note').count(), notes);
      assert.deepEqual(errors, []); assert.deepEqual(remote, []);
      console.log(name + ': fonts, setting, columns, overflow, ink and marks passed (hyphenation: ' +
        await page.evaluate(() => document.documentElement.dataset.hhHyphenation) + ')');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
