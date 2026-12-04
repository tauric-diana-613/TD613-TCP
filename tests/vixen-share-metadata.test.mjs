import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {refreshVixenShareHtml} from '../app/encyclopedia/vixen-estate/vixen-share-metadata.mjs';
import {createVixenAiSession} from '../app/encyclopedia/vixen-estate/vixen-ai-session.mjs';
const html=readFileSync(new URL('../app/encyclopedia/vix-cyb.html',import.meta.url),'utf8');
const pattern=/(<script[^>]*id="vixen-corpus-bundle"[^>]*>)([\s\S]*?)(<\/script>)/;
const corpus=JSON.parse(html.match(pattern)[2]);
test('static share metadata matches current public corpus, not a historical count',()=>{
 const out=refreshVixenShareHtml(html);
 assert.equal(out.changed,false,'Regenerate share metadata from the public corpus');
 assert.equal(out.html,html);
});
test('a later corpus hydration refreshes all descriptions without touching source bytes',()=>{
 const m=html.match(pattern), updated=JSON.parse(m[2]);
 updated.works.push({...updated.works[0],work_id:'fixture-new-work'});
 const hydrated=html.replace(pattern,()=>m[1]+JSON.stringify(updated)+m[3]);
 const out=refreshVixenShareHtml(hydrated);
 assert.equal(out.changed,true);
 assert.equal(out.metadata.counts.works,updated.works.length);
 assert.equal(out.metadata.counts.manifestations,updated.works.reduce((n,w)=>n+w.linked_sources.length,0));
 assert.equal(out.html.match(pattern)[2],hydrated.match(pattern)[2]);
 assert.equal(out.html.match(/content="Vixen Cybernetics: [^"]+"/g).length,3);
 assert.equal(refreshVixenShareHtml(out.html).changed,false);
});
test('Composer finish returns public metadata only, Maestro finish does not request a refresh',async()=>{
 const s=createVixenAiSession({corpus});
 assert.equal((await s.start({role:'COMPOSER',goal:'private fixture goal'})).status,'SUPPORTED');
 const close=s.finish();
 assert.equal(close.status,'SUPPORTED');
 assert.equal(close.result.share_metadata.refresh_required,true);
 assert.equal(close.result.share_metadata.counts.works,corpus.works.length);
 assert.equal(close.result.share_metadata.publication_authority,false);
 assert(!JSON.stringify(close.result.share_metadata).includes('private fixture goal'));
 assert.equal((await s.start({role:'MAESTRO',goal:'comparison'})).status,'SUPPORTED');
 assert(!s.finish().result.share_metadata);
});
