import {meadow} from './meadow.js'

// The meadow keeps its original drawing. The other skies are also painted
// only on level changes and resizes, independently of the animation loop.
export function paintSky(canvas,level,w=innerWidth,h=innerHeight) {
  if(level===1)return meadow(canvas,w,h)
  const d=Math.min(devicePixelRatio,2)
  const u=Math.min(w/460,h/780)
  canvas.width=w*d; canvas.height=h*d
  const c=canvas.getContext('2d')
  c.scale(d,d)
  let seed=182+level
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const gradient=(top,bottom,...colors)=>{
    const g=c.createLinearGradient(0,top,0,bottom)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function shape(path,color){
    c.fillStyle=color
    c.fill(new Path2D(path))
  }
  function oval(x,y,rx,ry,color,r=0){
    c.fillStyle=color;c.beginPath()
    c.ellipse(x,y,rx,ry,r,0,Math.PI*2);c.fill()
  }
  function group(x,y,s,fn){
    c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()
  }
  function sides(fn){
    for(let i=0;i<2;i++){
      c.save()
      if(i){c.translate(w,0);c.scale(-1,1)}
      fn(i)
      c.restore()
    }
  }
  function sun(x,y,r,color){
    for(let i=3;i>0;i--)oval(x,y,r*(1+i*.31),r*(1+i*.31),'#fff5cb20')
    oval(x,y,r,r,color)
  }
  function sky(...colors){
    c.fillStyle=gradient(0,h*.86,...colors)
    c.fillRect(0,0,w,h)
  }
  function clouds(color){
    for(let i=0;i<12;i++){
      const x=(i%2?1-rand()*.29:rand()*.29)*w
      group(x,h*(.12+i*.047),u*(.35+rand()*.75),()=>{
        shape('M-120 0Q-130 -9 -79 -10Q-65 -42 -33 -31C-20 -84 53 -77 54 -28Q91 -35 96 -10Q155 -9 135 0Q73 7 -120 0',color)
        oval(62,13,33,2.5,color)
      })
    }
  }
  function hills(y,color,flip=0){
    group(0,y*h,1,()=>{
      c.scale(w,Math.min(w*.75,h))
      if(flip){c.translate(1,0);c.scale(-1,1)}
      shape('M0 0Q.19 -.081 .46 .013T1 .024V2H0Z',color)
    })
  }
  function flecks(n,paint){
    for(let i=0;i<n;i++)group(rand()*w,rand()*h,(rand()*.9+.35)*u,paint)
  }
  function blossoms(){
    sky('#db94f5','#ffb5d7','#ffdecd','#fff7c6')
    sun(w*.78,h*.26,53*u,'#fff7cd')
    clouds('#fff8ef99')
    for(let i=0;i<2;i++){
      for(let x=-60*u;x<w+100*u;x+=90*u){
        const b=h*(.15+rand()*.25-i*.075)
        oval(x,h*.91,120*u,b,gradient(h*.91-b,h*.88,i?'#b584c7':'#d493cb','#ffe0dc'))
      }
    }
    hills(.78,'#faa4c3');hills(.84,'#db74af',1);hills(.94,'#af659f')
    function clump(x,y,r){
      const fill=gradient(y-r,y+r,'#ffe3ee','#ffa5c6','#ed6499')
      oval(x,y,r,r*.84,fill)
      for(let i=0;i<15;i++){
        const a=i*2*Math.PI/15
        oval(x+r*.83*Math.cos(a),y+r*.72*Math.sin(a),r*.32,r*.27,fill)
      }
      for(let i=0;i<8;i++)oval(x+(rand()-.5)*r*1.45,y-rand()*r*.66,r*.093,r*.052,'#fff7ece0',-.45)
    }
    sides(i=>{
      group(0,h*(i?.9:.8),u*(i?.73:1),()=>{
        shape('M-10 40Q33 -35 19 -105L-32 -157L-15 -171L20 -135Q33 -203 -23 -264L-2 -278Q57 -216 40 -128Q79 -149 98 -202L110 -197Q97 -132 46 -100Q54 -29 37 15Z','#885079')
        for(const [x,y,r] of [[-8,-173,57],[93,-203,50],[24,-228,76],[-19,-286,75],[80,-250,38]])clump(x,y,r)
      })
      for(let x=-15*u;x<w*.47;x+=48*u)clump(x,h*.88+x*.31,68*u)
    })
    flecks(64,()=>{
      c.rotate(rand()*Math.PI)
      shape('M0 8Q-12 -2 -4 -7L0 -4L3 -7Q11 -1 0 8','#fffbebbb')
    })
  }
  function sunset(){
    sky('#f76e93','#ffa05e','#ffcc68','#fff0a1')
    sun(w*.22,h*.43,67*u,'#fff8b5')
    clouds('#fff0b888')
    for(let i=0;i<3;i++){
      for(let x=-50*u;x<w+100*u;x+=u*(110+rand()*115)){
        group(x,h*(.72+i*.066),u*(.73+rand()*.69),()=>{
          shape('M-115 85L-69 -19L-44 -26L-39 -108Q-37 -120 -24 -121H29Q40 -120 41 -110L53 -73L61 -21L95 57L122 85Z',['#ffae58','#f78b48','#d65c4a'][i])
          shape('M-25 -118H26L34 -75H3L1 -56H-36L-25 -64Z','#fff0a134')
        })
      }
    }
    hills(.77,'#ffbf54',1);hills(.82,'#ffe387');hills(.88,'#ed8e42',1)
    sides(i=>{
      function cactus(x,y,s){
        group(x,y,s,()=>{
          shape('M-16 0V-71Q-66 -71 -62 -134C-62 -151 -40 -152 -39 -133Q-41 -94 -16 -94V-172C-16 -196 16 -196 16 -172V-120Q38 -119 38 -151C38 -168 60 -168 60 -149Q59 -98 16 -96V0Z','#41887a')
          oval(-6,-99,4,79,'#79b879')
          for(const a of [-.7,0,.7])oval(a*13,-188,5,10,'#ff5981',a)
        })
      }
      cactus(26*u,h*.87,u*(i?.65:1.16))
      cactus(92*u,h*.91,u*(i?.42:.6))
    })
    hills(.94,'#ae4c49')
    for(let i=0;i<36;i++)oval(w*rand(),h*(.91+rand()*.09),u*(rand()*15+3),3*u,'#ffae6066')
    flecks(44,()=>oval(0,0,2,2,'#fff8c3aa'))
  }
  function snow(){
    sky('#232065','#433d9f','#6575d3','#b5ebff')
    sun(w*.8,h*.24,48*u,'#fffadc')
    group(w*.8,h*.24,u,()=>{
      oval(12,20,11,11,'#f1deb3');oval(-24,-7,8,8,'#f1deb3');oval(-1,-16,4,4,'#f1deb3')
    })
    flecks(58,()=>shape('M0 -7L2 -2L6 0L2 2L0 7L-2 2L-6 0L-2 -2Z','#e8faffdd'))
    for(let i=0;i<2;i++){
      for(let x=-50*u;x<w+150*u;x+=156*u){
        group(x,h*(.86+.08*i),u*(.65+rand()*.82),()=>{
          shape('M-230 0L-14 -230Q0 -247 14 -230L200 0Z',i?'#494d9d':'#7888d3')
          shape('M-230 0L0 -238L-25 -102L-6 -112L-64 0Z','#b7d8ff55')
          shape('M-102 -136L-14 -230Q0 -247 14 -230L89 -138L36 -155L25 -139L-3 -165L-43 -130L-53 -151Z','#e6fbff')
        })
      }
    }
    hills(.8,'#b0dafa');hills(.88,'#7ba3e4',1)
    sides(i=>{
      for(let j=6;j>=0;j--){
        group(j*34*u,h*.88,u*(.5+rand()*.6)*(1-j*.1),()=>{
          for(let k=0;k<3;k++)group(0,-k*58,1-k*.16,()=>{
            shape('M0 -145L-62 0Q0 16 62 0Z','#293779')
            shape('M0 -145L-55 -18Q-50 -8 -24 -24Q-10 -5 15 -22Q30 -8 55 -18Z','#d9f8ff')
          })
        })
      }
    })
    hills(.9,'#d1f2ff');hills(.96,'#8193d5',1)
    flecks(115,()=>oval(0,0,2.3,2.3,'#fff9'))
  }
  function fire(){
    sky('#710f42','#ce183e','#fd4131','#ff941c','#ffca48')
    sun(w*.2,h*.32,61*u,'#ffc45b')
    clouds('#84143944')
    for(let x=-50*u;x<w+160*u;x+=104*u){
      group(x,h*.84,u*(.5+rand()*.96),()=>{
        shape('M-125 0L-66 -112L-52 -104L-10 -181L66 -38L84 -52L112 0Z','#b9203d')
      })
    }
    sides(i=>{
      group(w*(i?.13:.075),h*.845,u*(i?1.13:.86),()=>{
        shape('M-180 0L-65 -136L-32 -202H32L57 -146L93 -114L113 -64L191 0Z','#5f1a42')
        shape('M-116 0L-35 -113L-12 -99L-57 -22L-31 -35L-39 0ZM42 -119L97 -70L138 0H91Z','#ac2144')
        shape('M-57 -153L-32 -202H32L63 -139L32 -157L51 -87L22 -103L46 -32L4 -92L-6 -166L-31 -127L-26 -165Z','#ff5622')
        oval(0,-203,34,8,'#ffdf4f')
        shape('M-19 -204Q-67 -289 -23 -265Q-37 -311 -9 -333Q-21 -303 8 -277Q25 -259 24 -297Q69 -247 19 -205Z','#ff8b10')
        shape('M-10 -204Q-31 -237 -13 -249L-4 -234Q6 -243 3 -268Q32 -223 10 -204Z','#fff85b')
      })
    })
    hills(.83,'#ff5420')
    for(let i=0;i<28;i++)oval(rand()*w,h*(.83+rand()*.17),rand()*62*u,3*u,'#ffd946')
    for(let x=-12*u;x<w+50*u;x+=38*u){
      group(x,h,u*(.65+rand()*.78)*(1+Math.abs(x/w-.5)),()=>{
        shape('M-56 0Q-67 -47 -25 -77Q-23 -53 -12 -51Q13 -83 0 -119Q42 -92 32 -45L48 -62Q65 -28 46 0Z','#f52d18')
        shape('M-34 0Q-46 -41 -21 -60Q-28 -32 -7 -31Q22 -58 11 -91Q49 -52 24 0Z','#ff9f16')
        shape('M-13 0Q-18 -29 7 -45Q-1 -24 15 0Z','#fff16b')
      })
    }
    flecks(86,()=>oval(0,0,2,5,'#ffdf67ad',.33))
  }
  ;({2:blossoms,3:sunset,4:snow,5:fire})[level]()
}
