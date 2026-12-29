// Sunset siege, drawn at the gallery's native pixel resolution.
function paintFrontCover(c, t, night, season) {
  const ink = '#201933'
  const p = (x,y,w,h,color) => {
    c.fillStyle = color
    c.fillRect(Math.round(x),Math.round(y),w,h)
  }
  const sky = c.createLinearGradient(0,0,0,90)
  sky.addColorStop(0,'#754475')
  sky.addColorStop(.55,'#fa7959')
  sky.addColorStop(1,'#ffda81')
  p(0,0,240,135,sky)
  for (let y=-21;y<=21;y++) {
    const r = Math.round(Math.sqrt(441-y*y))
    p(67-r,47+y,2*r,1,'#fff4ac')
  }
  for (let i=0;i<18;i++) p(i*73%240,15+i*17%48,12+i%5*6,1+i%3,'#ffc77d99')
  for (let x=0;x<240;x+=2) {
    const y = 75+8*Math.sin(x*.07)+4*Math.cos(x*.16)
    p(x,y,2,50,'#ac5360')
    p(x,91+6*Math.sin(x*.1),2,36,'#643750')
  }
  function banner(x,y,size) {
    p(x,y,2,size === 32 ? 60 : 32,ink)
    p(x,y-2,2,3,'#ffe685')
    for(let i=0;i<size;i++) {
      const top = y+2+Math.sin(t*5-i*.35)*1.6
      const h = size*.6-Math.max(0,i-size*.72)*1.5
      p(x-i-1,top,1,Math.round(h),'#b41f48')
      p(x-i-1,top,1,2,'#ff654c')
      if(Math.abs(i-7)<3) p(x-i-1,top+4+Math.abs(i-7),1,6-2*Math.abs(i-7),'#ffd877')
    }
  }
  function wall(x,y,w) {
    p(x,y,w,111-y,ink)
    p(x+1,y+4,w-3,106-y,'#59405c')
    p(x+1,y+4,Math.floor(w*.32),106-y,'#a95f69')
    for(let j=y+7;j<103;j+=5)
      for(let i=x+2+(j%4)*2;i<x+w-6;i+=10)
        p(i,j,6,2,(i+j)%3?'#21152f44':'#ffad8938')
    p(x,y,w,3,'#e88a68')
    for(let i=x;i<x+w;i+=8) {
      p(i,y-5,5,6,ink)
      p(i,y-5,2,6,'#ffaf69')
    }
    for(let i=x+6;i<x+w-3;i+=11) {
      p(i,y+12,3,8,ink)
      p(i,y+13,1,5,'#ffbd61')
    }
  }
  banner(181,5,21)
  wall(165,31,37)
  wall(127,64,116)
  banner(143,21,17)
  wall(127,47,29)
  wall(205,41,29)
  for(let i=-14;i<=14;i++) p(180+i,88-Math.sqrt(196-i*i),1,32,ink)
  for(let i=169;i<194;i+=4) p(i,78,2,8,'#74526a')
  p(0,104,240,31,season==='Winter'?'#c4b2c9':'#c06a50')
  for(let i=0;i<120;i++) p(i*71%240,105+i*19%30,5,2,'#63304966')
  c.globalAlpha = night*.55
  p(0,0,240,135,'#101344')
  c.globalAlpha = 1
  for(let i=0;i<4;i++) {
    const u = (i*.27+t*.36+.13)%1
    const x = 136-u*148, y = 47+49*u-154*u*(1-u)
    for(let k=0;k<10;k++) p(x+k,y+k*(105-308*u)/148,2,2,k<3?'#fff398':'#ff552883')
  }
  function knight(x,y,s) {
    c.save()
    c.translate(Math.round(x),Math.round(y))
    c.scale(s,s)
    const step = Math.round(Math.sin(t*9+x)*1.4)
    p(-4-step,0,4,5,ink)
    p(2+step,0,4,5,ink)
    c.translate(0,-Math.abs(step))
    p(-5,-9,10,11,ink)
    p(-6,-14,10,7,ink)
    p(-4,-16,7,3,ink)
    p(-5,-13,9,3,'#8392b0')
    p(-3,-15,6,3,'#ddd9d2')
    p(2,-13,2,6,'#ffdb96')
    p(-7,-17,8,2,'#ff4142')
    p(-9,-16,4,3,'#b31f49')
    for(let j=0;j<12;j++) p(6+Math.floor(j/3),-5-j,2,2,'#fff3cc')
    p(4,-6,7,2,'#ffbb4c')
    p(-7,-7,10,9,ink)
    p(-6,-6,8,7,'#cb2743')
    p(-5,1,6,1,'#ff6946')
    p(-3,-6,2,7,'#ffca64')
    p(-5,-4,6,1,'#ffca64')
    c.restore()
  }
  for(let i=0;i<11;i++) knight(i*14,104+i%3,.7)
  banner(39,54,32)
  for(let i=0;i<6;i++) knight(i*24+6,115+i%2*4,1.2)
  for(let i=0;i<4;i++) knight(i*40+18,134,2)
}
