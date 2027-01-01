import {Climb,steering,step} from './dist/game.js'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'

let events=[]
const g=new Climb(k=>events.push(k))
function move(floor,axis){
 for(let j=0;j<220&&g.floor!==floor;j++)g.tick(1/120,axis)
 assert.equal(g.floor,floor)
}
move(1,-1)
assert.equal(g.carrots,1)
for(let i=2;i<=4;i++){
 for(let j=0;j<180&&g.floor!==i;j++)g.tick(1/120,Math.min(1,Math.max(-1,(g.platforms[i].x-g.x)/25)))
 assert.equal(g.floor,i)
}
assert.equal(g.carrots,4)
g.boost();g.boost()
move(6,0)
assert.equal(events.filter(e=>e==='boost').length,1)
assert(events.includes('cat'));assert.equal(g.platforms[5].kind,'')
assert.equal(g.hearts,3)
for(const p of g.platforms)if(p.kind==='carrot'&&g.hearts<4)g.touch(p)
assert.equal(g.hearts,4);assert.equal(g.carrots,0)
const h=new Climb(()=>{})
h.y=5*step+1;h.x=h.platforms[5].x;h.vy=-200;h.tick(1/120,0)
assert.equal(h.hearts,2)
h.x=338;h.y=4*step;h.vy=-450
for(let i=0;i<250;i++)h.tick(1/120,1)
assert.equal(h.hearts,2)
assert.equal(Math.abs(steering(0,1)),0);assert.equal(steering(-18,0),-1);assert.equal(steering(20,1),1)
const html=readFileSync('dist/index.html','utf8')
const version=html.match(/id="version">v(\d+\.\d+\.\d+)</)?.[1]
assert(version,'Expected a version on the home screen')
assert(readFileSync('dist/sw.js','utf8').includes("'bunny-bounce-"+version+"'"))
const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest'))
for(const icon of manifest.icons)assert(existsSync('dist/'+icon.src))
console.log('Passed climbing, collecting, boost, cat rescue, carrot trade, wolf, falls, tilt steering and manifest checks')
const listeners={}
globalThis.self={location:{href:'https://game.example/sw.js'},addEventListener:(name,fn)=>listeners[name]=fn,skipWaiting:()=>{}}
let cached
globalThis.caches={open:async()=>({addAll:paths=>{cached=paths}})}
await import('./dist/sw.js')
let promise
listeners.install({waitUntil:p=>promise=p})
await promise
for(const asset of ['app.js','style.css']){
  const url=asset+'?v='+version
  assert(html.includes('"'+url+'"')&&cached.includes('./'+url))
}
for(const path of cached)assert(existsSync('dist/'+path.split('?')[0]),path)
console.log('All offline cache paths are present.')

await import('./startup.test.mjs')

await import('./levels.test.mjs')
