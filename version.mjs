// The last number identifies a Pages run. Stamp only the files being served.
import {readFileSync,writeFileSync} from 'node:fs'

const build=process.argv[2]
if(!/^\d+$/.test(build))throw Error('Pass a numeric build number')
const html=readFileSync('dist/index.html','utf8')
const [,series,oldBuild]=html.match(/id="version">v(\d+\.\d+)\.(\d+)</)
const current=series+'.'+oldBuild
const next=series+'.'+build
for(const path of ['dist/index.html','dist/sw.js']){
  const source=readFileSync(path,'utf8')
  writeFileSync(path,source.replaceAll('?v='+current,'?v='+next)
    .replace('id="version">v'+current,'id="version">v'+next)
    .replace('bunny-bounce-'+current,'bunny-bounce-'+next))
}
console.log('Bunny Bounce v'+next)
