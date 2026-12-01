import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import flightHandler from '../api/flight-html.js';

const injectorSource = fs.readFileSync(new URL('../api/flight-html.js', import.meta.url), 'utf8');
assert.ok(injectorSource.includes("readFile(new URL('../app/safe-harbor/td613-flight.html', import.meta.url), 'utf8')"), 'injector must reference the HTML dependency by a literal module-relative URL');

const html = fs.readFileSync(new URL('../app/safe-harbor/td613-flight.html', import.meta.url), 'utf8');
const names = ["Àṣẹ","Máyẹhùn","Àfọ̀ṣẹ","Gbétùngbétùn","Olúgbohùn"];
const radios = [...html.matchAll(/<input id="([^"]+)" name="bodyAseInvocation" type="radio" value="([^"]+)"\/>/gu)].map((m) => ({ id: m[1], value: m[2], checked: false }));
assert.deepEqual(radios.map(r => r.value), names);
assert(!html.includes('Append “Àṣẹ'));
assert(!html.includes('id="bodyAseAmari"'));
assert.match(html, /id="bodyAseNameEnabled" type="checkbox"/u);
assert.match(html, /class="radio-row ase-invocation-row"[^>]*>[\s\S]*?value="Olúgbohùn"\/>Olúgbohùn<\/label>\s*<label class="ase-name-toggle">/u, 'name toggle must follow Olúgbohùn in the same layout row');
assert.match(html, /id="bodyAseName" type="text"[^>]+value="Amari"/u);
assert.match(html, /bodyAseName"\)\?\.addEventListener\("focus"/u);
assert.match(html, /migrateLegacyAseDraft\(parsed.controls\)/u);
assert.equal((html.match(/resetAseInvocation\(\);/gu) || []).length, 2);
assert.equal((html.match(/selectDefaultNamedAse\(\);/gu) || []).length, 3);
const nodes = Object.fromEntries(radios.map(r => [r.id, r]));
nodes.bodyAseNameEnabled = { checked: false };
nodes.bodyAseName = { value: 'Amari' };
const document = {
  querySelector: () => radios.find(r => r.checked),
  querySelectorAll: () => radios,
  getElementById: id => nodes[id]
};
const context = vm.createContext({ document });
vm.runInContext(html.slice(html.indexOf('function buildAseInvocation()'), html.indexOf('function buildSeal()')), context);
const { buildAseInvocation: build, resetAseInvocation: reset, migrateLegacyAseDraft: migrate } = context;
assert.equal(build(), '');
for (const r of radios) {
  reset();
  r.checked = true;
  assert.equal(build(), r.value);
  nodes.bodyAseNameEnabled.checked = true;
  assert.equal(build(), r.value + ', Amari!');
  nodes.bodyAseName.value = ' Ozy!! ';
  assert.equal(build(), r.value + ', Ozy!');
  nodes.bodyAseName.value = ' ';
  assert.equal(build(), r.value);
  nodes.bodyAseNameEnabled.checked = false;
  nodes.bodyAseName.value = 'Ozy';
  assert.equal(build(), r.value);
}
reset();
migrate({ 'id:bodyAseAmari': { checked: true } });
assert.equal(build(), 'Àṣẹ, Amari!');
reset();
nodes.bodyAseNameEnabled.checked = true;
assert.equal(build(), '', 'name alone must never create a closing invocation');

const originalCwd = process.cwd();
try {
  process.chdir(fs.realpathSync(new URL('../tests/', import.meta.url)));
for (const ua of ['Desktop', 'Android']) {
  const response = { headers: {}, setHeader(k,v) { this.headers[k] = v; }, status(code) { this.code = code; return this; }, send(body) { this.body = body; return this; } };
  await flightHandler({ headers: { 'user-agent': ua } }, response);
  assert.equal(response.code, 200, 'Flight injector must serve its source HTML');
  for (const n of names) assert(response.body.includes(n));
  assert.equal(response.headers['x-td613-flight-android-scroll-fix'], ua === 'Android' ? 'active' : 'inactive');
}
} finally {
  process.chdir(originalCwd);
}
console.log('td613-flight-ase.test.mjs passed');
