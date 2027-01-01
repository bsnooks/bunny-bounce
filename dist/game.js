export const step=95
export const route=[195,90,197,300,190,88,180,290,206,94,204,300,205,105,184,284]
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export class Climb {
  constructor(event){
    this.event=event
    this.x=195;this.y=0;this.vx=0;this.vy=500;this.direction=1
    this.floor=0;this.top=0;this.camera=0
    this.hearts=3;this.carrots=0;this.boosted=false;this.ready=true
    this.platforms=[];this.extend()
  }
  extend(){
    while(this.platforms.length<this.top+12){
      const i=this.platforms.length
      const kind=!i?'':i%8===5?'wolf':i%8===6?'cat':'carrot'
      const offset=i>=16?Math.round(Math.random()*32)-16:0
      this.platforms.push({i,x:route[i%16]+offset,y:i*step,kind,w:i?116:400})
    }
  }
  boost(){
    if(!this.ready||!this.hearts)return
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
        this.event('cat',p,below)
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
    if(!this.hearts)return
    this.vx+=(axis*284-this.vx)*Math.min(1,dt*17)
    if(Math.abs(this.vx)>20)this.direction=Math.sign(this.vx)
    this.x=clamp(this.x+this.vx*dt,52,338)
    const was=this.y
    this.vy-=960*dt
    this.y+=this.vy*dt
    const near=Math.max(0,Math.floor(this.y/step))
    for(let i=near+1;i>=Math.max(near-1,0);i--){
      const p=this.platforms[i]
      const dx=Math.abs(p.x-this.x)
      if(dx<39&&this.y<p.y+53&&this.y>p.y-28)this.touch(p)
      if(this.vy<0&&was>=p.y&&this.y<=p.y&&dx<p.w/2+9){
        this.y=p.y;this.vy=500;this.floor=i;this.ready=true;this.boosted=false
        if(i>this.top){this.top=i;this.extend();this.event('height',p)}
        if(p.kind==='wolf'&&dx<40){
          p.kind='';this.hearts--;this.event('wolf',p)
        }else this.event('land',p)
        break
      }
    }
    // Follow the bunny back down too. Missing a jump never costs a heart.
    const goal=Math.max(0,this.y-95)
    this.camera+=(goal-this.camera)*Math.min(1,dt*6)
    this.camera=Math.min(this.camera,this.y+31)
  }
}
export function steering(angle,zero){
  const delta=(angle-zero+540)%360-180
  return Math.sign(delta)*clamp((Math.abs(delta)-3)/14,0,1)
}
