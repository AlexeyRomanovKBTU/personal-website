// Automated checks for the personal website.
// Usage: node tests/site.test.mjs [baseUrl]
// Default baseUrl serves the repo root with `python3 -m http.server 8080`.
// Needs: npm i playwright @axe-core/playwright
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const BASE = (process.argv[2] || 'http://localhost:8080/').replace(/\/?$/, '/');
const PAGES = ['index.html', 'education.html', 'projects.html', 'contact.html'];
const LANGS = { en: 'Alexey Romanov', ru: 'Алексей Романов', kk: 'Алексей Романов' };
const results = [];
const record = (id, name, ok, info = '') => {
  results.push({ id, name, ok, info });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}  ${name}${info ? '  — ' + info : ''}`);
};

// TC-01: dictionary parity (static check, no browser)
{
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8'), ctx);
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, p + k + '.') : [p + k]));
  const en = keys(ctx.window.I18N.en).sort().join();
  const ok = ['ru', 'kk'].every((l) => keys(ctx.window.I18N[l]).sort().join() === en);
  const empty = ['en', 'ru', 'kk'].flatMap((l) => keys(ctx.window.I18N[l]).filter((k) => !k.split('.').reduce((o, x) => o[x], ctx.window.I18N[l]).trim()));
  record('TC-01', 'EN/RU/KK dictionaries have identical, non-empty keys', ok && empty.length === 0, `${keys(ctx.window.I18N.en).length} keys`);
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const context = await browser.newContext();
const page = await context.newPage();
const consoleErrors = [];
page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
page.on('pageerror', (e) => consoleErrors.push(e.message));

// TC-02: every page loads with 200 and a title
{
  const bad = [];
  for (const p of PAGES) {
    const r = await page.goto(BASE + p);
    if (!r || r.status() !== 200 || !(await page.title())) bad.push(p);
  }
  record('TC-02', 'All four pages return 200 and have a <title>', bad.length === 0, bad.join(', '));
}

// TC-03: navigation links from every page reach the right page
{
  const bad = [];
  for (const p of PAGES) {
    await page.goto(BASE + p);
    const hrefs = await page.$$eval('.nav-links a', (as) => as.map((a) => a.getAttribute('href')));
    for (const h of hrefs) {
      const r = await page.request.get(new URL(h.split('#')[0], BASE + p).href);
      if (r.status() !== 200) bad.push(`${p} -> ${h}`);
    }
    const current = await page.$eval('[aria-current="page"]', (a) => a.dataset.nav).catch(() => null);
    if (!current) bad.push(`${p}: no aria-current`);
  }
  record('TC-03', 'Navigation works from every page and marks the current page', bad.length === 0, bad.join('; '));
}

// TC-04/05: language switch on every page sets text, lang, title; selector present everywhere
{
  const bad = [];
  for (const p of PAGES) {
    for (const [lang, name] of Object.entries(LANGS)) {
      await page.goto(BASE + p);
      await page.click(`[data-lang="${lang}"]`).catch(async () => {
        await page.click('#menu-toggle');
        await page.click(`[data-lang="${lang}"]`);
      });
      const htmlLang = await page.getAttribute('html', 'lang');
      const brand = await page.textContent('.brand [data-i18n="siteName"]');
      const pressed = await page.getAttribute(`[data-lang="${lang}"]`, 'aria-pressed');
      if (htmlLang !== lang || brand.trim() !== name || pressed !== 'true') bad.push(`${p}/${lang}`);
    }
  }
  record('TC-04', 'Language switch works on every page (text, <html lang>, aria-pressed)', bad.length === 0, bad.join(', '));
}
{
  await page.goto(BASE + 'index.html');
  await page.click('[data-lang="ru"]');
  const t1 = await page.title();
  const d1 = await page.getAttribute('meta[name="description"]', 'content');
  record('TC-05', 'Title and meta description are translated', /Главная/.test(t1) && /[А-я]/.test(d1), t1);
}

// TC-06: choice persists across pages and reloads; ?lang overrides
{
  await page.goto(BASE + 'index.html');
  await page.click('[data-lang="kk"]');
  await page.goto(BASE + 'contact.html');
  const persisted = (await page.getAttribute('html', 'lang')) === 'kk';
  await page.goto(BASE + 'education.html?lang=ru');
  const param = (await page.getAttribute('html', 'lang')) === 'ru';
  await page.goto(BASE + 'education.html?lang=xx');
  const fallback = ['en', 'ru', 'kk'].includes(await page.getAttribute('html', 'lang'));
  record('TC-06', 'Language persists (localStorage), ?lang=ru works, invalid ?lang ignored', persisted && param && fallback);
}

// TC-07: no untranslated English left visible in RU/KK
{
  const bad = [];
  for (const p of PAGES) {
    for (const lang of ['ru', 'kk']) {
      await page.goto(`${BASE}${p}?lang=${lang}`);
      const missing = await page.$$eval('[data-i18n]', (els) => els.filter((e) => e.textContent.trim() === '').length);
      if (missing) bad.push(`${p}/${lang}: ${missing} empty`);
    }
  }
  record('TC-07', 'Every data-i18n element has text in RU and KK', bad.length === 0, bad.join(', '));
}

// TC-08: responsive layout — no horizontal scroll at 320/360/768/1280
{
  const bad = [];
  for (const w of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width: w, height: 800 });
    for (const p of PAGES) {
      for (const lang of ['en', 'kk']) {
        await page.goto(`${BASE}${p}?lang=${lang}`);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (over > 0) bad.push(`${p}@${w}/${lang} +${over}px`);
      }
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  record('TC-08', 'No horizontal scroll at 320, 360, 768, 1280 px (EN and KK)', bad.length === 0, bad.join(', '));
}

// TC-09: mobile menu opens/closes with button and Escape
{
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(BASE + 'index.html?lang=en');
  const hiddenBefore = !(await page.isVisible('.nav-links a[data-nav="education"]'));
  await page.click('#menu-toggle');
  const visible = await page.isVisible('.nav-links a[data-nav="education"]');
  const expanded = await page.getAttribute('#menu-toggle', 'aria-expanded');
  await page.keyboard.press('Escape');
  const closed = (await page.getAttribute('#menu-toggle', 'aria-expanded')) === 'false';
  await page.setViewportSize({ width: 1280, height: 800 });
  record('TC-09', 'Mobile menu: hidden, opens with button (aria-expanded), closes with Escape', hiddenBefore && visible && expanded === 'true' && closed);
}

// TC-10: links — internal resources resolve, external links are safe
{
  const bad = [];
  for (const p of PAGES) {
    await page.goto(BASE + p);
    const refs = await page.$$eval('a[href], img[src], link[href], script[src]', (els) => els.map((e) => ({ url: e.href || e.src, ext: e.target === '_blank', rel: e.rel || '' })));
    for (const r of refs) {
      if (r.url.startsWith(BASE)) {
        const res = await page.request.get(r.url.split('#')[0]);
        if (res.status() !== 200) bad.push(`${p}: ${r.url} ${res.status()}`);
      } else if (r.url.startsWith('http')) {
        if (!(r.ext && /noopener/.test(r.rel) && /noreferrer/.test(r.rel))) bad.push(`${p}: unsafe ${r.url}`);
      }
    }
  }
  record('TC-10', 'Internal links/assets return 200; external links use target=_blank + noopener noreferrer', bad.length === 0, bad.slice(0, 5).join('; '));
}

// TC-11: accessibility — axe-core WCAG 2.1 AA, all pages, EN and KK
{
  const bad = [];
  for (const p of PAGES) {
    for (const lang of ['en', 'kk']) {
      await page.goto(`${BASE}${p}?lang=${lang}`);
      await page.waitForTimeout(800); // let reveal animations finish
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      r.violations.forEach((v) => bad.push(`${p}/${lang}: ${v.id} (${v.nodes.length})`));
    }
  }
  record('TC-11', 'axe-core: 0 WCAG 2.1 A/AA violations on all pages (EN, KK)', bad.length === 0, bad.join('; '));
}

// TC-12: keyboard — first Tab focuses the skip link; all images have alt
{
  await page.goto(BASE + 'index.html');
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => document.activeElement.className);
  const noAlt = [];
  for (const p of PAGES) {
    await page.goto(BASE + p);
    noAlt.push(...(await page.$$eval('img', (is) => is.filter((i) => !i.alt.trim()).map((i) => i.src))));
  }
  record('TC-12', 'First Tab = skip link; every <img> has non-empty alt', first.includes('skip-link') && noAlt.length === 0, first);
}

// TC-16: forms — the site deliberately has no forms or input fields; contact works through links only
{
  const found = [];
  for (const p of PAGES.concat(['404.html'])) {
    await page.goto(BASE + p);
    const n = await page.$$eval('form, input, textarea, select', (els) => els.length);
    if (n) found.push(`${p}: ${n}`);
  }
  await page.goto(BASE + 'contact.html');
  const contactLinks = await page.$$eval('.contact-link', (as) => as.map((a) => a.hostname));
  const ok = found.length === 0 && contactLinks.includes('www.linkedin.com') && contactLinks.includes('crimusdev.itch.io');
  record('TC-16', 'No forms/inputs on any page (nothing to validate); contact via LinkedIn and itch.io links', ok, found.join(', '));
}

// TC-15: no JavaScript console errors on any page
record('TC-15', 'No console errors on any page', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));

// TC-13: error handling — unknown URL gives the custom 404 page
{
  const r = await page.goto(BASE + 'no-such-page.html');
  const body = await page.textContent('body');
  const custom = /404/.test(body) && (await page.$('a[href="index.html"], a[href="/"], a[href="/index.html"]')) !== null;
  record('TC-13', 'Unknown URL returns 404 with a link home', r.status() === 404 && custom, `status ${r.status()}`);
}

// TC-14: privacy — no cookies, no third-party requests, no grades/ID in HTML
{
  const thirdParty = [];
  page.on('request', (req) => { if (!req.url().startsWith(BASE) && !req.url().startsWith('data:')) thirdParty.push(req.url()); });
  for (const p of PAGES) await page.goto(BASE + p);
  const cookies = (await context.cookies()).filter((c) => c.name !== '__test'); // host's anti-bot cookie, disclosed in the privacy statement
  const html = PAGES.map((p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')).join('');
  const leaks = /24B030265|GPA|\bgrade\b|@gmail|\+7\s?\d/i.test(html);
  record('TC-14', 'No site cookies (only host __test), no third-party requests, no ID/GPA/email/phone in pages', cookies.length === 0 && thirdParty.length === 0 && !leaks, thirdParty.slice(0, 3).join(', '));
}


await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
