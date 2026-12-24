(() => {
 const group=document.querySelector('#certifications')
 const cards=Array.from(group.querySelectorAll('.credential'))
 const viewer=document.querySelector('#viewer')
 const sheet=viewer.querySelector('#sheet')
 const picture=viewer.querySelector('img')
 const zoom=viewer.querySelector('#zoom')
 let ownsScreen=false,current=0,origin,start
 function magnify(on){
  sheet.classList.toggle('enlarged',on)
  zoom.textContent=on?'−':'+'
  zoom.setAttribute('aria-label',on?'Zoom out':'Zoom in')
  sheet.scrollLeft=(sheet.scrollWidth-sheet.clientWidth)/2
  sheet.scrollTop=(sheet.scrollHeight-sheet.clientHeight)/2
 }
 function show(index){
  current=(index+cards.length)%cards.length
  const card=cards[current]
  magnify(false)
  viewer.style.setProperty('--accent',card.style.getPropertyValue('--accent'))
  viewer.querySelector('small').textContent=card.querySelector('small').textContent
  viewer.querySelector('strong').textContent=card.querySelector('strong').textContent
  viewer.querySelector('output').textContent=(current+1)+' / '+cards.length
  picture.alt=viewer.querySelector('strong').textContent+' certificate'
  picture.src=card.href
 }
 function close(){

  viewer.close()
 }
 cards.forEach((card,index)=>{
  card.onpointermove=e=>{
   if(document.body.classList.contains('still')||e.pointerType==='touch')return
   const r=card.getBoundingClientRect()
   const x=(e.clientX-r.left)/r.width-.5,y=.5-(e.clientY-r.top)/r.height
   card.style.rotate=[y,x,0,Math.hypot(x,y)*12+'deg'].join(' ')
   card.style.setProperty('--glint',(x+.5)*100+'%')
  }
  card.onpointerleave=()=>card.style.rotate=''
  card.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   origin=card
   show(index)
   viewer.showModal()
   if(document.fullscreenEnabled&&!document.fullscreenElement){
    ownsScreen=true
    document.documentElement.requestFullscreen().catch(()=>{ownsScreen=false})
   }
  }
 })
 document.addEventListener('fullscreenchange',()=>{if(ownsScreen&&!document.fullscreenElement&&viewer.open)close()})
 viewer.onclose=()=>{
  if(ownsScreen&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
  ownsScreen=false
  origin?.focus({preventScroll:true})
 }
 viewer.querySelector('#dismiss').onclick=close
 viewer.querySelector('#previous').onclick=()=>show(current-1)
 viewer.querySelector('#next').onclick=()=>show(current+1)
 picture.onclick=zoom.onclick=()=>magnify(!sheet.classList.contains('enlarged'))
 viewer.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   show(current+(e.key==='ArrowRight'?1:-1))
  }
 }
 sheet.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
 sheet.ontouchend=e=>{
  if(!start||sheet.classList.contains('enlarged'))return
  const end=e.changedTouches[0],dx=end.clientX-start.clientX
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.4){
   e.preventDefault()
   show(current+(dx<0?1:-1))
  }
 }
})()
function revealCertificates(){
 if(location.hash==='#certifications')document.getElementById('certifications').open=true
}
addEventListener('hashchange',revealCertificates)
revealCertificates()
