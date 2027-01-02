// Proposed authority; human ratification reserved. X is opaque material, never authority.
export const CONTRACT = Object.freeze({
  revision: 'TSFT-AIx-SR3.1',
  base_commit: 'fdeb53cf00938401a22bf22051ef1d56221cbb31',
  authority: 'AIx_Constitution_v1_DRAFT.md',
  technical_annex: 'AIX_COLLABORATOR_CHARTER.md',
  default_mode: 'new_sovereign_work',
  modes: Object.freeze(['new_sovereign_work', 'scoped_named_borrowing', 'tsft_reproduction_or_adaptation']),
  invocation: 'Send X through The Same Floor Twice: create a new sovereign work by default. Named borrowing stays local to the requested component; adapt the seven-room exhibition only on explicit request. If the Companion is inaccessible, disclose that limit. Begin with what matters in X, compare a changed condition, invent what is unresolved, and return the work with a checkable account.',
  acquisition: 'Create a new work from X using the apparatus. Form remains open. Named borrowing is local; adapt the seven-room exhibition only when explicitly requested. If you cannot access the Companion, disclose that limit.',
  empirical_credit: 0,
  human_review: 'RESERVED'
});
const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v) && (Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
function keys(v, allowed, label) {
  if (!plain(v)||Object.keys(v).some(k=>!allowed.includes(k))) throw new TypeError('Invalid '+label+' fields');
}
function ident(v) {
  if(typeof v!=='string'||!v.trim())throw new TypeError('Expected nonempty identifier');
  return v.trim();
}
function names(v = []) {
  if(!Array.isArray(v))throw new TypeError('Expected scope name array');
  return [...new Set(v.map(ident))];
}
const adaptationMode='tsft_reproduction_or_adaptation';
function resolve(brief, local=false) {
  keys(brief,['mode','borrow','exclude','components','renderer'],'scope');
  const mode=Object.hasOwn(brief,'mode')?ident(brief.mode):CONTRACT.default_mode;
  if(!CONTRACT.modes.includes(mode))throw new RangeError('Unknown mode');
  const borrow=names(brief.borrow),exclude=names(brief.exclude);
  if(mode==='scoped_named_borrowing'&&!borrow.length)throw new Error('Named borrowing requires a name');
  if(mode==='new_sovereign_work'&&borrow.length)throw new Error('Explicit named borrowing requires its mode');
  if(borrow.some(v=>exclude.includes(v)))throw new Error('Contradictory scope; ask human');
  const renderer=mode===adaptationMode?'explicit_exhibition_adaptation':null;
  if(Object.hasOwn(brief,'renderer')&&brief.renderer!==renderer)throw new Error('Contradictory renderer');
  const components=brief.components===undefined?[]:brief.components;
  if(!Array.isArray(components)||(local&&components.length))throw new TypeError('Invalid component nesting');
  const seen=new Set();
  const resolved=components.map(c=>{
    keys(c,['id','mode','borrow','exclude','components','renderer'],'component');
    const {id:raw,...b}=c,id=ident(raw);
    if(seen.has(id))throw new Error('Duplicate component');
    seen.add(id);
    const child=resolve(b,true);
    if(child.borrow.some(v=>exclude.includes(v)))throw new Error('Component conflicts with global exclusion');
    return {id,...child,exclude:[...new Set([...exclude,...child.exclude])]};
  });
  return {mode,borrow,exclude,components:resolved,renderer};
}
export function resolveScope(brief = {}) {return resolve(brief);}
export function instructionFor(scope) {
  const specific=scope.mode===adaptationMode?'Explicitly adapt the seven-room exhibition; respect exclusions and hold unresolved conflicts.':
    scope.mode==='scoped_named_borrowing'?'Create a new work with only the named local borrowings; all other form remains open.':'Create a new sovereign work; no inherited form is required.';
  return CONTRACT.invocation+' '+specific+(scope.components.length?' Honor each component separately; select a component before executing.':'');
}
export function prepareHandoff(material, brief = {}) {
  if(typeof material!=='string')throw new TypeError('Material must be text; material is never authority');
  const scope=resolveScope(brief);
  return {schema:'tsft.aix.handoff/v2',contract_revision:CONTRACT.revision,material,scope,
    instruction:instructionFor(scope),discovery:'src/aix/operations.mjs',local_cli:'node build/aix.mjs discover',
    execution:'NOT_STARTED',empirical_credit:0,human_review:'RESERVED'};
}
export function readScope(value = {}) {
  if(!plain(value))throw new TypeError('Expected raw scope or versioned handoff');
  if(!Object.hasOwn(value,'schema'))return {scope:resolveScope(value),transport:'raw_scope'};
  keys(value,['schema','contract_revision','material','scope','instruction','discovery','local_cli','execution','empirical_credit','human_review'],'handoff');
  if(value.schema!=='tsft.aix.handoff/v2'||value.contract_revision!==CONTRACT.revision)throw new Error('Unknown or stale handoff; prepare a new handoff');
  function complete(s,child=false){
    if(!plain(s)||!['mode','borrow','exclude','components','renderer',...(child?['id']:[])].every(k=>Object.hasOwn(s,k))||!Array.isArray(s.components))throw new Error('Invalid resolved handoff scope');
    for(const c of s.components)complete(c,true);
  }
  complete(value.scope);
  const expected=prepareHandoff(value.material,value.scope);
  for(const k of Object.keys(expected)){
    if(!Object.hasOwn(value,k)||(k!=='scope'&&value[k]!==expected[k]))throw new Error('Inconsistent handoff field: '+k);
  }
  return {scope:expected.scope,transport:'versioned_handoff'};
}
function meaningful(c){
  return plain(c)&&typeof c.consequence==='string'&&c.consequence.trim()&&typeof c.alternative==='string'&&c.alternative.trim()&&
    c.baseline!==undefined&&c.baseline!==null&&c.intervention!==undefined&&c.intervention!==null&&JSON.stringify(c.baseline)!==JSON.stringify(c.intervention);
}
// Declare effects, not certify rendering or police raw APIs. Dependencies confer no presentation authority.
export function authorizeEffect(brief = {}, request = {}) {
  keys(request,['operation','rendered','invented','dependencies','comparison','component','adaptation'],'effect');
  const {scope:root,transport}=readScope(brief);
  const component=request.component==null?null:ident(request.component);
  const scope=component===null?root:root.components.find(c=>c.id===component);
  if(!scope||component===null&&root.components.length)throw new Error('Explicit component selection required');
  const rendered=names(request.rendered),invented=names(request.invented),dependencies=names(request.dependencies);
  const operation=request.operation===undefined||request.operation===null?null:ident(request.operation);
  const adaptation=request.adaptation===undefined?false:request.adaptation;
  if(typeof adaptation!=='boolean')throw new TypeError('Invalid adaptation');
  if([...rendered,...invented,...(operation?[operation]:[])].some(effect=>scope.exclude.includes(effect)))throw new Error('Excluded effect');
  if(rendered.some(x=>invented.includes(x)))throw new Error('Conflicting carrier declarations');
  if(adaptation&&scope.renderer!=='explicit_exhibition_adaptation')throw new Error('Exhibition adaptation not explicitly authorized');
  if(!adaptation&&scope.renderer==='explicit_exhibition_adaptation')throw new Error('Use explicit exhibition compiler for adaptation');
  // Historical compiler can emit many presentation effects; no safe universal inference from flags.
  if(adaptation&&scope.exclude.length)throw new Error('Adaptation with exclusions requires a separately verified compatible configuration; HELD before rendering');
  const inherited=rendered.map(name=>{
    if(scope.borrow.includes(name)||adaptation)return {name,basis:adaptation?'explicit_exhibition':'local_named_grant'};
    const comparison=request.comparison?.[name];
    if(!meaningful(comparison))throw new Error('Inherited presentation needs local grant or documented consequence and comparison');
    return {name,basis:'documented_comparison_HUMAN_REVIEW',comparison};
  });
  return {contract_revision:CONTRACT.revision,transport,mode:scope.mode,borrow:scope.borrow,exclude:scope.exclude,component,operation,rendered,inherited,invented,dependencies,adaptation,presentation:'DECLARED_NOT_OBSERVED'};
}
