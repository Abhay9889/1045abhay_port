const nav=document.querySelector('nav'), menu=document.querySelector('#menu')
const header=document.querySelector('header')
const brandLink=header.firstElementChild
const lens=nav.querySelector('.lens')
const tabs=[...nav.querySelectorAll('a'),header.querySelector('.talk')]
const destinations=tabs.map(link=>document.querySelector(link.hash))
function syncHeader(){
 const threshold=Math.min(innerHeight*.36,260)
 let current=0
 for(let i=1;i<tabs.length;i++){
  if(destinations[i].getBoundingClientRect().top<=threshold)current=i
 }
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)current=tabs.length-1
 tabs.forEach((link,i)=>{
  if(i===current)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 })
 const link=tabs[current]
 const contact=current===tabs.length-1
 lens.style.opacity=contact?0:1
 if(!contact){
  lens.style.width=link.offsetWidth+'px'
  lens.style.height=link.offsetHeight+'px'
  lens.style.transform='translate('+link.offsetLeft+'px,'+link.offsetTop+'px)'
 }
 header.classList.toggle('compact',scrollY>45)
}
document.addEventListener('pointerdown',e=>{
 if(nav.classList.contains('open')&&!header.contains(e.target))toggle(false)
})
header.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)})
new ResizeObserver(syncHeader).observe(nav)
function toggle(open){
 if(open)lens.style.transition='none'
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'×':'☰'
 syncHeader()
 if(open){lens.getBoundingClientRect();lens.style.transition=""}
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
nav.onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape') toggle(false)})

const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const motion=document.querySelector('#motion')
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let w,h,mobile,time=0,last=0,frame,x=0,y=0,tx=0,ty=0
const dust=Array.from({length:420},()=>[Math.random(),Math.random(),Math.random()])
const {sin,cos}=Math
// Backlight and light trails follow the same scroll coordinate as the portrait.
let shot=0
function drawBacklight(){
 if(!shot||paused)return
 const reveal=Math.min(1,shot/.22,Math.max(0,(.95-shot)/.2))
 const focus=Math.min(1,shot/.69)
 const size=Math.min(w,h)
 const x0=w*(.5-.05*sin(focus*6.28)),y0=h*.46
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 const rim=ctx.createRadialGradient(x0,y0,0,x0,y0,size*.55)
 rim.addColorStop(0,'#ff955244')
 rim.addColorStop(.45,'#ff713222')
 rim.addColorStop(1,'#ff6a2000')
 ctx.globalAlpha=reveal
 ctx.fillStyle=rim;ctx.fillRect(0,0,w,h)
 for(const sign of [-1,1]){
  const hue=sign===1?'#ffc078':'#839dff'
  const beam=ctx.createLinearGradient(0,h*.12,0,h*.88)
  beam.addColorStop(0,hue+'00')
  beam.addColorStop(.5,hue+'a8')
  beam.addColorStop(1,hue+'00')
  for(let j=0;j<13;j++){
   const depth=(j/13+focus*.38)%1
   const phase=shot*6+sign*.8+depth*.54
   ctx.beginPath()
   for(let i=0;i<=72;i++){
    const u=i/72
    const x=x0+sign*size*(.20+depth*.16+.11*sin(phase+u*4.5)+.1*cos(u*6.28+phase))
    const y=h*(.09+u*.82)
    if(i===0)ctx.moveTo(x,y)
    else ctx.lineTo(x,y)
   }
   ctx.lineWidth=.6+depth*.9
   ctx.globalAlpha=reveal*(.08+.33*depth)
   ctx.strokeStyle=beam;ctx.stroke()
  }
 }
 for(let i=0;i<125;i++){
  const a=i*2.4+focus*.46
  const depth=(i*.618+shot*.89)%1
  const r=size*(.19+.62*depth*depth)
  ctx.globalAlpha=reveal*sin(depth*Math.PI)*.64
  ctx.beginPath()
  ctx.moveTo(x0+cos(a)*r,y0+sin(a)*r)
  const end=r+depth*depth*(3+19*smooth((shot-.45)/.35))
  ctx.lineTo(x0+cos(a)*end,y0+sin(a)*end)
  ctx.strokeStyle=i%3?'#ffb980':'#a7cfff'
  ctx.lineWidth=.7+depth;ctx.stroke()
 }
 ctx.restore()
}

function draw(){
 ctx.clearRect(0,0,w,h)
 drawBacklight()
 const t=time*.65
 ctx.fillStyle='#ff7935'
 for(const [a,b,c] of dust){
  const u=(a+t*.008*c)%1,v=(b+1-t*.013*c%1)%1
  if(mobile? v<.45&&u>.22&&u<.78 : u>.59&&u<.88&&v<.68)continue
  ctx.globalAlpha=c*c*(.55+.35*sin(t*3+a*70))
  ctx.fillRect(u*w+x*c*30,v*h+y*c*24,c*2,c*2)
 }
 ctx.globalCompositeOperation='lighter'
 const step=mobile?5:6
 for(let j=0;j<48;j++){
  const z=j/47-.5,scale=1/(1-.38*z)
  ctx.fillStyle=j%8?'#ff5417':'#ffb263'
  for(let k=-w*.18;k<w*1.18;k+=step){
   const u=(k+step*(t%1))/w
   const a=(u-.5+z*.08*x)*scale+.5
   const wave=.085*sin(9*u+t+z*2.4)+.046*cos(15*u-t+z*2)+z*.13*sin(8*u-t*.6)
   const b=mobile?.49+wave*.55:.79+wave-.1*(a-.7)+z*.12
   const fade=mobile?.55:Math.min(1,Math.max(.04,(a-.36)*4))
   ctx.globalAlpha=fade*(.48+.32*cos(z*6))
   const size=scale*(j%8?1.45:2)
   ctx.fillRect(a*w,b*h+scale*y*42+scrollY*.14,size,size)
  }
 }
 ctx.globalCompositeOperation='source-over'
 ctx.globalAlpha=1
}
function tick(now){
 if(now-last>30){
  time+=Math.min(.06,(now-last)/1000)
  last=now
  x+=(tx-x)*.08;y+=(ty-y)*.08
  draw()
 }
 frame=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(frame)
 motion.textContent=paused?'▶':'Ⅱ'
 motion.setAttribute('aria-label',paused?'Play animation':'Pause animation')
 if(!paused&&scrollY<document.querySelector(".journey").offsetHeight)frame=requestAnimationFrame(tick)
}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;mobile=w<=800
 const d=Math.min(devicePixelRatio,2)
 canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d)
 draw();sync()
}
document.body.classList.toggle('still',paused)
document.body.append(motion)
motion.onclick=()=>{
 const oldHeight=journey.offsetHeight
 const below=scrollY>=oldHeight-h
 const oldScroll=scrollY
 paused=!paused

 document.body.classList.toggle('still',paused)
 scrollTo({top:below?oldScroll+journey.offsetHeight-oldHeight:0,behavior:'instant'})
 measureFlight();sync();updateScene()
}
addEventListener('pointermove',e=>{tx=e.clientX/w-.5;ty=e.clientY/h-.5})
addEventListener('resize',resize)
new IntersectionObserver(sync).observe(document.querySelector(".journey"))
resize()


// Rotate points around two axes, then perspective-project them onto the canvas.
const surfaces=[...document.querySelectorAll('.orb,.art,.engraving'),...document.querySelectorAll('.bio-art')].map((el,index)=>{
 const pen=el.getContext('2d')
 return {el,pen,index,mx:0,my:0,dx:0,dy:0,scroll:0}
})
// A spherical distribution keeps the three skill groups in separate latitudes.
const globe=surfaces[0]
const technologies=[...document.querySelectorAll('.tech')].map((button,i)=>{
 const group=i<4?0:i<7?1:2
 const longitude=(i-[0,4,7][group])*Math.PI*2/[4,3,4][group]+[.4,0,1.05][group]
 return {button,image:button.querySelector('img'),longitude,latitude:(group-1)*.81,
  hue:['#ff9a58','#61df90','#78bbff','#ff685e','#69e5ff','#ffda44','#38dfff','#ffc154','#ff904d','#79efd9','#ba9aff'][i]}
})
let selected=null,preview=null,azimuth=.4,elevation=.14
function selectLogo(tech){
 selected=selected===tech?null:tech
 technologies.forEach(item=>item.button.setAttribute('aria-pressed',item===selected))
 preview=null
 updateScene()
}
for(const item of technologies){
 item.button.onpointerenter=e=>{if(e.pointerType==='mouse')preview=item}
 item.button.onpointerleave=()=>preview=null
 item.button.onclick=()=>selectLogo(item)
 item.image.addEventListener('load',updateScene)
}
globe.el.onpointermove=e=>{
 const r=globe.el.getBoundingClientRect()
 globe.dx=((e.clientX-r.left)/r.width-.5)*3
 globe.dy=((e.clientY-r.top)/r.height-.5)*1.7
}
globe.el.onpointerleave=()=>{globe.dx=globe.dy=0}
globe.el.onclick=e=>{
 const r=globe.el.getBoundingClientRect()
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 const hit=globe.tiles?.slice().reverse().find(tile=>Math.hypot(tile.x-x,tile.y-y)<tile.size*.6)
 if(hit)selectLogo(hit.item)
}
function renderSkills(shape,angle,width){
 const p=shape.pen,active=preview||selected
 const target=active?-active.longitude:angle*.69+shape.mx+shape.scroll*.8
 const pitch=active?active.latitude:.19*Math.sin(angle)+shape.my+shape.scroll*.32
 const difference=target-azimuth
 azimuth+=Math.atan2(sin(difference),cos(difference))*(paused?1:.105)
 elevation+=(pitch-elevation)*(paused?1:.105)
 const radius=width*.345
 function locate(lon,lat){
  const z=cos(lat)*cos(lon+azimuth),x=cos(lat)*sin(lon+azimuth),y=sin(lat)
  const depth=y*sin(elevation)+z*cos(elevation)
  const k=radius/(1-depth*.24)
  return {x:x*k,y:(y*cos(elevation)-z*sin(elevation))*k,depth}
 }
 p.save()
 p.globalAlpha=1
 const aura=p.createRadialGradient(0,0,0,0,0,width*.49)
 aura.addColorStop(0,'#523d8380');aura.addColorStop(.62,'#22447e44');aura.addColorStop(1,'#18203100')
 p.fillStyle=aura;p.fillRect(-width/2,-width/2,width,width)
 for(let i=0;i<10;i++){
  p.beginPath()
  for(let k=0;k<=80;k++){
   const a=k*Math.PI/40
   const pt=i<3?locate(a,(i-1)*.81):locate(i*Math.PI/7,a)
   p.lineTo(pt.x,pt.y)
  }
  p.lineWidth=i<3?1.35:.8
  p.strokeStyle=['#ffab645e','#66ddff73','#bda2ff6b'][i]||'#aeceff29'
  p.stroke()
 }
 const tiles=technologies.map(item=>{
  const pt=locate(item.longitude,item.latitude)
  return {...pt,item,size:width*(.165+.052*pt.depth)*(active===item?1.2:1)}
 }).sort((a,b)=>a.depth-b.depth)
 shape.tiles=tiles
 for(const {x,y,depth,size,item} of tiles){
  p.save()
  p.translate(x,y)
  const a=x/width
  p.transform(1-.52*Math.abs(a),a*.26,-a*.12,1-Math.abs(y/width)*.3,0,0)
  p.globalAlpha=active&&item!==active?.55:.87+.13*depth
  const half=size/2
  const fill=p.createLinearGradient(-half,-half,half,half)
  fill.addColorStop(0,item.hue);fill.addColorStop(.12,'#364159');fill.addColorStop(.58,'#1c2236');fill.addColorStop(1,'#111622')
  p.shadowColor=item.hue+'66';p.shadowBlur=width*.036
  p.beginPath();p.roundRect(-half,-half,size,size,size*.28)
  p.fillStyle=fill;p.fill()
  p.shadowBlur=0;p.lineWidth=Math.max(1,width*.003);p.strokeStyle=item.hue;p.stroke()
  const sheen=p.createLinearGradient(-half,0,half,half)
  sheen.addColorStop(0,'#ffffff45');sheen.addColorStop(.5,'#ffffff03');sheen.addColorStop(1,'#00000055')
  p.fillStyle=sheen;p.fill()
  p.shadowColor='#030611';p.shadowBlur=size*.07;p.shadowOffsetY=size*.05
  if(item.image.naturalWidth)p.drawImage(item.image,-size*.32,-size*.32,size*.64,size*.64)
  p.restore()
 }
 p.restore()
}

function renderShape(shape,angle){
 const {el,pen,index}=shape
 const width=el.clientWidth,height=el.clientHeight
 if(!width||!height)return
 const d=Math.min(devicePixelRatio,2)
 if(el.width!==Math.round(width*d)||el.height!==Math.round(height*d)){
  el.width=Math.round(width*d);el.height=Math.round(height*d)
 }
 pen.setTransform(d,0,0,d,width*d/2,height*d/2)
 pen.clearRect(-width/2,-height/2,width,height)

 if(el.dataset.bio)return biographyScene(shape,angle,width,height)
 if(el.dataset.topic)return researchScene(shape,angle,width,height)
 if(index)return projectScene(pen,index-1,angle,width,height,shape.mx,shape.my,shape.scroll)
 renderSkills(shape,angle,width)
}

const badge=document.querySelector('#badge'),portrait=document.querySelector('.portrait')
const cards=[...document.querySelectorAll('article,.paper,.bio-card')]
const entries=[...document.querySelectorAll('.block h2')]
const clamp=n=>Math.max(0,Math.min(1,n))
let sceneFrame,prev=0,clock=0
for(const card of cards){
 const scene=surfaces.find(item=>item.el===card.querySelector('.art,.engraving,.bio-art'))
 card.onpointermove=e=>{
  if(paused||e.pointerType==='touch')return
  const rect=card.getBoundingClientRect()
  const dx=(e.clientX-rect.left)/rect.width-.5,dy=.5-(e.clientY-rect.top)/rect.height
  scene.dx=dx; scene.dy=dy
  card.style.setProperty("--glint",((dx+.5)*100)+"%")
  card.style.rotate=[dy,dx,0,Math.hypot(dx,dy)*(card.matches(".paper")?6:14)+'deg'].join(' ')
 }
 card.onpointerleave=()=>{scene.dx=scene.dy=0;card.style.rotate=''}
}
const journey=document.querySelector('.journey')
const flight=document.querySelector('.flight')
const plume=flight.firstElementChild
// The 10 by 6 sheet has no independent clock. Reverse through the cells
// at each end so there is no jump between the first and last frame.
let lastFlame=-1
function scrubFlame(distance){
 const step=Math.round(Math.max(0,distance)*59)%118
 const cell=Math.min(step,118-step)
 if(cell===lastFlame)return
 lastFlame=cell
 plume.style.backgroundPosition=(cell%10)*100/9+'% '+Math.floor(cell/10)*20+'%'
}
const aboutCopy=document.querySelector('#about>p')
const introParts=document.querySelectorAll('.intro,.base')
const smooth=n=>clamp(n)**2*(3-2*clamp(n))
// Reuse the same high-resolution poses on the return side of the turn.
const layer=badge.querySelector('.frame')
let lastCell=-1
const poses=Array.from({length:41},(_,i)=>{
 const image=new Image()
 image.decoding='async'
 image.src='poses/'+String(i).padStart(2,'0')+'.webp'
 image.onload=()=>{if(Math.min(lastCell,80-lastCell)===i) showPose(lastCell)}
 return image
})
function showPose(cell){
 const frame=poses[Math.min(cell,80-cell)]
 if(!frame.naturalWidth)return
 layer.style.backgroundImage='url("'+frame.src+'")'
 layer.style.transform=cell>40&&cell<80?'scaleX(-1)':'none'
}
function scrubPortrait(progress){
 const cell=paused?0:Math.round(clamp(progress)*80)
 if(cell===lastCell)return
 lastCell=cell
 showPose(cell)
}

// A single eased scroll coordinate drives both the portrait and feather.
let position=scrollY,flightFrame=0,previousTime=0
const sparks=Array.from({length:24},()=>{
 const dot=document.createElement('i')
 dot.className='spark'
 flight.append(dot)
 return dot
})
let stops=[]
function measureFlight(){
 const end=document.documentElement.scrollHeight-innerHeight
 const anchor=id=>document.getElementById(id).offsetTop
 const start=journey.offsetHeight-h
 const skills=anchor('skills')-innerHeight*.42
 const projects=anchor('projects')-innerHeight*.24
 const research=anchor('research')-innerHeight*.35
 const rows=mobile?6:3
 stops=[start,skills,projects]
 for(let i=1;i<=rows;i++)stops.push(projects+(research-projects)*i/rows)
 stops.push(end)
}
function follow(now){
 const dt=Math.max(0,now-previousTime)
 previousTime=now
 const delta=scrollY-position
 position+=delta*(1-Math.exp(-dt/82))
 if(Math.abs(delta)<.45||paused||now-lastInput>295)position=scrollY
 choreograph(position,innerHeight)
 flightFrame=position===scrollY?0:requestAnimationFrame(follow)
}
let lastInput=0
function requestFlight(){
 lastInput=performance.now()
 if(!flightFrame){
  previousTime=performance.now()-16
  flightFrame=requestAnimationFrame(follow)
 }
}
new ResizeObserver(()=>{measureFlight();requestFlight()}).observe(document.querySelector('main'))
measureFlight()

const glass=[...document.querySelectorAll('article,.paper,.skill,.credential,.connect,.bio-card')]
function moveGlass(scroll,vh){
 const poses=glass.map(el=>{
  let top=0
  for(let parent=el;parent;parent=parent.offsetParent)top+=parent.offsetTop
  return (top+el.offsetHeight*.5-scroll)/vh
 })
 glass.forEach((el,i)=>{
  if(el.matches(".credential")&&!el.closest("details").open)return
  const y=poses[i]
  const side=i%2?1:-1
  const entering=smooth((y-.52)/.74)
  const leaving=smooth((.44-y)/.68)
  const amount=paused?0:el.matches(".connect")?smooth((y-.8)/.44):entering-leaving
  const depth=Math.abs(amount)
  const scale=el.matches('article,.credential')?1:.55
  const tilt=amount*scale
  el.style.transform='perspective(1250px) translate3d('+side*tilt*(mobile?13:36)+'px,'+tilt*38+'px,'+(-depth*scale*165)+'px) rotateX('+tilt*22+'deg) rotateY('+(-side*tilt*15)+'deg) rotateZ('+side*tilt*2+'deg)'
  el.style.setProperty('--lift',18*depth+'px')
  if(!el.matches(':hover'))el.style.setProperty('--glint',50+side*amount*56+'%')
  if(paused)el.style.rotate=''
 })
}
const ns='http://www.w3.org/2000/svg'
const trail=document.createElementNS(ns,'svg')
flight.append(trail)
const filaments=Array.from({length:5},(_,i)=>{
 const path=document.createElementNS(ns,'path')
 path.setAttribute('fill','none')
 path.setAttribute('stroke',i===2?'#ffd297':'#ff7831')
 path.setAttribute('stroke-width',i===2?'1.5':'.85')
 trail.append(path)
 return path
})
function traceFeather(px,py,arc,travel,fall){
 const tailX=sin(arc)*travel*w*.18
 const tailY=-(mobile?78:150)*(1-.6*sin(arc)*travel)
 filaments.forEach((path,i)=>{
  const spread=(i-2)*8
  const d='M'+px+' '+py+' c'+(tailX*.26+spread)+' '+(tailY*.5)+' '+(tailX*.68+spread+38*cos(arc))+' '+(tailY*.72+spread)+' '+(tailX+spread+28*cos(arc))+' '+(tailY+spread)
  path.setAttribute('d',d)
  path.setAttribute('opacity',(.45-.1*Math.abs(i-2))*fall)
 })
}

function choreograph(scroll,vh){
 moveGlass(scroll,vh)
 const rect=portrait.getBoundingClientRect()
 const span=Math.max(1,journey.offsetHeight-h)
 const q=paused?Number(scroll>h*.72):clamp(scroll/span)
 shot=paused?0:q
 // The eyes in pose zero sit slightly below and right of the frame center.
 const startX=rect.left+rect.width*.455
 const startY=rect.top+rect.height*.359
 const initialSize=rect.width*.835
 const center=smooth(q/.29)
 const turn=clamp((q-.115)/.575)
 scrubPortrait(.68*turn+.32*smooth(turn))
 const depart=smooth((q-.91)/.065)
 // Hold the front pose before pushing toward the ember on the lapel.
 const push=smooth((q-.69)/.19)
 const ignite=smooth((q-.755)/.135)
 const dissolve=smooth((q-.778)/.093)
 const lift=smooth((q-.802)/.09)
 const size=w<=1050?38:54
 const diameter=Math.min(w*.79,vh*.65,565)*(1+.18*smooth(turn)+.88*push)
 const scale=((initialSize*(1-center)+diameter*center)*(1-depart)+size*depart)/size
 const brand=brandLink.getBoundingClientRect()
 const edge=brand.left+brand.width/2
 const left=(startX*(1-center)+w*(.5-.036*sin(turn*2*Math.PI))*center)*(1-depart)+edge*depart
 const top=(startY*(1-center)+vh*(.47-.092*push)*center)*(1-depart)+(brand.top+brand.height/2)*depart
 const factor=scale*size/(depart===1?size:1080)
 badge.style.transform='translate('+(left-size*scale/2)+'px,'+(top-size*scale/2)+'px) scale('+factor+')'

 badge.classList.toggle('small',depart===1)
 badge.style.setProperty('--exposure',1+.12*(1-smooth(turn/.16)))
 badge.style.zIndex=depart===1?'24':'3'
 brandLink.style.opacity=1-smooth((q-.975)/.025)
 badge.style.opacity=1-dissolve+smooth((q-.975)/.025)
 badge.style.maskImage=dissolve>0&&dissolve<1?
  'radial-gradient(circle at 67% 82%,transparent '+(dissolve*70)+'%,black '+(dissolve*70+20)+'%)':'none'
 badge.style.pointerEvents='none'
 badge.tabIndex=-1
 badge.style.setProperty('--read',100*scroll/Math.max(1,document.documentElement.scrollHeight-vh)+'%')
 for(const el of introParts){
  el.style.opacity=paused?1:1-smooth(q/.19)
  el.inert=!paused&&q>.19
 }
 canvas.style.transform='scale('+(1+center*.04+push*.18)+')'
 scrubFlame((scroll-span*.755)/Math.max(1,vh*.68))
 const fall=smooth((q-.89)/.11)
 const travel=smooth((scroll-span)/Math.max(1,stops[1]-span))
 let phase=0
 for(let i=1;i<stops.length;i++){
  const t=clamp((scroll-stops[i-1])/Math.max(1,stops[i]-stops[i-1]))
  phase+=i===1?0:t*(mobile&&i===stops.length-1?2:1)
 }
 const arc=phase*Math.PI
 const bank=sin(arc)
 const finish=smooth((scroll-stops.at(-2))/Math.max(1,stops.at(-1)-stops.at(-2)))
 const side=.5+cos(arc)*(mobile?.395:.415)
 // Land beside the contact heading on phones and beside the cards on desktop.
 const landing=smooth((finish-.26)/.74)
 const target=side+((mobile?.77:.755)-side)*landing
 const footer=document.getElementById('contact')
 const heading=footer.querySelector('h2')
 const finalY=vh-Math.min(vh*.49,footer.offsetHeight*.49)
 const focus=mobile?heading.getBoundingClientRect().top+heading.offsetHeight/2+scrollY-stops.at(-1):finalY
 const endZoom=mobile?Math.min(w*.235,106)/plume.offsetWidth:Math.min(vh*.37,w*.225)/plume.offsetWidth
 const px=(w*(.5+.13*sin(fall*5))+.17*diameter*(1-lift))*(1-travel)+w*target*travel
 const py=((vh*(.47-.092*push)+diameter*.32)*(1-lift)+vh*(.48+fall*.1)*lift)*(1-travel)+(vh*(.48+.24*sin(arc*2+.35))*(1-landing)+focus*landing)*travel
 const zoom=(.045+1.39*ignite-.585*fall)*(1-travel)+travel*(((mobile?.41:.56)+.16*bank*bank)*(1-landing)+endZoom*landing)
 const roll=-31*(1-ignite)+32*sin(fall*6)*(1-travel)+travel*((44*bank+12*cos(arc))*(1-landing)+landing*(mobile?18:13))
 const yaw=sin(fall*6)*34*(1-travel)+travel*bank*49*(1-landing)+landing*18*sin(Math.PI*landing)
 const crossing=bank*bank*(1-finish)
 const copy=aboutCopy.getBoundingClientRect()
 const overlap=Math.min(py-copy.top,copy.bottom-py,copy.right-px,px-copy.left)
 const clearance=1-.83*smooth((overlap+120)/120)
 flight.style.opacity=paused?0:clearance*smooth((q-.755)/.049)*(1-travel*((mobile?.28:.12)+.55*crossing)*(1-landing))
 plume.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-50%) rotateZ('+roll+'deg) rotateY('+yaw+'deg) rotateX('+(12*bank)+'deg) scale('+zoom+')'
 const flare=Math.sin(ignite*Math.PI)
 flight.style.setProperty('--fire',flare)
 flight.style.setProperty('--origin',px+'px '+py+'px')
 flight.style.setProperty('--landing',landing)
 flight.style.setProperty('--radius',(plume.offsetWidth*endZoom*.68)+'px')
 traceFeather(px,py,arc,travel,fall*(1-landing))
 for(const [i,dot] of sparks.entries()){
  const age=i/sparks.length
  const dx=flare*age*165*cos(i*2.4)+age*(bank*205*travel+30*sin(i*43+arc))
  const dy=flare*age*145*sin(i*2.4)+age*(-150+36*cos(i*8+arc))
  const reach=plume.offsetWidth*endZoom*(.39+.26*age)
  const orbit=i*2.4+landing*3.2
  dot.style.transform='translate3d('+(px+dx*(1-landing)+landing*reach*cos(orbit))+'px,'+(py+dy*(1-landing)+landing*reach*sin(orbit))+'px,0) scale('+(1.2-age)+')'
  dot.style.opacity=(1-age)*(.55+.44*sin(i*6+arc*5))
 }

}

function updateScene(){
 syncHeader()
 const vh=innerHeight,scroll=scrollY
 requestFlight()
 motion.classList.toggle('docked',scroll>h*.08)
 for(const el of entries){
  const n=paused?0:clamp((el.getBoundingClientRect().top/vh-.72)*3.7)
  el.style.transform=el.matches('.skill')?'perspective(850px) rotateY('+n*42+'deg) translateX('+n*64+'px)':'translateX('+(-42*n)+'px)'
  el.style.opacity=1-n*.8
 }
 if(!sceneFrame)sceneFrame=requestAnimationFrame(animateShapes)
}
function animateShapes(now){
 sceneFrame=0
 const ease=1-Math.exp(-Math.min(65,now-prev)/115)
 if(!paused)clock+=Math.min(60,now-prev)*.00048
 prev=now
 let visible=false
 for(const shape of surfaces){
  const r=shape.el.getBoundingClientRect()
  if(r.bottom>0&&r.top<innerHeight){
   visible=true
   shape.mx=paused?0:shape.mx+(shape.dx-shape.mx)*ease
   shape.my=paused?0:shape.my+(shape.dy-shape.my)*ease
   const target=Math.max(-1,Math.min(1,(r.top+r.height/2)/innerHeight*2-1))
   shape.scroll=paused?0:shape.scroll+(target-shape.scroll)*ease
   renderShape(shape,clock+(paused?0:position*.002))
  }
 }
 if(visible&&!paused)sceneFrame=requestAnimationFrame(animateShapes)
}
addEventListener('scroll',updateScene,{passive:true})
addEventListener('resize',updateScene)
document.querySelector('details').addEventListener('toggle',updateScene)
document.fonts.ready.then(updateScene)

updateScene()











for(const link of document.querySelectorAll('.connect')){
 link.addEventListener('pointermove',event=>{
  if(paused||event.pointerType==='touch')return
  const r=link.getBoundingClientRect()
  const x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5
  link.style.setProperty('--glint',(50+x*100)+'%')
  link.style.rotate=[-y,x,0,Math.hypot(x,y)*13+'deg'].join(' ')
  link.style.setProperty('--turn',x*38+'deg')
 })
 link.addEventListener('pointerleave',()=>{
  link.style.rotate=''
  link.style.removeProperty('--turn')
 })
}




// One entrance on initial load. Scroll continues to control the parent layers.
const entrance=[]
if(!paused&&scrollY===0&&['','#start','#home'].includes(location.hash)){
 const reveal=(el,delay,rise,angle=0)=>{
  const anim=el.animate([
   {opacity:0,transform:'perspective(850px) translateY('+rise+'px) rotateX('+angle+'deg)',clipPath:'inset(-20% -10% 100% -10%)'},
   {opacity:1,transform:'perspective(850px) translateY(0) rotateX(0deg)',clipPath:'inset(-25% -10% -40% -10%)'}
  ],{duration:760,delay,easing:'cubic-bezier(.18,.8,.22,1)',fill:'backwards'})
  entrance.push(anim)
 }
 reveal(document.querySelector('.available'),0,14)
 document.querySelectorAll('.intro h1 span').forEach((line,i)=>reveal(line,65+115*i,40,28))
 reveal(document.querySelector('.role'),300,18)
 reveal(document.querySelector('.actions'),390,16)
 document.querySelectorAll('.social a').forEach((icon,i)=>reveal(icon,480+65*i,10,25))
 motion.addEventListener('click',()=>entrance.forEach(anim=>anim.cancel()))
}
for(const button of document.querySelectorAll('.actions .btn')){
 button.addEventListener('pointermove',e=>{
  if(paused||e.pointerType==='touch')return
  const box=button.getBoundingClientRect()
  const u=(e.clientX-box.left)/box.width,v=(e.clientY-box.top)/box.height
  button.style.setProperty('--rx',( .5-v)*16+'deg')
  button.style.setProperty('--ry',(u-.5)*20+'deg')
  button.style.setProperty('--hx',100*u+'%')
  button.style.setProperty('--hy',100*v+'%')
 })
 button.addEventListener('pointerleave',()=>['--rx','--ry','--hx','--hy'].forEach(key=>button.style.removeProperty(key)))
}

if(location.protocol==='file:'){
 const offlineCV=document.createElement('script')
 offlineCV.src='offline-cv.js'
 document.head.append(offlineCV)
}
