import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const chrome = [process.env.CHROME_BIN, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p));
assert(chrome, 'Chromium required for Flight geometry witness');
// Use complete production HTML and CSS. Only suppress script execution, remote
// font requests and the auth overlay for this offline geometry-specific test.
const source = readFileSync(new URL('../app/safe-harbor/td613-flight.html', import.meta.url), 'utf8')
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/@import\s+url\([^;]*?\);/gi, '')
  .replace('class="flight-locked"', 'class=""');
const cases = [{ viewport: 1440, width: 760 }, { viewport: 1440 }, { viewport: 390 }, { viewport: 320 }];
const dir = mkdtempSync(join(tmpdir(), 'flight-ase-layout-'));
try {
  const src = JSON.stringify(source).replace(/</g, '\\u003c');
  const program = '<!doctype html><meta charset="utf-8"><pre id="result">PENDING</pre><script>' +
    'const source=' + src + ';const cases=' + JSON.stringify(cases) + ';' +
    '(' + (async function () {
      const results = [];
      for (const config of cases) {
        const frame = document.createElement('iframe');
        frame.style.cssText = 'width:' + config.viewport + 'px;height:900px;border:0;display:block';
        const loaded = new Promise(resolve => frame.onload = resolve);
        frame.srcdoc = source;
        document.body.append(frame);
        await loaded;
        const d = frame.contentDocument;
        const row = d.querySelector('#bodyAseControls');
        const tail = row.querySelector('.ase-tail');
        const name = row.querySelector('#bodyAseName');
        const chip = row.querySelector('.ase-name-toggle');
        const last = row.querySelector('#bodyAseOlugbohun').parentElement;
        if (config.width) {
          row.style.setProperty('width', config.width + 'px', 'important');
          row.style.setProperty('max-width', 'none', 'important');
        }
        const rect = e => { const b=e.getBoundingClientRect(); return { x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom }; };
        const labels = [...row.querySelectorAll('label')].map(rect);
        const r = rect(row), n = rect(name), c = rect(chip), o = rect(last);
        const result = { ...config, row:r, name:n, chip:c, last:o, labels, tail:rect(tail), font:frame.contentWindow.getComputedStyle(name).fontSize };
        results.push(result);
        frame.remove();
      }
      document.querySelector('#result').textContent = JSON.stringify(results);
    }).toString() + ')().catch(e=>document.querySelector("#result").textContent="ERROR:"+e.stack);</script>';
  const file = join(dir, 'witness.html');
  writeFileSync(file, program);
  const run = spawnSync(chrome, ['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--virtual-time-budget=4000','--dump-dom','--window-size=1600,1000',pathToFileURL(file).href], { encoding:'utf8', timeout:60000, maxBuffer:8*1024*1024 });
  assert.ifError(run.error);
  assert.equal(run.status, 0, run.stderr);
  const match = run.stdout.match(/<pre id="result">([\s\S]*?)<\/pre>/);
  assert(match && match[1].startsWith('['), 'missing measured browser geometry: ' + (match?.[1] || run.stderr));
  const results = JSON.parse(match[1]);
  assert.equal(results.length, cases.length);
  for (const r of results) {
    console.log(JSON.stringify(r));
    assert(r.row.w > 0 && r.name.w > 0 && r.last.w > 0, 'visible dimensions required');
    assert(Math.abs(r.chip.y-r.last.y)<=1, 'name chip must share Olúgbohùn line');
    assert(r.chip.x>=r.last.right && r.chip.x-r.last.right<=6, 'name chip immediately follows Olúgbohùn');
    assert(r.chip.h<=r.last.h+1, 'name chip no taller than selector');
    assert(r.name.w<=parseFloat(r.font)*5, 'name field must remain short');
    assert(r.chip.right<=r.row.right+1, 'name chip must stay within row');
    if (r.width===760) assert(r.labels.every(l=>Math.abs(l.y-r.chip.y)<=1), 'all six controls fit in the screenshot-width row');
  }
  console.log('Flight Àṣẹ compact rendered geometry PASS');
} finally { rmSync(dir, {recursive:true,force:true}); }
