// Walks every path in a real browser. Run: BASE=http://localhost:8123 node tests/walkthrough.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const load = createRequire(import.meta.url);
let pw; try { pw = load('playwright'); } catch { pw = load(execSync('npm root -g').toString().trim() + '/playwright'); }
const BASE = process.env.BASE || 'http://localhost:8123', SHOTS = process.env.SHOTS;
const browser = await pw.chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
const outside = []; page.on('request', r => r.url().startsWith(BASE) || r.url().startsWith('data:') || outside.push(r.url()));
let n = 0;
const tap = name => page.getByRole('button', { name }).first().click();
const at = async h => {
  assert.match(await page.locator('#app h1').innerText(), h);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `sideways scroll on ${h}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${String(++n).padStart(2, '0')}.png`, fullPage: true });
};
const start = async () => { await page.goto(BASE + '/prototype/'); await tap('Start over'); await at(/too cold/); await tap('Start a report'); await at(/What is the heat doing/); };

// 1. No heat, landlord told yesterday, City misses its deadline, repair does not work, then it does.
await start(); await tap(/No heat at all/); await at(/Who pays/); await tap(/My landlord/); await at(/told your landlord/);
await tap(/more than 24 hours/); await at(/How cold/);
await tap('Add reading'); assert.match(await page.locator('#temp-err').innerText(), /Enter a temperature/);
await page.fill('#temp', '16,5'); await tap('Add reading'); await at(/How cold/);
await page.reload(); assert.equal(await page.locator('.readings li').count(), 1);
await tap('Continue'); await at(/reach you/); await tap('Text me'); await at(/Check your report/);
assert.match(await page.locator('dl').innerText(), /16\.5°C, bedroom/);
await tap('Send report'); await at(/Report sent/); await tap(/nobody contacts you/); await at(/City is late/);
await tap(/supervisor to step in/); await at(/supervisor has your report/); await tap(/officer contacts you/); await at(/officer is coming/);
await tap(/after the visit/); await at(/ordered to fix/); await tap(/landlord says/); await at(/says it is fixed/);
await tap(/still cold/); await at(/supervisor has your report/); assert.match(await page.locator('.ref').innerText(), /reopened/);
await tap(/officer contacts you/); await tap(/after the visit/); await tap(/landlord says/); await tap(/Yes, it is warm/); await at(/Report closed/);

// 2. Low heat, landlord not told yet.
await start(); await tap(/still cold/); await tap(/not sure/); await tap(/Not yet/); await at(/Send this to your landlord/);
assert.match(await page.locator('#msg').inputValue(), /at least 21°C/);
await tap('Copy the message'); await tap('I have sent it'); await at(/You can report this from/); await tap(/Skip to when/); await at(/How cold/);
await tap(/without a reading/); await tap('Email me'); await tap('Send report'); await at(/Report sent/);
assert.match(await page.locator('#app').innerText(), /does not publish a visit time/);

// 3. Tenant pays for heat, then corrects the answer. Back works.
await start(); await tap(/No heat at all/); await tap(/^I do/); await at(/may not cover you/); await tap('Change my answer'); await at(/Who pays/); await tap('Back'); await at(/may not cover you/);

assert.deepEqual(errors, []); assert.deepEqual(outside, []);
await browser.close(); console.log('3 walkthroughs passed, no errors, nothing requested from another site');
