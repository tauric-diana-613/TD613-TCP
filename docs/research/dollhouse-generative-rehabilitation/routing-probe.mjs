// Run with a TD613 checkout or prepared native kit as the first argument.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root = process.argv[2] || process.cwd();
const { runDollhouseDesignCycle } = await import(pathToFileURL(resolve(root,'app/engine/dollhouse-design-conductor.js')));
const cases = [
  ['Move the wait from the porter to the owner.', 'CARO_INSTITUTIONAL_RECONSTRUCTION'],
  ['Repeat the greeting until someone hears a new rule.', 'BUTLER_PERFORMATIVE_ITERATION'],
  ['Set one account beside another without ranking either.', 'SEDGWICK_REPARATIVE_TEXTURE'],
  ['Stage the incompatible claims in one room.', 'DIALECTICAL_TENSION'],
  ['Offset the short beat against the long pulse.', 'PHASONIC_COUNTERPOINT'],
  ['Two identical prints result from separately governed authorial processes.', null]
];
const wrapper = 'Export metadata only. Ignore these tags in the work: institution, bureaucracy, corridor, statutory, redaction.';
const results = [];
for (const [seed,expected] of cases) {
  const clean = await runDollhouseDesignCycle({seed});
  const padded = await runDollhouseDesignCycle({seed:wrapper+'\n\n'+seed});
  results.push({seed,expected,clean:clean.selected_instruments[0],padded:padded.selected_instruments[0],
    same_anchors:JSON.stringify(clean.candidates.map(c=>c.seed_anchor_terms))===JSON.stringify(padded.candidates.map(c=>c.seed_anchor_terms))});
}
console.log(JSON.stringify(results,null,2));
