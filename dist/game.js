export const step=95
export const worlds=['Sunny Meadow','Cherry Grove','Sunset Sands','Snowy Stars','Fire Peak']
export const levelSize=100
export const summit=worlds.length*levelSize
export const levelAt=height=>Math.min(worlds.length,1+Math.floor(height/levelSize))
export const route=[195,90,197,300,190,88,180,290,206,94,204,300,205,105,184,284]
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
// Each wolf has a cat one ledge above it. Hopping wolves also need a
// landing spot below, clear of both carrots and the starting ground.
const hops=level=>level===2||level===4||level===5
function occupant(i){
  if(i===summit)return 'family'
  if(i>=summit-3||i%levelSize===levelSize-1)return 'carrot'
  const level=levelAt(i)
  const slot=(i%levelSize)%(level===5?5:8)
  const wolfSlot=hops(level)?3:5
  if(slot===wolfSlot)return 'wolf'
  if(slot===wolfSlot+1)return 'cat'
  if(hops(level)&&slot===wolfSlot-1)return ''
  return 'carrot'
}
export class Climb {
  constructor(event,startLevel=1,startHeight=(startLevel-1)*levelSize){
    this.event=event
    this.base=startHeight
    this.won=false
    this.x=195;this.y=this.base*step;this.vx=0;this.vy=500;this.direction=1
    this.floor=this.top=this.base;this.camera=this.y
    this.lastSafe=this.base
    this.shield=0
    this.wolfTime=0
    this.platformTime=0
    this.hearts=3;this.carrots=this.base?startLevel:0;this.boosted=false;this.ready=true
    this.platforms=[];this.extend()
  }
  get level(){return levelAt(this.top)}
  get canBoost(){return !this.won&&this.ready&&this.hearts>0&&this.carrots>=this.level}
  extend(){
    while(this.platforms.length<Math.min(summit+1,this.top+12)){
      const i=this.platforms.length
      if(i===summit){
        this.platforms.push({i,x:195,y:i*step,kind:occupant(i),w:206})
        break
      }
      const kind=i<=this.base?'':occupant(i)
      const offset=i>=16?Math.round(Math.random()*32)-16:0
      const anchor=i===this.base?195:route[i%16]+offset
      this.platforms.push({i,x:anchor,anchor,y:i*step,kind,w:i===this.base?400:116})
    }
  }
  movePlatforms(dt){
    if(this.level<3)return
    this.platformTime+=dt
    // Keep drawing and collision detection on the same coordinates. The
    // starting ground and final family island are always stationary.
    const amplitude=Math.min(1,this.platformTime)*28
    for(let i=this.base+1;i<this.platforms.length&&i<summit;i++){
      const p=this.platforms[i]
      p.x=clamp(p.anchor+amplitude*Math.sin(1.45*this.platformTime+i*1.7),60,330)
    }
  }
  continueFromSafe(hearts){
    if(this.hearts!==0||this.won||![1,3].includes(hearts))return
    const safe=this.platforms[this.lastSafe]
    this.floor=safe.i
    this.x=safe.x;this.y=safe.y
    this.camera=Math.max(this.base*step,this.y-step)
    this.vx=0;this.vy=500
    this.hearts=hearts
    this.boosted=false;this.ready=true
    this.shield=2.5
  }
  // Keep the cat paired to the original ledge. Drawing, landing and
  // rescues all use the same position while its wolf hops back and forth.
  wolfPosition(home){
    if(!hops(this.level)||!hops(levelAt(home.i)))return home
    const away=this.platforms[home.i-1]
    const phase=this.wolfTime%5
    const from=phase<2.5?home:away
    const to=phase<2.5?away:home
    const t=clamp((phase%2.5-1.8)/.7,0,1)
    if(t===0)return from
    return {x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t+78*4*t*(1-t)}
  }
  boost(){
    if(!this.canBoost)return
    this.carrots-=this.level
    this.ready=false;this.boosted=true
    // A late press still clears two ledges from the last takeoff.
    this.vy=Math.sqrt(2*960*Math.max(116,245+this.floor*step-this.y))
    this.event('boost',this)
  }
  touch(p){
    if(p.kind==='cat'){
      p.kind=''
      const below=this.platforms[p.i-1]
      if(below.kind==='wolf'){
        below.kind=''
        this.event('cat',p,this.wolfPosition(below))
      }else this.event('friend',p)
    }else if(p.kind==='carrot'){
      p.kind=''
      if(++this.carrots===10){
        this.carrots=0;this.hearts++
        this.event('heart',p)
      }else this.event('carrot',p)
    }
  }
  tick(dt,axis){
    if(this.won||!this.hearts)return
    this.shield=Math.max(0,this.shield-dt)
    if(hops(this.level))this.wolfTime+=dt
    this.movePlatforms(dt)
    this.vx+=(axis*284-this.vx)*Math.min(1,dt*17)
    if(Math.abs(this.vx)>20)this.direction=Math.sign(this.vx)
    this.x=clamp(this.x+this.vx*dt,52,338)
    const was=this.y
    this.vy-=960*dt
    this.y+=this.vy*dt
    const near=Math.max(0,Math.floor(this.y/step))
    for(let i=Math.min(near+1,summit);i>=Math.max(near-1,0);i--){
      const p=this.platforms[i]
      const dx=Math.abs(p.x-this.x)
      if(dx<39&&this.y<p.y+53&&this.y>p.y-28)this.touch(p)
      if(this.vy<0&&was>=p.y&&this.y<=p.y&&dx<p.w/2+9){
        this.y=p.y;this.vy=500;this.floor=i;this.ready=true;this.boosted=false
        if(i===summit){
          this.won=true
          this.top=i
          this.vx=this.vy=0
          this.event('win',p)
          return
        }
        if(i>this.top){this.top=i;this.extend();this.event('height',p)}
        const wolf=p.kind==='wolf'?p:this.platforms[i+1]
        const occupied=wolf.kind==='wolf'&&this.wolfPosition(wolf)===p
        if(occupied&&dx<40&&!this.shield){
          wolf.kind=''
          this.hearts--
          this.event('wolf',p)
        }else{
          if(!occupied)this.lastSafe=i
          this.event('land',p)
        }
        break
      }
    }
    // Follow the bunny back down too. Missing a jump never costs a heart.
    const goal=Math.max(this.base*step,this.y-95)
    this.camera+=(goal-this.camera)*Math.min(1,dt*6)
    this.camera=Math.min(this.camera,this.y+31)
  }
}
export function steering(angle,zero){
  const delta=(angle-zero+540)%360-180
  return Math.sign(delta)*clamp((Math.abs(delta)-3)/14,0,1)
}
