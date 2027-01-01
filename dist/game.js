export const step=95
export const worlds=['Sunny Meadow','Cherry Grove','Sunset Sands','Snowy Stars','Fire Peak']
export const levelSize=100
export const summit=worlds.length*levelSize
export const levelAt=height=>Math.min(worlds.length,1+Math.floor(height/levelSize))
export const route=[195,90,197,300,190,88,180,290,206,94,204,300,205,105,184,284]
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
// One cat and one wolf per eight ledges. Fire Peak reserves an empty
// landing spot immediately below each wolf.
function occupant(i){
  // Keep the approach clear so no wolf takes the place of the family.
  if(i===summit)return 'family'
  if(i>=summit-2)return 'carrot'
  const slot=i%8
  const wolfSlot=levelAt(i)===5?3:5
  if(slot===wolfSlot)return 'wolf'
  if(slot===wolfSlot+1)return 'cat'
  if(wolfSlot===3&&slot===2)return ''
  return 'carrot'
}
export class Climb {
  constructor(event,startLevel=1,startHeight=(startLevel-1)*levelSize){
    this.event=event
    this.base=startHeight
    this.won=false
    this.x=195;this.y=this.base*step;this.vx=0;this.vy=500;this.direction=1
    this.floor=this.top=this.base;this.camera=this.y
    this.wolfTime=0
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
      this.platforms.push({i,x:route[i%16]+offset,y:i*step,kind,w:i===this.base?400:116})
    }
  }
  // Keep the cat paired to the original ledge. Drawing, landing and
  // rescues all use the same position while its wolf hops back and forth.
  wolfPosition(home){
    if(this.level<5||levelAt(home.i)<5)return home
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
    if(this.level===5)this.wolfTime+=dt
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
        if(wolf.kind==='wolf'&&this.wolfPosition(wolf)===p&&dx<40){
          wolf.kind='';this.hearts--;this.event('wolf',p)
        }else this.event('land',p)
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
