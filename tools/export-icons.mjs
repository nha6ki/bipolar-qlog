// Optional artwork export. Run from the repository root with Inkscape 1.4.
// Normal builds use these checked-in PNGs and do not require Inkscape.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const source=readFileSync('src/app.js','utf8').match(/^const logo='([^']+)'/m)[1]
const themes=readFileSync('src/theme.css','utf8')
const palettes=[...themes.matchAll(/--sky:(#[a-f0-9]{6});--sun:(#[a-f0-9]{6});--deep:(#[a-f0-9]{6})/gi)]
if(palettes.length!==2)throw Error('Expected two Taigan palettes')
const folder=process.argv[2]||'src/icons'
mkdirSync(folder,{recursive:true})
function render(name,svg,size){
 const data=execFileSync('inkscape',['--pipe','--export-type=png','--export-filename=-','--export-width='+size,'--export-height='+size],{input:svg})
 writeFileSync(folder+'/'+name+'.png',data)
}
for(const [i,[,sky,sun,deep]] of palettes.entries()){
 const svg=source.replaceAll('var(--sky)',sky).replaceAll('var(--sun)',sun).replaceAll('var(--deep)',deep)
 const theme=i?'dark':'light'
 render('tab-'+theme,svg,64)
 if(i && !process.argv[2])continue
 const prefix=i?'dark-':''
 // Apple adds its own corner mask. Regular manifest icons keep the brand corners.
 const square=svg.replace('rx="26"','rx="0"')
 render(prefix+'apple-touch-icon',square,180)
 for(const size of [192,512])render(prefix+'icon-'+size,svg,size)
 // Scale the central motifs into the 80% safe disk, with the lake extending to the edges.
 const mask=square.replace('cx="39" cy="38" r="24"','cx="42.4" cy="43.2" r="20"')
  .replace('<path fill="'+sky+'" d="M56','<path transform="translate(10 10) scale(.833333)" fill="'+sky+'" d="M56')
 if(!mask.includes('transform='))throw Error('Check the moon geometry')
 render(prefix+'maskable-512',mask,512)
}
