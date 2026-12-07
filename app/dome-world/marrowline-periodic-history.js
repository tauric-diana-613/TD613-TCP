// Derived model-history conditioning only. Never edits source or new output.
const BOTS = /(?:^|\r?\n)[ \t]*(?:#{1,6}[ \t]*)?Tauric Diana bots[ \t]*:?[ \t]*(?:\r?\n|$)/gu;
const FIRST = /(?:^|\r?\n)[ \t]*(?:#{1,6}[ \t]*)?Kʰonapolit[ \t]*:?[ \t]*(?:\r?\n|$)/u;
const EXACT_TASK = /\p{M}|\b(?:verbatim|exact|quote|quotation|transcri(?:pt|be)|unicode|diacritics?|zalgo|calligraph\w*|typograph\w*|glyphs?|combining marks?|handwriting|orthograph\w*|code[- ]?points?|same (?:style|format|pattern)|preserv\w+ (?:the )?(?:marks?|format(?:ting)?|text)|repeat (?:the|your|that))\b/iu;
const OVERLAY = /^[\u0334-\u0338]/u;
const ASCII_BASE = /^[\x20-\x7E]$/u;
const LETTER = /^[A-Za-z]$/u;
export const MARROWLINE_HISTORY_PROJECTION = 'td613.marrowline.periodic-history-context/v1';
export const preserveExactMarrowlineHistory = (message = '') => EXACT_TASK.test(String(message));

function projectLine(line) {
  // A plain seal may share the last prose line in an admitted prior reply.
  // Preserve the literal and whitespace without masking the preceding field.
  const closing = /([ \t]*⟐[ \t]*)$/u.exec(line);
  if(closing && closing.index>0 && !line.slice(0,closing.index).includes('⟐')){
    const prior=projectLine(line.slice(0,closing.index));
    return {text:prior.text+closing[0],clusters:prior.clusters};
  }
  if (/^\s*>|\x60|https?:\/\/|(?:U\+[0-9A-F]{4,}|Khona‌lit-po|𝌋|⟐|SAC\[|SHI#)/u.test(line)) return {text:line,clusters:0};
  const edits = [];
  let run = [];
  function flush() {
    // Local periodic suffix identity, independent of the first overlay scalar.
    // Minimum 15 clusters, 12 ASCII letters and three repetitions; no aesthetic gate.
    for (let i=0; i+15<=run.length;) {
      let best=0;
      for(let p=1;p<=8;p++){
        const required=Math.max(15,3*p);
        if(i+required>run.length)continue;
        let k=p;
        while(k<required && run[i+k].signature===run[i+k-p].signature)k++;
        if(k!==required)continue;
        while(i+k<run.length && run[i+k].signature===run[i+k-p].signature)k++;
        best=Math.max(best,k);
      }
      if(!best){i++;continue;}
      const selected=run.slice(i,i+best);
      if(selected.filter(x=>LETTER.test(x.base)).length<12){i++;continue;}
      for(const x of selected)edits.push(x);
      i+=best;
    }
    run=[];
  }
  let cursor=0;
  for(const m of line.matchAll(/(\P{M})(\p{M}*)/gu)){
    if(m.index!==cursor)flush();
    cursor=m.index+m[0].length;
    const base=m[1], marks=m[2];
    if(ASCII_BASE.test(base)&&OVERLAY.test(marks)){
      run.push({base,signature:marks.slice(1),start:m.index+base.length,end:cursor});
    }else if(base!==' '||marks){flush();}
  }
  flush();
  if(!edits.length)return {text:line,clusters:0};
  let out='',at=0;
  for(const edit of edits){out+=line.slice(at,edit.start);at=edit.end;}
  return {text:out+line.slice(at),clusters:edits.length};
}

export function projectMarrowlinePeriodicHistory(text='',{exact=false}={}){
  const source=String(text), unchanged={text:source,clusters:0};
  if(exact)return unchanged;
  const headings=[...source.matchAll(BOTS)], first=FIRST.exec(source);
  if(!first||headings.length!==1||first.index>=headings[0].index)return unchanged;
  const start=headings[0].index+headings[0][0].length;
  let fenced=null,count=0;
  const projected=source.slice(start).split(/(\r?\n)/u).map(line=>{
    const fence=/^\s*(\x60{3,}|~{3,})/u.exec(line);
    if(fence){
      if(!fenced)fenced=fence[1];
      else if(fence[1][0]===fenced[0]&&fence[1].length>=fenced.length)fenced=null;
      return line;
    }
    if(fenced||/^\r?\n$/u.test(line))return line;
    const result=projectLine(line);count+=result.clusters;return result.text;
  }).join('');
  return count?{text:source.slice(0,start)+projected,clusters:count}:unchanged;
}
