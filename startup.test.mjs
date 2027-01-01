// Run the actual Play handler and animation loop with a minimal phone DOM.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const html=readFileSync('dist/index.html','utf8')
const draws=[]
const noOp=()=>{}
const ctx=new Proxy({
  createLinearGradient:()=>({addColorStop:noOp}),
  translate(x,y){this.position=[x,y]},
  drawImage(img){draws.push({src:img.src,position:this.position})}
},{get(obj,key){return obj[key]??noOp}})
function element(){
  return {
    classList:{add:noOp,remove:noOp,toggle:noOp},setAttribute:noOp,
    getContext:()=>ctx,close:noOp,setPointerCapture:noOp,append:noOp,
    replaceChildren:noOp,insertAdjacentHTML:noOp,showModal(){this.open=true}
  }
}
const elements=new Map(Array.from(html.matchAll(/ id="([^"]+)"/g),m=>[m[1],element()]))
const get=id=>{assert(elements.has(id),'Missing #'+id);return elements.get(id)}
let nextFrame
Object.assign(globalThis,{
  window:{addEventListener:noOp,removeEventListener:noOp},
  document:{getElementById:get,querySelector:element,addEventListener:noOp,createElement:element},
  Path2D:class {},innerWidth:390,innerHeight:848,devicePixelRatio:3,
  Image:class {
    set src(path){
      const svg=readFileSync('dist/'+path,'utf8')
      const [,w,h]=svg.match(/width="(\d+)" height="(\d+)"/)
      this.naturalWidth=+w;this.naturalHeight=+h;this.path=path
    }
    get src(){return this.path}
  },
  requestAnimationFrame(fn){nextFrame=fn}
})
await import('./dist/app.js')
get('start').onclick()
assert.equal(get('home').hidden,true)
assert.equal(get('level').textContent,'Level 1')
assert.equal(get('cost').textContent,1)
assert(get('boost').disabled)
assert.equal(get('game').hidden,false)
assert.equal(get('hearts').innerHTML.match(/#heart"/g)?.length,3)
let now=performance.now()
function advance(){
  draws.length=0
  const fn=nextFrame
  nextFrame=null
  fn(now+=1000/60)
  assert(draws.some(d=>d.src==='art/island.svg'))
  return draws.find(d=>d.src==='art/bunny.svg').position
}
const [x,y]=advance()
get('left').onpointerdown({pointerId:1})
const [x2,y2]=advance()
assert(x2<x && y2<y,'Bunny should move left and up')
for(let i=0;i<50;i++)advance()
get('left').onpointerup()
assert.equal(get('height').textContent,'1 m')
assert.equal(get('carrots').textContent,'1 / 10')
get('boost').onclick()
assert.equal(get('carrots').textContent,'0 / 10')
advance()
assert(get('boost').disabled)
get('pause').onclick()
assert(get('modal').open)
get('close').onclick()
advance()
console.log('Play, hearts, rendering, movement, first carrot, Bounce, pause and resume passed.')
