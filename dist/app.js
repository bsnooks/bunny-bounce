import {paintSky} from './scenery.js'
import {Climb,steering,step,worlds,levelSize,summit,levelAt} from './game.js'

const $=id=>document.getElementById(id)

const heart='<svg aria-hidden="true"><use href="#heart"/></svg>'
const picture=name=>'<img src="art/'+name+'.svg" alt="">'
const images={}
for(const name of ['cat','wolf','bunny','family','island','carrot']){
  const img=new Image()
  img.src='art/'+name+'.svg'
  images[name]=img
}
function read(key){try{return localStorage.getItem('bb-'+key)}catch{return null}}
function save(key,value){try{localStorage.setItem('bb-'+key,value)}catch{}}
const field=$('field'),c=field.getContext('2d'),modal=$('modal')
let scale,base,ratio,game,active=false,best=+read('best')||0
let sound=read('sound')!=='off',audio,particles=[],leap=null,age=0,time=0,noticeTime=0
let tilt=false,angle=null,zero=0,tiltAttempt=0,installPrompt
const held=new Set()
const speaker=document.querySelector('.sound')
function updateSound(){
  speaker.classList.toggle('off',!sound)
  speaker.setAttribute('aria-pressed',sound)
}
function soundOn(){
  if(!sound||!window.AudioContext)return
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function fx(from,to,duration,volume=.08,type='sine'){
  if(!sound||!audio)return
  const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
  o.type=type;o.frequency.value=from;o.frequency.exponentialRampToValueAtTime(to,t+duration)
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.009)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(gain).connect(audio.destination);o.start(t);o.stop(t+duration+.01)
}
function toggleSound(){sound=!sound;save('sound',sound?'on':'off');updateSound();soundOn();fx(450,950,.18)}
updateSound()
speaker.onclick=toggleSound
const tips=['Hold left to find a carrot!','Wolves hop between ledges!','Watch the platforms slide!','Wolves hop and ledges slide!','More wolves! Time your hops!']
let skyLevel,wonAt,hitAt
function changeSky(level){
  skyLevel=level
  paintSky($('land'),level)
}
function resize(){
  changeSky(game?.won&&!active?1:game?.level??1)
  ratio=Math.min(devicePixelRatio,2)
  field.width=innerWidth*ratio;field.height=innerHeight*ratio
  scale=Math.min(innerWidth/390,innerHeight/655)
  base=innerHeight*.77
  if(game)draw()
}
window.addEventListener('resize',resize)
resize()
function hud(){
  $('hearts').innerHTML=heart.repeat(Math.min(3,game.hearts))+(game.hearts>3?' +'+(game.hearts-3):'')
  $('hearts').setAttribute('aria-label',game.hearts+' hearts')
  $('height').textContent=game.top+' m'
  $('carrots').textContent=game.carrots+' / 10'
  $('level').textContent='Level '+game.level
  $('cost').textContent=game.level
  $('boost').setAttribute('aria-label','Bounce for '+game.level+(game.level===1?' carrot':' carrots'))
  $('boost').disabled=!game.canBoost
  if(!game.base&&game.top>best){best=game.top;save('best',best)}
}
function message(str,duration=2){
  $('notice').textContent=str;noticeTime=age+duration
}
function burst(x,y,n,colors){
  for(let i=0;i<n;i++)particles.push({x,y,vx:Math.random()*230-115,vy:Math.random()*200+20,death:age+.55,color:colors[i%colors.length]})
}
function event(kind,p,below){
  if(kind==='win'){
    wonAt=age
    release()
    hud()
    message('')
    burst(p.x,p.y+46,56,['#fff8a6','#ff749c','#fff','#77fbd5'])
    fx(360,1480,.48)
    return
  }
  if(kind==='height'){
    if(game.level!==skyLevel){
      changeSky(game.level)
      message('Level '+game.level+' · '+worlds[game.level-1],2.5)
      burst(p.x,p.y+30,30,['#ffd74a','#fff','#ff7595'])
    }else if(p.i===summit-3)message('The bunnies are just ahead!',2)
    else if(game.platforms[p.i+1].kind==='wolf'&&game.canBoost)message('Bounce! Reach the cat!',2)
    else if(p.i===1)message('Keep hopping!',1)
    hud();return
  }
  if(kind==='land'){fx(240,460,.12,.025);return}
  if(kind==='boost'){hud();fx(220,840,.29);burst(p.x,p.y,10,['white','#ffe67a']);return}
  if(kind==='cat'){
    leap={p,below,start:age}
    message('Cat chased the wolf away!')
    fx(610,1240,.28)
  }
  if(kind==='friend'){message('Hello, kitty!');fx(600,810,.2)}
  if(kind==='heart'){message('10 carrots! Extra heart!');fx(520,1600,.35)}
  if(kind==='carrot')fx(720,1390,.15)
  if(kind==='wolf'){
    hitAt=age
    message('')
    const damage=$('damage')
    damage.classList.remove('hit')
    void damage.offsetWidth
    damage.classList.add('hit')
    fx(260,90,.33,.15,'triangle')
    if(!game.hearts)release()
  }
  burst(p.x,p.y+30,14,kind==='wolf'?['#926fba','#fff']:['#ffbd26','#fff','#ff7595'])
  hud()
}
function sprite(name,x,y,w,flip=1,rotation=0){
  const im=images[name]
  if(!im.naturalWidth)return
  const h=w*im.naturalHeight/im.naturalWidth
  c.save();c.translate(x,-y);c.scale(flip,1);c.rotate(rotation)
  c.drawImage(im,-w/2,-h,w,h);c.restore()
}
function draw(){
  const g=game
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,field.width,field.height)
  c.setTransform(scale*ratio,0,0,scale*ratio,innerWidth*ratio/2,base*ratio)
  c.translate(-195,g.camera)
  const bob=3*Math.sin(age*4)
  const reunion=g.won?Math.min(1,(age-wonAt)/.64):0
  for(let i=Math.max(g.base,Math.floor((g.camera-240)/step));i<g.platforms.length;i++){
    const p=g.platforms[i]
    if(p.y>g.camera+base/scale+60)break
    if(p.kind==='family'){
      sprite('island',p.x,p.y-p.w*.32,p.w)
      sprite('family',p.x+25,p.y+1+14*Math.abs(Math.sin(reunion*2*Math.PI)),136)
      continue
    }
    if(i===g.base){
      for(let x=195;x<210+innerWidth/scale/2;x+=135){
        sprite('island',x,p.y-51,155)
        if(x>195)sprite('island',390-x,p.y-51,155)
      }
    }else sprite('island',p.x,p.y-38,p.w)
    if(p.kind==='carrot')sprite('carrot',p.x,p.y+13+bob,28)
    if(p.kind==='cat')sprite('cat',p.x,p.y+2,55,1,bob*.02)
    if(p.kind==='wolf'){
      const pos=g.wolfPosition(p)
      sprite('wolf',pos.x,pos.y+1,65,pos.x>195?-1:1)
    }
  }
  if(leap){
    const t=Math.min(1,(age-leap.start)/.55),{p,below}=leap
    sprite('wolf',below.x,below.y,65)
    sprite('cat',p.x+(below.x-p.x)*t,p.y+(below.y-p.y)*t+50*Math.sin(t*Math.PI),55,1,t*.3)
    if(t===1){burst(below.x,below.y+20,14,['#fff','#ffc952']);leap=null}
  }
  if(g.boosted&&g.vy>0){
    for(let i=1;i<=4;i++){
      c.beginPath();c.arc(g.x-i*g.vx*.019,-g.y+i*10,7-i,0,Math.PI*2)
      c.fillStyle='#ffffffaa';c.fill()
    }
  }
  if(g.shield>0){
    c.save()
    c.globalAlpha=Math.min(1,g.shield*2)
    c.beginPath();c.arc(g.x,-g.y-27,39,0,Math.PI*2)
    c.fillStyle='#9dfbff55';c.fill()
    c.lineWidth=4;c.strokeStyle='#4fc5ea';c.stroke()
    c.lineWidth=2;c.strokeStyle='white';c.stroke()
    c.beginPath();c.arc(g.x,-g.y-27,32,3.8,4.48);c.stroke()
    c.restore()
  }
  const bunnyX=g.x+(132-g.x)*reunion
  sprite('bunny',bunnyX,g.y-3+52*4*reunion*(1-reunion),58,g.won?1:g.direction,g.vx*g.direction*.00028)
  for(const p of particles){
    c.fillStyle=p.color;c.beginPath()
    c.arc(p.x,-p.y,Math.max(0,(p.death-age)*8),0,Math.PI*2);c.fill()
  }
}
function frame(now){
  if(!active)return
  const dt=Math.min(.05,(now-time)/1000)
  time=now;age+=dt
  const dir=+held.has('right')-held.has('left')||(tilt?steering(angle,zero):0)
  const n=Math.ceil(dt*120)
  for(let i=0;i<n;i++)game.tick(dt/n,dir)
  particles=particles.filter(p=>p.death>age)
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=430*dt}
  if(age>noticeTime)$('notice').textContent=''
  $('boost').disabled=!game.canBoost
  draw()
  if(!game.hearts&&age-hitAt>=.85){
    active=false
    release()
    show('end')
  }else if(game.won&&age-wonAt>=1){
    active=false
    $('game').hidden=true
    changeSky(1)
    show('win')
  }
  if(active)requestAnimationFrame(frame)
}
function release(){held.clear();$('left').classList.remove('down');$('right').classList.remove('down')}
function resume(){
  if(active)return
  release();modal.close();soundOn();active=true;time=performance.now()
  requestAnimationFrame(frame)
}
function revive(hearts){
  game.continueFromSafe(hearts)
  particles=[];leap=null
  hud()
  message('Back at '+game.lastSafe+' m!',1.5)
  draw()
  resume()
  fx(360,980,.32)
}
function start(level=1,startHeight){
  age=0;particles=[];leap=null;game=new Climb(event,level,startHeight)
  $('damage').classList.remove('hit')
  if(level!==skyLevel)changeSky(level)
  $('home').hidden=true;$('game').hidden=false
  hud();resume();fx(330,730,.25)
  if(game.base===summit-2)message('Tap Bounce! to save them!',6)
  else message(tilt&&level===1?'Tilt left to find a carrot!':tips[level-1],level===1?4:2)
}
function home(){
  if(skyLevel!==1)changeSky(1)
  active=false;game=null;$('best').textContent='Best '+best+' m'
  $('game').hidden=true;$('home').hidden=false;modal.close()
}
home()
function pause(){if(active&&game.hearts&&!game.won){active=false;release();show('pause')}}
$('levels').onclick=()=>show('levels')
$('start').onclick=()=>start();$('pause').onclick=pause
$('instructions').onclick=()=>show('help')
$('settings').onclick=()=>show('options')
for(const id of ['left','right']){
  const el=$(id)
  el.onpointerdown=e=>{
    if(!active)return
    el.setPointerCapture(e.pointerId);held.add(id);el.classList.add('down')
  }
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{held.delete(id);el.classList.remove('down')}
}
$('boost').onclick=()=>{if(active)game.boost()}
const keyMap={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right'}
window.addEventListener('keydown',e=>{
  if(!active)return
  const key=keyMap[e.code]
  if(key){e.preventDefault();held.add(key)}
  if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();if(!e.repeat)game.boost()}
  if(['Escape','KeyP'].includes(e.code)){e.preventDefault();pause()}
})
window.addEventListener('keyup',e=>held.delete(keyMap[e.code]))
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})

function motion(e){
  if(!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return
  const rot=screen.orientation?.angle??window.orientation??0
  const v=rot===90?e.beta:rot===270||rot===-90?-e.beta:rot===180?-e.gamma:e.gamma
  if(angle===null)zero=v
  angle=v
}
function controls(enabled){
  tilt=enabled
  $('left').hidden=$('right').hidden=tilt;$('centerTilt').hidden=!tilt
  if(!tilt){angle=null;window.removeEventListener('deviceorientation',motion)}
}
$('centerTilt').onclick=()=>{zero=angle;message('Centered!',1)}
async function requestTilt(){
  const attempt=++tiltAttempt
  const status=$('status')
  status.textContent='Hold your phone still…'
  try{
    if(!window.DeviceOrientationEvent)throw Error()
    if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error()
    if(attempt!==tiltAttempt)return
    angle=null;window.addEventListener('deviceorientation',motion)
    for(let i=0;angle===null&&i<24;i++)await new Promise(r=>setTimeout(r,100))
    if(attempt!==tiltAttempt)return
    if(angle===null)throw Error()
    controls(true);show('options');$('status').textContent='Ready! Tilt left or right to steer.'
  }catch{
    if(attempt!==tiltAttempt)return
    controls(false);show('options');$('status').textContent='No motion signal. Try a phone with motion access. Buttons are ready!'
  }
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
window.addEventListener('appinstalled',()=>{installPrompt=null;if(modal.open)show('options')})
function show(page){
  tiltAttempt++
  if(!tilt)controls(false)
  const content=$('content')
  content.replaceChildren()
  const text=(html)=>content.insertAdjacentHTML('beforeend',html)
  function btn(label,action,style='',target=content){
    const b=document.createElement('button')
    b.textContent=label;b.className=style;b.onclick=action;target.append(b);return b
  }
  $('heading').textContent={win:'You win!',levels:'Try a level',pause:'Paused',end:'Game Over',help:'How to play',options:'Settings',install:'Install game'}[page]
  const back=()=>game?show('pause'):modal.close()
  let exit=back
  if(page==='win'){
    exit=home
    text(`<div class="reunion">
      <div class="rabbits"><img class="rescuer" src="art/bunny.svg" alt="Bunny"><img class="family" src="art/family.svg" alt="Three rescued bunnies"></div>
      <div class="summit"><svg aria-hidden="true"><use href="#cup"/></svg>${summit} m</div>
    </div><p>You rescued the bunny family!</p>`)
    btn('Play again',()=>start(),'main')
    btn('Home',home)
  }else if(page==='levels'){
    const challenges=['Easy hops','Wolves hop','Ledges slide','Both move','More wolves']
    worlds.forEach((name,i)=>{
      const b=btn('',()=>start(i+1),'world')
      const preview=document.createElement('canvas')
      paintSky(preview,i+1,180,112)
      b.append(preview)
      b.insertAdjacentHTML('beforeend','<span>'+(i+1)+'. '+name+'<small>'+i*levelSize+' m · '+challenges[i]+'</small></span>')
    })
    text('<p>Practice from any level. Start at 0 m to set a record.</p>')
  }else if(page==='pause'){
    exit=resume
    text('<p>'+worlds[game.level-1]+' · '+game.top+' m</p>')
    btn('Keep playing',resume,'main');btn('Levels',()=>show('levels'));btn('Settings',()=>show('options'));btn('How to play',()=>show('help'));btn('Home',home)
  }else if(page==='end'){
    exit=home
    text(`<div class="recovery">
      <img src="art/rest.svg" alt="">
      <small>Level ${game.level} · ${game.top} m reached</small>
      <p>Continue from ${game.lastSafe} m with</p>
      <div class="row" id="heartChoices"></div>
    </div><div class="row" id="otherChoices"></div>`)
    for(const hearts of [1,3]){
      const button=btn('',()=>revive(hearts),'revive',$('heartChoices'))
      const label=hearts===1?'1 heart':'3 hearts'
      button.innerHTML='<span>'+heart.repeat(hearts)+'</span>'+label
      button.setAttribute('aria-label','Resume with '+label)
    }
    btn('Restart',()=>start(levelAt(game.base),game.base),'',$('otherChoices'))
    btn('Home',home,'',$('otherChoices'))
  }else if(page==='options'){
    text('<p>Steer with</p><div class="row" id="modes"></div>')
    btn('Buttons',()=>{controls(false);show(page)},tilt?'':'selected',$('modes'))
    btn('Tilt',requestTilt,tilt?'selected':'',$('modes'))
    text('<p id="status" role="status">'+(tilt?'Tap Recenter to reset your tilt.':'Tap Tilt on a phone to try it.')+'</p>')
    btn('Sound '+(sound?'on':'off'),()=>{toggleSound();show(page)})
    if(!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone)btn('Install game',()=>show('install'))
    btn('Done',back,'main')
  }else if(page==='install'){
    exit=()=>show('options')
    if(installPrompt)btn('Install Bunny Bounce',async()=>{await installPrompt.prompt();installPrompt=null;exit()},'main')
    text('<p>On iPhone, open in Safari. Tap Share, then Add to Home Screen and Add.</p><p>On Android, open in Chrome. Tap ⋮, then Install app or Add to Home screen.</p>')
    btn('Back',exit)
  }else{
    for(const [name,copy] of [
      ['bunny','Bunny hops by herself! Hold left or right to climb. Falling is safe.'],
      ['carrot','Bounce costs 1 carrot per level. Save 10 carrots for an extra heart.'],
      ['wolf','Lose a heart if you land on a wolf. Wolves hop on levels 2, 4 and 5!'],
      ['cat','Bounce up to a cat to chase away a wolf. Climb 100 m to reach each new level.']
    ])text('<div class="line">'+picture(name)+'<span>'+copy+'</span></div>')
    text('<p>Platforms slide from level 3. Reach '+summit+' m to rescue the bunny family!</p>')
    text('<p>Try Tilt in Settings, or use arrow keys and Space on a keyboard.</p>')
    btn(game?'Got it':'Play',game?back:()=>start(),'main')
  }
  $('close').onclick=exit
  modal.oncancel=e=>{e.preventDefault();exit()}
  if(!modal.open)modal.showModal()
  if(page==='end')$('heading').focus()
  modal.scrollTop=0
  modal.onclose=()=>{tiltAttempt++;if(!tilt)controls(false)}
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

// This practice link starts two ledges from home and never sets a best score.
if(window.location?.hash==='#rescue')start(worlds.length,summit-2)

// A practice jump for trying both recovery choices without losing a run.
if(window.location?.hash==='#damage'){
  start(5)
  game.hearts=1
  game.lastSafe=game.floor=game.top=401
  game.y=game.floor*step
  game.platforms[401].anchor=168
  game.platforms[401].kind=''
  game.platforms[402].anchor=195
  game.platforms[403].anchor=300
  game.wolfTime=2.5
  hud()
  message('Watch the wolf!',2)
}
