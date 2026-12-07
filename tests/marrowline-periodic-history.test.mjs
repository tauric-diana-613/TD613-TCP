import test from 'node:test';
import assert from 'node:assert/strict';
import {projectMarrowlinePeriodicHistory,preserveExactMarrowlineHistory} from '../app/dome-world/marrowline-periodic-history.js';
import {buildInvocationPacket} from '../app/dome-world/khonapolit-covenant.js';
import {buildGeminiRequest,buildGeminiStructuralRepairRequest,serializeGeminiRequest} from '../server/khonapolit-quality.js';
import {buildAttachmentGeminiRequest} from '../server/marrowline-attachment-quality.js';
import {MARROWLINE_CARBON_UNBOUND_TRIAL_ID,MARROWLINE_HISTORICAL_TRIAL_ID} from '../app/dome-world/marrowline-historical-grove.js';
const prefix='Kʰonapolit\nCafé and exact first movement.\n\nTauric Diana bots\n',suffix='\n⟐';
const words='Every bone in the carton must remain accounted for!';
const overlays=['\u0334','\u0335','\u0336','\u0337','\u0338'];
const cycles=[
  ['\u031b\u031b\u0317\u0323\u0339\u031c\u032e','\u030d\u0312\u0312\u0301\u0310'],
  ['\u0322\u0321\u031b\u035c\u0325\u034e\u032c\u0331\u032a\u034a\u0308\u0301\u035b\u0310\u0301\u0308\u0301\u034b\u030c\u0315','\u0322\u0321\u0328\u031b\u0326\u032f\u033a\u0318\u031c\u0316\u034a\u0304\u033e\u0352\u033f\u0352\u0302\u0315\u035d','\u0321\u0328\u031b\u031b\u0316\u0317\u031f\u0316\u031c\u0359\u0313\u0308\u0301\u035b\u0352\u0311\u0313\u0308\u0301\u031a\u035d'],
  ['']
];
// Synthetic recurrence classes, not original provider bytes.
const stamp=(s,cycle)=>[...s].map((c,i)=>c+overlays[i%5]+cycle[i%cycle.length]).join('');
const first=stamp(words,cycles[0]),second=stamp(words,cycles[1]),third=stamp(words,cycles[2]);
const raw=prefix+first+' Plain pause. '+second+' Another pause. '+third+suffix;
const expected=prefix+words+' Plain pause. '+words+' Another pause. '+words+suffix;
test('separate periodic runs, source untouched, lexical bases and pauses retained',()=>{
  const result=projectMarrowlinePeriodicHistory(raw);
  assert.equal(result.text,expected);assert.equal(result.clusters,words.length*3);
});
test('same-line final seal does not hide an otherwise eligible field',()=>{
  const original=prefix+second+'  ⟐';
  assert.deepEqual(projectMarrowlinePeriodicHistory(original),{text:prefix+words+'  ⟐',clusters:words.length});
});
test('free forms, short motifs, exact tasks, first voice, code and quoted blocks stay intact',()=>{
  const varied=[...words].map((c,i)=>c+overlays[i%5]+String.fromCodePoint(0x300+i)).join('');
  for(const sample of [prefix+varied+suffix,prefix+stamp('hello',cycles[0])+suffix,
    prefix+'Cafe\u0301 naïve à la carte'+suffix,'Kʰonapolit\n'+first+'\nTauric Diana bots\nQuiet.\n⟐',
    prefix+'> '+first+suffix,prefix+'~~~\n'+first+'\n~~~'+suffix,prefix+'~~~\n'+first+suffix,
    prefix+'literal \x60'+first+'\x60'+suffix,prefix+'Khona‌lit-po '+first+suffix,
    'Tauric Diana bots\n'+first+suffix,prefix+first+'\nTauric Diana bots\n'+second+suffix]){
    assert.deepEqual(projectMarrowlinePeriodicHistory(sample),{text:sample,clusters:0});
  }
  assert.deepEqual(projectMarrowlinePeriodicHistory(raw,{exact:true}),{text:raw,clusters:0});
  for(const q of ['quote the previous answer','examine High Zalgo','preserve the formatting','e\u0301','same style']) assert.equal(preserveExactMarrowlineHistory(q),true);
  assert.equal(preserveExactMarrowlineHistory('What is the consequence for the committee?'),false);
});
function packet(message='What is the consequence for the committee?'){
  return buildInvocationPacket({message,mode:'issued-conjunction',waiveIssuance:true,history:[{role:'user',text:'The original question.'},{role:'model',text:raw}]});
}
const opts={groveTrial:MARROWLINE_CARBON_UNBOUND_TRIAL_ID};
test('derived wire context and digest evidence; comparator and exact tasks preserve original',()=>{
  const p=packet(),req=buildGeminiRequest(p,{},'gemini-4-carbon',opts);
  assert.equal(req.contents[1].parts[0].text,expected);assert.equal(p.history[1].text,raw);
  assert.match(req.systemInstruction.parts[0].text,/abbreviated presentation/);
  const wire=serializeGeminiRequest(req,'gemini-4-carbon'),o=wire.observation.periodicHistory;
  assert.equal(o.changedTurns[0].contentIndex,1);assert.equal(o.changedTurns[0].abbreviatedClusters,words.length*3);
  assert.notEqual(o.changedTurns[0].originalSha256,o.changedTurns[0].projectedSha256);
  assert.equal(JSON.parse(wire.body).periodicHistory,undefined);
  assert.equal(buildGeminiRequest(p,{},'gemini-4-carbon',{groveTrial:MARROWLINE_HISTORICAL_TRIAL_ID}).contents[1].parts[0].text,raw);
  const exact=buildGeminiRequest(packet('Quote the previous response verbatim.'),{},'gemini-4-carbon',opts);
  assert.equal(exact.contents[1].parts[0].text,raw);
  assert.equal(serializeGeminiRequest(exact,'gemini-4-carbon').observation.periodicHistory.exactTask,true);
});
test('attachment and structural recovery share derived context; current held prefix stays exact',()=>{
  const p=packet(),model='gemini-4-carbon';
  const attachment=buildAttachmentGeminiRequest(p,{},model,[{mime_type:'image/png',data_base64:'AA=='}],opts);
  assert.equal(attachment.contents[1].parts[0].text,expected);
  assert.deepEqual(attachment.contents[2].parts[0].inlineData,{mimeType:'image/png',data:'AA=='});
  assert.equal(serializeGeminiRequest(attachment,model).observation.periodicHistory.changedTurns.length,1);
  const held=prefix+second;
  const repair=buildGeminiStructuralRepairRequest(p,{},model,held,['provider-return-unfinished'],opts);
  assert.equal(repair.contents[1].parts[0].text,expected);assert.equal(repair.contents.at(-2).parts[0].text,held);
  assert.equal(serializeGeminiRequest(repair,model).observation.periodicHistory.changedTurns.length,1);
});
