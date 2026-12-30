// Sax and wail poses from Pixel Backpack's src/ui/croaker.ts.
const paintBackpackCover = (() => {
  const frog = new Image()
  frog.src = '/croaker.png'
  const stage = document.createElement('canvas')
  stage.width = 240
  stage.height = 135
  const c = stage.getContext('2d')
  function rect(x,y,w,h,color) {
    c.fillStyle = color
    c.fillRect(x,y,w,h)
  }
  const ink = '#1a102b'
  rect(0,0,240,135,ink)
  for (let x=0; x<240; x+=20) {
    rect(x,0,17,109,'#3a1841')
    rect(x+2,0,11,109,'#60204b')
    rect(x+4,0,5,109,'#852347')
  }
  for (let y=0; y<110; y++) {
    const spread = Math.floor(y*.42)
    rect(95-spread,y,29+spread*2,1,'#ffbb793f')
    rect(211-spread,y,11+spread,1,'#9989ff36')
  }
  for (let x=0; x<240; x+=10) {
    const y = Math.round(4+15*Math.abs(Math.sin(x*Math.PI/120)))
    rect(x,y,10,2,ink)
    rect(x+3,y+1,4,5,'#f09956')
    rect(x+4,y+1,2,4,'#fff1ab')
  }
  rect(0,107,240,28,'#753347')
  rect(0,108,240,2,'#da684b')
  rect(0,116,240,3,ink)
  for(let i=0;i<30;i++) {
    rect(i*8,119,7,16,'#ffdfaa')
    rect(i*8,132,7,3,'#c17667')
  }
  for(let i=0;i<30;i++) {
    if (![2,6].includes(i%7)) rect(i*8+6,119,4,10,ink)
  }
  rect(61,110,84,4,ink)
  rect(169,111,47,3,ink)
  c.save()
  c.translate(172,77)
  c.scale(2,2)
  paintPack(c,true,0,0)
  c.restore()
  return (ctx,t) => {
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(stage,0,0)
    const solo = Math.sin(t*4) > .45
    if (frog.naturalWidth)
      ctx.drawImage(frog,solo ? 68 : 0,0,68,62,53,4,120,110)
    for(let i=0;i<4;i++) {
      const f = (i/4+t*.26)%1
      const x = Math.round(167+f*46+4*Math.sin(f*9))
      const y = Math.round(63-f*59)
      ctx.fillStyle = ['#ffe07f','#91f2ea','#ff97b9','#fff5cc'][i]
      ctx.fillRect(x,y,2,9)
      ctx.fillRect(x+2,y,4,3)
      ctx.fillRect(x-4,y+7,6,3)
      ctx.fillRect(x-3,y+6,4,5)
    }
  }
})()
