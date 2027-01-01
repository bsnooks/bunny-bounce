// Paint the scenery once per resize. All coordinates are in CSS pixels.
export function meadow(canvas,w=innerWidth,h=innerHeight) {
  let seed=538
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const d=Math.min(devicePixelRatio,2),u=Math.min(h/810,w/650)
  canvas.width=w*d;canvas.height=h*d
  const c=canvas.getContext('2d')
  c.scale(d,d)
  function grad(y,b,...colors){
    const g=c.createLinearGradient(0,y,0,b)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function oval(x,y,a,b,color,r=0){
    c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  function shape(s,color){c.fillStyle=color;c.fill(new Path2D(s))}
  function group(x,y,s,draw){c.save();c.translate(x,y);c.scale(s,s);draw();c.restore()}
  c.fillStyle=grad(0,h*.88,'#59ccff','#97e5ff','#d6f8ff','#fffcc6')
  c.fillRect(0,0,w,h)
  for(let i=0;i<w*h/6500;i++){
    const r=rand()*2.4+.5
    oval(rand()*w,rand()*h*.76,r,r,'#ffffff88')
  }
  function cloud(x,y,z){
    group(x*w,y*h,z*u,()=>{
      const p='M-171 0C-195 -2 -191 -25 -159 -26Q-141 -71 -96 -59C-87 -147 35 -150 47 -70Q112 -85 124 -35Q177 -42 176 -14Q204 -11 189 0Q50 15 -171 0'
      shape(p,grad(-110,14,'#fffef2','#ffffff','#c8f2ff'))
      shape('M-160 -26Q-137 -66 -100 -51Q-86 -75 -67 -70C-49 -125 8 -109 27 -77Q37 -77 47 -69C23 -161 -86 -137 -96 -59Q-141 -71 -160 -26','#fffef6')
      oval(80,21,61,4,'#ffffffad');oval(-90,32,37,3,'#ffffffa3')
    })
  }
  cloud(.057,.30,1.05);cloud(.89,.215,.85);cloud(.24,.115,.39);cloud(.72,.355,.33)
  cloud(.025,.602,.79);cloud(.997,.506,1.14);cloud(.31,.57,.47);cloud(.65,.615,.62)
  // Faraway tree-covered peaks and the two rolling pastures
  for(let i=0;i<2;i++){
    let x=-56*u
    while(x<w+110*u){
      const a=(55+rand()*78)*u,b=h*(.14+rand()*.13+Math.abs(x/w-.5)*.18)
      const y=h*(.95+i*.04)
      oval(x,y,a,b,grad(y-b,y,i?'#87e3bd':'#99e8df','#deffcb'))
      oval(x-a*.35,y-b*.73,a*.09,b*.095,'#ffffff40',.33)
      x+=a*(.65+rand()*.6)
    }
  }
  for(let j=0;j<2;j++){
    const base=x=>h*(.8+j*.09+.043*Math.sin(x/w*6.3+5-j*4))
    for(let x=-10;x<w+60;x+=15*u){
      let r=(12+rand()*20)*u
      oval(x,base(x),r,r*(.6+rand()*.9),j?'#68ce80':'#7ddb91')
    }
    c.beginPath();c.moveTo(0,h)
    for(let x=0;x<=w+3;x+=3)c.lineTo(x,base(x))
    c.lineTo(w,h);c.fillStyle=grad(h*(.74+j*.09),h,j?'#c3f465':'#c3f88b',j?'#62cf66':'#80dd86');c.fill()
    for(let i=0;i<w/u*.2;i++){
      let x=rand()*w,y=base(x)+rand()*.16*h
      oval(x,y,rand()*6*u,2*u,rand()<.5?'#ffffa0ab':'#4abc5c55')
    }
  }
  const blossom=(x,y,s,color)=>group(x,y,s,()=>{
    for(let i=0;i<5;i++){c.rotate(2*Math.PI/5);oval(0,-7,5,7,color)}
    oval(0,0,5,5,'#ffad24');oval(-1,-2,3,2,'#ffe247')
  })
  for(let edge=0;edge<2;edge++){
    c.save()
    if(edge){c.translate(w,0);c.scale(-1,1)}
    const length=Math.min(w*.44,h*.8)
    for(let j=0;j<2;j++){
      const base=x=>h*(.82+j*.111+.195*x/length)+Math.sin(x/u/37)*11*u
      for(let x=-25*u;x<length;x+=23*u){
        let y=base(x),r=(27+rand()*43)*u
        oval(x,y+r*.52,r,r,grad(y-r*.5,y+r,j?'#97ed4d':'#adef58',j?'#42c758':'#68d659',j?'#149f69':'#37bf72'))
        c.fillStyle=j?'#149f69':'#37bf72';c.fillRect(x-r*.8,y+r*.96,r*1.6,h)
        oval(x-r*.33,y-r*.21,r*.18,r*.075,'#efff8caa',-.62)
      }
      for(let i=0;i<length/(6*u);i++){
        let x=rand()*length,y=base(x)+rand()*80*u
        oval(x,y,5*u,(5+rand()*13)*u,rand()<.4?'#c4ff66aa':'#1fb36488',rand()*2-1)
      }
      for(let i=0;i<length/(30*u);i++){
        let x=rand()*length
        blossom(x,base(x)+rand()*h*.09,u*(.41+rand()*(j?1.25:.58)),['#fffef4','#ff93b9','#ffdd4b','#fffef4'][i%4])
      }
    }
    c.restore()
  }
}
