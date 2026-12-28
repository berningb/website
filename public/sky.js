const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const toggle = document.querySelector('button')
let night = false

function paint() {
  const mobile = canvas.clientWidth <= 760
  const scale = mobile ? 2 : Math.max(2, Math.round(canvas.clientWidth / 540))
  const w = canvas.width = Math.round(canvas.clientWidth / scale)
  const h = canvas.height = Math.round(canvas.clientHeight / scale)
  const coast = Math.floor(h * .74)
  const sun = Math.round(w * .72)
  const cy = Math.round(h * (mobile ? .56 : .46))
  const radius = Math.round(Math.min(w * .14, h * .17))
  let seed = 314
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  function rect(x,y,width,height,color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(width),Math.ceil(height))
  }
  function gradient(start,end,colors) {
    const fill = ctx.createLinearGradient(0,start,0,end)
    colors.forEach((color,i) => fill.addColorStop(i/(colors.length-1),color))
    rect(0,start,w,end-start,fill)
  }
  gradient(0,coast,night ? ['#090923','#242165','#4958ac','#ad94ca'] :
    ['#191744','#473484','#a54d91','#fa706b','#ffbf74'])
  for(let i=0;i<w*.47;i++){
    const x=random()*w, y=random()*cy
    rect(x,y,1,1,'#ffefcf99')
    if(random()<.055){
      rect(x-1,y,3,1,'#ffe1bd')
      rect(x,y-2,1,5,'#ffe1bd')
    }
  }
  for(let y=-radius;y<=radius;y++){
    const half = Math.sqrt(radius**2-y**2)
    rect(sun-half,cy+y,2*half,1,night?'#e2faff':'#fff2b5')
  }
  for(let i=0;i<36;i++){
    const x=random()*w, y=cy+(random()-.32)*h*.31
    const size=random()*w*.12
    for(let j=0;j<7;j++){
      rect(x+random()*size,y-j*.65,size*random()+3,1,night?'#7773b277':'#ffac8377')
    }
  }
  gradient(coast,h,night?['#898eda','#272357','#100e21']:['#ff9878','#8e467e','#100e21'])
  for(let i=0;i<w*2;i++){
    const y=random()*(h-coast)
    rect(random()*w,coast+y,random()*12,1,'#21144544')
    const spread=(random()-random())*(radius+y*.7)
    rect(sun+spread,coast+y,random()*9,1,night?'#b2dff588':'#ffdf8c99')
  }
  function pine(x,y,size,color){
    rect(x,y-size,1,size+1,color)
    for(let j=2;j<size*.91;j++){
      const half=Math.floor(j*(.08+random()*.11))
      rect(x-half,y-size+j,2*half+1,2,color)
    }
  }
  const colors=night?['#494488','#302d68','#211c45','#100e21']:
    ['#b54d75','#73366d','#392355','#100e21']
  colors.forEach((color,layer)=>{
    const base=coast+[0,2,9,h-coast][layer]
    let noise=0
    for(let x=0;x<w;x++){
      noise=noise*.94+random()*2-1
      const u=x/w
      const edge=Math.abs(u-.67)
      const ridge=Math.sin(u*21+layer*3)*.05+Math.sin(u*48+layer)*.022
      let depth=(edge*.56+ridge+.07-layer*.075)*h+noise
      if(layer===3) depth=(Math.max(.39-u,u-.79,0)*.55+.025)*h+noise
      if(depth<=0) continue
      const y=base-depth
      rect(x,y,1,depth+1,color)
      if(layer>=2 && random()<.32) pine(x,y,(4+random()*depth*.8),color)
    }
  })
  rect(0,h-4,w,4,'#100e21')
}
toggle.onclick=()=>{
  night=!night
  toggle.textContent=night?'☀':'☾'
  toggle.title=night?'Switch to sunset':'Switch to night'
  toggle.setAttribute('aria-label',toggle.title)
  paint()
}
new ResizeObserver(paint).observe(canvas)
