import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const base='app/wild-field/';
const expected={
  "hem-v1.html": "46d5e291a31344e3e7956e00578be7fff08a8df81fde9f50567b961dbeb85f60",
  "milk-tooth-v1.html": "f36d6b318dc754bddc8b31f4b796b6d476ae345fdcb5e84e7b3d7b597f32cceb",
  "both-teeth-v1.html": "88b4fc45d4d99ebb932ea293110469e68b717590675aa7bedf968587d46b6a80",
  "borrowed-ear-v2.html": "61e2a9833b3196caec79949b6415d912ef3bbe923d2daff0029f99ca71df9925"
};
assert.deepEqual(fs.readdirSync(base).sort(),['editions','index.html','seam-allowance.html']);
assert.deepEqual(fs.readdirSync(base+'editions/').sort(),Object.keys(expected).sort());
for(const [name,digest] of Object.entries(expected))assert.equal(createHash('sha256').update(fs.readFileSync(base+'editions/'+name)).digest('hex'),digest,name);
const html=fs.readFileSync(base+'index.html','utf8');
assert.match(html,/href="\/wild-field\/borrowed-ear\/"/);
for(const name of Object.keys(expected).filter(x=>!x.startsWith('borrowed')))assert.ok(html.includes('/wild-field/editions/'+name));
const cfg=JSON.parse(fs.readFileSync('vercel.json','utf8'));
const catchall=cfg.rewrites.findIndex(x=>x.source==='/(.*)');
for(const [source,dest] of [["/wild-field","/app/wild-field/index.html"],["/wild-field/","/app/wild-field/index.html"],["/wild-field/borrowed-ear","/app/wild-field/editions/borrowed-ear-v2.html"],["/wild-field/borrowed-ear/","/app/wild-field/editions/borrowed-ear-v2.html"]]){const i=cfg.rewrites.findIndex(x=>x.source===source);assert.ok(i>=0&&i<catchall);assert.equal(cfg.rewrites[i].destination,dest);}
assert.equal(cfg.git.deploymentEnabled,false);
for(const source of ['/wild-field/borrowed-ear','/wild-field/borrowed-ear/','/wild-field/editions/borrowed-ear-v2.html','/app/wild-field/editions/borrowed-ear-v2.html'])assert.match(cfg.headers.find(x=>x.source===source).headers.find(x=>x.key==='Content-Security-Policy').value,/connect-src 'none'/);
assert.match(fs.readFileSync('app/index.html','utf8'),/href="\.\/wild-field\/"/);
console.log('Wild Field: exact edition bytes, public asset allowlist, direct study routes, network restriction and gateway link verified.');

assert.equal(createHash('sha256').update(fs.readFileSync(base+'seam-allowance.html')).digest('hex'),'a81fd8470322b67f7c660a66e12dcef8210cc8351422fa0e02b6cd38d7c92d21');
assert.ok(html.includes('href="/wild-field/seam-allowance.html"'));
assert.ok(!fs.readFileSync(base+'editions/borrowed-ear-v2.html','utf8').includes('seam-allowance'));
