/** Share metadata is derived from the current published corpus, not private sessions. */
export function describeVixenShare(corpus){
 const works=corpus?.works, gates=corpus?.human_gates, instruments=corpus?.instruments;
 if(![works,gates,instruments].every(Array.isArray)||works.some(w=>!Array.isArray(w.linked_sources)))
  throw Error('VIXEN_SHARE_CENSUS_UNAVAILABLE');
 const counts={works:works.length,manifestations:works.reduce((n,w)=>n+w.linked_sources.length,0),
  identity_gates:gates.length,methodological_instruments:instruments.length};
 return Object.freeze({schema:'vixen.share-metadata/v1',counts:Object.freeze(counts),
  title:'Vixen Cybernetics · Dual-Estate Encyclopedia',
  description:'Vixen Cybernetics: '+counts.works+' Works and '+counts.manifestations+' documentary manifestations, the five-clock Observatory, Bias-Cut Synthesis Salon, '+(counts.identity_gates===8?'eight':counts.identity_gates)+' identity gates, and '+counts.methodological_instruments+' methodological instruments.',
  source:'PUBLISHED_VIXEN_CORPUS',publication_authority:false});
}
const escape=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export function refreshVixenShareHtml(html){
 const match=html.match(/<script[^>]*id="vixen-corpus-bundle"[^>]*>([\s\S]*?)<\/script>/);
 if(!match)throw Error('VIXEN_SHARE_CENSUS_UNAVAILABLE');
 const metadata=describeVixenShare(JSON.parse(match[1]));
 const head=html.match(/<head(?:\s[^>]*)?>[\s\S]*?<\/head>/i);
 if(!head)throw Error('VIXEN_SHARE_HEAD_UNAVAILABLE');
 let nextHead=head[0];
 for(const [attr,key,value] of [
  ['name','description',metadata.description],
  ['property','og:title',metadata.title],
  ['property','og:description',metadata.description],
  ['name','twitter:description',metadata.description]
 ]){
  const tag='<meta '+attr+'="'+key+'" content="'+escape(value)+'">';
  const re=new RegExp('<meta\\b[^>]*\\b'+attr+'=["\']'+key+'["\'][^>]*>','gi');
  const matches=nextHead.match(re)||[];
  if(matches.length>1)throw Error('VIXEN_SHARE_DUPLICATE_TAG:'+key);
  nextHead=matches.length?nextHead.replace(re,()=>tag):nextHead.replace(/<\/head>/i,()=>tag+'\n</head>');
 }
 const next=html.slice(0,head.index)+nextHead+html.slice(head.index+head[0].length);
 return {html:next,changed:next!==html,metadata};
}
