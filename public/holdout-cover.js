// Marrow Ferry, looking across the river from the barricade.
function paintHoldoutCover(c, t) {
  const ink = '#19152b', dark = '#302139', rust = '#864052'
  const p = (x,y,w,h,color) => {
    c.fillStyle = color
    c.fillRect(Math.floor(x),Math.floor(y),w,h)
  }
  const sky = c.createLinearGradient(0,0,0,76)
  sky.addColorStop(0,'#523260')
  sky.addColorStop(.57,'#e75a53')
  sky.addColorStop(1,'#ffb85e')
  p(0,0,240,135,sky)
  for (let i=-22;i<=22;i++) {
    const r = Math.round(Math.sqrt(484-i*i))
    p(138-r,43+i,r*2,1,'#ffe48b')
  }
  for (let i=0;i<28;i++)
    p((i*71+t*2)%310-60,8+i*17%48,12+i*13%53,1+i%3,'#ac435455')
  for (let i=0;i<28;i++) {
    const h = 6+i*19%21
    p(i*9,74-h,10,h,rust)
    p(i*9+3,70-h,2,5,rust)
  }
  for (let i=0;i<14;i++) {
    const h = 8+i*13%16
    p(i*19,76-h,19,h,'#532d46')
    p(i*19-1,75-h,21,2,dark)
    for(let j=0;j<3;j++) if ((i+j)%3)
      p(i*19+3+j*5,79-h,2,3,'#f28054')
  }
  p(0,76,240,19,'#74364d')
  for(let i=0;i<75;i++)
    p((i*47+Math.sin(t*2+i)*3)%240,77+i%16,3+i%12,1,i%3?rust:'#cf5650')
  for(let i=0;i<14;i++) p(125+Math.sin(i+t*2)*9,76+i,20-i,1,'#ff9855')
  // Riveted tank and trestle.
  for (let i=0;i<36;i++) {
    p(174-i/6,38+i,3,1,dark)
    p(196+i/6,38+i,3,1,dark)
    p(173+i*.75,38+i,2,1,dark)
    p(198-i*.75,38+i,2,1,dark)
  }
  p(170,17,32,22,dark)
  p(171,18,6,19,rust)
  p(171,18,2,19,'#e5694e')
  for(let i=0;i<9;i++) p(167+i*2,17-i,38-i*4,1,ink)
  p(166,37,40,3,ink)
  p(168,32,36,1,ink)
  for(let i=0;i<7;i++) p(168+i*6,32,1,6,ink)
  p(185,5,2,6,ink)
  p(185,4,2,2,Math.sin(t*4)>0?'#fff6bc':'#fa4538')
  for(const x of [18,93,229]) {
    p(x,26,4,70,ink)
    p(x-8,30,20,3,ink)
    p(x-5,26,2,5,ink)
    p(x+7,26,2,5,ink)
  }
  for(let x=0;x<240;x++) {
    const u=x<18?(x+57)/75:x<93?(x-18)/75:(x-93)/136
    p(x,29+44*u*(1-u),1,1,ink)
  }
  p(0,91,240,44,dark)
  p(0,91,240,2,ink)
  for(let i=0;i<53;i++) p(i*73%240,94+i*7%40,3+i%12,2,i%3?ink:'#573044')
  for(let i=0;i<5;i++) p(i*55,113,29,3,'#a75545')
  // Shuffling silhouettes with torn shirts and reaching arms.
  function zombie(x,y,s,shirt) {
    const step=Math.sin(t*3+x)
    const block=(a,b,w,h,color=ink)=>p(x+a*s,y+b*s,w*s,h*s,color)
    block(-6,-1,13,2)
    block(-3,-7,2,7)
    block(1,-7,2,6)
    block(-4+step,-2,3,2)
    block(1-step,-2,3,2)
    block(-4,-15,8,10)
    block(-3,-14,6,7,shirt)
    block(-5,-20,7,7)
    block(-5,-18,5,4,'#799078')
    block(-5,-17,1,1,'#fff77a')
    block(-11,-13+step,10,3)
    block(-10,-13+step,4,1,'#a6ac78')
    block(-7,-10,8,2)
    block(-8,-10,3,1,'#799078')
  }
  zombie(152-3*Math.sin(t),98,1,'#9b4345')
  zombie(202-3*Math.sin(t),97,1,'#566077')
  zombie(176-4*Math.sin(t*.8),115,2,'#794052')
  zombie(236-4*Math.sin(t*.8),127,3,'#465362')
  // Survivor in a red scarf with a pack and rifle.
  p(11,124,83,11,ink)
  p(42,95,14,30,ink)
  p(61,94,13,31,ink)
  p(68,119,12,6,ink)
  p(43,99,5,17,'#45415a')
  p(37,66,37,37,ink)
  p(43,69,25,27,'#3e5260')
  p(48,43,24,26,ink)
  p(57,50,15,13,'#cc704d')
  p(67,52,5,8,'#ffb961')
  p(66,54,4,3,ink)
  p(45,43,28,9,ink)
  p(49,39,20,6,ink)
  p(47,45,25,4,'#714253')
  p(47,49,34,3,ink)
  p(47,64,26,6,'#e63c34')
  p(55,64,18,2,'#ff9242')
  for(let i=0;i<33;i++) p(47-i,65+i/5+Math.sin(t*4+i/6)*2,1,5,'#ba2c36')
  p(25,69,21,32,ink)
  p(28,72,14,24,'#784037')
  p(28,74,14,3,'#c47544')
  p(30,83,10,10,dark)
  const lift=Math.round(Math.sin(t*2))
  p(56,72+lift,57,7,ink)
  p(77,72+lift,32,1,'#eb9258')
  p(102,69+lift,3,4,ink)
  p(68,78+lift,8,9,ink)
  p(53,76,12,11,ink)
  p(60,78,29,7,ink)
  p(81,76+lift,7,6,'#ed9557')
  p(52,75,12,9,'#617080')
  p(52,75,12,2,'#ffb257')
}
