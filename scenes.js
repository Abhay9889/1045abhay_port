// Local coordinates use +z toward the viewer and +y down.
// The same camera projects solid geometry, billboards and road markings.
function projectScene(ctx,id,time,width,height,mx,my,scroll){
 const palettes=[
  ['#56eaff','#387afa','#123b77','#08152e'],
  ['#62ffd6','#17ac99','#12565a','#071f29'],
  ['#ff90c8','#a579ff','#532c85','#210f37'],
  ['#ffc46a','#ff6842','#973726','#201521'],
  ['#bfa6ff','#8455f2','#49308d','#170f33'],
  ['#80ffdf','#315bff','#143974','#061827']
 ]
 const [light,color,shade,dark]=palettes[id]
 const white='#f1faff',tau=Math.PI*2
 const t=time*2.25
 const yaw=(id===3?-.65:-.32)+.18*Math.sin(time)+mx*.72+scroll*.19
 const pitch=id===4?.48+my*.23+scroll*.08:(id===3?.62:.27)+my*.36+scroll*.13
 const c=Math.cos(yaw),s=Math.sin(yaw),h=Math.cos(pitch),v=Math.sin(pitch)
 function P(x,y,z){
  const depth=z*c-x*s
  return [x*c+z*s,y*h+depth*v,depth*h-y*v]
 }
 ctx.save()
 ctx.scale(width/500,height/300)
 ctx.globalAlpha=1
 ctx.lineJoin=ctx.lineCap='round'
 function gradient(x,y,u,b,...colors){
  const g=ctx.createLinearGradient(x,y,u,b)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 function paint(fill,stroke,size=1){
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=size;ctx.stroke()}
 }
 function polygon(points,fill,stroke,size){
  ctx.beginPath()
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
  if(fill)ctx.closePath()
  paint(fill,stroke,size)
 }
 function circle(x,y,r,fill,outline,lw){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);paint(fill,outline,lw)
 }
 function rect(x,y,w,h,r,fill,outline,lw){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);paint(fill,outline,lw)
 }
 function plane(x,y,z,draw){
  const [a,b]=P(x,y,z)
  ctx.save();ctx.transform(c,-s*v,0,h,a,b);draw();ctx.restore()
 }
 function glow(x,y,r,col){
  ctx.shadowBlur=13;ctx.shadowColor=col;circle(x,y,r,col);ctx.shadowBlur=0
 }
 function box(x,y,z,w,H,d,front,top,side,stroke){
  const X=w/2,Y=H/2,Z=d/2
  const point=(i,j,k)=>P(x+i*X,y+j*Y,z+k*Z)
  const a=s<0?1:-1
  polygon([point(a,-1,1),point(a,-1,-1),point(a,1,-1),point(a,1,1)],side,stroke)
  polygon([point(-1,-1,1),point(-1,-1,-1),point(1,-1,-1),point(1,-1,1)],top,stroke)
  polygon([point(-1,-1,1),point(1,-1,1),point(1,1,1),point(-1,1,1)],front,stroke)
 }
 const bg=ctx.createRadialGradient(0,-20,8,0,0,270)
 bg.addColorStop(0,shade);bg.addColorStop(.7,dark);bg.addColorStop(1,'#080d19')
 ctx.fillStyle=bg;ctx.fillRect(-252,-152,504,304)
 for(let i=-14;i<=14;i++){
  polygon([P(i*26,100,-500),P(i*26,100,500)],null,light+'1c')
  polygon([P(-500,100,i*26),P(500,100,i*26)],null,light+'1c')
 }
 for(let i=0;i<54;i++)circle(235*Math.sin(i*37),133*Math.cos(i*11+t*.07),i%3?.8:1.5,light+'66')
 const bob=7*Math.sin(t*1.6)
 const enamel=gradient(-70,-70,80,90,white,light,color)
 const ink=gradient(-60,-60,64,80,shade,dark,'#080e21')
 if(id===4){
  // Curved leaves share a spine. Project their edges and ink on the same surface.
  const honey='#ffcc68'
  const page=(sign,u,z,layer)=>P(sign*u*139,61+bob*.45-26*Math.sin(u*2.7)-u*5+layer*3,z)
  const curve=(sign,z,layer,start=0,end=1)=>Array.from({length:23},(_,j)=>page(sign,start+(end-start)*j/22,z,layer))
  for(const sign of [s>0?-1:1,s>0?1:-1]){
   for(let i=5;i>=0;i--){
    const fill=i===5?color:i?gradient(-130,0,130,0,'#9e87fa','#4030a5','#c497ff'):
     gradient(sign*142,0,0,50,'#c8edff','#fff4e1','#beadfc','#7660ba')
    const span=i===5?82:74
    polygon([...curve(sign,-span,i),...curve(sign,span,i,1,0)],fill,i===5?honey:i?'#d6c7ff':'#ffffff',i===5?2:1)
   }
   for(let j=0;j<7;j++){
    polygon(curve(sign,-52+j*17,0,.13,j===6?.61:.88),null,j===0?'#7244e6':'#8069bc99',j===0?4:2)
   }
  }
  // A rotating faceted crystal casts light onto the paper.
  const lift=-49+7*Math.sin(t*1.7)-my*18
  const [cx,cy]=P(0,lift,0)
  const [bx,by]=P(0,57,0)
  polygon([[bx-48,by],[cx-24,cy],[cx+24,cy],[bx+48,by]],gradient(0,cy,0,by,'#ffe7a400','#ffcc664a'))
  const ring=Array.from({length:81},(_,i)=>{
   const a=tau*i/80
   return P(108*Math.cos(a),lift+17*Math.sin(2*a+t*.6),68*Math.sin(a))
  })
  polygon(ring,null,'#e7d6ff99',1.2)
  for(let i=0;i<7;i++){
   const [u,b,z]=ring[Math.floor((i*80/7+t*10)%80)]
   glow(u,b,3+z*.015,i%2?honey:'#78ffff')
  }
  const equator=Array.from({length:6},(_,i)=>{
   const a=i*tau/6+t*.8
   return P(35*Math.cos(a),lift,35*Math.sin(a))
  })
  const peak=P(0,lift-48,0),base=P(0,lift+41,0)
  const faces=equator.map((a,i)=>[a,equator[(i+1)%6]]).sort(([a,b],[u,w])=>a[2]+b[2]-u[2]-w[2])
  for(const [a,b] of faces){
   const bright=a[0]<cx
   polygon([peak,a,b],bright?'#fff2ad':'#ffad43','#fff5d4',1.2)
   polygon([base,a,b],bright?'#ff8045':'#ffce5c','#ffebba',1)
  }
  glow(...peak.slice(0,2),3,white)
  glow(bx,by,4,honey)
 }else if(id===5){
  // Offset storage layers expose the illuminated read/write channels.
  const mint='#6dffdd',blue='#628bff'
  const angle=.39+my*.31+scroll*.12+.045*Math.sin(time)
  const spread=55+9*Math.abs(mx)+5*Math.sin(t*.75)
  const radius=91,ry=radius*Math.sin(angle)
  const shift=mx*24+Math.sin(time)*6
  for(const sign of [-1,1]){
   for(let i=-2;i<=2;i++){
    const start=sign*79,end=sign*(192+13*Math.cos(i*2))
    const trace=[[start,25*i],[sign*122,25*i],[sign*158,45*i],[end,45*i]]
    polygon(trace,null,blue+'88',2)
    circle(end,45*i,4,dark,mint,1.5)
    ctx.setLineDash([10,155]);ctx.lineDashOffset=t*sign*62+i*32
    polygon(trace,null,i%2?mint:'#c3d4ff',3)
    ctx.setLineDash([])
   }
  }
  for(let j=1;j>=-1;j--){
   ctx.save()
   ctx.translate(shift*j,j*spread+bob*.5-16)
   const barrel=gradient(-radius,0,radius,0,'#0e275c','#4c83dc','#203d80','#131f4d','#244199','#0b2449')
   function rim(y,r,fill,stroke,size){
    ctx.beginPath();ctx.ellipse(0,y,r,r*ry/radius,0,0,tau);paint(fill,stroke,size)
   }
   rim(34,90,'#0a2545',mint,2)
   ctx.beginPath();ctx.moveTo(-radius,0);ctx.lineTo(-radius,30)
   ctx.ellipse(0,30,radius,ry,0,Math.PI,0,true)
   ctx.lineTo(radius,0);paint(barrel,'#819eff',1)
   for(let i=-10;i<=10;i++){
    const a=i*.12+Math.sin(t*.7+mx)*.18
    const u=radius*Math.sin(a),b=ry*Math.cos(a)
    if(i<-2)polygon([[u,b+9],[u,b+20]],null,'#c4efffa6',1.6)
    if(i===4||i===5||i===6)glow(u,b+15,2.8,i===j+5?'#ffcc6e':mint)
   }
   rim(0,radius,gradient(0,-ry,0,ry,'#537cf5','#1a3f85','#0a1a42'),'#a4cfff',2)
   for(const r of [72,61,46,31])rim(0,r,null,r===61?mint:'#85adfba8',1.3)
   rim(0,20,'#152049',blue,2)
   const a=t*1.4+j*2+mx*3
   glow(Math.cos(a)*61,Math.sin(a)*ry*61/radius,4,mint)
   ctx.restore()
  }
 }else if(id===0){

  // Assistant shell, recessed visor and typing indicators.
  plane(0,bob,0,()=>{
   rect(-3,-98,6,48,3,light);glow(0,-98,8,light)
   rect(-112,-19,224,50,17,color,light,2)
  })
  for(let z=-22;z<=26;z+=4)plane(0,bob,z,()=>rect(-94,-62,188,130,42,z===26?enamel:color,z===26?white:null,2))
  plane(0,bob,28,()=>{
   rect(-80,-46,160,93,34,ink,'#d1ffff',2)
   for(const sign of [-1,1]){
    const blink=1- .92*Math.pow(Math.max(0,Math.cos(t*2)),42)
    rect(sign*32-7+mx*20,-8-14*blink+my*16,14,28*blink,7,light)
   }
   ctx.beginPath();ctx.arc(0,7,15,.19*Math.PI,.81*Math.PI);paint(null,light,4)
  })
  for(const sign of [-1,1]){
   const x=sign*153,y=-sign*65+6*Math.cos(t+sign)
   rect(x-40,y-24,80,48,18,sign>0?light:'#ffc36e',white,1)
   polygon([[x-12*sign,y+20],[x-23*sign,y+34],[x-23*sign,y+20]],sign>0?light:'#ffc36e')
   for(let i=-1;i<=1;i++)circle(x+i*15,y+3*Math.sin(t*4+i*2),4,dark)
  }
 }else if(id===1){
  // A checkmarked ballot descends through the slot, occluded by the front lip.
  const phase=(t*.28%1+1)%1
  const drop=Math.min(1,Math.max(0,(phase-.35)*1.75))
  const y=-73+drop*drop*116+3*Math.sin(t*3)
  box(0,54,0,167,89,123,ink,shade,dark,light)
  box(0,6,0,180,16,136,color,light,shade,white)
  polygon([P(-65,-3,-9),P(65,-3,-9),P(65,-3,9),P(-65,-3,9)],dark)
  plane(0,-3,0,()=>{
   ctx.beginPath();ctx.rect(-80,-150,160,151);ctx.clip()
   ctx.globalAlpha=Math.min(1,.42+phase*10)
   rect(-49,y-48,98,128,8,white)
   rect(-28,y-30,56,55,10,'#d1fff4',color,2)
   polygon([[-16,y-4],[-4,y+8],[19,y-16]],null,'#087a68',8)
   for(let i=0;i<2;i++)rect(-30,y+39+i*10,60,4,2,'#7cb8b2')
  })
  plane(0,57,63,()=>{
   polygon([[-25,-20],[0,-28],[25,-20],[22,7],[15,18],[0,29],[-15,18],[-22,7]],shade,light,2)
   rect(-10,-4,20,17,4,light);ctx.beginPath();ctx.arc(0,-4,7,Math.PI,2*Math.PI);paint(null,light,3)
   circle(0,3,2,dark)
  })
  for(const sign of [-1,1])for(let i=0;i<3;i++)glow(147*sign,40-i*28+7*Math.sin(t+i),2+i,light)
 }else if(id===2){
  const users=[]
  for(let i=0;i<6;i++){
   const a=i*tau/6+t*.32
   const [x,y,z]=P(173*Math.cos(a),63*Math.sin(a),88*Math.sin(a))
   users.push([x,y+25*Math.sin(a),z])
  }
  for(const [x,y] of users)polygon([[0,bob],[x,y]],null,light+'88',1.6)
  function avatar([x,y,z]){
   const r=23+z*.042
   circle(x,y,r+4,dark,light,1.5);circle(x,y,r,gradient(x-r,y-r,x+r,y+r,color,shade))
   circle(x,y-r*.26,r*.34,white)
   ctx.beginPath();ctx.arc(x,y+r*.62,r*.56,Math.PI,tau);paint(white)
   glow(x+r*.78,y-r*.78,3,'#7cffe1')
  }
  users.filter(u=>u[2]<0).forEach(avatar)
  plane(0,bob,0,()=>{
   for(let i=9;i>=0;i--)rect(-64+i,-66-i,128,132,32,i?shade:gradient(-70,-70,55,64,light,color,shade),i?null:white,2)
   const beat=1+.08*Math.sin(t*4)
   ctx.scale(beat,beat)
   ctx.beginPath();ctx.moveTo(0,38);ctx.bezierCurveTo(-81,-15,-27,-56,0,-24);ctx.bezierCurveTo(27,-56,81,-15,0,38);paint(white)
  })
  users.filter(u=>u[2]>=0).forEach(avatar)
 }else{
  // Intersection with independent lanes, traffic clusters and sensor pulses.
  for(const axis of [0,1]){
   const road=(x,z)=>axis?P(z,53,x):P(x,53,z)
   polygon([road(-46,-500),road(46,-500),road(46,500),road(-46,500)],'#252437')
   for(let i=-12;i<13;i++)if(Math.abs(i)>1){
    polygon([road(0,i*30),road(0,i*30+14)],null,'#fce4a8aa',2)
    for(const edge of [-43,43])polygon([road(edge,i*30),road(edge,i*30+30)],null,color,2)
   }
  }
  const objects=[]
  for(const x of [-1,1])for(const z of [-1,1]){
   for(let i=0;i<3;i++){
    const X=x*(88+59*(i%2)),Z=z*(88+59*Math.floor(i/2)),H=30+((i+2*x+3*z+10)%5)*16
    objects.push({depth:P(X,50,Z)[2],draw:()=>{
     box(X,53-H/2,Z,46,H,46,'#313149','#56526e','#191a30','#9582a64d')
     for(let j=14;j<H;j+=14)polygon([P(X-14,53-j,Z+24),P(X+12,53-j,Z+24)],null,j%3?light+'99':'#8cdfff',2)
    }})
   }
  }
  for(let i=0;i<12;i++){
   const axis=i%2,dir=i%4<2?1:-1
   const pos=dir*((t*56+Math.floor(i/4)*160+axis*87+480)%480-240)
   const x=axis?pos:dir*21,z=axis?-dir*21:pos
   const col=i%3===0?'#5cddff':light
   objects.push({depth:P(x,53,z)[2],draw:()=>{
    box(x,46,z,axis?32:16,12,axis?16:32,shade,col,color)
    box(x,37,z,axis?17:13,7,axis?13:17,dark,col,dark)
    const [u,b]=P(x,28,z);glow(u,b,2,col)
   }})
  }
  objects.sort((a,b)=>a.depth-b.depth).forEach(o=>o.draw())
  const [x,y]=P(0,52,0)
  for(let i=0;i<3;i++){
   const phase=(t*.52+i/3)%1
   ctx.beginPath();ctx.ellipse(x,y,phase*98,phase*55,0,0,tau)
   ctx.globalAlpha=1-phase;paint(null,light,2)
  }
 }
 ctx.restore()
}

// Research illustrations share the project camera's eased inputs.
function researchScene(shape,time,width,height){
 const {pen:p,mx,my,scroll,el}=shape
 const language=el.dataset.topic==='translation'
 const t=time*2.1, tau=Math.PI*2
 const yaw=.22*Math.sin(t)+mx*.94+scroll*.36
 const pitch=.12*Math.cos(t*.8)+my*.58+scroll*.24
 const accent=language?'#78eaff':'#ffc878'
 const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(pitch),h=Math.cos(pitch)
 function project(x,y,z){
  const depth=c*z-s*x
  const k=440/(440-depth*h-y*v)
  return [(c*x+s*z)*k,(y*h-depth*v)*k,k]
 }
 p.save()
 const scale=Math.min(width/300,height/178)
 p.scale(scale,scale)
 p.lineWidth=1.4;p.lineCap=p.lineJoin='round'
 function dot(x,y,r,fill){
  p.beginPath();p.arc(x,y,r,0,tau);p.fillStyle=fill;p.fill()
 }
 function spark(x,y,r){
  p.shadowBlur=10;p.shadowColor=accent;dot(x,y,r,accent);p.shadowBlur=0
 }
 function line(coords,color,weight=1){
  p.beginPath();for(const [x,y] of coords)p.lineTo(x,y)
  p.lineWidth=weight;p.strokeStyle=color;p.stroke()
 }
 function ball(radius,colors){
  const g=p.createRadialGradient(-radius*.38,-radius*.52,1,0,0,radius)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  p.shadowColor='#05051588';p.shadowBlur=14;p.shadowOffsetY=6
  dot(0,0,radius,g);p.shadowBlur=p.shadowOffsetY=0
 }
 function panel(x,y,z,w,h,colors,text,font){
  const [u,b,k]=project(x,y,z)
  p.save();p.translate(u,b);p.scale(k,k);p.transform(c,-s*v,0,Math.cos(pitch),0,0)
  p.rotate(.08*Math.sin(t+x))
  const g=p.createLinearGradient(-w/2,-h/2,w/2,h/2)
  g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1])
  for(let i=5;i>=0;i--){
   p.beginPath();p.roundRect(-w/2+i*.6,-h/2+i,w,h,12)
   p.fillStyle=i?colors[2]:g;p.fill()
  }
  p.strokeStyle='#ffffffbc';p.lineWidth=1.2;p.stroke()
  if(!language){
   p.beginPath();p.moveTo(-w*.23,h/2-2);p.lineTo(-w*.32,h/2+13);p.lineTo(-w*.04,h/2-2);p.fill()
  }
  p.font=font;p.textAlign='center';p.textBaseline='middle'
  p.fillStyle=language?'#fff':'#492314';p.fillText(text,0,1)
  p.restore()
 }
 const path=a=>project(113*Math.cos(a),32*Math.sin(a)+14*Math.cos(a),52*Math.sin(a))
 line(Array.from({length:101},(_,i)=>path(tau*i/100)),accent+'55')
 for(let i=0;i<7;i++){
  const [x,y,k]=path(t+i*tau/7)
  spark(x,y,1.8*k)
 }
 if(!language){
  // A positive remark paired with an eye roll.
  p.save();p.translate(-33+mx*9,11+5*Math.sin(t))
  ball(54,['#fff7c0','#ffce55','#ff9b29','#c55321'])
  p.save();p.beginPath();p.arc(0,0,53,0,tau);p.clip()
  p.translate(25*s,-24*v);p.rotate(-.12+.09*Math.cos(t))
  for(const side of [-1,1]){
   const x=side*20
   dot(x,-9,15,'#fffaf2')
   const look=t*1.7
   const u=x+6*Math.sin(look)+mx*4,b=-14+2*Math.cos(look)+my*4
   dot(u,b,6.7,'#402445');dot(u-2,b-2,2,'#fff')
   line([[x-10,-30+side*3],[x+10,-30-side*3]],'#713522',3)
  }
  line([[-14,21],[9,21],[15,18]],'#6a2c23',4)
  p.restore();p.restore()
  panel(58,-33+4*Math.cos(t),28,101,46,['#fff9df','#ffbc80','#b65b32'],'Great!','bold 22px Arial')
 }else{
  // Rotating meridians and two script tiles connected by flowing tokens.
  ball(55,['#64ceff','#267ace','#264385','#102342'])
  p.save()
  p.rotate(-.21+pitch*.6)
  p.beginPath();p.arc(0,0,55,0,tau);p.clip()
  for(let j=0;j<10;j++){
   const lon=t*.48+yaw+j*tau/10
   if(Math.cos(lon)<0)continue
   const pts=[]
   for(let i=0;i<=40;i++){
    const a=Math.PI*(i/40-.5)
    pts.push([55*Math.sin(lon)*Math.cos(a),55*Math.sin(a)])
   }
   line(pts,'#acf6ff88',1.2)
  }
  for(let y=-42;y<=42;y+=14){
   const r=Math.sqrt(55*55-y*y)
   p.beginPath();p.ellipse(0,y,r,6,0,0,Math.PI)
   p.strokeStyle='#affaff99';p.stroke()
  }
  p.restore()
  for(let j=0;j<2;j++){
   const arc=f=>project(144*f-72,(j?1:-1)*48*Math.sin(f*Math.PI)+16*(f-.5),38)
   line(Array.from({length:41},(_,i)=>arc(i/40)),j?'#85ffdd':'#dbd4ff',1.6)
   for(let i=0;i<3;i++){
    const f=(t*.42+i/3)%1
    const [x,y]=arc(j?1-f:f)
    spark(x,y,3)
   }
  }
  panel(-78,-13+4*Math.sin(t),12,49,55,['#44ddff','#2362ca','#153b85'],'A','bold 34px Arial')
  panel(78,11-4*Math.sin(t),12,49,55,['#a598ff','#6145cf','#412985'],'अ','bold 32px Nirmala UI, sans-serif')
 }
 p.restore()
}

// A shared orthographic camera keeps both illustrations in the card header.
function biographyScene({pen:p,el,mx,my,scroll},time,width,height){
 const study=el.dataset.bio==='study'
 const phase=time*2.1
 const yaw=(study?-.12:-.36)+.22*sin(phase*.62)+mx*.85+scroll*.24
 const pitch=(study?.46:.32)+my*.3+scroll*.12
 const c=cos(yaw),s=sin(yaw),v=sin(pitch),h=cos(pitch)
 const unit=Math.min(width/260,height/184)
 p.save()
 p.scale(unit,unit)
 p.globalAlpha=1
 p.lineJoin=p.lineCap='round'
 const glow=study?'#ffbb65':'#67dfff'
 function project(x,y,z){return [x*c+z*s,y*h+v*(z*c-x*s)]}
 function draw(points,fill,stroke,weight=1){
  p.beginPath()
  for(const q of points)p.lineTo(...q)
  if(fill){p.closePath();p.fillStyle=fill;p.fill()}
  if(stroke){p.strokeStyle=stroke;p.lineWidth=weight;p.stroke()}
 }
 function grad(...colors){
  const g=p.createLinearGradient(-80,-18,85,40)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 function dot(x,y,r,color){
  p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle=color;p.fill()
 }
 const halo=p.createRadialGradient(0,0,2,0,0,105)
 halo.addColorStop(0,glow+'38');halo.addColorStop(1,glow+'00')
 dot(0,0,105,halo)
 const base=a=>project(102*cos(a),48,53*sin(a))
 draw(Array.from({length:81},(_,i)=>base(i*Math.PI/40)),null,glow+'66')
 for(let i=0;i<6;i++)dot(...base(phase*.9+i*Math.PI/3),2,glow)
 p.translate(0,5*sin(phase*1.3))
 if(study){
  const silk=grad('#171535','#525180','#272345','#10142e')
  const rim=(y,i)=>project(56*cos(i*Math.PI/32),y,49*sin(i*Math.PI/32))
  const ring=y=>Array.from({length:65},(_,i)=>rim(y,i))
  draw(ring(25),'#141425',glow)
  const front=y=>Array.from({length:33},(_,i)=>project(56*cos(yaw+i*Math.PI/32),y,49*sin(yaw+i*Math.PI/32)))
  draw([...front(-17),...front(25).reverse()],silk,glow)
  draw(front(17),null,'#d5924e',3)
  const board=y=>[[0,-79],[98,0],[0,79],[-98,0]].map(([x,z])=>project(x,y,z))
  for(let i=6;i>=0;i--)draw(board(-23+i),i?'#211c33':grad('#514373','#24223c','#6e5373'),i?null:'#ffdc97',1.8)
  const pin=project(0,-26,0),tip=project(83,-26,9)
  const tx=tip[0]+9*sin(phase*1.7)+mx*18,ty=tip[1]+50
  draw([pin,tip,[tx,ty]],null,'#ffce70',3)
  dot(...pin,5,'#ffdd95')
  for(let i=-5;i<=5;i++)draw([[tx,ty],[tx+i*1.45+5*sin(phase),ty+23]],null,i%2?'#ffae40':'#ffdf85',1.8)
  dot(tx,ty,5,'#ffe7a5')
 }else{
  p.translate(0,6)
  p.scale(.94,.94)
  // Brushed aluminum deck, inset keyboard and hinged display.
  const deck=(x,z,y=34)=>project(x,y,z)
  const plate=(x,z,w,d,y=34)=>[deck(x,z,y),deck(x+w,z,y),deck(x+w,z+d,y),deck(x,z+d,y)]
  const silver=grad('#697381','#f5f6f8','#a9b6c4','#e3e7ee','#7c8da2')
  for(let i=6;i>=0;i--)draw(plate(-91,-41,182,109,34+i),i===0?silver:i===6?'#404752':grad('#555d69','#c1cbd8','#768392'),i?null:'#f4f8ff')
  draw([deck(-16,68,35),deck(-12,68,38),deck(12,68,38),deck(16,68,35)],'#586170')
  draw(plate(-76,-33,152,61),'#14171c','#5f6672')
  for(let j=0;j<6;j++){
   const n=j===5?9:14
   for(let i=0;i<n;i++){
    const a=j===5?[-74,-63,-52,-41,-30,31,42,53,64][i]:-74+i*10.65
    const w=j===5&&i===4?59:9.1
    const z=-31+j*9.65
    draw(plate(a,z,w,8),'#282e39','#737b85',.45)
    draw([deck(a+w*.37,z+3),deck(a+w*.63,z+3)],null,'#dee7f3aa',.65)
   }
  }
  for(const side of [-1,1])for(let j=0;j<25;j++){
   draw([deck(side*79,-30+j*2.3),deck(side*86,-30+j*2.3)],null,'#5c6672',.6)
  }
  draw(plate(-30,31,60,32),'#aab6c6','#718295',.8)
  draw([deck(-74,-39),deck(74,-39)],null,'#0b101a',4)
  const hinge=.14+.06*sin(phase*.6)+.12*my
  const panel=(x,y)=>project(x,y,-38+(y-34)*hinge)
  const screen=(a,b,d)=>[panel(-a,b),panel(a,b),panel(a,d),panel(-a,d)]
  draw(screen(91,-68,34),'#090b11',silver,2.4)
  draw(screen(86,-62,27),grad('#0c1426','#12233d','#10162a'))
  draw(screen(86,-62,-53),'#313a4c')
  ;['#ff665b','#ffca43','#42db80'].forEach((color,i)=>dot(...panel(-80+i*5,-57.5),1.6,color))
  dot(...panel(0,-65),1.3,'#546476')
  draw([panel(-54,-52),panel(-54,26)],null,'#40506b',.8)
  for(let j=0;j<8;j++){
   draw([panel(-80,-46+j*7),panel(-77,-46+j*7)],null,j%2?'#82dbfa':'#ffb048',2)
   draw([panel(-73,-46+j*7),panel(-61+j%4,-46+j*7)],null,'#7e94b8',1.6)
  }
  for(let j=0;j<11;j++){
   const x=-45+(j%4)*5,y=-44+j*6.1
   const length=15+(j*11%33)
   const cursor=(phase*4)%11
   const end=x+length*(cursor>=j&&cursor<j+1?cursor-j:1)
   draw([panel(-27-22,y),panel(-48,y)],null,'#586987',1)
   draw([panel(x,y),panel(Math.min(x+9,end),y)],null,['#b498ff','#76dffd','#ffab82'][j%3],2.4)
   if(end>x+12)draw([panel(x+12,y),panel(end,y)],null,['#77e5b7','#ffdb93','#a9c2ed'][j%3],2)
   if(cursor>=j&&cursor<j+1)draw([panel(end+2,y-2),panel(end+2,y+2)],null,'#fff',1)
  }
  for(const sign of [-1,1])draw([panel(49+sign*13,-23),panel(49+sign*26,-11),panel(49+sign*13,1)],null,'#63eeff',3.5)
  draw([panel(55,-30),panel(43,8)],null,'#ad99ff',3.5)
  const shine=32*sin(phase*.45)+mx*43
  draw([panel(shine,-62),panel(shine+27,-62),panel(shine-10,27),panel(shine-37,27)],'#ffffff0a')
 }
 p.restore()
}
