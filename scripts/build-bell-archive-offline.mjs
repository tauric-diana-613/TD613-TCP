// Produce a single file without a package manager, server or a change to the scientific sources.
import {readFileSync,writeFileSync} from 'node:fs'
import {posix} from 'node:path'
const salon='app/wild-field/recon-salon',root=salon+'/bell-archive'
const norm=p=>p.replaceAll('\\','/')
const read=p=>readFileSync(p,'utf8')
const data=(type,b)=>'data:'+type+';base64,'+Buffer.from(b).toString('base64')
const imports={}
function gather(file) {
  const clean=norm(file)
  const id='bell-archive/'+clean
  if(Object.hasOwn(imports,id))return id
  imports[id]=''
  const code=read(clean).replace(/from\s*['"](\.[^'"]+\.js)['"]/g,(_,rel)=>"from '"+gather(posix.join(posix.dirname(clean),rel))+"'")
  imports[id]=data('text/javascript',code)
  return id
}
const entry=gather(root+'/salon.js')
const fonts=read(salon+'/fonts.css').replace(/url\('([^']+)'\)/g,(_,f)=>'url('+data('font/woff2',readFileSync(posix.join(salon,norm(f))))+')')
const html=read(root+'/index.html')
  .replace(/<link rel="stylesheet".*\n/g,'')
  .replace(' src="/site-epoch-preflight.js?v=20260927-v1"></script>',()=> '>'+read('app/site-epoch-preflight.js')+'</script>')
  .replace('</head>',()=>'<style>'+fonts+'\n'+read(root+'/field.css')+'</style>\n<!-- '+read(salon+'/fonts/OFL-1.1.txt').replaceAll('--','—')+' -->\n</head>')
  .replace('href="../index.html" aria-label="Back to Recon Salon"','href="#main" aria-label="Return to case"')
  .replace('<script type="module" src="./salon.js"></script>',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">import "'+entry+'"</script>')
writeFileSync(process.argv[2]||'Recon_Salon_Bell_Archive.html',html)
