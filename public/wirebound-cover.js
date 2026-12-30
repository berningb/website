// Draw the pendant once on the same pixel grid as the game covers.
const paintWireboundCover = (() => {
  const art = document.createElement('canvas')
  art.width = 240
  art.height = 135
  const c = art.getContext('2d')
  const ink = '#160f29'
  const gold = ['#692b3c', '#c25939', '#ffab50', '#fff2a1']
  function dot(x, y, size, color) {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), size, size)
  }
  function wire(points, size = 4) {
    for (let k = -1; k < 4; k++) {
      const width = k < 0 ? size + 2 : size - k
      if (width < 1) break
      for (let i = 2; i < points.length; i += 2) {
        const dx = points[i] - points[i-2], dy = points[i+1] - points[i-1]
        const steps = Math.max(Math.abs(dx), Math.abs(dy))
        for (let j = 0; j <= steps; j++) {
          const x = points[i-2] + dx*j/steps, y = points[i-1] + dy*j/steps
          dot(x - width/2, y - width/2 - k/2, width, gold[k] || ink)
        }
      }
    }
  }
  const sky = ['#53305e','#422755','#35214b','#2a1b40','#211635','#17112c']
  for (let y = 0; y < 135; y++) {
    for (let x = 0; x < 240; x++) {
      const d = Math.hypot((x-120)*0.75,y-66) / 18
      dot(x,y,1,sky[Math.min(5, Math.floor(d + ((x+y)%2)*0.18))])
    }
  }
  for (let i = 0; i < 110; i++)
    dot((i*83)%240,(i*i*17+i*3)%133,1,i%3 ? '#795080' : '#ef987d')
  for (const side of [-1,1]) {
    const x = n => 120 + side*n
    wire([x(77),-4,x(48),13,x(21),24,120,27],3)
    wire([x(5),29,x(12),19,x(12),12,x(8),8,x(3),10,120,17,120,29])
  }
  // Flat facets, with the light catching the upper left edge.
  const colors = ['#073452','#095775','#087c91','#10aea9','#43e3bf','#b4ffdc','#faffdc']
  function facet(shade, ...points) {
    const path = new Path2D()
    path.moveTo(points[0],points[1])
    for (let i=2;i<points.length;i+=2) path.lineTo(points[i],points[i+1])
    path.closePath()
    for (let y=30;y<=116;y++) for (let x=86;x<=154;x++)
      if (c.isPointInPath(path,x,y)) dot(x,y,1,colors[shade])
  }
  facet(0,120,30,153,72,149,95,136,110,120,116,103,110,89,95,87,72)
  facet(4,120,30,87,72,101,74,116,52)
  facet(3,120,30,116,52,135,65,153,72)
  facet(2,116,52,101,74,119,99,140,80,135,65)
  facet(3,116,52,101,74,126,81)
  facet(5,116,52,101,74,106,59)
  facet(1,135,65,153,72,140,80,136,110,119,99)
  facet(4,87,72,101,74,103,110)
  facet(3,101,74,119,99,103,110)
  facet(2,103,110,119,99,136,110,120,116)
  facet(5,103,110,119,99,110,109)
  facet(4,140,80,149,95,136,110)
  wire([120,30,104,46,88,69,86,84,91,99,103,111,120,117,137,111,149,99,154,84,152,69,136,46,120,30],5)
  wire([115,32,100,55,95,74,99,91,109,105,127,115,139,115,145,110,144,104,139,102,136,106])
  wire([126,32,142,58,144,72,139,84,127,91,116,90,110,84,110,76,116,70,124,70,129,75,128,81,123,84,119,82,119,79])
  wire([89,94,101,99,118,99,135,93,149,83,155,73],3)
  for (let i=0;i<3;i++) wire([112,25+i*4,128,27+i*4])
  return (ctx,t) => {
    ctx.drawImage(art,0,0)
    for (const [x,y,r] of [[44,51,4],[69,87,2],[185,47,3],[203,91,5],[105,55,4],[139,85,2],[122,28,2]]) {
      const n = Math.round(r*(0.72+0.48*Math.sin(t*3+x)))
      ctx.fillStyle = '#ffcc87'
      ctx.fillRect(x-n,y,n*2+1,1)
      ctx.fillRect(x,y-n,1,n*2+1)
      ctx.fillStyle = '#fffada'
      if (n>2) ctx.fillRect(x-1,y-1,3,3)
    }
  }
})()
