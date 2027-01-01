import {Climb,step,levelAt} from './dist/game.js'
import assert from 'node:assert/strict'

function land(game,i) {
  const platform=game.platforms[i]
  game.x=platform.x
  game.y=platform.y+1
  game.vx=0
  game.vy=-200
  game.tick(1/120,0)
  assert.equal(game.floor,i)
}

// Exercise the same landings that advance the camera, including a skipped
// threshold, and check that falling back does not undo a level change.
for(const height of [100,200,300,400]){
  for(const skip of [0,1]){
    const game=new Climb(()=>{})
    game.top=height-1
    game.extend()
    assert.equal(game.level,height/100)
    land(game,height+skip)
    assert.equal(game.level,height/100+1)
    land(game,height-1)
    assert.equal(game.level,height/100+1)
  }
}
assert.equal(levelAt(999),5)
for(let i=1;i<=5;i++){
  const g=new Climb(()=>{},i)
  assert.equal(g.level,i)
  assert.equal(g.base,(i-1)*100)
  g.carrots=i-1
  const oldVy=g.vy
  g.boost()
  assert.equal(g.carrots,i-1)
  assert.equal(g.vy,oldVy)
  assert(g.ready)
  g.carrots=9
  g.boost()
  assert.equal(g.carrots,9-i)
  assert(g.vy>oldVy)
  g.boost()
  assert.equal(g.carrots,9-i)
  assert(!g.ready)
  const home=g.platforms.find(p=>p.kind==='wolf')
  g.wolfTime=3
  const hopping=[2,4,5].includes(i)
  const landing=g.platforms[home.i-1]
  assert.equal(g.wolfPosition(home),hopping?landing:home)
  const ledge=g.platforms[g.base+1]
  g.movePlatforms(1)
  assert.equal(ledge.x!==ledge.anchor,i>=3)
  assert.equal(g.platforms[g.base].x,195)
  assert.equal(g.wolfPosition(home).x,hopping?landing.x:home.x)
}

// Check the wolf on both ledges and in flight. The cat must be able to
// rescue Bunny at any phase, without ever borrowing the wolf's platform.
for(const time of [0,2.12,3,4.6,5]){
  for(const offset of [2,3]){
    const g=new Climb(()=>{},5)
    const wolf=g.platforms[403]
    const cat=g.platforms[404]
    const before={...cat}
    g.wolfTime=time
    const at=g.wolfPosition(wolf)
    if(time===3)assert.equal(at,g.platforms[402])
    else if(time===0||time===5)assert.equal(at,wolf)
    else assert(!at.i)
    land(g,400+offset)
    assert.equal(g.hearts,at.i===400+offset?2:3)
    // Cats ride their ledges but never hop to a different one.
    assert.equal(cat.i,before.i)
    assert.equal(cat.kind,before.kind)
    assert.equal(cat.y,before.y)
  }
  let target
  const g=new Climb((kind,p,where)=>{if(kind==='cat')target=where},5)
  g.wolfTime=time
  const position=g.wolfPosition(g.platforms[403])
  g.touch(g.platforms[404])
  assert.equal(target.x,position.x)
  assert.equal(target.y,position.y)
  assert.equal(g.platforms[403].kind,'')
  land(g,403)
  assert.equal(g.hearts,3)
}
const layout=new Climb(()=>{})
layout.top=499
layout.extend()
const wolves=layout.platforms.filter(p=>p.kind==='wolf')
for(const w of wolves){
  assert.equal(layout.platforms[w.i+1].kind,'cat')
  if([2,4,5].includes(levelAt(w.i)))assert.equal(layout.platforms[w.i-1].kind,'')
}
const count=level=>wolves.filter(w=>levelAt(w.i)===level).length
assert(count(5)>count(4))
assert.equal(count(1),12)

// Only a safe landing replaces the checkpoint. Follow its current location,
// including when the wolf has shifted to the ledge where Bunny landed.
for(const hearts of [1,3]){
  const g=new Climb(()=>{},5)
  g.hearts=1
  land(g,401)
  const safe=g.platforms[401]
  const carrots=g.carrots
  const x=safe.x
  g.movePlatforms(1)
  g.wolfTime=3
  land(g,402)
  assert.equal(g.lastSafe,401)
  assert.notEqual(x,safe.x)
  assert.equal(g.hearts,0)
  assert(!g.canBoost)
  g.continueFromSafe(2)
  assert.equal(g.hearts,0)
  g.continueFromSafe(hearts)
  assert.equal(g.hearts,hearts)
  assert.equal(g.floor,401)
  assert.equal(g.top,402)
  assert.equal(g.x,safe.x)
  assert.equal(g.y,safe.y)
  assert.equal(g.carrots,carrots)
  assert(g.shield>0)
  g.continueFromSafe(hearts===1?3:1)
  assert.equal(g.hearts,hearts)
  land(g,407)
  assert.equal(g.hearts,hearts)
  assert.equal(g.lastSafe,401)
  for(let j=0;j<310;j++)g.tick(1/120,0)
  assert.equal(g.shield,0)
}
const fallback=new Climb(()=>{})
fallback.hearts=1
land(fallback,5)
fallback.continueFromSafe(3)
assert.equal(fallback.floor,0)
assert.equal(fallback.x,195)
console.log('Passed level boundaries, carrot prices, moving wolves and cat rescues.')

// Landing on the family ledge ends real climbs and practice runs once.
// Merely crossing its height on a jump shouldn't count.
for(const base of [0,400,498]){
  const events=[]
  const g=new Climb(kind=>events.push(kind),levelAt(base),base)
  g.top=498
  g.extend()
  assert.equal(g.platforms.length,501)
  assert.equal(g.platforms[500].kind,'family')
  land(g,498)
  if(base===498){
    g.x=195
    g.boost()
    assert.equal(g.carrots,0)
  }else{
    land(g,499)
    // A boost from the last normal ledge can go above the summit.
    if(base===400)g.boost()
    g.x=195
  }
  let above=false
  for(let i=0;i<220&&!g.won;i++){
    g.tick(1/120,0)
    if(g.y>500*step){
      above=true
      assert(!g.won)
    }
  }
  assert(above)
  assert(g.won)
  assert.equal(g.top,500)
  assert.equal(g.floor,500)
  assert.equal(g.level,5)
  assert(!g.canBoost)
  g.boost()
  g.tick(1/120,1)
  assert.equal(g.y,500*step)
  assert.equal(events.filter(e=>e==='win').length,1)
}
console.log('Passed 500 m family rescue, overshoot and end-of-game checks.')
