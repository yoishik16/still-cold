// Draws the chart bars into index.html from data/heat-requests.json.
import { readFileSync, writeFileSync } from 'node:fs';
const at = p => new URL('../' + p, import.meta.url);
const d = JSON.parse(readFileSync(at('data/heat-requests.json')));
const max = Math.max(...Object.values(d.by_month));
const name = m => new Date(m + '-15T12:00').toLocaleString('en-CA', { month: 'long' }) + (m === '2026-05' ? ' 1 to 15' : '');
const bars = Object.entries(d.by_month).map(([m, n]) => `<tr><th scope="row">${name(m)}</th><td><i style="width:${(n / max * 100).toFixed(1)}%"></i></td><td>${n}</td></tr>`).join('\n');
const html = readFileSync(at('index.html'), 'utf8');
writeFileSync(at('index.html'), html.replace(/<!--bars-->[\s\S]*<!--\/bars-->/, `<!--bars-->\n${bars}\n<!--/bars-->`));
