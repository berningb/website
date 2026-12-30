// Pixel Cards uses sixteen 100 x 80 frames per creature at eight fps.
const paintCardsCover = (() => {
  const hand = [
    ['stag', 55, 76, -.22, '#8fe18a', '#1b453b', 4, 3],
    ['kraken', 185, 76, .22, '#79dbff', '#18385c', 8, 8],
    ['dragon', 120, 64, 0, '#ffdb75', '#752537', 8, 6],
  ].map(([name,x,y,angle,rim,mat,cost,power]) => {
    const art = new Image()
    art.src = '/cards-' + name + '.png'
    return { art, x, y, angle, rim, mat, cost, power }
  })
  const digits = {3:'111001111001111',4:'101101111001001',6:'111100111101111',8:'111101111101111'}
  const ink = '#160f27'
  return (c,t) => {
    const box = (x,y,w,h,color) => {
      c.fillStyle = color
      c.fillRect(x,y,w,h)
    }
    function badge(x,y,color,value) {
      box(x-8,y-9,16,18,ink)
      box(x-10,y-6,20,12,ink)
      box(x-6,y-7,12,14,color)
      box(x-8,y-5,16,10,color)
      for(let i=0;i<15;i++) if(digits[value][i]==='1')
        box(x-3+i%3*2,y-5+Math.floor(i/3)*2,2,2,ink)
    }
    c.imageSmoothingEnabled = false
    const glow = c.createRadialGradient(120,75,5,120,75,128)
    glow.addColorStop(0,'#bc5271')
    glow.addColorStop(.68,'#522a63')
    glow.addColorStop(1,ink)
    box(0,0,240,135,glow)
    for(let i=0;i<70;i++) {
      const x=i*83%240, y=Math.floor((i*59+135-t*7%135)%135)
      box(x,y,1,1,'#ffcb95')
      if(i%6===0) {
        box(x-2,y,5,1,'#ffcb95')
        box(x,y-2,1,5,'#ffcb95')
      }
    }
    for(const {art,x,y,angle,rim,mat,cost,power} of hand) {
      c.save()
      c.translate(x,y+Math.round(2*Math.sin(t*3+angle*6)))
      c.rotate(angle)
      for(const [inset,color] of [[0,ink],[2,rim],[4,mat]]) {
        box(-41+inset,-48+inset,82-inset*2,96-inset*2,color)
        box(-38+inset,-51+inset,76-inset*2,102-inset*2,color)
      }
      box(-36,-44,72,68,ink)
      if(art.naturalWidth)
        c.drawImage(art,Math.floor(t*8)%16*100,0,100,80,-34,-42,68,64)
      box(-34,24,68,2,rim)
      badge(angle > 0 ? 32 : -32,-41,'#84deff',cost)
      badge(-29,37,'#ffbc59',power)
      badge(29,37,'#ff8483',power)
      for(let i=-5;i<=5;i++) box(-5+Math.abs(i),37+i,11-2*Math.abs(i),1,rim)
      box(-1,35,2,5,mat)
      c.restore()
    }
  }
})()
