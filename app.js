'use strict'
const $ = selector => document.querySelector(selector)
const main = $('main'), modal = $('dialog')
const key = 'project-affiliate:public-shop:v3'
let saved = new Set()
function restoreSaved(){
try {
  saved = new Set(JSON.parse(localStorage.getItem(key) || '[]').map(slug=>products.findIndex(p=>p.slug===slug)).filter(id=>id>=0))
} catch {}
}
restoreSaved()
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 5 6-1 12 6 18-1 26 5 21 12Z"/></svg>'
const price=p=>p.price
const url=p=>'./'+p.slug+'.html'
const labels=p=>p.images.map((_,i)=>i===0?'Product':i===1?'On model':'Detail '+(i-1))
const photo=(p,index=0,eager=false)=>`<span class="frame"><img class="tile" loading="${eager?'eager':'lazy'}" decoding="async" alt="${p.name}, ${labels(p)[index]}" src="./${p.images[index]}"></span>`
function saveButton(p, label=false) {
  const active = saved.has(p.id)
  return `<button class="save" data-id="${p.id}" aria-label="Save item, ${p.name}" aria-pressed="${active}">${heart}${label ? '<span>'+(active?'Saved':'Save item')+'</span>':''}</button>`
}
function card(p) {
  return `<article><a class="product" data-card="${p.id}" href="${url(p)}">${photo(p,Number(main?.dataset?.mode)||0)}<b>${p.brand}</b>${p.name}<small>${price(p)}</small></a>${saveButton(p)}</article>`
}
const edits=[
 {slug:'OffDuty',title:'Off Duty',line:'Outerwear, hoodies and relaxed fits.',ids:[14,98,0,6,5,23,60,3,63,21,72,94,136,55,91,76]},
 {slug:'AfterDark',title:'After Dark',line:'Evening dresses and finishing touches.',ids:[130,160,129,81,59,134,16,57,36,2,75,84,100,150,294,198]},
 {slug:'ColorPlay',title:'Color Play',line:'Bold color, from knits to dresses.',ids:[104,136,58,76,50,96,124,149,143,217,331,402,444,489,494,496]}
]
const picks=[145,59,23,2,12,9,18,5,10,14,36,139]
let slide=0
const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const switcher=()=>'<div class="switch" role="group" aria-label="Product photography"><button data-mode="0" aria-pressed="true">Product</button><button data-mode="1" aria-pressed="false">On model</button></div>'
function look(id){
 const p=products[id]
 return `<a class="look" href="${url(p)}">${photo(p,1,true)}<span class="tag"><span>${p.brand==='Retailer'?p.cat:p.brand}<b>${p.name}</b></span><i>${arrow}</i></span></a>`
}
// Keep the actual heading intact. Only the decorative layer is mirrored.
function coverTitle(n){
 const words=[['OF<span class="reverse">F</span>','DUTY'],['AFTER','DARK'],['COLOR','PLA<span>Y</span>']][n]
 return `<h1><span class="sr">${edits[n].title}</span><span class="coverArt" aria-hidden="true"><span>${words[0]}</span><span>${words[1]}</span></span></h1>`
}
function feature(n){
 slide=(n+edits.length)%edits.length
 const e=edits[slide]
 return `<div class="campaign tone${slide}">
 ${look(e.ids[0])}
 <div class="pitch">
 <div class="eyebrow"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 0v32M0 16h32M5 5l22 22M5 27 27 5" stroke-width="4"/></svg> The edit &nbsp; / &nbsp; 0${slide+1}</div>
 ${coverTitle(slide)}<p>${e.line}</p>
 <a class="cta" href="#${e.slug}">Shop the edit ${arrow}</a>
 </div>
 ${look(e.ids[1])}</div>`
}
function home(){
 main.innerHTML=`<section class="hero tone${slide}" aria-label="Featured edits" aria-roledescription="carousel">
 <div id="feature" aria-live="polite" aria-atomic="true">${feature(slide)}</div>
 <div class="controls"><button aria-label="Previous edit" data-step="-1">${arrow}</button>${edits.map((e,i)=>`<button data-slide="${i}" aria-label="Show ${e.title}" aria-pressed="${i===slide}"><span></span></button>`).join('')}<button aria-label="Next edit" data-step="1">${arrow}</button></div></section>
 <section class="arrivals"><div class="bar"><h2>In rotation</h2>${switcher()}
 <div class="paging"><button data-move="-1" aria-label="Previous products">${arrow}</button><button data-move="1" aria-label="Next products">${arrow}</button></div></div>
 <div class="rail" tabindex="0" role="region" aria-label="Featured products">${picks.map(i=>card(products[i])).join('')}</div></section>
 <section class="editorial" aria-label="Shop departments">${[[94,'Women'],[6,'Men']].map(([i,label])=>`<a href="#${label}">${photo(products[i],1)}<span>Shop ${label} ${arrow}</span></a>`).join('')}</section>`
 $('.controls').onkeydown=editKeys
}
function editKeys(e){
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 e.preventDefault()
 changeSlide(e.key==='Home'?0:e.key==='End'?edits.length-1:slide+(e.key==='ArrowRight'?1:-1))
 if(e.target.dataset.slide!==undefined) $('.controls [data-slide="'+slide+'"]').focus()
}
function changeSlide(n){
 $('#feature').innerHTML=feature(n)
 $('.hero').className='hero tone'+slide
 for(const b of document.querySelectorAll('[data-slide]'))b.setAttribute('aria-pressed',Number(b.dataset.slide)===slide)
}
function setMode(n){
 main.dataset.mode=String(n)
 for(const b of document.querySelectorAll('button[data-mode]')) b.setAttribute('aria-pressed',Number(b.dataset.mode)===n)
 for(const link of document.querySelectorAll('[data-card]')) {
   const p=products[link.dataset.card],img=link.querySelector('img')
   img.src='./'+p.images[n]
   img.alt=p.name.replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&quot;','"')+', '+labels(p)[n]
 }
}
const titles={OffDuty:'Off Duty',AfterDark:'After Dark',ColorPlay:'Color Play',Home:'Home',All:'Shop All',Discover:'Discover',Saved:'Saved Items',Women:'Women',Men:'Men',Designers:'Designers',Tops:'Tops',Bottoms:'Bottoms',Outerwear:'Outerwear',Knitwear:'Knitwear',Shoes:'Shoes',Accessories:'Accessories',Dresses:'Dresses',Search:'Search'}
let route, scope
function listing() {
  const edit=edits.find(e=>e.slug===route)
  scope = edit ? edit.ids.map(i=>products[i]) : products.filter(p => {
    if (route==='Saved') return saved.has(p.id)
    if (route==='Tops') return ['Tops','Knitwear'].includes(p.cat)
    return ['All','Designers','Search','Discover'].includes(route)||route===p.dept||route===p.cat
  })
  const select = (field,title) => `<select aria-label="${title}" data-field="${field}"><option value="">${title}</option>${[...new Set(scope.flatMap(p=>p[field]))].sort().map(v=>'<option value="'+v+'">'+v+'</option>').join('')}</select>`
  main.innerHTML = `<section class="listing"><div class="bar"><h1>${titles[route]}</h1>${switcher()}</div>
    <div class="filters"><input type="search" placeholder="Search this selection" aria-label="Search products">
    ${select('brand','All brands')}${select('cat','All categories')}${select('dept','All departments')}
    <select id="sort" aria-label="Sort"><option>Featured</option><option>Price ↑ by currency</option><option>Price ↓ by currency</option></select></div>
    <div class="summary"><span role="status"></span><button id="reset">Clear filters</button></div><div class="grid"></div></section>`
  const fields = [...document.querySelectorAll('.filters input, .filters select')]
  const state = history.state
  if(state?.route===route && Array.isArray(state.filters)){
    fields.forEach((el,i)=>{el.value=state.filters[i] || ''})
  }
  $('.filters').oninput = results
  $('#reset').onclick = () => { $('.filters input').value=''; document.querySelectorAll('select').forEach(s=>s.selectedIndex=0); results() }
  results()
  if(route==='Search') $('.filters input').focus({preventScroll:true})
}
function results() {
  const filters = [...document.querySelectorAll('.filters input, .filters select')].map(el=>el.value)
  try { history.replaceState({route,filters},'') } catch {}
  const clean = s=>s.replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&quot;','"').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const terms = clean($('.filters input').value.trim()).split(/\s+/)
  const activeFields=[...document.querySelectorAll('[data-field]')].filter(s=>s.value)
  const items = scope.filter(p => {
    const words = clean([p.brand,p.name,p.cat,p.color,p.dept,p.cat==='Knitwear'?'tops':''].join(' '))
    return terms.every(t=>words.includes(t)) && activeFields.every(s=> clean(p[s.dataset.field])===clean(s.value))
  })
  const order = $('#sort').selectedIndex
  if(order){
    const group=p=>['$','€','£','P'].indexOf(p.price[0])
    const number=p=>Number(p.price.replace(/[^0-9.]/g,''))
    items.sort((a,b)=>group(a)-group(b)||(number(a)-number(b))*(order===1?1:-1))
  }
  $('[role=status]').textContent = items.length + (items.length===1?' piece':' pieces')
  $('.grid').innerHTML = items.map(card).join('') || `<div class="empty">${route==='Saved'&&!scope.length?'Use the heart to save an item here.':'No matches. Try another search or clear the filters.'} <a href="#All">Shop all</a></div>`
}
function show(body) {
  modal.innerHTML='<button aria-label="Close" class="close">×</button>'+body
  modal.showModal()
  modal.scrollTop=0
}
function gallery(p) {
  const views=labels(p)
  let index=0
  const stage=$('.stage'), thumbs=[...document.querySelectorAll('[data-view]')]
  function select(n){
    index=(n+views.length)%views.length
    $('#image').innerHTML=photo(p,index,true)
    $('#image').setAttribute('aria-label','Zoom photo, '+views[index]+' view')
    $('#caption').textContent=views[index]+' · '+(index+1)+' of '+views.length
    thumbs.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
    $('#image').setAttribute('aria-pressed','false')
    const strip=$('.thumbs'), thumb=thumbs[index]
    if(thumb && strip.scrollWidth>strip.clientWidth) strip.scrollLeft=thumb.offsetLeft-strip.clientWidth/2+thumb.offsetWidth/2
    if(thumb && strip.scrollHeight>strip.clientHeight) strip.scrollTop=thumb.offsetTop-strip.clientHeight/2+thumb.offsetHeight/2
  }
  thumbs.forEach((button,i)=>button.onclick=()=>select(i))
  $('.previous').onclick=()=>select(index-1)
  $('.next').onclick=()=>select(index+1)
  $('.gallery').onkeydown=e=>{
    if(e.key==='Escape'){ $('#image').setAttribute('aria-pressed','false');return }
    if(!['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    select(index+(e.key==='ArrowRight'?1:-1))
    if(thumbs.includes(e.target)) thumbs[index].focus()
  }
  let start
  stage.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
  stage.ontouchend=e=>{
    if(!start) return
    const end=e.changedTouches[0], dx=end.clientX-start.clientX
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5) select(index+(dx<0?1:-1))
    start=null
  }
  const image=$('#image')
  image.onclick=()=>image.setAttribute('aria-pressed',image.getAttribute('aria-pressed')!=='true')
  image.onpointermove=e=>{
    if(e.pointerType!=='mouse') return
    const rect=image.getBoundingClientRect()
    image.style.setProperty('--point',((e.clientX-rect.left)/rect.width*100)+'% '+((e.clientY-rect.top)/rect.height*100)+'%')
  }
  select(0)
  syncSaved()
}
function count(){
  $('#saved').setAttribute('aria-label','Saved items, '+saved.size)
  $('#saved').innerHTML=heart+'<span>Saved</span>'+(saved.size?' ('+saved.size+')':'') }
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b && e.target.closest('a[href="#Home"]') && route==='Home' && !e.metaKey && !e.ctrlKey){
    window.scrollTo(0,0)
    $('.logo').focus({preventScroll:true})
  }
  if(e.target===modal || b?.matches('.close')) return modal.close()
  if(!b) return
  if(b.dataset.step)changeSlide(slide+Number(b.dataset.step))
  if(b.dataset.slide!==undefined)changeSlide(Number(b.dataset.slide))
  if(b.dataset.mode!==undefined)setMode(Number(b.dataset.mode))
  if(b.matches('[data-top]')) { $('.logo').focus({preventScroll:true}); window.scrollTo(0,0) }
  if(b.matches('[data-about]')) show('<section class="about"><h2 id="heading">Project Affiliate</h2><p>This static snapshot contains 727 pieces from the public SPREEAI demo shop on December 19, 2026. The catalog is disconnected from Backroom. Prices and labels reflect the public cards. No live stock or sizing is available.</p><p>Price sorting groups dollars, euros and pounds separately. Price on request appears last. Hearts save items in this browser when storage is available. No accounts, affiliate links or checkout.</p></section>')
  if(b.matches('[data-search]')) {if(route==='Search') $('.filters input').focus(); else if(main.hasAttribute('data-item')) location.href='./index.html#Search'; else location.hash='Search'}
  if(b.matches('.skip')) { main.focus(); main.scrollIntoView() }
  if(b.dataset.move) {
    const rail=$('.rail'), direction=Number(b.dataset.move)
    const end=rail.scrollWidth-rail.clientWidth
    const next=direction>0 && rail.scrollLeft>=end-2?0:direction<0 && rail.scrollLeft<2?end:rail.scrollLeft+direction*(rail.children[1].offsetLeft-rail.children[0].offsetLeft)
    rail.scrollTo({left:next,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  if(b.dataset.id) {
    const id=Number(b.dataset.id)
    saved.has(id)?saved.delete(id):saved.add(id)
    try {localStorage.setItem(key, JSON.stringify([...saved].map(id=>products[id].slug)))} catch {}
    count()
    document.querySelectorAll('[data-id="'+id+'"]').forEach(el=>{
      el.setAttribute('aria-pressed',saved.has(id))
      if(el.querySelector('span')) el.querySelector('span').textContent=saved.has(id)?'Saved':'Save item'
    })
    if(route==='Saved') {
      const cards=[...document.querySelectorAll('.grid .save')]
      const index=cards.indexOf(b)
      scope=products.filter(p=>saved.has(p.id))
      results()
      const next=document.querySelectorAll('.grid .save')
      ;(next[index] || next[index-1] || $('#reset')).focus()
    }
  }
})
function render(event){
  modal.close()
  main.dataset.mode="0"
  route=location.hash.slice(1)
  if(!Object.hasOwn(titles,route)) route='Home'
  document.title=titles[route]+' | Project Affiliate'
  document.querySelectorAll('header a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+route?'page':'false'))
  route==='Home'?home():listing()
  if(event) {
    if(route!=='Search') main.focus({preventScroll:true})
    window.scrollTo(0,0)
  }
}

count()
if(main.hasAttribute('data-item')) {
  gallery(products[Number(main.dataset.item)])
} else {
  window.onhashchange=render
  render()
}
// A page restored from the browser cache may have stale heart states.
function syncSaved(){
  restoreSaved()
  count()
  if(route==='Saved') {scope=products.filter(p=>saved.has(p.id)); results()}
  for(const el of document.querySelectorAll('[data-id]')){
    const active=saved.has(Number(el.dataset.id))
    el.setAttribute('aria-pressed',active)
    if(el.querySelector('span')) el.querySelector('span').textContent=active?'Saved':'Save item'
  }
}
window.addEventListener('pageshow',e=>{if(e.persisted) syncSaved()})
window.addEventListener('storage',e=>{if(e.key===key || e.key===null) syncSaved()})
