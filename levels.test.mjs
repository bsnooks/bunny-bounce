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
  if(i<5)assert.equal(g.wolfPosition(home),home)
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
    assert.deepEqual(cat,before)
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
console.log('Passed level boundaries, carrot prices, moving wolves and cat rescues.')
